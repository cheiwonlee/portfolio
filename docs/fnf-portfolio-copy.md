# 이채원 · F&F 디지털본부 백엔드 지원용 PDF v2 원고와 시각 자료 명세

[승인 기획안 v1.1](./fnf-portfolio-plan.md) 기준 · A4 세로 8쪽 · 2026.12.30 검토본

**제작 규칙**  각 쪽의 ‘인쇄 원고’와 인쇄용 표, 도식 안의 문구, 지정 링크만 출력한다. ‘제작 명세’, 링크 대장과 검증표는 편집자용이다. 별도 표지·목차는 추가하지 않는다. 제목 다음에 역할과 결론을 두고 문제 → 판단 → 구현·검증 → 결과 순서로 읽힌다. 불릿은 한 문장씩, 실제 조판에서 최대 두 줄로 맞춘다.

도식은 `SVG` 또는 `Mermaid`를 벡터로 출력한다. 표는 선택 가능한 텍스트로 유지한다. 화살표 위에는 행동, 마름모에는 조건, 끝 노드에는 결과를 쓴다. 개인 담당은 실선 테두리와 ‘담당’, 팀 영역은 점선 테두리와 ‘팀’ 표기를 함께 쓴다. 단계 번호·기호를 병기해 흑백에서도 구분한다. 백틱 내부는 고정폭 글자로 표시한다. 경로는 슬래시 앞에서만 줄바꿈하며 원문에 공백·하이픈을 삽입하지 않는다.

---

## 01 / 08 · 직무 요약

### 인쇄 원고

# 이채원 | `Java` · `Spring` 백엔드 개발자

F&F 디지털본부 · `ERP` 및 `AI` 시스템

**업무 규칙을 구현하고, `AI`가 제안한 결과까지 검증합니다.**

월급 배분 서비스의 프로젝트 리더로 팀과 업무 조건을 정리하고, 백엔드를 전담해 데이터 모델과 `API`를 설계했습니다. 서버에서 배분 한도를 검증하고 모의 거래의 중복 실행을 막았습니다.

**F&F 업무 적용 방향** 계좌 잔액과 원장을 대조한 경험을 살려 재고 수량과 입출고 기록이 어긋난 지점을 찾고, 주문 상태가 언제 바뀌었는지 추적할 수 있도록 하겠습니다.

| 프로젝트 | 해결한 문제 | 확인한 근거 | 쪽 |
|---|---|---|---|
| 우리WON 페이데이 | 배분안 검증과 모의 거래 중복 방지 | 동일 요청 결과 재사용 · 1원 변경 시 `409` | 02–03 |
| 금융거래 신속차단 `DB` | 차단 예외와 상태 변경 이력 관리 | 14건 검증 · 5계좌 잔액 일치 | 04 |
| `WON ATTACK` | 검색 결과에 타사 공시 혼입 여부 점검 | 시연 검색 1순위 7/7 · 타사 혼입 0건 | 05 |

- **실무** 라온시큐어 품질기획팀에서 약 6개월간 보안 제품 오류를 재현하고 수정 결과를 확인했습니다.
- **교육** 우리WON 청년 IT 아카데미 1기 600시간을 수료했습니다.

06 거래 상태와 품질 검증 · 07 웹 데이터 조회 · 08 경력과 기여 방향

### 제작 명세

- 위 표를 4열·본문 3행으로 사용한다. ‘해결한 문제’에서 오른쪽 근거로 읽고 쪽 번호로 이동한다. 숫자마다 대상과 단위를 유지한다.
- 헤드라인은 쉼표 뒤에서 줄을 나눈다. 이름 아래 직무, 표 아래 실무·교육과 탐색 안내를 둔다. 별도 장식용 그래프는 생략한다. 첫 쪽 링크는 `C1–C4`. 1·8쪽은 인쇄용 주소를 병기한다.

---

## 02 / 08 · 우리WON 페이데이

### 인쇄 원고

# 월급 배분안 분석과 모의 거래 실행을 분리했습니다

2026.11–12 · 우리WON 청년 IT 아카데미 최종 프로젝트 · 5인 팀 · `PL` 및 백엔드 전담

`Java 21` `Spring Boot` `Spring Data JPA` `PostgreSQL` `Spring AI` `JWT`

**문제** 생활비를 확보한 뒤 상환·저축·투자 전략을 비교하는 동안 추가 질문이 생겨도 분석을 이어가야 했습니다.

**설계** 서버가 배분 가능 금액을 계산합니다. 분석 시작 시 `202 Accepted`를 반환하고, 사용자는 같은 `runId`로 진행 상태와 질문을 확인합니다. 모의 거래는 사용자가 승인한 계획에 한해 실행합니다.

| 단계 | 요청 | 확인할 결과 |
|---|---|---|
| 세션 생성 | `POST /runs` | 급여별 세션과 `runId` |
| 분석 시작 | `POST /runs/{runId}/start` | `202` · 진행 조회 안내 |
| 진행 확인 | `GET /runs/{runId}` | 상태와 추가 질문 |
| 후보 비교 | `GET /runs/{runId}/candidates` | 완료 후 세 전략의 후보 |
| 실행 전 확인 | `POST /plans/{planId}/items/{itemId}/execution-check` | 실행 가능 여부 |
| 모의 실행 | `POST /plans/{planId}/items/{itemId}/executions` | 신규 접수 시 `executionId` |
| 결과 조회 | `GET /executions/{executionId}` | 기존 실행 상태 |

