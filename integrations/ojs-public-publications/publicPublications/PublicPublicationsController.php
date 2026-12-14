<?php
namespace APP\plugins\generic\publicPublications;

use APP\core\Application;
use APP\facades\Repo;
use APP\issue\IssueAction;
use APP\submission\Submission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use PKP\core\PKPBaseController;
use PKP\core\PKPRequest;
use PKP\security\authorization\ContextRequiredPolicy;

class PublicPublicationsController extends PKPBaseController
{
    public function __construct(private PublicPublicationsPlugin $plugin) {}
    public function getHandlerPath(): string { return 'publicPublications'; }
    public function getRouteGroupMiddleware(): array { return ['has.context']; }
    public function getGroupRoutes(): void
    {
        Route::get('issues', $this->listing(...));
        // Validate inside the handler: unmatched constrained routes raise upstream 500s.
        Route::get('issues/{issueId}', $this->detail(...));
        Route::get('articles/{articleId}/pdf', $this->pdf(...));
    }
    public function authorize(PKPRequest $request, array &$args, array $roleAssignments): bool
    {
        if (!$this->publicContext()) return false;
        $this->addPolicy(new ContextRequiredPolicy($request));
        return parent::authorize($request, $args, $roleAssignments);
    }
    private function publicContext(): bool
    {
        $c = $this->getRequest()->getContext();
        return $c && Visibility::context([
            'path' => $c->getPath(), 'enabled' => (bool) $c->getData('enabled'),
            'pluginEnabled' => (bool) $this->plugin->getEnabled($c->getId()),
            'restricted' => (bool) $c->getData('restrictSiteAccess'),
            'mode' => $c->getData('publishingMode'),
        ]);
    }
    private function output(array $data, int $status = 200)
    {
        if (!$this->publicContext()) { $data = ['error' => 'Not available']; $status = 404; }
        if (strlen(json_encode($data, JSON_THROW_ON_ERROR)) > 1048576) {
            $data = ['error' => 'Projection size limit']; $status = 413;
        }
        return response()->json($data, $status)->header('Cache-Control', 'no-store')->header('X-Content-Type-Options', 'nosniff');
    }
    private function integer($value, int $min, int $max): ?int
    {
        if (!is_scalar($value) || !preg_match('/^(0|[1-9][0-9]{0,8})$/D', (string) $value)) return null;
        $n = (int) $value;
        return $n >= $min && $n <= $max ? $n : null;
    }

    private function isValidIssn(?string $issn): bool {
        if (!$issn || !preg_match('/^[0-9]{4}-?[0-9]{3}[0-9X]$/', $issn)) return false;
        $value = str_replace('-', '', $issn); $sum = 0;
        for ($i = 0; $i < 7; $i++) $sum += ((int) $value[$i]) * (8 - $i);
        $check = (11 - ($sum % 11)) % 11;
        return $value[7] === ($check === 10 ? 'X' : (string) $check);
    }

    private function normalizeDoi($value): ?string {
        if (!is_string($value)) return null;
        $value = trim(preg_replace('#^(?:https?://(?:dx\.)?doi\.org/|doi:\s*)#i', '', $value));
        $value = rawurldecode($value);
        return strlen($value) <= 255 && preg_match('/^10\.\d{4,9}\/[-._;()\/:A-Z0-9]+$/i', $value) && !preg_match('/[\s<>"?#]/', $value) ? $value : null;
    }

    // P2: validate license URL format with safe protocol
    private function isValidLicenseUrl(?string $url): bool {
        if (!$url) return false;
        $parsed = parse_url($url);
        return isset($parsed['scheme']) && in_array($parsed['scheme'], ['http', 'https']) && !isset($parsed['user']) ? true : false;
    }

