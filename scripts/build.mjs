import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArrowUpRight, Mail, Printer } from "lucide-react";
import { diagrams } from "./diagrams.mjs";
const source = fs.readFileSync("docs/fnf-portfolio-copy.md", "utf8");
const links = [
  ...source.matchAll(/^\| `([CP]\w+)` .*?\[([^\]]+)\]\(([^)]+)\)/gm),
];
const icon = (c) =>
  renderToStaticMarkup(createElement(c, { size: 14, "aria-hidden": true }));
const link = ([, key, label, url]) =>
  `<a href="${url}">${label}${icon(key === "C1" ? Mail : ArrowUpRight)}</a>`;
const inline = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replace(
      /`([^`]+)`/g,
      (_, code) => "<code>" + code.replaceAll("/", "<wbr>/") + "</code>",
    )
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
const jump = (n) => `<a href="#p${Number(n)}">${n}</a>`;
function block(s, n, i) {
  const lines = s.split("\n");
  if (s.startsWith("|")) {
    const row = (r, t) =>
      "<tr>" +
      r
        .split("|")
        .slice(1, -1)
        .map((x) => {
          let v = inline(x.trim());
          if (n === 1) v = v.replace(/0[2-5]/g, jump);
          return `<${t}>${v}</${t}>`;
        })
        .join("") +
      "</tr>";
    return `<table data-slot="table"><thead>${row(lines[0], "th")}</thead><tbody>${lines
      .slice(2)
      .map((r) => row(r, "td"))
      .join("")}</tbody></table>`;
  }
  if (s.startsWith("~~~"))
    return "<pre>" + lines.slice(1, -1).join("\n") + "</pre>";
  if (s.startsWith("- "))
    return (
      "<ul>" +
      lines.map((l) => "<li>" + inline(l.slice(2)) + "</li>").join("") +
      "</ul>"
    );
  if (s.startsWith("# ")) return "<h1>" + inline(s.slice(2)) + "</h1>";
  if (s.startsWith("#### ") || (/^\*\*[^*]+\*\*$/.test(s) && n !== 1))
    return (
      "<h2>" + inline(s.replace(/^#### /, "").replaceAll("**", "")) + "</h2>"
    );
  let value = inline(s);
  if (n === 1 && i === 7) value = value.replace(/0[678]/g, jump);
  const cls =
    n === 1 && i === 2
      ? "hero"
      : n === 3 && i === 12
        ? "note"
        : s.startsWith("**결과") || (n === 8 && i >= 8) || (n === 1 && i === 4)
          ? "result"
          : i === 2 && [2, 4, 5, 7].includes(n)
            ? "stack"
            : i === 1 && [1, 2, 4, 5, 8].includes(n)
              ? "meta"
              : "";
  if (cls === "hero") value = value.replace(", ", ",<br>");
  return `<p class="${cls}">${value}</p>`;
}
const after = [[], [], [4], [4], [5], [4], [4, 9], [4, 8], [9]];
// Place links next to the evidence rather than repeating them in the footer.
const sources = {
  2: { 5: "a", 7: "b", 8: "c" },
  3: { 5: "abc", 8: "e", 10: "d" },
  4: { 5: "b", 9: "c", 11: "a" },
  5: { 4: "a", 6: "bd", 7: "c" },
  6: { 6: "abc" },
  7: { 5: "ab", 9: "cd", 11: "ef" },
};
function evidence(n, i) {
  const keys = sources[n]?.[i];
  if (!keys) return "";
  return (
    "<nav>" +
    [...keys]
      .map((key) => link(links.find((l) => l[1] === "P" + n + key)))
      .join("") +
    "</nav>"
  );
}
const pages = source
  .split(/^## 0(?=\d \/ 08)/m)
  .slice(1)
  .map((chunk, k) => {
    const n = k + 1,
      title = chunk.split("\n")[0].split(" · ")[1];
    const svg = diagrams(n);
    let body = chunk
      .split("### 인쇄 원고")[1]
      .split("### 제작 명세")[0]
      .trim()
      .split("\n\n")
      .map(
        (s, i) =>
          block(s, n, i) +
          (after[n].includes(i) ? svg.shift() : "") +
          evidence(n, i),
      )
      .join("\n");
    if (n === 1)
      body =
        '<div class="identity">' +
        body
          .replace("</p>", "</p></div>")
          .replace('<p class="hero">', '<div class="lead"><p class="hero">')
          .replace('<p class="result">', '</div><p class="result">');
    const contact = (item) => {
      const [, key, label, url] = item;
      if (![1,8].includes(n) || key === "C1") return link(item);
      return `<a href="${url}">${label} · <code>${url.replace("https://", "").replace(/\/$/, "")}</code></a>`;
    };
    const refs = links
      .filter((l) => n === 1 && ["C3","C4"].includes(l[1]))
      .map(contact)
      .join("");
    return `<article id="p${n}"><header><b>${title}</b><span>F&amp;F 디지털본부</span></header>
 <section>${body}</section>
${refs ? "<nav>" + refs + "</nav>" : ""}
 <footer>이채원 ${links
   .slice(0, n === 8 ? 4 : 2)
   .map(contact)
   .join("")}<a href="#p1">0${n} / 08</a></footer></article>`;
  });
if (pages.length !== 8 || links.length !== 28)
  throw Error("Check manuscript structure");
fs.writeFileSync(
  "fnf/index.html",
  `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>이채원 | F&amp;F 디지털본부 백엔드 포트폴리오 v2</title><meta name="author" content="이채원"><link rel="stylesheet" href="page.css"></head>
<body><button onclick="window.print()">${icon(Printer)} PDF 인쇄</button><main>${pages.join("\n")}</main></body></html>`,
);