**구현과 협업**

- 요구사항을 기준으로 `ERD`와 `API` 명세를 개정하고 배분안 승인과 실행 전 확인 기능을 구현했습니다.
- 신규 급여 알림과 기존 급여 수동 배분을 구분하기 위해 팀에서 서버 응답과 화면 진입 경로를 함께 수정했습니다.
- 운영 설정을 협의하고 배포·시연 결과를 검토했습니다. 인프라와 `CI/CD` 구축은 팀원이 담당했습니다.

**결과** `OpenAPI 3.1` 명세에 40개 경로, 43개 작업을 정의했습니다. 팀은 최우수 프로젝트상을 받았습니다.

### 제작 명세

- **시스템 구성도** 노드 A 사용자 화면(팀), B `Spring Boot`(담당), C 급여·지출 계산(담당), D `Spring AI`·모델, E 후보 검증(담당), F 승인·모의 실행(담당), G `PostgreSQL`.
- **화살표** A→B ‘분석 시작’, B→C ‘금융 조건 조회’, C→D ‘예산·허용 항목’, D→E ‘후보 제안’, E→A ‘검증된 후보’, A→F ‘선택·승인’, F→G ‘실행 결과 기록’. A→F는 서버 내부를 거치는 논리 흐름으로 F를 B 경계 안에 넣는다.
- **강조** 서버 경계 안의 계산·검증과 사용자 승인 위치를 표시한다. 모델에서 실행으로 직접 연결하지 않는다.
- **표** 3열·7행. 위에서 아래로 세션 생성과 비동기 시작을 구분한다. 질문이 있을 때만 ‘답변 후 진행’ 보조선을 진행 확인으로 되돌린다. 링크 `P2a–P2c`.

---

## 03 / 08 · 우리WON 페이데이

### 인쇄 원고

# 원금을 초과한 제안과 중복 실행을 막았습니다

**문제** 모델이 예산을 초과한 후보를 제안하거나 사용자가 응답을 기다리다 거래를 다시 요청할 수 있습니다.

**판단** 배분안은 서버 예산과 대조하고, 재요청은 키와 요청 내용이 모두 같은지 확인했습니다.

#### A. 배분 후보를 공개하기 전

- 안전형 `pudding`·균형형 `wibee`·성장형 `dooji`의 후보와 질문에서 응답 구조·근거·계좌·항목별 한도·필수 금액·중복을 검사했습니다.
- 전체 원금과 실행 총액을 다시 계산하고, 세 AI의 배분안 회의 화면에는 검산한 항목과 서버에서 정한 문장을 사용했습니다.

**검증** 고정 생활비를 1,000원으로 설정한 합성 데이터로 1,250원 제안을 차단하는 테스트를 작성했습니다. 필수 항목 누락과 중복, 다른 계좌, 허위 근거도 검사했습니다.

#### B. 모의 거래를 다시 요청할 때

재시도 시 화면은 같은 `Idempotency-Key`를 보냅니다. 서버는 `allocation_execution`의 키 해시·요청 지문과 기존 계획·항목을 대조합니다. `UNIQUE` 위반 시 키를 재조회합니다. 동시 요청 테스트는 같은 키로 2건을 보내 `202` 응답이 1건인지 검사합니다.

| 통합 테스트 입력 | 기대 응답 | 검증 기준 |
|---|---|---|
| 최초 실행 요청 | `202 Accepted` | 실행 접수 |
| 완료 후 동일 키·동일 요청 | `200 OK` | 최초 완료 결과와 동일 |
| 동일 키·`requestedKrw` 1원 증가 | `409 Conflict` | `IDEMPOTENCY_CONFLICT` |

#### C. 실행 결과를 확정할 수 없을 때

- `REQUIRES_NEW`로 접수 상태(`PENDING`)를 먼저 커밋하고, 금융 데이터 변경과 성공 상태는 한 트랜잭션에 묶었습니다.
- 롤백이 확인되면 별도 트랜잭션에 실패·보류를 기록합니다. 커밋 결과가 불명확하면 재실행하지 않고 기존 ID로 조회하며, 처리 기한이 지난 `PENDING`은 `UNKNOWN`으로 표시합니다.

**검증 범위** 합성 고객 데이터와 별도로 계산한 기댓값을 사용했습니다. `GitHub Actions`에는 `Gradle` 빌드와 `PostgreSQL` 통합 테스트가 구성돼 있습니다.

`won-payday/backend` · `b396825` 기준 `src/test/java`의 `Java` 파일 118개 중 108개에 `@Test` 선언 543개. 저장소 전체 정적 집계로, 실행 성공 수·커버리지·개인 작성량은 별도입니다.

### 제작 명세

- **검증 흐름도** A ‘서버 예산·한도’ → B ‘역할별 후보’ → C ‘계약·업무 조건 충족?’ → D ‘재계산·공개’ → E ‘사용자 승인’ → F ‘모의 실행’. 화살표는 순서대로 ‘조건 전달’, ‘제안’, ‘통과’, ‘비교·선택’, ‘승인 후’로 표시한다.
- C→B ‘거절·교정’ 점선, C→G ‘한도 소진’ 실선, G ‘잘못된 후보 공개 차단’. 주석은 ‘준비 단계(`PREPARE`)에서 배분안(`PLAN`)·질문(`QUESTION`)의 의미 검증 실패 시 최초 요청 후 최대 2회 교정’. 전체 호출의 재시도 한도와 구분한다.
- **표** 3열·3행. 같은 키에서 바뀐 값 ‘+1원’과 `409`를 함께 강조한다. `202`와 `200`은 접수·완료 시점 라벨을 둔다. 접수·처리·롤백 후 기록 및 미확정 조회는 `MockExecutionService`의 동작이다. 링크 `P3a–P3e`.

