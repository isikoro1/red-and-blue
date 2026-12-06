CREATE TABLE IF NOT EXISTS player_feedback (
 id TEXT PRIMARY KEY,
 rating INTEGER CHECK(rating BETWEEN 1 AND 5),
 category TEXT NOT NULL CHECK(category IN ('general','request','balance','ui','bug')),
 comment TEXT NOT NULL CHECK(length(comment)<=1000),
 mode TEXT NOT NULL CHECK(mode IN ('humanity','campaign','general')),
 difficulty INTEGER,
 outcome TEXT NOT NULL CHECK(outcome IN ('survived','lost','cleared','withdrawn','general')),
 version TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 CHECK(rating IS NOT NULL OR length(trim(comment))>0)
);
CREATE INDEX IF NOT EXISTS idx_player_feedback_created ON player_feedback(created_at);