    private function issueDto($i): ?array
    {
        $c = $this->getRequest()->getContext();
        $dto = ['id' => (int) $i->getId(), 'journalId' => (int) $i->getData('journalId'), 'published' => (bool) $i->getData('published')];
        if (!Visibility::issue($dto, (int) $c->getId())) return null;
        foreach (['title', 'description', 'volume', 'number', 'year', 'datePublished'] as $key) $dto[$key] = $i->getData($key);
        $dto['year'] = (int) $dto['year'];
        $dto['current'] = (int) $c->getData('currentIssueId') === $dto['id'];
        $dto['publishedUrl'] = $this->readerUrl('issue', $i->getBestIssueId());
        $cover = $i->getData('coverImage');
        if (is_array($cover)) {
            $coverUrl = [];
            foreach ($cover as $loc => $file) {
                if (is_string($file) && preg_match('/^[a-zA-Z0-9._-]+\.(jpe?g|png|webp)$/i', $file)) {
                    $coverUrl[$loc] = $this->getRequest()->getBaseUrl() . '/public/journals/' . (int) $c->getId() . '/' . $file;
                }
            }
            if (!empty($coverUrl)) $dto['coverUrl'] = $coverUrl;
        }

        // P2: optional ISSN and DOI at issue level
        $printIssn = $c->getData('printIssn');
        $onlineIssn = $c->getData('onlineIssn');
        if ($this->isValidIssn($printIssn) || $this->isValidIssn($onlineIssn)) {
            $dto['issn'] = [];
            if ($this->isValidIssn($printIssn)) $dto['issn']['print'] = $printIssn;
            if ($this->isValidIssn($onlineIssn)) $dto['issn']['online'] = $onlineIssn;
        }
        // Note: issue-level DOI would come from $i->getDoi() if available

        return $dto;
    }
    private function readerUrl(string $page, $id): string
    {
        $r = $this->getRequest();
        return $r->getDispatcher()->url($r, Application::ROUTE_PAGE, $r->getContext()->getPath(), $page, 'view', [$id], urlLocaleForPage: '');
    }

    private function isValidOrcid(?string $orcid): bool {
        if (!$orcid || !preg_match('#^https://orcid\.org/[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X]$#', $orcid)) return false;
        $value = str_replace('-', '', substr($orcid, strlen('https://orcid.org/'))); $total = 0;
        for ($i = 0; $i < 15; $i++) $total = ($total + (int) $value[$i]) * 2;
        $check = (12 - ($total % 11)) % 11;
        return $value[15] === ($check === 10 ? 'X' : (string) $check);
    }

    private function mapAuthors($authors): array {
        $result = [];
        if (!is_iterable($authors)) return $result;
        foreach ($authors as $author) {
            if (count($result) >= 100) break;
            if (!is_object($author)) continue;
            $displayName = $author->getFullName();
            if (!$displayName || !is_string($displayName) || strlen($displayName) > 500) continue;
            $entry = ['displayName' => $displayName];
            $given = $author->getGivenName(); $family = $author->getFamilyName();
            if (is_string($given) && strlen($given) <= 500) $entry['givenName'] = $given;
            if (is_string($family) && strlen($family) <= 500) $entry['familyName'] = $family;
            $orcid = $author->getOrcid();
            if ($this->isValidOrcid($orcid)) $entry['orcid'] = $orcid;
            $result[] = $entry;
        }
        return $result;
    }

    private function mapLocalized($values): array {
        $result = [];
        if (!is_array($values)) return $result;
        foreach (array_slice($values, 0, 8, true) as $locale => $value) {
            if (is_string($locale) && is_string($value) && strlen($value) <= 20000) $result[$locale] = $value;
        }
        return $result;
    }

    // P2: map publication keywords; handle string or array
    private function mapKeywords($keywords): array {
        $result = [];
        if (!is_array($keywords)) return $result;
        foreach (array_slice($keywords, 0, 8, true) as $locale => $value) {
            if (!is_string($locale)) continue;
            $values = is_string($value) ? [$value] : (is_array($value) ? $value : []);
            $filtered = array_values(array_unique(array_slice(array_filter($values, fn($x) => is_string($x) && strlen($x) > 0 && strlen($x) <= 500), 0, 100)));
            if (!empty($filtered)) $result[$locale] = $filtered;
        }
        return $result;
    }

