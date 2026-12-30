import fitz, sys
pdf = sys.argv[1]
with fitz.open(pdf) as original:
    original.set_metadata({**original.metadata, "author":"이채원", "title":"이채원 | F&F 디지털본부 백엔드 포트폴리오 v2", "subject":"Java · Spring · ERP 및 AI 시스템", "keywords":"이채원, F&F, Java, Spring, SQL, RAG"})
    original.saveIncr()
