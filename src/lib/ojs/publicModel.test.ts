import test from "node:test";
import assert from "node:assert/strict";
import {
  mapArticles,
  mapIssue,
  isValidOrcidUri,
  isValidDoiUrl,
  isValidIssn,
  isValidLicenseUrl,
  normalizeDoi,
} from "./publicModel";
import { safePublicUrl, safeCoverUrl } from "./multiJournal";

const publication = {
  id: 11,
  submissionId: 1,
  status: 3,
  datePublished: "2026-01-01",
  urlPublished: "http://localhost/ojs/index.php/sample/article/view/custom",
  title: { en: "Synthetic article" },
  sectionId: 1,
};
const submission = {
  id: 1,
  contextId: 7,
  currentPublicationId: 11,
  status: 3,
  publications: [publication],
};
const section = { id: 1, contextId: 7, title: { en: "Articles" } };
const issue = {
  id: 2,
  journalId: 7,
  published: true,
  articles: [submission],
  sections: [section],
};

test("only exact current published publication in issue context is projected", () => {
  assert.equal(mapArticles(issue, "sample").length, 1);
  for (const patch of [
    { status: 1 },
    { contextId: 9 },
    { currentPublicationId: 12 },
    { publications: [{ ...publication, submissionId: 9 }] },
    { publications: [{ ...publication, status: 1 }] },
  ]) {
    assert.deepEqual(
      mapArticles(
        { ...issue, articles: [{ ...submission, ...patch }] },
        "sample",
      ),
      [],
    );
  }
  assert.equal(mapIssue({ ...issue, published: false }, "sample"), null);
  assert.deepEqual(mapArticles({ ...issue, published: false }, "sample"), []);
});

test("projection excludes privileged data and does not invent current issue or PDF", () => {
  const article = mapArticles(
    {
      ...issue,
      articles: [
        {
          ...submission,
          apiKey: "synthetic-secret",
          workflowUrl: "private",
          publications: [
            { ...publication, galleys: [{ label: "PDF", isApproved: false }] },
          ],
        },
      ],
    },
    "sample",
  )[0];
  assert.equal("apiKey" in article, false);
  assert.equal("workflowUrl" in article, false);
  assert.deepEqual(article.galleys, []);
  assert.equal(mapIssue(issue, "sample")?.current, false);
});

test("public links reject other contexts, workflows, query strings and credentials", () => {
  process.env.OJS_BASE_URL = "http://localhost/ojs/index.php";
  process.env.OJS_PUBLIC_BASE_URL = "https://journals.example/index.php";
  assert.equal(
    safePublicUrl("sample", publication.urlPublished),
    "https://journals.example/index.php/sample/article/view/custom",
  );
  for (const path of [
    "other/article/view/1",
    "sample/workflow/access/1",
    "sample/article/view/1?token=secret",
    "sample/article/view/1#secret",
    "sample/article/view/../workflow",
  ]) {
    assert.equal(
      safePublicUrl("sample", `http://localhost/ojs/index.php/${path}`),
      "",
    );
  }
  assert.equal(
    safePublicUrl(
      "sample",
      "http://user:pass@localhost/ojs/index.php/sample/article/view/1",
    ),
    "",
  );
});

test("cover URLs validate safe file formats and reject path traversal or foreign origins", () => {
  process.env.OJS_BASE_URL = "http://localhost/ojs/index.php";
  assert.equal(
    safeCoverUrl("http://localhost/ojs/public/journals/1/cover_vi.jpg"),
    "http://localhost/ojs/public/journals/1/cover_vi.jpg",
  );
  assert.equal(
    safeCoverUrl("http://localhost/ojs/public/journals/2/cover.png"),
    "http://localhost/ojs/public/journals/2/cover.png",
  );
  assert.equal(
    safeCoverUrl("http://localhost/ojs/public/journals/2/cover.webp"),
    "http://localhost/ojs/public/journals/2/cover.webp",
  );
  for (const bad of [
    "http://localhost/ojs/public/journals/1/shell.php",
    "http://localhost/ojs/public/journals/1/../secret.jpg",
    "http://localhost/ojs/public/journals/1/cover.jpg?query=1",
    "http://foreign.com/ojs/public/journals/1/cover.jpg",
    "http://user:pass@localhost/ojs/public/journals/1/cover.jpg",
  ]) {
    assert.equal(safeCoverUrl(bad), "");
  }
});

test("P2: ORCID URI validation", () => {
  assert.equal(isValidOrcidUri("https://orcid.org/0000-0002-1825-0097"), true);
  assert.equal(isValidOrcidUri("https://orcid.org/0000-0002-1694-233X"), true);
  for (const bad of [
    "0000-0002-1825-0097",
    "http://orcid.org/0000-0002-1825-0097",
    "https://orcid.org/0000-0002-1825-0098",
    "https://orcid.org/not-an-id",
  ]) {
    assert.equal(isValidOrcidUri(bad), false);
  }
});

