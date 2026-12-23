import { expect, test, type Page } from "@playwright/test";

const allowedJournals = new Set(["tapchi1", "tapchi2"]);

async function expectHealthyPage(page: Page, path: string) {
  const errors: string[] = [];
  let expectedPdfDenials = 0;
  const onConsole = (message: { type(): string; text(): string }) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  };
  const onPageError = (error: Error) => errors.push(`page: ${error.message}`);
  const onResponse = (response: { status(): number; url(): string }) => {
    if (
      response.status() === 404 &&
      new URL(response.url()).pathname.startsWith("/api/pdf-access/")
    )
      expectedPdfDenials += 1;
  };
  page.on("console", onConsole);
  page.on("pageerror", onPageError);
  page.on("response", onResponse);
  const response = await page.goto(path, { waitUntil: "domcontentloaded" });
  expect(response?.status(), path).toBe(200);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth + 1,
    ),
    `${path} has horizontal overflow`,
  ).toBe(true);
  await page.waitForTimeout(100);
  const unexpectedErrors = errors.filter((error) => {
    if (
      expectedPdfDenials > 0 &&
      error ===
        "console: Failed to load resource: the server responded with a status of 404 (Not Found)"
    ) {
      expectedPdfDenials -= 1;
      return false;
    }
    return true;
  });
  expect(unexpectedErrors, `${path} emitted browser errors`).toEqual([]);
  page.off("console", onConsole);
  page.off("pageerror", onPageError);
  page.off("response", onResponse);
}

async function liveRoutes(page: Page, locale: "vi" | "en") {
  await expectHealthyPage(page, `/${locale}/journals`);
  const journalHref = await page
    .locator(`a[href^="/${locale}/journals/"]`)
    .first()
    .getAttribute("href");
  expect(journalHref).toBeTruthy();
  const slug = new URL(journalHref!, "http://portal.test").pathname.split(
    "/",
  )[3];
  expect(allowedJournals.has(slug)).toBe(true);

  await expectHealthyPage(page, journalHref!);
  const issueHref = await page
    .locator(`a[href*="/${locale}/journals/${slug}/issues/"]`)
    .first()
    .getAttribute("href");
  const articleHref = await page
    .locator(`a[href*="/${locale}/journals/${slug}/articles/"]`)
    .first()
    .getAttribute("href");
  expect(issueHref).toBeTruthy();
  expect(articleHref).toBeTruthy();
  return {
    journalHref: journalHref!,
    issueHref: issueHref!,
    articleHref: articleHref!,
  };
}

test.describe("read-only public portal", () => {
  for (const locale of ["vi", "en"] as const) {
    test(`${locale}: homepage, journal, issue, article and search`, async ({
      page,
    }) => {
      await expectHealthyPage(page, `/${locale}`);
      const routes = await liveRoutes(page, locale);
      await expectHealthyPage(page, routes.issueHref);
      await expect(
        page
          .locator(`a[href^="/${locale}/journals/"][href*="/articles/"]`)
          .first(),
      ).toBeVisible();
      await expectHealthyPage(page, routes.articleHref);

      const breadcrumb = page.getByRole("navigation", {
        name: locale === "vi" ? "Đường dẫn" : "Breadcrumb",
      });
      await expect(breadcrumb).toBeVisible();
      await expect(breadcrumb.locator("a")).toHaveCount(2);
      await expect(
        page.getByRole("heading", {
          name: locale === "vi" ? "Tóm tắt" : "Abstract",
        }),
      ).toBeVisible();
      const abstractSection = page
        .getByRole("heading", {
          name: locale === "vi" ? "Tóm tắt" : "Abstract",
        })
        .locator("..");
      await expect(abstractSection.locator("p").first()).not.toContainText(
        /<\/?(?:p|script|style|div)\b/i,
      );

      await page
        .getByRole("button", {
          name:
            locale === "vi"
              ? "Thêm các định dạng trích dẫn"
              : "More citation formats",
        })
        .click();
      const tabs = page.getByRole("tab");
      await expect(tabs).toHaveCount(3);
      for (const name of ["BIBTEX", "RIS", "APA"]) {
        await tabs.getByText(name, { exact: true }).click();
        await expect(tabs.getByText(name, { exact: true })).toHaveAttribute(
          "aria-selected",
          "true",
        );
      }
      await expect(
        page.getByRole("button", {
          name:
            locale === "vi" ? "Sao chép liên kết bài báo" : "Copy article link",
        }),
      ).toBeEnabled();
      await expect(
        page.getByRole("link", {
          name:
            locale === "vi"
              ? "Gửi bài viết qua email"
              : "Share article via email",
        }),
      ).toHaveAttribute("href", /^mailto:/);

      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(canonical).toBe(
        new URL(routes.articleHref, test.info().project.use.baseURL as string)
          .href,
      );
      const jsonLd = JSON.parse(
        (await page
          .locator('script[type="application/ld+json"]')
          .textContent()) || "null",
      );
      expect(jsonLd["@type"]).toBe("ScholarlyArticle");
      expect(jsonLd.url).toBe(canonical);
      expect(new URL(jsonLd.url).origin).toBe(
        new URL(test.info().project.use.baseURL as string).origin,
      );

      await expect(
        page.locator('a[href$=".pdf"], a[href*="/galley/"]'),
      ).toHaveCount(0);
      for (const optional of ["doi", "license", "author"]) {
        if (jsonLd[optional] !== undefined)
          expect(jsonLd[optional]).toBeTruthy();
      }

      await expectHealthyPage(page, `/${locale}/search`);
      await expect(page.getByRole("searchbox")).toBeVisible();

      await expectHealthyPage(page, `/${locale}/templates`);
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: locale === "vi" ? "Biểu mẫu" : "Templates",
        }),
      ).toBeVisible();
    });
  }

  test("journal and breadcrumb links navigate within the portal", async ({
    page,
  }) => {
    const { articleHref, journalHref, issueHref } = await liveRoutes(
      page,
      "vi",
    );
    await page.goto(articleHref);
    const breadcrumb = page.getByRole("navigation", { name: "Đường dẫn" });
    await breadcrumb.locator(`a[href="${journalHref}"]`).click();
    await expect(page).toHaveURL(
      new RegExp(`${journalHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`),
    );
    await page.goto(articleHref);
    await breadcrumb.locator(`a[href="${issueHref}"]`).click();
    await expect(page).toHaveURL(
      new RegExp(`${issueHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`),
    );
  });

  for (const path of [
    "/vi/journals/tapchi1/articles/abc",
    "/vi/journals/tapchi1/articles/0",
    "/vi/journals/tapchi1/articles/999999999",
    "/vi/journals/not-approved/articles/1",
  ]) {
    test(`404: ${path}`, async ({ page }) => {
      const response = await page.goto(path);
      // Next may stream the not-found boundary after committing a 200 response.
      if (response?.status() !== 404) {
        await expect(
          page.getByRole("heading", { name: "404", exact: true }),
        ).toBeVisible();
      }
      await expect(
        page.locator('meta[name="robots"][content*="noindex"]').first(),
      ).toBeAttached();
      await expect(page.locator("body")).not.toContainText(
        /currentPublicationId|submissionId|workflow/i,
      );
    });
  }
});