---

## 04 / 08 · 금융거래 신속차단 DB

### 인쇄 원고

# `SQL`로 고객별 상태 이력의 단절과 중복을 검사했습니다

2026.09–10 구현 기록 · DB 교과목 · 2인 팀 · DB 설계·구현·검증·문서 전담 / 팀원은 법령 조사 및 정리

`MySQL 8.0` `InnoDB` `JDBC` `SQL`

**문제** 사망자 명의 금융거래 차단 제도를 바탕으로 일반 거래 제한과 예외인출 조건, 상태 이력을 학습용 DB에 담았습니다.

**설계**

- `3NF`로 중복을 줄이고 `SCD Type 2`로 상태별 유효기간을 보존했습니다.
- `FOREIGN KEY`와 `CHECK`로 관계와 값을 제한하고 `BlockDecisionService`에서 업무 조건을 판정했습니다.

**검증** 고객별 이력을 시작 시각순으로 정렬해 직전 종료 시각을 구했습니다.

~~~sql
LAG(valid_to_dtm) OVER (
    PARTITION BY cust_no
    ORDER BY valid_from_dtm
)
~~~

첫 행을 제외하고 직전 `valid_to_dtm`과 현재 `valid_from_dtm`이 다르면 `CASE`로 ‘단절/중복’으로 표시했습니다.

**판정 예시** 직전 종료가 10시일 때 다음 시작이 10시면 연속, 10시 30분이면 단절, 9시 30분이면 중복입니다.

| 시나리오 | 검사 기준 | 실행 기록 |
|---|---|---|
| `S09` 잔액 대사 | 계좌 잔액과 원장 합계 비교 | 5개 계좌 모두 일치 |
| `S10` 현재 상태 | 고객별 유효한 현재 이력 수 | 고객당 1건 |
| `S11` 변경 이력 | 인접 구간의 종료·시작 비교 | 단절·중복 없음 |

**결과** 테이블 30개, 외래 키 68개, `CHECK` 제약 42개를 구성했습니다. `MySQL 8.0.46` 단일 환경에서 업무 시나리오 14건을 모두 검증했습니다.

**ERP 적용 제안** 재고 수량과 입출고 기록은 잔액 대사처럼 비교하고, 주문 상태 이력은 앞뒤 시각이 이어지는지 검사하겠습니다.

### 제작 명세

- **부분 ERD** 각 상자의 첫 줄은 테이블명, 다음 줄부터 키·검증 컬럼을 적는다. `cust`(`PK cust_no`), `cust_status_hist`(`PK hist_id`, `FK cust_no`, `valid_from_dtm`, `valid_to_dtm`), `acct`(`PK acct_no`, `FK cust_no`), `death_block`(`PK block_id`, `FK·UNIQUE cust_no`, `block_status_cd`).
- **관계선** 자식의 `cust_no` → `cust.cust_no`. 고객 한 명 기준 이력 0..N ‘상태 변경’, 계좌 0..N ‘보유’, 차단 0..1 ‘차단 정보’. 실제 외래 키만 실선으로 연결한다. 계좌와 차단 간에 임의의 직접 선을 추가하지 않는다.
- **강조** 이력의 두 시각 컬럼과 `LAG` 발췌를 대응시킨다. `SQL` 블록은 복사 가능한 텍스트로 유지한다. 결과표는 3열·3행, 성능 축이나 가상의 전후 시간은 넣지 않는다. 링크 `P4a–P4c`.

## 05 / 08 · WON ATTACK

### 인쇄 원고

# 기업과 기간을 구분해 공시 근거를 검색했습니다

2026.10.26–28 · 우리WON `AX` 해커톤 · 5인 팀 · 근거 데이터·벡터 DB·검색 검증 담당

`Python` `ChromaDB` `OpenAI` `text-embedding-3-small`

**문제** 매출이나 영업이익을 설명하는 문장은 기업과 분기가 달라도 비슷합니다. 영상 속 주장과 다른 기업의 자료가 섞이는지 확인해야 했습니다.

**설계** 공시·공식 실적 자료 48문장에 근거 `ID`, 기업 코드, 기준 기간, 발표일, 원문 `URL`을 연결했습니다. 별도 배포 없이 시연하려고 로컬 `ChromaDB`를 선택했습니다. 제가 맡은 `Python` 적재와 팀의 `Java` 검색에 같은 임베딩 모델을 썼습니다.

**구현과 검증**

- `init_db.py`로 문장과 메타데이터, 1,536차원 임베딩을 함께 저장했습니다.
- `check_db.py`에서 기업·기간을 필터링하고 `expected_results.json`의 기대 근거와 검색 결과를 대조했습니다.
- `start-demo.bat`에 초기화 옵션, DB 기동·점검, 서버와 화면 실행 순서를 담았습니다.

