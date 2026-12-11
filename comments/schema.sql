-- 그린헬멧기사 댓글 저장소 (Cloudflare D1)
-- 처음 한 번: npx wrangler d1 execute greenhelmet-comments --remote --file=schema.sql

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  page TEXT NOT NULL,              -- 예: library/edu-sapa, reports/2026-12-11-sapa-1-basics
  name TEXT NOT NULL,              -- 이름(비우면 '익명')
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',  -- pending: 승인 대기, approved: 공개
  created_at INTEGER NOT NULL      -- 유닉스 초
);
CREATE INDEX IF NOT EXISTS comments_page ON comments (page, status, created_at);
CREATE INDEX IF NOT EXISTS comments_status ON comments (status, created_at);

-- 도배 방지용 기록. IP는 저장하지 않고, 하루마다 바뀌는 열쇠로 바꾼 값만 하루 동안 둔다
CREATE TABLE IF NOT EXISTS hits (
  key TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hits_key ON hits (key, at);
