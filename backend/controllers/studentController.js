const db = require('../db');

exports.profile = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT s.*, d.name department_name FROM students s JOIN departments d ON s.department_id=d.id WHERE s.user_id=?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ message: 'Student profile not found' });
    res.json(rows[0]);
  } catch (err) { next(err); }
};

exports.attendance = async (req, res, next) => {
  try {
    const [[student]] = await db.query('SELECT id FROM students WHERE user_id=?', [req.user.id]);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    const [history] = await db.query('SELECT attendance_date,status FROM attendance WHERE student_id=? ORDER BY attendance_date DESC', [student.id]);
    const [[summary]] = await db.query(`SELECT SUM(status='Present') present_days, COUNT(*) total_days, ROUND((SUM(status='Present')/NULLIF(COUNT(*),0))*100,2) percentage FROM attendance WHERE student_id=?`, [student.id]);
    res.json({ history, summary: { present_days: summary.present_days || 0, total_days: summary.total_days || 0, percentage: summary.percentage || 0 } });
  } catch (err) { next(err); }
};