| 2026.10.27 실제 임베딩 검증 | 관측 결과 |
|---|---|
| 다른 기업 문서 혼입 | 0건 |
| 기대 근거가 첫 번째로 검색된 주장 | 7/7건 |
| 기대 근거가 상위 3개에 포함된 주장 | 7/7건 |

**해석 범위** 시연 영상 3편의 주장 9건 중 미래 예측 2건을 빼고 7건을 검색했습니다. 기업·기간별 후보가 1~3건이라 상위 3개 적중만으로 순위 품질을 판단하기 어렵습니다. 검색만 평가했으며, 발표 일정만 있고 실적이 확정되지 않은 경우 수치 판단은 보류해야 합니다.

### 제작 명세

- **두 경로** 자료 준비 A ‘공시·실적 발표’ → B ‘문장·출처’ → C ‘임베딩’ → D ‘`ChromaDB`’. 라벨은 ‘분할’, ‘메타데이터 연결’, ‘`upsert`’. A–D와 검증 H에 ‘담당’ 표시.
- **요청 경로** E ‘영상’ → F ‘주장 추출’ → G ‘근거 검색’ → I ‘`LLM` 판정’. 라벨은 ‘대본 분석’, ‘주장·기업·기간’, ‘검색된 근거’. D→G ‘조건 필터·코사인 유사도’. E·F·서비스 검색·I는 ‘팀’으로 표시한다.
- **검증 분기** G→H ‘검색 `ID` 대조’, J ‘기대 `ID`’→H ‘기준’. H ‘기대 근거·타사 혼입 검사’는 별도 점검 경로다. H에서 I로 이어지는 승인 화살표는 없다.
- 도식 주석은 ‘점검 스크립트는 단일 기간 결과가 없으면 기업 조건으로 재검색. 여러 분기는 분기당 한 건 조회’. 성과표 2열·3행의 7/7과 0건을 강조한다. 최종 판정 정확도나 처리 속도 그래프는 사용하지 않는다. 링크 `P5a–P5d`.

---

## 06 / 08 · WON-pick과 라온시큐어

### 인쇄 원고

# 거래 상태로 요청을 제한하고 오류 조건을 재현했습니다

#### WON-pick | 거래 서버 설계·구현

2026.10 · 우리WON 팀 실습 · `Spring Boot` · `MySQL` · `Docker`

**문제** 거래와 결제 서버가 분리돼 결제 재요청과 취소 요청을 현재 상태에 맞춰 처리해야 했습니다.

**구현** `TradeStatus`의 조건을 서버 검증과 화면에 제공할 행동 링크에 함께 사용했습니다. 결제 재시도에는 거래번호 기반 멱등 키를 적용했습니다.

| 요청 조건 | 서버 처리 |
|---|---|
| 결제 요청 전 구매자가 결제 시도 | 허용되지 않은 상태로 거절 |
| `PAID`에서 결제 재요청 | `Payment` 재호출 없이 기존 거래 반환 |
| 구매 확정 전 취소 | 미결제는 취소, 결제 완료는 환불 후 예약 해제 |
| 구매 확정 후 취소 | 취소 불가 |

**구현 범위** 5개 거래 상태와 7개 거래 `API`를 구현하고 `Market`·`Chat`·`Payment` 서버 3개를 연동했습니다. 결제는 모의 잔액 방식입니다. 단위 테스트와 분산 계약 보정은 팀원이 맡았습니다.

#### 라온시큐어 | 품질기획팀 QA 인턴

2024.01–06 · 모바일 에이전트 및 서버 관리 콘솔

**문제** 모바일 보안 에이전트와 서버 관리 콘솔을 검증할 때 제조사·모델·운영체제에 따라 오류 재현 여부가 달랐습니다.

- 설치·기능·서버 연동 테스트에서 환경별 결과를 비교해 재현 조건을 좁혔습니다.
- 기기 정보·재현 절차·로그를 `Jira`로 개발팀에 전달하고 같은 조건에서 수정 버전을 재검증했습니다.

**백엔드에 적용한 검증 습관** QA에서는 기기별로 오류 재현 조건을 좁혔습니다. 거래 서버에서는 같은 결제 요청이라도 상태에 따라 거절할지, 기존 결과를 반환할지 구분했습니다.

### 제작 명세

- **상태 전이도** `REQUESTED` ‘거래 요청’ → `PAYMENT_REQUESTED` ‘결제 요청’ → `PAID` ‘결제 완료’ → `COMPLETED` ‘구매 확정’. 화살표 라벨은 ‘판매자 요청’, ‘구매자 결제’, ‘구매자 확정’.
- `REQUESTED`·`PAYMENT_REQUESTED`에서 각각 `CANCELED`로 ‘취소’, `PAID`에서 `CANCELED`로 ‘환불 후 취소’. 종료 노드는 이중선으로 표시한다. 재요청은 상태 변화가 없어 표에서만 설명한다.
- **표** 2열·4행. 결제 재호출을 생략하는 조건과 확정 후 취소 불가를 강조한다.
- **QA 흐름** A ‘오류’ → B ‘환경별 비교’ → C ‘재현 절차·로그’ → D ‘개발팀’ → E ‘수정 확인’. 라벨은 ‘분류’, ‘기록’, ‘`Jira` 전달’, ‘동일 조건 재시험’. 실제 로그와 고객 정보는 제외한다. 링크 `P6a–P6c`.

---

## 07 / 08 · 웹 데이터 조회와 화면 연동

### 인쇄 원고