test("P2: DOI URL validation", () => {
  assert.equal(isValidDoiUrl("https://doi.org/10.1234/example"), true);
  assert.equal(isValidDoiUrl("https://doi.org/10.1145/3458817.3476207"), true);
  assert.equal(normalizeDoi("doi:10.1234/Example"), "10.1234/Example");
  assert.equal(
    normalizeDoi("https://doi.org/10.1234/example"),
    "10.1234/example",
  );
  for (const bad of [
    "10.1234/example",
    "http://doi.org/10.1234/example",
    "https://doi.org/",
    "ftp://doi.org/10.1234/example",
  ])
    assert.equal(isValidDoiUrl(bad), false);
  for (const bad of [
    "https://doi.org/10.1234/a?token=x",
    "10.12/x",
    "javascript:alert(1)",
  ])
    assert.equal(normalizeDoi(bad), undefined);
});

test("P2: ISSN validation", () => {
  assert.equal(isValidIssn("0317-8471"), true);
  assert.equal(isValidIssn("2434-561X"), true);
  assert.equal(isValidIssn("03178471"), true);
  for (const bad of [
    "1234-5678",
    "123-456",
    "1234-56789",
    "1234-567a",
    "not-issn",
  ]) {
    assert.equal(isValidIssn(bad), false);
  }
});

test("P2: License URL validation", () => {
  assert.equal(
    isValidLicenseUrl("https://creativecommons.org/licenses/by-nc/4.0/"),
    true,
  );
  assert.equal(isValidLicenseUrl("http://example.org/license"), true);
  for (const bad of [
    "creativecommons.org/licenses/by-nc/4.0/",
    "ftp://example.org/license",
    "https://user:pass@example.org/license",
    "javascript:alert(1)",
  ]) {
    assert.equal(isValidLicenseUrl(bad), false);
  }
});

test("P2: Structured authors preserve valid ORCID without claiming verification", () => {
  const pub = {
    authors: [
      {
        fullName: "Alice Smith",
        givenName: "Alice",
        familyName: "Smith",
        orcid: "https://orcid.org/0000-0002-1825-0097",
      },
      {
        fullName: "Bob Jones",
        givenName: "Bob",
        familyName: "Jones",
        affiliations: [{ name: "University" }],
      },
      { fullName: "Carol Brown" },
    ],
  };
  const article = mapArticles(
    {
      ...issue,
      articles: [{ ...submission, publications: [{ ...publication, ...pub }] }],
    },
    "sample",
  )[0];
  assert.equal(article.authors.length, 3);
  assert.equal(article.authors[0].displayName, "Alice Smith");
  assert.equal(
    article.authors[0].orcid,
    "https://orcid.org/0000-0002-1825-0097",
  );
  assert.equal("orcidVerified" in article.authors[0], false);
  assert.equal(article.authors[1].affiliations?.[0], "University");
  assert.equal(article.authors[2].givenName, undefined);
});

test("P2: Keywords by locale", () => {
  const pub = {
    keywords: {
      en: "machine learning, AI, NLP",
      vi: "học máy, trí tuệ nhân tạo",
    },
  };
  const article = mapArticles(
    {
      ...issue,
      articles: [{ ...submission, publications: [{ ...publication, ...pub }] }],
    },
    "sample",
  )[0];
  assert.deepEqual(article.keywords.en, ["machine learning, AI, NLP"]);
  assert.deepEqual(article.keywords.vi, ["học máy, trí tuệ nhân tạo"]);
});

test("P2: Issue-level ISSN and DOI", () => {
  const issueData = {
    ...issue,
    printIssn: "0317-8471",
    onlineIssn: "2434-561X",
    doi: "https://doi.org/10.1234/issue-example",
  };
  const iss = mapIssue(issueData, "sample");
  assert.equal(iss?.issn?.print, "0317-8471");
  assert.equal(iss?.issn?.online, "2434-561X");
  assert.equal(iss?.doi, "https://doi.org/10.1234/issue-example");
});

test("P2: License URL mapping", () => {
  const pub = { licenseUrl: "https://creativecommons.org/licenses/by-nc/4.0/" };
  const article = mapArticles(
    {
      ...issue,
      articles: [{ ...submission, publications: [{ ...publication, ...pub }] }],
    },
    "sample",
  )[0];
  assert.equal(
    article.license?.url,
    "https://creativecommons.org/licenses/by-nc/4.0/",
  );
});

test("P2: Identifiers extraction from DOI", () => {
  const pub = { doi: "https://doi.org/10.1234/example-123" };
  const article = mapArticles(
    {
      ...issue,
      articles: [{ ...submission, publications: [{ ...publication, ...pub }] }],
    },
    "sample",
  )[0];
  assert.equal(article.identifiers.length, 1);
  assert.equal(article.identifiers[0].type, "doi");
  assert.equal(article.identifiers[0].value, "10.1234/example-123");
});
