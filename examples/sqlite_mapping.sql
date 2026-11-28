-- EXAMPLE ONLY: adapt table and column names to the real SQLite schema.
SELECT w.id AS work_id, w.title AS work_title,
       c.id AS chapter_id, c.title AS chapter_title,
       s.id AS section_id, s.title AS section_title, s.text AS section_text,
       s.refs AS refs
FROM works w JOIN chapters c ON c.work_id=w.id JOIN sections s ON s.chapter_id=c.id
ORDER BY w.id,c.position,s.position;
