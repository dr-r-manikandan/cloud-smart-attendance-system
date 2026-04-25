const db = require('../db');
exports.logs = async (req, res, next) => {
  try {
    const [rows] = await db.query(`SELECT n.*, s.name student_name, s.roll_no FROM notification_logs n LEFT JOIN students s ON n.student_id=s.id ORDER BY n.created_at DESC`);
    res.json(rows);
  } catch (err) { next(err); }
};
