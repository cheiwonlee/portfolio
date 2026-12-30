"""Check the rendered PDF against the approved manuscript and link register."""
from pathlib import Path
import fitz, json, re, subprocess, hashlib

out = Path("out")
pdf = out / "FnF-LeeChaewon-v2.pdf"
doc = fitz.open(pdf)
source = Path("docs/fnf-portfolio-copy.md").read_text()
body, register = source.split("## 클릭 링크")
destinations = dict(re.findall(r"^\| `([PC]\w+)` .*?\]\(([^)]+)\)", register, re.M))
pages = subprocess.check_output(["pdftotext", "-raw", str(pdf), "-"]).decode().split("\f")
fonts = subprocess.check_output(["pdffonts", str(pdf)]).decode()
layout = json.loads((out / "layout.json").read_text())
errors = []
def check(condition, message):
    if not condition:
        errors.append(message)
def clean(s):
    return re.sub(r"\s+", "", s)
check(doc.metadata["author"]=="이채원" and "v2" in doc.metadata["title"], "PDF 메타데이터")
check(len(doc)==len(layout)==8, "페이지 수")
check("Pretendard" in fonts and "JetBrainsMono" in fonts and
      all("yes yes yes" in l for l in fonts.splitlines()[2:]), "글꼴 포함 및 유니코드")
check(len(destinations)==28, "링크 대장")
identifiers = sorted(set(re.findall(r"\b[A-Za-z]\w*_\w+\b", " ".join(re.findall(r"`([^`\n]+)`", body)))))
routes = re.findall(r"`((?:GET|POST) /[^`]+)`",body)
check(len(routes)==7, "API 7개")
for term in identifiers+routes:
    check(clean(term) in clean("".join(pages)),term)
report = ["# 이채원 · F&F 백엔드 포트폴리오 v2 출력 검수", "",
          "PDF SHA-256  `"+hashlib.sha256(pdf.read_bytes()).hexdigest()+"`", "",
          "|쪽|본문 아래 여백¹|원고 대조 단위²|메일·외부 링크|내부 이동|비트맵|",
          "|---|---:|---:|---:|---:|---:|"]
for i,(p,chunk,m) in enumerate(zip(doc,body.split("### 인쇄 원고")[1:],layout),1):
    text = clean(pages[i-1])
    p.get_pixmap(matrix=fitz.Matrix(2,2)).save(out / f"{i:02}.png")
    check(abs(p.rect.width-595)<1 and abs(p.rect.height-842)<1, f"{i} A4")
    check(not p.get_images() and p.get_drawings(), f"{i} 벡터")
    check(not re.search("[�□\x00]",text), f"{i} 글리프")
    check(m["margin"] >= 50 and m["blank"]<30 and not any(m[k] for k in ("overflow","long","overlap")), str(m))
    lines = chunk.split("### 제작 명세")[0].strip().splitlines()
    count = 0
    for line in lines:
        if line.startswith(("~~~","|---")): continue
        for unit in line.split("|"):
            word = clean(re.sub(r"^(?:#+ |- )","", unit).replace("**","").replace("`",""))
            if word:
                check(word in text, f"{i} 원고 {word}")
                count+=1
    if i in (1, 8):
        for k in ("C2", "C3", "C4"):
            check(destinations[k].removeprefix("https://").rstrip("/") in text, f"{i} 인쇄 URL {k}")
    for label in re.findall(r"\[([^\]]+)\]\(https://", register):
        check(clean(label)+"기" not in text, f"{i} 링크 뒤 오인식 {label}")
    links = p.get_links()
    urls = {l["uri"] for l in links if "uri" in l}
    if i in (1,8):
        check("https://lxvxxu.tistory.com/" in urls and "lxvxxu.tistory.com" in text, f"{i} 블로그 소문자 l")
    if i==7:
        check("verifyOtp" in text and "verify0tp" not in text, "7 verifyOtp 대문자 O")
    targets = [l.get("page") for l in links if "uri" not in l]
    expected = {v for k,v in destinations.items() if k.startswith(f"P{i}") or k in ("C1","C2") or
                (k in ("C3","C4") and i==1) or (i==8 and k.startswith("C"))}
    check(urls==expected, f"{i} 링크 {urls^expected}")
    check(sorted(targets)==(list(range(8)) if i==1 else [0]),f"{i} 내부 이동")
    report.append(f"|{i:02}|{m['blank']}%|{count}|{len(urls)}|{len(targets)}|{len(p.get_images())}|")
report += ["","¹ 인쇄 DOM에서 마지막 본문 하단부터 용지 끝까지 측정한 비율로 링크와 푸터 영역도 포함합니다.",
           "² pdftotext -raw로 각 쪽의 문장·표 셀·코드 행을 원고와 대조합니다. 공백과 마크다운 서식은 제외합니다.",
           "", "## 식별자와 API 경로", "", " · ".join("`"+t+"`" for t in identifiers+routes),
           "", "## 검사 결과", "", *errors]
if not errors:
    report.append("통과 · A4 세로 8쪽, Pretendard 및 JetBrains Mono 포함, 한글 원고 및 식별자 일치, 링크 주석과 내부 목적지 일치, 1·8쪽 주소 노출 및 블로그 소문자 l·verifyOtp 대문자 O 확인, 링크 뒤 기 오인식 없음. 표 너비 초과, 블록 겹침, 3줄 이상 불릿, 하단 30% 이상 공백이 없습니다.")
(out/"FnF-QA-v2.md").write_text("\n".join(report)+"\n")
print("\n".join(report))
if errors: raise SystemExit(1)