# 지역별 조회부터 좌석 갱신까지 API 응답을 화면에 반영했습니다

#### 어디살지(WhereLive) | 개인 기획·개발·배포 · 2026.04–10 개발 기록

`React` `TypeScript` `Kakao Maps` `Zustand` `TanStack Query`

**문제** 전국 250개 시·군·구 중 지도 이동에 따라 실거래가를 조회할 지역이 달라집니다.

**설계** 지도 경계에 0.02도 여유를 두고 그 안에 중심점이 있는 지역을 선별했습니다. 지역 코드가 있는 항목만 `useQueries`로 병렬 조회하고 지도와 목록에서 결과를 공유했습니다.

| 설정 | 적용값 | 동작 |
|---|---|---|
| `queryKey` | `["realTransactions", regionCode]` | 지역별 조회 결과 구분 |
| `staleTime` | 30분 | 최신 데이터로 취급 |
| `gcTime` | 60분 | 비활성 캐시 정리 기준 |

#### TicketRush | 예매 서비스 프론트엔드 담당 · 5인 팀 · 2026.04–10 개발 기록

`React` · `TypeScript`로 좌석 선택 화면을 구현했습니다. 다른 사용자가 선점한 좌석은 선택할 수 없습니다.

- `SSE`의 `seat-status-changed` 이벤트를 받아 좌석 상태와 잔여 수를 갱신했습니다.
- 관리자 판매 현황·좌석 모니터링, 인증·결제 화면과 `QR` 티켓을 구현했습니다.

실제 결제 처리와 좌석 동시성 제어는 백엔드 팀이 맡았습니다.

#### curit | 개인 기획·개발·배포 · 2026.03–10 저장소 기록

사이트 큐레이션 `PWA`에 `Google OAuth` 로그인과 이메일 `OTP` 가입 인증을 적용했습니다. `Supabase`의 `verifyOtp`가 오류를 반환하면 인증번호 불일치를 알리고 다음 단계 진입을 막았습니다.

### 제작 명세


- WhereLive는 저장소의 `fnf/where.png`를 참고해 지역 목록과 지도 구조를 SVG로 재구성한다. 지도 이동·중심점 필터·지역별 조회·캐시 재사용 흐름을 병기한다.
- TicketRush는 `P7c`의 좌석 모니터링 화면에서 좌석 상태와 무대만 발췌한다. 실제 예약자 정보·수치와 거래 내역은 넣지 않는다. `SSE` 이벤트와 관리자 매출 갱신을 연결하지 않는다.
- curit 인증 목적은 본문에 통합한다. 링크 `P7a–P7f`.

---

## 08 / 08 · 경력과 기여 방향

### 인쇄 원고

# 재고 변동의 원인을 원본 기록까지 추적할 수 있게 하겠습니다

상명대학교 SW융합학부 컴퓨터과학전공 · 2022.03 입학 · 2027.08 졸업 예정

| 기간 | 경력·교육 | 수행 내용 |
|---|---|---|
| 2026.08.25–12.11 | 우리WON 청년 IT 아카데미 1기 | 600시간 수료 · 금융·DB·웹 개발, `AWS` 이중화·3계층 구축 실습 |
| 2026.10.26–28 | 우리WON `AX` 해커톤 | `WON ATTACK` 데이터 구축·검색 점검 |
| 2025.09–2026.06 | 이니로 개발 동아리 | 주 1회 알고리즘·프로젝트 스터디 운영 및 기록 |
| 2024.01–06 | 라온시큐어 품질기획팀 | 보안 제품 `QA` 인턴 |
| 2023.05–08 | 비욘드엔티티 | 프리랜서 `SW QA` · 결함 보고와 수정 확인 |

**협업과 `AI` 활용**

- `Notion`에 결정 근거를, `WBS`에 담당과 일정을 기록하고 `GitHub`·`Slack`으로 변경을 공유했습니다.
- 개발에 생성형 `AI`를 활용하고 요구사항과 구현을 대조했습니다. 생성 코드에서 입력값 처리 과정을 추적해 필수값 누락·반복 요청 시 업무 규칙 준수 여부를 직접 확인했습니다.
- 활용 도구 · `Claude`, `Cursor`, `ChatGPT`, `Codex`, `Gemini`

**수상**

- 2026.12.11 우리WON 최우수 프로젝트상 · 페이데이 팀
- 2026.12.11 우리WON 학습일지 우수 작성상 · 15주 연속 기록
- 2023학년도 1학기 상명엑스퍼트공모전 최우수상 · 진로 탐색과 학습 전략 사례 공유
- 2022.08.31 `SM Learning Fair` 최우수상 · 빈 강의실 안내 앱 ‘공강이세요?’ 팀장, 개발·출시

**F&F에서의 적용 제안**

**재고 차이 확인** 담당자의 확인 순서와 예외 조건을 파악한 뒤, 상품·매장·기간별 재고 변동을 입출고 전표와 대조하고 차이가 난 주문의 상태 변경 이력까지 조회하는 `API`를 설계하겠습니다.

**요약 검증** `AI`가 요약한 수량 옆에 기준 기간을 표시하고, 담당자가 직접 검산할 수 있도록 원본 입출고 내역을 연결하겠습니다.

### 제작 명세

