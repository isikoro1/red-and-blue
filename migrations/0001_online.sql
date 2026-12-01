PRAGMA foreign_keys = ON;
CREATE TABLE players (
 id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE,
 created_at INTEGER NOT NULL, blocked INTEGER NOT NULL DEFAULT 0 CHECK(blocked IN (0,1))
);
CREATE TABLE rooms (
 id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL CHECK(kind='humanity'),
 created_at INTEGER NOT NULL, vote_count INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE memberships (
 room_id INTEGER NOT NULL REFERENCES rooms(id), player_id TEXT NOT NULL REFERENCES players(id),
 joined_at INTEGER NOT NULL, age TEXT, gender TEXT, portrait_id TEXT,
 PRIMARY KEY(room_id,player_id)
);
CREATE TABLE votes (
 room_id INTEGER NOT NULL, player_id TEXT NOT NULL, choice INTEGER NOT NULL CHECK(choice IN (0,1,2)),
 created_at INTEGER NOT NULL, PRIMARY KEY(room_id,player_id),
 FOREIGN KEY(room_id,player_id) REFERENCES memberships(room_id,player_id)
);
CREATE INDEX votes_room_choice ON votes(room_id,choice);
CREATE TRIGGER count_vote AFTER INSERT ON votes BEGIN
 UPDATE rooms SET vote_count=vote_count+1 WHERE id=NEW.room_id;
END;
CREATE TABLE opinions (
 id TEXT PRIMARY KEY, room_id INTEGER NOT NULL, player_id TEXT NOT NULL,
 declaration INTEGER CHECK(declaration IN (0,1,2)), body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 200),
 created_at INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0 CHECK(hidden IN (0,1)),
 FOREIGN KEY(room_id,player_id) REFERENCES memberships(room_id,player_id)
);
CREATE INDEX opinions_room_visible ON opinions(room_id,hidden,created_at DESC);
CREATE INDEX opinions_author_time ON opinions(player_id,created_at);
CREATE TABLE reactions (
 opinion_id TEXT NOT NULL REFERENCES opinions(id), player_id TEXT NOT NULL REFERENCES players(id),
 value INTEGER NOT NULL CHECK(value IN (-1,1)), created_at INTEGER NOT NULL,
 PRIMARY KEY(opinion_id,player_id)
);
CREATE TABLE reports (
 opinion_id TEXT NOT NULL REFERENCES opinions(id), player_id TEXT NOT NULL REFERENCES players(id),
 reason TEXT NOT NULL CHECK(reason IN ('abuse','personal_info','spam','other')), created_at INTEGER NOT NULL,
 PRIMARY KEY(opinion_id,player_id)
);
CREATE INDEX reports_player_time ON reports(player_id,created_at);
CREATE TABLE rate_limits (
 key TEXT NOT NULL, window INTEGER NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(key,window)
);
INSERT INTO rooms(kind,created_at) VALUES ('humanity',unixepoch());
