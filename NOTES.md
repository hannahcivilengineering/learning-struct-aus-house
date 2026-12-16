# NOTES — Learning STRUCT (Australian residential)

## Learner preferences
- Learner writes Vietnamese. Teach in Vietnamese; keep engineering terms, AS standard names, AutoCAD/Revit commands in English (e.g. "slab on ground", "AS 2870", "lintel", "bearer & joist").
- Background: working civil drafter in Victoria (2U/townhouse strip drawings, stormwater, pit schedules, OSD). Already fluent in AutoCAD/Civil 3D. Clients COVEIL, I.STRUCT.D (ISD), AJ BUILDING.
- Prefers short tables and concrete job examples over theory.

## Local resources already owned
- `03 - LEARNING\07 - STRUCTURAL DRAFTING - NATHAN\` — video course (~33 mp4): Residential Construction, Footing Design Overview, Footing Layout, Footing Cross Section, Structural Drawings P1–2, Trusses & Timber Framing Layouts, Structural Steel Intro, Concrete Beam Steel Cage, Revit structural.

## Working notes
- Workspace created 2026-12-12. Mission interview done (goal: take struct drafting jobs from ISD/COVEIL; first topic timber framing; 30 min/session; 2 weeks).
- Lesson 0001 = member names + load path. Not yet verified learner completed it — ask for drill/quiz scores before writing a learning record.
- Learner re-studied 0001 and did not retain it well → every lesson opens with a 3–4 question retrieval warm-up on earlier lessons (spacing).
- Lesson 0002 built 2026-12-15 with a self-drawn sample plan (sizes illustrative). Real-world task asks her to send lintel-schedule column names from an old ISD/COVEIL set — reuse in 0004/0005. Await warm-up/drill/quiz scores before writing a record.
- 2026-12-16: 0002 finished, warm-up 4/4 (0001 retained) → record 0002. Drill A / Quiz B scores still to ask next session.
- 2026-12-16: real-world task of 0002 done — learner sent ISD set 25033 (PDF kept in gitignored `private/`, notes in `private/isd-25033-schedule-notes.md`). ISD puts timber lintels as a LINTELS group inside MARK|SIZE|REMARKS member schedules, jamb studs as general note 4 (DS U.N.O.), brick lintels in a span table. Build 0003+ on this real format; never publish client drawings (repo is public).
- widgets.js: labelDrill/orderDrill now take optional opts {placeholder, okMsg, prompt} (backward compatible).

## Publishing
- Public repo hannahcivilengineering/learning-struct-aus-house, GitHub Pages from main / root: https://hannahcivilengineering.github.io/learning-struct-aus-house/
- After each new lesson: add it to the table in index.html (+ README), then `git add -A && git commit && git push` from this folder. gh lives at C:\Users\ADMIN\.local\gh\bin\gh.exe (not on PATH).
- Repo is public: do not commit client drawings, addresses or job data.

## Draft 2-week path (adjust from learning records)
1. 0001 Wall frame members + load path ✅ built
2. 0002 Reading a wall framing plan + lintel schedule ✅ built
3. 0003 Floor framing: bearer/joist layout, spans, FLW
4. 0004 Roof trusses: truss layout, girder truss, point loads → jamb studs
5. 0005 Lintels & RLW (roof load width) — reading span tables (read only)
6. 0006 Bracing & tie-down (wind class N1–N3)
7. 0007 Slab ↔ frame interface (slab edge, set-downs, anchors) — bridge to civil
8. 0008 Drafting a framing plan in AutoCAD (layers, tags, notes) from engineer markup
9. 0009 Typical struct sheet set (S-series: notes, footing, framing, details)
10. 0010 Mock job: full framing plan from a markup

## Khung chat "Hỏi thầy" (2026-12-16)
- `assets/ask-teacher.js`: panel chat bên phải mỗi bài → Hermes API server local `http://127.0.0.1:8642` (CORS cho https://hannahcivilengineering.github.io). Key trong `C:\Users\ADMIN\hoi-thay-key.txt`, dán 1 lần, lưu localStorage. Chỉ chạy trên máy Na.
- Kênh api_server chỉ có toolsets: web, file, vision, skills, memory, session_search (+ no_mcp). Không terminal/AutoCAD.
- Bài mới: thêm `<script src="../assets/ask-teacher.js" data-lesson-file="lessons/000N-....html"></script>` ngay sau widgets.js.

## Câu hỏi từ khung chat