- 경력은 3열·5행, 수상은 날짜·수상명·근거 순서의 4행이다. 해커톤은 아카데미 기간 내 활동으로 표시한다.
- 적용 제안은 ‘현업 조회 순서’ → ‘재고 변동·입출고 대조’ → ‘원본 근거 확인’. 화살표 라벨은 ‘요구사항 반영’, ‘기간·출처 연결’. 제목에 ‘제안’을 남겨 실제 구축 경력과 구분한다.
- `C1–C4`를 하단에 배치한다. 학력은 입학·졸업 예정 연월을 표기한다. 실습과 운영을 구분한다.

---

## 클릭 링크 대장 · 제작용

- **표지** `C1–C4`, **전 페이지 푸터** ‘이채원 · `C1` · `C2` · 현재 쪽 / 08’, **마지막 쪽** `C1–C4`. 마지막 쪽에서는 공통 푸터와 연락처를 합친다.
- **프로젝트** 본문 표·도식 옆에 아래 링크의 표시명만 둔다. `P2a` 등은 제작 키다. `PDF` 내 링크 주석으로 내보내고, 페이지 번호는 문서 내부로 이동시킨다.
- **외부 링크** 비공개 노션·원문 대화·관리용 배포 주소는 제외한다. 아래 소스 링크는 검토 커밋에 고정했다. 다운로드가 필요한 `.bat` 파일은 실행 링크 대신 소스 보기로 연결한다.

