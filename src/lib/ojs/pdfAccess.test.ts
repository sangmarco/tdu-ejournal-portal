import test from "node:test";
import assert from "node:assert/strict";
import { safeGalleyUrl } from "./multiJournal";

process.env.OJS_BASE_URL = "http://localhost/ojs/index.php";
process.env.OJS_PUBLIC_BASE_URL = "http://localhost/ojs/index.php";
test("accepts only same-origin OJS article viewer URLs", () => {
  assert.equal(
    safeGalleyUrl(
      "tapchi1",
      "http://localhost/ojs/index.php/tapchi1/article/view/a/pdf",
    ),
    "http://localhost/ojs/index.php/tapchi1/article/view/a/pdf",
  );
  assert.equal(
    safeGalleyUrl("tapchi1", "http://evil.test/tapchi1/article/view/a/pdf"),
    "",
  );
  assert.equal(
    safeGalleyUrl(
      "tapchi1",
      "http://localhost/ojs/index.php/tapchi2/article/view/a/pdf",
    ),
    "",
  );
  assert.equal(
    safeGalleyUrl(
      "tapchi1",
      "http://localhost/ojs/index.php/tapchi1/article/download/a/pdf",
    ),
    "",
  );
  assert.equal(
    safeGalleyUrl(
      "tapchi1",
      "http://localhost/ojs/index.php/tapchi2/article/view/a/pdf",
    ),
    "",
  );
  assert.equal(
    safeGalleyUrl(
      "tapchi1",
      "http://localhost/ojs/index.php/tapchi1/article/view/a/pdf?token=x",
    ),
    "",
  );
});
