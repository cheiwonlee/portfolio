# F&F 지원용 포트폴리오

`fnf/index.html`은 브라우저에서 바로 열 수 있는 정적 문서입니다. 루트의 금융권 사이트와 독립적으로 동작합니다. 인쇄 버튼을 쓰면 용지 A4, 배율 100%, 여백 없음, 머리글·바닥글 끄기를 선택합니다. 동일한 결과를 재현하려면 아래 자동 출력을 권장합니다.

## 자동 출력

Node.js 22 이상, Python 3.10 이상, Poppler의 pdftotext와 pdffonts를 사용합니다. 저장소 루트에서 실행합니다.

```sh
npm ci
npx playwright install chromium
python3 -m pip install PyMuPDF
npm run pdf
```

이미 설치한 Chromium은 CHROME_PATH 환경변수로 지정할 수 있습니다. out 폴더에 FnF-LeeChaewon-v2.pdf, 쪽별 PNG, 인쇄 영역 측정값, FnF-QA-v2.md를 생성합니다. scripts/metadata.py가 출력 직후 제목·작성자·주제·키워드를 기록합니다. 원고와 다른 문구, 링크 누락, 글꼴 포함 실패, 잘림 위험이 있으면 종료 코드 1을 반환합니다. 웹 주소 응답 여부와 PNG 육안 검수는 별도로 확인합니다.

## 편집

- docs/fnf-portfolio-copy.md에서 인쇄 원고와 링크 대장을 읽습니다. 순서가 바뀌면 scripts/build.mjs의 도식 위치와 근거 링크 위치, 제목 스타일도 함께 검토합니다.
- scripts/diagrams.mjs와 fnf/page.css에서 SVG와 인쇄 레이아웃을 관리합니다. npm run build로 정적 HTML을 재생성합니다.
- fnf/fonts에는 Pretendard 가변 글꼴의 문서용 부분집합과 JetBrains Mono Latin 500이 있습니다. 한글을 추가할 때는 새 문자도 포함하도록 부분집합을 갱신합니다.

```sh
python3 -m pip install fonttools brotli
cat docs/fnf-portfolio-copy.md scripts/diagrams.mjs scripts/build.mjs > /tmp/fnf-glyphs.txt
pyftsubset node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2 --text-file=/tmp/fnf-glyphs.txt --flavor=woff2 --output-file=fnf/fonts/body.woff2
npm run pdf
node "$TASTE_SKILL/scripts/look.mjs" fnf/index.html --kind portfolio --full
```

TASTE_SKILL은 공식 taste-skill 폴더의 경로입니다. 검수 이미지와 보고서는 .taste-skill/look 아래에 저장됩니다.