    // P2: extract publication identifiers (DOI from URL)
    private function mapIdentifiers($pub): array {
        $result = [];
        if (!is_object($pub)) return $result;
        $doi = method_exists($pub, 'getDoi') ? $this->normalizeDoi($pub->getDoi()) : null;
        if ($doi) $result[] = ['type' => 'doi', 'value' => $doi];
        return $result;
    }

    public function listing(Request $request)
    {
        $count = $this->integer($request->query('count', '100'), 1, 100);
        $offset = $this->integer($request->query('offset', '0'), 0, 9900);
        if ($count === null || $offset === null) return $this->output(['error' => 'Invalid pagination'], 400);
        $collector = Repo::issue()->getCollector()->filterByContextIds([$this->getRequest()->getContext()->getId()])->filterByPublished(true);
        $total = $collector->getCount();
        $items = [];
        foreach ($collector->limit($count)->offset($offset)->getMany() as $issue) {
            if ($dto = $this->issueDto($issue)) $items[] = $dto;
        }
        return $this->output(['contract' => 'public-publications-v1', 'itemsMax' => $total, 'items' => $items]);
    }
    public function pdf(Request $request)
    {
        $articleId = $this->integer($this->getParameter('articleId'), 1, 999999999);
        $context = $this->getRequest()->getContext();
        $submission = $articleId ? Repo::submission()->get($articleId, (int) $context->getId()) : null;
        $publication = $submission?->getCurrentPublication();
        $issue = $publication ? Repo::issue()->get((int) $publication->getData('issueId')) : null;
        $section = $publication ? Repo::section()->get((int) $publication->getData('sectionId')) : null;
        if (!$submission || !$publication || !$issue || !$section) return $this->output(['error' => 'Not available'], 404);

        $article = ['id'=>(int)$submission->getId(), 'contextId'=>(int)$submission->getData('contextId'), 'status'=>(int)$submission->getData('status'), 'currentPublicationId'=>(int)$submission->getData('currentPublicationId')];
        $pub = ['id'=>(int)$publication->getId(), 'submissionId'=>(int)$publication->getData('submissionId'), 'status'=>(int)$publication->getData('status'), 'issueId'=>(int)$publication->getData('issueId'), 'sectionId'=>(int)$publication->getData('sectionId')];
        $sec = ['id'=>(int)$section->getId(), 'contextId'=>(int)$section->getData('contextId')];
        if (!Visibility::issue(['id'=>(int)$issue->getId(), 'journalId'=>(int)$issue->getData('journalId'), 'published'=>(bool)$issue->getData('published')], (int)$context->getId())
            || !Visibility::article($article, $pub, $sec, (int)$context->getId(), (int)$issue->getId())) return $this->output(['error' => 'Not available'], 404);

        $subscriptionRequired = (new IssueAction())->subscriptionRequired($issue, $context);
        $galleys = Repo::galley()->getCollector()->filterByPublicationIds([(int)$publication->getId()])->getMany();
        foreach ($galleys as $galley) {
            if ($galley->getData('urlRemote')) continue;
            $file = Repo::submissionFile()->get((int)$galley->getData('submissionFileId'));
            $access = [
                'articleVisible'=>true, 'issuePublished'=>true, 'currentPublication'=>true,
                'restrictArticleAccess'=>(bool)$context->getData('restrictArticleAccess'),
                'subscriptionRequired'=>$subscriptionRequired,
                'articleOpen'=>(int)$publication->getData('accessStatus') === Submission::ARTICLE_ACCESS_OPEN,
                'localFile'=>(bool)$file, 'mime'=>$file?->getData('mimetype'),
            ];
            if (!Visibility::anonymousPdf($access)) continue;
            $url = $this->getRequest()->getDispatcher()->url($this->getRequest(), Application::ROUTE_PAGE, $context->getPath(), 'article', 'view', [$submission->getBestId(), $galley->getBestGalleyId()], urlLocaleForPage: '');
            return $this->output(['contract'=>'public-publications-v2', 'available'=>true, 'viewerUrl'=>$url, 'articleUrl'=>$this->readerUrl('article', $submission->getBestId())]);
        }
        return $this->output(['error' => 'Not available'], 404);
    }

