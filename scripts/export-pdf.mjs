import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
mkdirSync("out", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: "print" });
  await page.goto(pathToFileURL(resolve("fnf/index.html")).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    if ([...document.fonts].some((f) => f.status !== "loaded"))
      throw Error("Font load failed");
  });
  const layout = await page.locator("article").evaluateAll((nodes) =>
    nodes.map((a) => {
      const rect = (e) => e.getBoundingClientRect();
      const bottom = (e) => rect(e).bottom;
      const blocks = [...a.querySelectorAll("section>*")];
      return {
        page: a.id,
        margin: Math.round(bottom(a) - bottom(a.lastElementChild)),
        blank: Math.round(
          (100 * (bottom(a) - bottom(blocks.at(-1)))) / rect(a).height,
        ),
        overflow: [...a.querySelectorAll("td,th,li,p,pre,h1")]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.textContent),
        long: [...a.querySelectorAll("li")]
          .filter(
            (e) =>
              rect(e).height > 2.1 * parseFloat(getComputedStyle(e).lineHeight),
          )
          .map((e) => e.textContent),
        overlap: blocks.some(
          (b, i) => i && rect(b).top < bottom(blocks[i - 1]) - 0.5,
        ),
      };
    }),
  );
  console.log(layout);
  writeFileSync("out/layout.json", JSON.stringify(layout));
  await page.pdf({
    path: "out/FnF-LeeChaewon-v2.pdf",
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  });
} finally {
  await browser.close();
}
execFileSync("python3", ["scripts/metadata.py", "out/FnF-LeeChaewon-v2.pdf"]);
