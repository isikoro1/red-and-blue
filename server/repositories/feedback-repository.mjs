export function createFeedbackRepository(db) {
 return { async save(v,createdAt) {
  await db.prepare('INSERT INTO player_feedback(id,rating,category,comment,mode,difficulty,outcome,version,created_at) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(v.id,v.rating,v.category,v.comment,v.mode,v.difficulty,v.outcome,v.version,createdAt).run();
 }};
}
