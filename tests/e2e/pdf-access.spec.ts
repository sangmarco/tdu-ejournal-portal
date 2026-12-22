import { expect, test } from "@playwright/test";

const article = (locale: string) => `/${locale}/journals/tapchi1/articles/1`;
const viewer =
  "http://localhost/ojs/index.php/tapchi1/article/view/tapchi1/pdf";
const landing = "http://localhost/ojs/index.php/tapchi1/article/view/tapchi1";

test("natural live article hides PDF when OJS proves no anonymous entitlement", async ({
  page,
}) => {
  await page.goto(article("vi"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "PDF" })).toHaveCount(0);
});

test("unavailable BFF response remains fail-closed", async ({ page }) => {
  await page.route("**/api/pdf-access/tapchi1/1", (route) =>
    route.fulfill({
      status: 404,
      contentType: "application/json",
      headers: { "cache-control": "no-store" },
      body: '{"available":false}',
    }),
  );
  await page.goto(article("en"));
  await expect(page.getByRole("button", { name: "PDF" })).toHaveCount(0);
});

test("allowed discovery rechecks on click and opens validated OJS viewer", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/pdf-access/tapchi1/1", (route) => {
    calls++;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "cache-control": "no-store" },
      body: JSON.stringify({
        available: true,
        viewerUrl: viewer,
        articleUrl: landing,
      }),
    });
  });
  await page.goto(article("vi"));
  const button = page.getByRole("button", { name: "PDF" });
  await expect(button).toBeVisible();
  const [popup] = await Promise.all([
    page.waitForEvent("popup"),
    button.click(),
  ]);
  await expect.poll(() => calls).toBeGreaterThanOrEqual(2);
  expect(popup.url()).toMatch(
    /^http:\/\/localhost\/ojs\/index\.php\/tapchi1\/(?:vi|en)\/article\/view\/tapchi1\/pdf$/,
  );
  await popup.close();
});

test("stale entitlement shows localized denial and OJS landing link", async ({
  page,
}, testInfo) => {
  let clicked = false;
  await page.route("**/api/pdf-access/tapchi1/1", (route) =>
    clicked
      ? route.fulfill({
          status: 404,
          contentType: "application/json",
          body: '{"available":false}',
        })
      : route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            available: true,
            viewerUrl: viewer,
            articleUrl: landing,
          }),
        }),
  );
  const locale = testInfo.project.name.includes("en") ? "en" : "vi";
  await page.goto(article(locale));
  const button = page.getByRole("button", { name: "PDF" });
  await expect(button).toBeVisible();
  clicked = true;
  await button.click();
  const message =
    locale === "vi"
      ? "PDF hiện không khả dụng cho truy cập công khai."
      : "The PDF is no longer available for public access.";
  const linkName = locale === "vi" ? "Xem bài trên OJS" : "View article on OJS";
  await expect(page.locator('p[role="alert"]')).toContainText(message);
  await expect(page.getByRole("link", { name: linkName })).toHaveAttribute(
    "href",
    landing,
  );
});
