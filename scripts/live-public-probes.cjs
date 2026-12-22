const base = "http://localhost/ojs/index.php";
const journals = ["tapchi1", "tapchi2"];
async function get(path) {
  const r = await fetch(base + path, {
    redirect: "manual",
    headers: { Accept: "application/json" },
  });
  const text = await r.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, json, text };
}
let failures = 0;
(async () => {
  for (const journal of journals) {
    const list = await get(
      `/${journal}/api/v1/publicPublications/issues?count=1&offset=0`,
    );
    const ok =
      list.status === 200 &&
      list.json?.contract === "public-publications-v1" &&
      Number.isSafeInteger(list.json?.itemsMax) &&
      Array.isArray(list.json?.items) &&
      list.json.items.length <= 1;
    console.log(
      journal,
      "list",
      list.status,
      ok ? "PASS" : "FAIL",
      `itemsMax=${list.json?.itemsMax}`,
    );
    if (!ok) failures++;
    const malformed = await get(
      `/${journal}/api/v1/publicPublications/issues/abc`,
    );
    console.log(
      journal,
      "malformed",
      malformed.status,
      malformed.status === 404 ? "PASS" : "FAIL",
    );
    if (malformed.status !== 404) failures++;
    const pagination = await get(
      `/${journal}/api/v1/publicPublications/issues?count=101&offset=0`,
    );
    console.log(
      journal,
      "pagination",
      pagination.status,
      pagination.status === 400 ? "PASS" : "FAIL",
    );
    if (pagination.status !== 400) failures++;
    const oai = await fetch(`${base}/${journal}/oai?verb=Identify`, {
      redirect: "manual",
    });
    console.log(
      journal,
      "OAI Identify",
      oai.status,
      [200, 302].includes(oai.status) ? "PASS" : "FAIL",
    );
    if (![200, 302].includes(oai.status)) failures++;
    if (list.json?.items?.[0]) {
      const id = list.json.items[0].id;
      const detail = await get(
        `/${journal}/api/v1/publicPublications/issues/${id}`,
      );
      const d = detail.json;
      const articles = Array.isArray(d?.articles) ? d.articles : [];
      const bounded =
        detail.status === 200 &&
        d?.contract === "public-publications-v1" &&
        d?.journalId === list.json.items[0].journalId &&
        articles.length <= 200 &&
        articles.every(
          (a) =>
            a.contextId === d.journalId &&
            a.status === 3 &&
            a.publications?.length === 1 &&
            a.publications[0].id === a.currentPublicationId &&
            a.publications[0].status === 3 &&
            a.publications[0].issueId === d.id,
        );
      console.log(
        journal,
        "detail",
        detail.status,
        bounded ? "PASS" : "FAIL",
        `articles=${articles.length}`,
      );
      if (!bounded) failures++;
      const other = journals.find((x) => x !== journal);
      if (other) {
        const isolation = await get(
          `/${other}/api/v1/publicPublications/issues/${id}`,
        );
        const isolated =
          isolation.status === 404 || isolation.json?.journalId !== d.journalId;
        console.log(
          `${other}<-${journal}`,
          "isolation",
          isolation.status,
          isolated ? "PASS" : "FAIL",
        );
        if (!isolated) failures++;
      }
    }
  }
  process.exitCode = failures ? 1 : 0;
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
