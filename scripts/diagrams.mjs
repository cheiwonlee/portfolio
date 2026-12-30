// All coordinates are CSS pixels at the A4 content width.
export function diagrams(page) {
  let list = [],
    s = "";
  const text = (x, y, label, cls = "") =>
    (s +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" class="' +
      cls +
      '">' +
      label +
      "</text>");
  function box(x, y, w, label, kind = "", h = 34) {
    const lines = label.split("|");
    s +=
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="5" class="' +
      kind +
      '"/>';
    if (kind === "end")
      s +=
        '<rect x="' +
        (x + 3) +
        '" y="' +
        (y + 3) +
        '" width="' +
        (w - 6) +
        '" height="' +
        (h - 6) +
        '" rx="3"/>';
    lines.forEach((l, i) =>
      text(
        x + w / 2,
        y + h / 2 + 4 + (i - (lines.length - 1) / 2) * 17,
        l,
        (/[_A-Za-z]/.test(l) ? "mono " : "") + (kind === "key" ? "white" : ""),
      ),
    );
  }
  function arrow(d, label, x, y, dash = false) {
    s +=
      '<path d="M' +
      d +
      '" marker-end="url(#a' +
      page +
      list.length +
      ')" ' +
      (dash ? 'stroke-dasharray="4 3"' : "") +
      "/>";
    if (label) text(x, y, label, "edge");
  }
  function finish(name, height, note = "") {
    list.push(
      '<figure><svg role="img" aria-label="' +
        name +
        '" viewBox="0 0 680 ' +
        height +
        '"><defs><marker id="a' +
        page +
        list.length +
        '" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><polygon points="0 0 6 3 0 6"/></marker></defs>' +
        s +
        "</svg>" +
        (note ? "<figcaption>" + note + "</figcaption>" : "") +
        "</figure>",
    );
    s = "";
  }
  function row(
    y,
    items,
    labels,
    w = 94,
    step = (678 - w) / (items.length - 1),
    x = 1,
  ) {
    items.forEach((item, i) => {
      let a = x + step * i;
      box(a, y, w, item, i === items.length - 1 ? "key" : "");
      if (i)
        arrow(
          a - step + w + " " + (y + 17) + " H" + (a - 2),
          labels[i - 1],
          a - (step - w) / 2,
          y + 10,
        );
    });
  }
  if (page === 2) {
    s += '<rect class="frame" x="189" y="4" width="301" height="165" rx="9"/>';
    text(339, 24, "Spring Boot · 담당", "mono");
    box(2, 64, 108, "사용자 화면|팀", "team", 54);
    box(202, 40, 133, "급여·지출 계산|담당", "", 48);
    box(346, 40, 132, "후보 검증|담당", "", 48);
    box(565, 40, 112, "Spring AI|모델", "", 48);
    box(223, 121, 231, "승인·모의 실행 · 담당", "key");
    box(565, 121, 112, "PostgreSQL");
    arrow("110 76 H187", "분석 시작", 148, 68);
    text(148, 46, "금융 조건 조회", "edge");
    arrow("189 76 V52 H200");
    arrow("268 40 V1 H620 V38", "예산·허용 항목", 536, 16);
    arrow("565 65 H480", "후보 제안", 522, 57);
    arrow("412 88 V103 H112", "검증된 후보", 153, 98);
    arrow("55 118 V138 H221", "선택·승인", 141, 131);
    arrow("454 138 H563", "실행 결과 기록", 510, 131);
    arrow("9 64 V17 H89 V62", "답변 후 진행", 50, 33, true);
    finish("페이데이 분석과 모의 실행", 173);
  }
  if (page === 3) {
    box(1, 36, 114, "서버 예산·한도");
    box(181, 36, 98, "역할별 후보");
    s += '<path class="diamond" d="M338 53L419 12 500 53 419 94Z"/>';
    text(419, 49, "계약·업무");
    text(419, 65, "조건 충족?");
    box(564, 36, 114, "재계산·공개", "key");
    arrow("115 53 H179", "조건 전달", 148, 46);
    arrow("279 53 H336", "제안", 308, 46);
    arrow("500 53 H562", "통과", 532, 46);
    arrow("419 12 V3 H230 V34", "거절·교정", 301, 19, true);
    box(126, 101, 161, "잘못된 후보 공개 차단", "end");
    arrow("367 69 V118 H289", "한도 소진", 328, 112);
    box(567, 101, 108, "사용자 승인");
    arrow("621 70 V99", "비교·선택", 653, 89);
    box(389, 101, 102, "모의 실행", "key");
    arrow("567 118 H493", "승인 후", 529, 111);
    finish(
      "후보 조건 검증과 교정 한도",
      143,
      "준비 단계(<code>PREPARE</code>)에서 배분안(<code>PLAN</code>)·질문(<code>QUESTION</code>)의 의미 검증 실패 시 최초 요청 후 최대 2회 교정",
    );
  }
  if (page === 4) {
    box(1, 57, 119, "cust|PK cust_no", "key", 56);
    box(
      263,
      29,
      180,
      "cust_status_hist|PK hist_id|FK cust_no|valid_from_dtm|valid_to_dtm",
      "",
      107,
    );
    box(491, 1, 187, "acct|PK acct_no|FK cust_no", "", 64);
    box(
      491,
      93,
      187,
      "death_block|PK block_id|FK·UNIQUE cust_no|block_status_cd",
      "",
      78,
    );
    arrow("491 34 H466 V18 H152 V70 H122", "보유 0..N", 314, 15);
    arrow("263 83 H122", "상태 변경 0..N", 193, 75);
    arrow("491 140 H466 V158 H152 V100 H122", "차단 정보 0..1", 315, 153);
    finish("고객과 이력·계좌·차단의 외래 키", 174);
  }
  if (page === 5) {
    row(
      27,
      ["공시·실적 발표", "문장·출처", "임베딩", "ChromaDB"],
      ["분할", "메타데이터 연결", "upsert"],
      108,
      190,
    );
    text(55, 18, "담당");
    s += '<path d="M80 13 H674"/>';
    s += '<rect class="team" x="1" y="107" width="678" height="69" rx="8"/>';
    text(28, 124, "팀");
    row(
      132,
      ["영상", "주장 추출", "근거 검색", "LLM 판정"],
      ["대본 분석", "주장·기업·기간", "검색된 근거"],
      96,
      186,
      13,
    );
    arrow("625 61 V90 H433 V130", "조건 필터·코사인 유사도", 531, 84);
    box(13, 203, 115, "기대 ID");
    box(252, 203, 240, "기대 근거·타사 혼입 검사 · 담당", "key");
    arrow("128 220 H250", "기준", 190, 213);
    arrow("433 166 V201", "검색 ID 대조", 489, 193);
    finish(
      "자료 준비와 서비스 검색, 독립 점검",
      245,
      "점검 스크립트는 단일 기간 결과가 없으면 기업 조건으로 재검색. 여러 분기는 분기당 한 건 조회",
    );
  }
  if (page === 6) {
    const data = [
      [1, 94, "REQUESTED|거래 요청"],
      [178, 147, "PAYMENT_REQUESTED|결제 요청"],
      [409, 88, "PAID|결제 완료"],
      [577, 102, "COMPLETED|구매 확정"],
    ];
    data.forEach(([x, w, l], i) => box(x, 2, w, l, i === 3 ? "end" : "", 47));
    arrow("95 25 H176", "판매자 요청", 136, 18);
    arrow("325 25 H407", "구매자 결제", 367, 18);
    arrow("497 25 H575", "구매자 확정", 537, 18);
    box(188, 76, 126, "CANCELED|취소", "end", 46);
    arrow("48 49 V99 H186", "취소", 119, 92);
    arrow("251 49 V74", "취소", 275, 67);
    arrow("453 49 V99 H316", "환불 후 취소", 384, 92);
    finish("5개 거래 상태와 전이 조건", 124);
    box(1, 2, 73, "오류");
    box(125, 2, 95, "환경별 비교");
    box(273, 2, 110, "재현 절차·로그");
    box(446, 2, 63, "개발팀");
    box(610, 2, 69, "수정 확인", "key");
    arrow("74 19 H123", "분류", 99, 13);
    arrow("220 19 H271", "기록", 246, 13);
    arrow("383 19 H444", "Jira 전달", 414, 13);
    arrow("509 19 H608", "동일 조건 재시험", 560, 13);
    finish("오류 재현과 재검증", 39);
  }
  if (page === 7) {
    // Simplified from fnf/where.png. Markers indicate layout only.
    s +=
      '<rect width="310" x="1" y="11" height="130" rx="6"/><rect class="frame" x="105" y="12" width="205" height="128" rx="5"/>';
    text(54, 28, "어디살지");
    text(54, 43, "(WhereLive)", "edge");
    text(54, 63, "지역 목록");
    text(54, 90, "실거래가");
    text(54, 117, "지도와 공유");
    s +=
      '<path style="stroke:#b5c6d9;stroke-width:7" d="M106 82 Q152 97 190 70 T310 55"/><path style="stroke:#c3cedc" d="M138 12L177 140M244 12L208 140M106 30L310 99M110 113L269 12"/>';
    for (const [x, y] of [
      [146, 34],
      [179, 59],
      [226, 29],
      [198, 98],
      [275, 85],
      [249, 106],
    ]) {
      s +=
        "<" +
        'circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="7" fill="#17365d" stroke="white" stroke-width="2"/>';
    }
    box(338, 2, 133, "지도 이동");
    box(536, 2, 143, "getVisibleGus");
    box(536, 60, 143, "visibleGus");
    box(338, 60, 180, "useMultiGuTransactions");
    box(338, 118, 136, "지도·목록", "key");
    box(537, 118, 142, "지역별 캐시");
    arrow("471 19 H534", "경계 좌표", 503, 13);
    arrow("607 36 V58", "중심점 필터", 644, 52);
    arrow("536 77 H520");
    arrow("405 94 V116", "결과 공유", 372, 110);
    arrow("473 94 V112 H523 V130 H535", "저장", 497, 108);
    arrow("537 144 H476", "재사용", 505, 139);
    finish(
      "WhereLive 지역 목록과 지도",
      155,
      "WhereLive 화면 구조 재구성 · 지도와 표식은 설명용입니다.",
    );
    // A schematic of the public TicketRush seat monitor, with no booking data.
    s += '<rect x="1" y="1" width="268" height="102" rx="6"/>';
    box(12, 8, 155, "STAGE", "key", 19);
    for (let r = 0; r < 4; r++)
      for (let j = 0; j < 12; j++) {
        const active = [
          [1, 3],
          [2, 5],
          [2, 9],
        ].some(([a, b]) => r === a && j === b);
        s +=
          '<rect x="' +
          (14 + 13 * j) +
          '" y="' +
          (35 + r * 16) +
          '" width="9" height="11" rx="2" class="' +
          (active ? "key" : "") +
          '"/>';
      }
    text(218, 25, "좌석 상태");
    text(218, 47, "예매 가능");
    text(218, 68, "판매 완료");
    text(218, 89, "임시 예매");
    box(291, 3, 83, "팀 서버");
    box(561, 3, 117, "SSE 구독");
    arrow("374 20 H559", "seat-status-changed", 466, 14);
    box(561, 67, 117, "좌석 상태");
    box(291, 67, 120, "화면 표시", "key");
    arrow("619 37 V65", "상태 반영", 650, 55);
    arrow("561 84 H413", "좌석·잔여 수 갱신", 487, 78);
    finish(
      "TicketRush 관리자 좌석 모니터링과 예매 화면 이벤트",
      105,
      "TicketRush 관리자 화면 재구성 · 좌석은 예시이며 오른쪽은 예매 화면 갱신 흐름입니다.",
    );
  }
  if (page === 8) {
    row(
      2,
      ["현업 조회 순서", "재고 변동·입출고 대조", "원본 근거 확인"],
      ["요구사항 반영", "기간·출처 연결"],
      149,
    );
    finish("F&F 적용 제안", 38);
  }
  return list;
}