    public function detail(Request $request)
    {
        $id = $this->integer($this->getParameter('issueId'), 1, 999999999);
        $issue = $id ? Repo::issue()->get($id) : null;
        $dto = $issue ? $this->issueDto($issue) : null;
        if (!$dto) return $this->output(['error' => 'Not available'], 404);
        $contextId = (int) $this->getRequest()->getContext()->getId();
        $collector = Repo::submission()->getCollector()->filterByContextIds([$contextId])->filterByIssueIds([$id])->filterByStatus([3]);
        // Never silently truncate a TOC: an oversized issue requires a future paged contract.
        if ($collector->getCount() > 200) return $this->output(['error' => 'Projection article limit'], 413);
        $dto['articles'] = []; $sections = [];
        foreach ($collector->limit(200)->getMany() as $s) {
            $p = $s->getCurrentPublication();
            if (!$p) continue;
            $section = Repo::section()->get((int) $p->getData('sectionId'));
            if (!$section) continue;
            $a = ['id' => (int) $s->getId(), 'contextId' => (int) $s->getData('contextId'), 'status' => (int) $s->getData('status'), 'currentPublicationId' => (int) $s->getData('currentPublicationId')];
            $pub = ['id' => (int) $p->getId()];
            foreach (['submissionId', 'status', 'issueId', 'sectionId'] as $key) $pub[$key] = (int) $p->getData($key);
            $sec = ['id' => (int) $section->getId(), 'contextId' => (int) $section->getData('contextId')];
            if (!Visibility::article($a, $pub, $sec, $contextId, $id)) continue;
            $sec['title'] = $section->getData('hideTitle') ? [] : $section->getData('title');
            $sec['abbrev'] = $section->getData('hideTitle') ? [] : $section->getData('abbrev');
            $sections[$sec['id']] = $sec;
            $pub['title'] = $this->mapLocalized($p->getFullTitles());
            foreach (['datePublished', 'pages', 'locale'] as $key) $pub[$key] = $p->getData($key);
            // Short public display only, never author objects/emails/affiliations.
            $pub['authorsStringIncludeInBrowse'] = $section->getData('hideAuthor') ? '' : $p->getAuthorString(new \ArrayIterator([]), true);
            $pub['urlPublished'] = $this->readerUrl('article', $s->getBestId());

            // P2: add structured authors with ORCID verification flag
            // Structured author entities are not exposed by the installed publication API.
            // Keep the field additive and empty rather than querying private author records.
            $pub['authors'] = [];

            $pub['abstract'] = $this->mapLocalized($p->getData('abstract'));
            $pub['keywords'] = $this->mapKeywords($p->getData('keywords') ?? []);

            // P2: add DOI and identifiers
            $pub['identifiers'] = $this->mapIdentifiers($p);

            // P2: add license URL if valid
            $licenseUrl = method_exists($p, 'getLicenseUrl') ? $p->getLicenseUrl() : null;
            if ($this->isValidLicenseUrl($licenseUrl)) {
                $pub['license'] = ['url' => $licenseUrl];
            }

            $cover = $p->getData('coverImage');
            if (is_array($cover)) {
                $coverUrl = [];
                foreach ($cover as $loc => $data) {
                    $file = is_array($data) ? ($data['uploadName'] ?? null) : (is_string($data) ? $data : null);
                    if (is_string($file) && preg_match('/^[a-zA-Z0-9._-]+\.(jpe?g|png|webp)$/i', $file)) {
                        $coverUrl[$loc] = $this->getRequest()->getBaseUrl() . '/public/journals/' . $contextId . '/' . $file;
                    }
                }
                if (!empty($coverUrl)) $pub['coverUrl'] = $coverUrl;
            }
            $a['publications'] = [$pub];
            $dto['articles'][] = $a;
        }
        // Re-read visibility at response time; no cross-request cache.
        $fresh = Repo::issue()->get($id);
        if (!$fresh || !$this->issueDto($fresh)) return $this->output(['error' => 'Not available'], 404);
        $dto['sections'] = array_values($sections);
        $dto['contract'] = 'public-publications-v1';
        return $this->output($dto);
    }
}