| 키 | 위치 | 표시명과 목적지 |
|---|---|---|
| `C1` | 표지·푸터 | [cheiwonlee.dev@gmail.com](mailto:cheiwonlee.dev@gmail.com) |
| `C2` | 표지·푸터 | [GitHub](https://github.com/cheiwonlee) |
| `C3` | 표지·마지막 쪽 | [기술 블로그](https://lxvxxu.tistory.com/) |
| `C4` | 표지·마지막 쪽 | [전체 포트폴리오](https://portfolio-psi-ashen-57.vercel.app/) |

| 키 | 저장소 | 표시명과 목적지 |
|---|---|---|
| `P2a` | `won-payday/backend` | [API 명세](https://github.com/won-payday/backend/blob/b3968254bdccb7b4fcfb2a52480b509e4707bf42/docs/api/openapi.yaml) |
| `P2b` | `won-payday/infra` | [배포 역할](https://github.com/won-payday/infra/blob/76be6ce3763379b7a078313bc8e17dcf8e5e16f6/README.md) |
| `P2c` | `won-payday/backend` | [설계·집계](https://github.com/won-payday/backend/blob/b3968254bdccb7b4fcfb2a52480b509e4707bf42/docs/engineering/README.md) |
| `P3a` | `won-payday/backend` | [분석 흐름](https://github.com/won-payday/backend/blob/b3968254bdccb7b4fcfb2a52480b509e4707bf42/src/main/java/com/won/payday/ai/service/AnalysisWorkflow.java) |
| `P3b` | `won-payday/backend` | [후보 검증](https://github.com/won-payday/backend/blob/b3968254bdccb7b4fcfb2a52480b509e4707bf42/src/main/java/com/won/payday/ai/service/AnalysisCandidateVerifier.java) |
| `P3c` | `won-payday/backend` | [조작 후보 테스트](https://github.com/won-payday/backend/blob/b3968254bdccb7b4fcfb2a52480b509e4707bf42/src/test/java/com/won/payday/ai/service/AnalysisWorkflowTest.java) |
| `P3d` | `won-payday/backend` | [모의 실행](https://github.com/won-payday/backend/blob/b3968254bdccb7b4fcfb2a52480b509e4707bf42/src/main/java/com/won/payday/execution/service/MockExecutionService.java) |
| `P3e` | `won-payday/backend` | [재요청 테스트](https://github.com/won-payday/backend/blob/b3968254bdccb7b4fcfb2a52480b509e4707bf42/src/test/java/com/won/payday/mydata/DemoDatePostgresIntegrationTest.java) |
| `P4a` | `Doo-Lee01/deceased-account-block-db` | [DB 검증 결과](https://github.com/Doo-Lee01/deceased-account-block-db/blob/0f4fd4cd37be2c655dd65989306adf1cb243f2a9/README.md) |
| `P4b` | `Doo-Lee01/deceased-account-block-db` | [스키마](https://github.com/Doo-Lee01/deceased-account-block-db/blob/0f4fd4cd37be2c655dd65989306adf1cb243f2a9/schema.sql) |
| `P4c` | `Doo-Lee01/deceased-account-block-db` | [검증 SQL](https://github.com/Doo-Lee01/deceased-account-block-db/blob/0f4fd4cd37be2c655dd65989306adf1cb243f2a9/validation_queries.sql) |
| `P5a` | `won-attack/won-attack` | [RAG 설계](https://github.com/won-attack/won-attack/blob/dcf1638db3f944ab49587cba89e455e0d8e1b885/docs/rag-retrieval.md) |
| `P5b` | `won-attack/won-attack` | [검색 점검](https://github.com/won-attack/won-attack/blob/dcf1638db3f944ab49587cba89e455e0d8e1b885/data/check_db.py) |
| `P5c` | `won-attack/won-attack` | [실험 기록](https://github.com/won-attack/won-attack/blob/dcf1638db3f944ab49587cba89e455e0d8e1b885/data/README.md) |
| `P5d` | `won-attack/won-attack` | [시연 자동화](https://github.com/won-attack/won-attack/blob/dcf1638db3f944ab49587cba89e455e0d8e1b885/start-demo.bat) |
| `P6a` | `won-pick/trade-service` | [거래 서버](https://github.com/won-pick/trade-service/blob/a4278d8c4f2cdbea375b6fab7e3ebf87ca05bc13/README.md) |
| `P6b` | `won-pick/trade-service` | [상태 정의](https://github.com/won-pick/trade-service/blob/a4278d8c4f2cdbea375b6fab7e3ebf87ca05bc13/src/main/java/com/wonpick/trade/domain/TradeStatus.java) |
| `P6c` | `won-pick/trade-service` | [전이 조건](https://github.com/won-pick/trade-service/blob/a4278d8c4f2cdbea375b6fab7e3ebf87ca05bc13/src/main/java/com/wonpick/trade/service/TradeService.java) |
| `P7a` | `cheiwonlee/WhereLive` | [지역 선별](https://github.com/cheiwonlee/WhereLive/blob/9526d419382fbd2fc39369bdab01a02507202cc2/src/utils/getVisibleGus.ts) |
| `P7b` | `cheiwonlee/WhereLive` | [조회 정책](https://github.com/cheiwonlee/WhereLive/blob/9526d419382fbd2fc39369bdab01a02507202cc2/src/hooks/useRealTransactions.ts) |
| `P7c` | `TicketRush/TicketRush-frontend` | [예매 화면](https://github.com/TicketRush/TicketRush-frontend/blob/f8559a51ca651ae0e7c7cf8ab53fc4194a4fbbc5/README.md) |
| `P7d` | `TicketRush/TicketRush-frontend` | [좌석 이벤트](https://github.com/TicketRush/TicketRush-frontend/blob/f8559a51ca651ae0e7c7cf8ab53fc4194a4fbbc5/src/hooks/seat/useSeatEventStream.ts) |
| `P7e` | `cheiwonlee/curit` | [로그인](https://github.com/cheiwonlee/curit/blob/e2672a911253258663091afe37bb977dbd43ce99/src/components/AuthModal.tsx) |
| `P7f` | `cheiwonlee/curit` | [가입 인증](https://github.com/cheiwonlee/curit/blob/e2672a911253258663091afe37bb977dbd43ce99/src/components/SignupPage.tsx) |

## 사실 검증 체크리스트 · 제작용, PDF 미수록

검토일 2026.12.30. [기획안 고정본](https://github.com/cheiwonlee/portfolio/blob/e6cea1b7abb5a9663103787b3801f28e725b5e83/docs/fnf-portfolio-plan.md)과 노션 ‘2026/12 최종 취준 계획’, ‘F&F 채용공고 및 자기소개서’, ‘최종 경험 정리’, ‘우리WON 페이데이 발표 자료’를 대조했다. `P` 키는 위 원본을 가리킨다. ‘저장소 기록’은 기존 결과 인용이며 이번 원고 작성 중 새로 실행한 실험이 아니다.

### 원고 및 도식의 수치·날짜·역할

- [x] **v2 02–03** P2a에서 분석 4개와 실행 3개의 경로·메서드를 대조했다. P3d의 execute, process, tx와 상태 조회에서 접수 커밋, 롤백 후 별도 실패·보류 기록, 기한 경과 후 UNKNOWN 응답을 확인했다.
- [x] **v2 04·07** P4c의 S11은 두 오류를 함께 표시한다. 시각 예시, 지도 표식, 좌석 도식은 설명용으로 구성했다.

- [x] **01·08** 이채원, 학력·공개 연락처, 지원 직무와 `ERP`·`AI` 범위. 노션 공고 및 [기존 지원용 웹 원문](https://github.com/cheiwonlee/portfolio/blob/8267e6ee4b00e593b792158bd968d5a72852cc86/fnf/index.html)·최종 경험 정리. 8쪽과 쪽 번호는 기획 기준이다.
- [x] **01·02** 2026.11–12는 초기 문서 이슈와 11월 회의·12월 발표 기록 기준. 5인 팀, `PL`·백엔드, 명세·승인·실행 전 확인, 배포 검토는 발표 자료·`P2b`·[백엔드 역할표](https://github.com/won-payday/backend/blob/b3968254bdccb7b4fcfb2a52480b509e4707bf42/README.md). 알림·진입 경로 수정은 팀 기여다.
- [x] **01·02** `Java 21`과 기술 구성은 웹 원문·백엔드 자료. `OpenAPI 3.1` 경로 40개·작업 43개, 세션 생성과 시작·조회·후보 비교 경로, 시작 `202`는 `P2a`. 세 전략은 `P3a`의 세 역할 기준이다.
- [x] **03** 최대 2회 교정의 범위와 회의 공개 문장, 예산·계좌·한도·근거 검증은 `P3a–b` 및 [계약 검사](https://github.com/won-payday/backend/blob/b3968254bdccb7b4fcfb2a52480b509e4707bf42/src/main/java/com/won/payday/ai/contract/V5WireGuard.java). 합성 조건 1,000원과 제안 1,250원은 `P3c`의 `manipulatedPlanNeverStartsMeeting`.
- [x] **03** 최초 `202`, 완료 후 `200`, 1원 증가 시 `409`와 오류 코드는 `P3d–e`의 `commit-first` 요청. 실거래가 아닌 모의 실행의 테스트 기대값이다.
- [x] **03** `b396825`의 [테스트 트리](https://github.com/won-payday/backend/tree/b3968254bdccb7b4fcfb2a52480b509e4707bf42/src/test/java) 정적 재집계와 `P2c`. 118파일 중 108파일에 543개 선언. 기준 불명 547개 및 별도 브랜치의 630개는 제외했다. 합성 데이터·빌드·통합 테스트는 백엔드 문서 기준.
- [x] **01·04** 교과목 2인 팀의 역할, `MySQL 8.0.46`·`3NF`·`SCD Type 2`, 테이블 30개·외래 키 68개·`CHECK` 42개·업무 14/14는 `P4a–b`와 [상세 자료](https://github.com/cheiwonlee/portfolio/blob/8267e6ee4b00e593b792158bd968d5a72852cc86/case-dab.html).
- [x] **04** `S09–S11` 5계좌 일치·현재행 1건·구간 단절과 중복 없음은 `P4a–c`. `cust_no` 참조와 `death_block`의 고유 제약으로 0..N과 0..1을 구분했다.
- [x] **01·05·08** 2026.10.26–28 해커톤, 팀 5인, 개인 데이터·점검·시연 자동화 담당은 최종 경험 정리와 `P5a–d`. 근거 48문장·1,536차원은 적재 구성 기준이다.
- [x] **05** 2026.10.27 기존 실험의 영상 3편·미래 예측 2건 제외·기업과 기간별 후보 1~3건·상위 3개 적중 7/7·1순위 7건·타사 혼입 0건은 `P5a–c` 및 [PR #6](https://github.com/won-attack/won-attack/pull/6). 분기별 1건 조회는 점검 스크립트 정책이다.
- [x] **06** 2026.10 팀 실습, 거래 서버 담당, 5개 상태·7개 작업·서버 3개와 재요청·취소 조건은 `P6a–c` 및 [거래 서버 사례](https://github.com/cheiwonlee/portfolio/blob/8267e6ee4b00e593b792158bd968d5a72852cc86/case-wonpick.html). 테스트·계약 보정은 팀원 기여다.
- [x] **01·06·08** 라온시큐어 품질기획팀 인턴 2024.01–06 약 6개월, 단말 환경 비교·`Jira` 전달·수정 재검증은 최종 경험 정리의 2024.01.02–06.29 경력 기록.
- [x] **07** 개인 기획·개발·배포와 전국 250개 지역은 기존 웹 원문. 0.02도, 지역별 키, 30분·60분은 `P7a–b`. 캐시 정책을 속도 향상 수치로 해석하지 않는다.
- [x] **07** `TicketRush` 화면·관리자·좌석 이벤트 담당은 `P7c–d`. `curit` 개인 역할은 웹 원문, 로그인과 가입 인증 구분은 `P7e–f`. 기존 ‘이메일 OTP 로그인’ 표현을 소스에 맞춰 ‘이메일 OTP 가입 인증’으로 정정했다.
- [x] **01·08** 아카데미 1기 2026.08.25–12.11, 600시간·`AWS` 3계층 실습은 최종 경험 정리와 웹 원문. 인프라 운영 책임과 구분했다.
- [x] **08** 이니로 2025.09–2026.06 주 1회, 비욘드엔티티 2023.05–08 프리랜서, 협업 방식과 AI 도구 활용은 최종 경험 정리·발표 자료·웹 원문 기준.
- [x] **08** 2026.12.11 팀 최우수상·학습일지 우수 작성상 15주, 2022.08.31 `SM Learning Fair` 최우수상·팀장 및 앱 출시는 최종 경험 정리·기존 웹 원문 기준.
- [x] **08** 2023학년도 1학기 상명엑스퍼트 최우수는 제공된 `23-1학기_상명_엑스퍼트_공모전_수상사례집.pdf` 44쪽의 이채원 수록작 기준. 기존 메모의 2022년 표기를 정정했다.
- [x] **08** 재고·입출고 조회와 근거를 포함한 요약은 지원 동기에서 도출한 입사 후 제안이다. `ERP`와 `Oracle` 운영 경력으로 표기하지 않는다.

### 미확정 항목 및 출력 검수

- [ ] [확인 필요] 페이데이 일 단위 개발 기간과 전체 테스트 실행·성공·실패·건너뜀 수. 월 단위와 선언 수만 사용했다.
- [ ] [확인 필요] DB 실행계획·실행시간 및 지도 조회 요청 수·지연의 전후 실측. 성능 비교표와 개선율은 제외했다.
- [ ] [확인 필요] QA 결함 건수·수정률, 좌석 동기화 지연, 인증 성공률. 검증 가능한 동작만 기재했다.
- [ ] [확인 필요] 상명엑스퍼트 정확한 수상일 및 교육 강의계획 외부 임베드 세부 내용. 학기와 별도 확인된 교육 이력만 사용했다.
- [x] 실제 PDF에서 8쪽 분할, 불릿 두 줄 이내, 한글·고정폭 글꼴 포함, 벡터 확대와 흑백 구분을 확인한다.
- [x] PDF 추출 텍스트에서 `cust_no`, `valid_from_dtm`, `valid_to_dtm`, `allocation_execution`, `IDEMPOTENCY_CONFLICT`의 밑줄과 API 경로를 대조한다.
- [x] 최종 PDF의 링크 목적지와 내부 이동을 대조하고, 비로그인 HTTP 응답을 확인했다. 메일은 주소만 확인했다.
