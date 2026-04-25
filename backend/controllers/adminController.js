const bcrypt = require('bcryptjs');
const db = require('../db');
const { sendSnsMessage } = require('../services/emailService');

exports.dashboard = async (req, res, next) => {
  try {
    const [[students]] = await db.query('SELECT COUNT(*) total FROM students');
    const [[staff]] = await db.query('SELECT COUNT(*) total FROM users WHERE role="staff"');
    const [[departments]] = await db.query('SELECT COUNT(*) total FROM departments');

    const [deptCounts] = await db.query(`
      SELECT d.name, COUNT(s.id) total 
      FROM departments d 
      LEFT JOIN students s ON d.id = s.department_id 
      GROUP BY d.id
    `);

    res.json({
      students: students.total,
      staff: staff.total,
      departments: departments.total,
      deptCounts
    });
  } catch (err) {
    next(err);
  }
};

exports.addDepartment = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Department name required' });
    }

    await db.query('INSERT INTO departments(name) VALUES(?)', [name]);

    res.json({ message: 'Department added' });
  } catch (err) {
    next(err);
  }
};

exports.getDepartments = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM departments ORDER BY name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.addStaff = async (req, res, next) => {
  try {
    const { name, email, password, department_id } = req.body;

    if (!name || !email || !password || !department_id) {
      return res.status(400).json({ message: 'All fields required' });
    }

    const hash = await bcrypt.hash(password, 10);

    await db.query(
      'INSERT INTO users(name,email,password,role,department_id) VALUES(?,?,?,?,?)',
      [name, email, hash, 'staff', department_id]
    );

    res.json({ message: 'Staff added' });
  } catch (err) {
    next(err);
  }
};

exports.getStaff = async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        u.id,
        u.name,
        u.email,
        u.status,
        u.department_id,
        d.name department_name 
      FROM users u 
      LEFT JOIN departments d ON u.department_id = d.id 
      WHERE u.role = "staff"
      ORDER BY u.id DESC
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.updateStaff = async (req, res, next) => {
  try {
    const { name, email, department_id, status } = req.body;

    if (!name || !email || !department_id) {
      return res.status(400).json({ message: 'Name, email and department required' });
    }

    await db.query(
      `UPDATE users 
       SET name=?, email=?, department_id=?, status=? 
       WHERE id=? AND role='staff'`,
      [name, email, department_id, status || 'Active', req.params.id]
    );

    res.json({ message: 'Staff updated successfully' });
  } catch (err) {
    next(err);
  }
};

exports.deleteStaff = async (req, res, next) => {
  try {
    await db.query(
      'DELETE FROM users WHERE id=? AND role="staff"',
      [req.params.id]
    );

    res.json({ message: 'Staff deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.addStudent = async (req, res, next) => {
  try {
    const {
      name,
      roll_no,
      department_id,
      year,
      section,
      parent_phone,
      parent_email,
      student_email,
      password,
      status
    } = req.body;

    if (!name || !roll_no || !department_id || !year || !section || !student_email || !password) {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    const hash = await bcrypt.hash(password, 10);

    const [userResult] = await db.query(
      'INSERT INTO users(name,email,password,role,department_id,status) VALUES(?,?,?,?,?,?)',
      [name, student_email, hash, 'student', department_id, status || 'Active']
    );

    await db.query(
      `INSERT INTO students
      (user_id,name,roll_no,department_id,year,section,parent_phone,parent_email,student_email,status)
      VALUES(?,?,?,?,?,?,?,?,?,?)`,
      [
        userResult.insertId,
        name,
        roll_no,
        department_id,
        year,
        section,
        parent_phone,
        parent_email,
        student_email,
        status || 'Active'
      ]
    );

    res.json({ message: 'Student added' });
  } catch (err) {
    next(err);
  }
};

exports.getStudents = async (req, res, next) => {
  try {
    const { department_id } = req.query;

    let sql = `
      SELECT 
        s.*,
        d.name department_name 
      FROM students s 
      JOIN departments d ON s.department_id = d.id
    `;

    const params = [];

    if (department_id) {
      sql += ' WHERE s.department_id=?';
      params.push(department_id);
    }

    sql += ' ORDER BY s.id DESC';

    const [rows] = await db.query(sql, params);

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.updateStudent = async (req, res, next) => {
  try {
    const {
      name,
      roll_no,
      department_id,
      year,
      section,
      parent_phone,
      parent_email,
      student_email,
      status
    } = req.body;

    if (!name || !roll_no || !department_id || !year || !section || !student_email) {
      return res.status(400).json({ message: 'Required fields missing' });
    }

    const [[student]] = await db.query(
      'SELECT user_id FROM students WHERE id=?',
      [req.params.id]
    );

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await db.query(
      `UPDATE students 
       SET name=?, roll_no=?, department_id=?, year=?, section=?, parent_phone=?, parent_email=?, student_email=?, status=? 
       WHERE id=?`,
      [
        name,
        roll_no,
        department_id,
        year,
        section,
        parent_phone,
        parent_email,
        student_email,
        status || 'Active',
        req.params.id
      ]
    );

    await db.query(
      `UPDATE users 
       SET name=?, email=?, department_id=?, status=? 
       WHERE id=?`,
      [name, student_email, department_id, status || 'Active', student.user_id]
    );

    res.json({ message: 'Student updated successfully' });
  } catch (err) {
    next(err);
  }
};

exports.deleteStudent = async (req, res, next) => {
  try {
    const [[student]] = await db.query(
      'SELECT user_id FROM students WHERE id=?',
      [req.params.id]
    );

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await db.query('DELETE FROM students WHERE id=?', [req.params.id]);
    await db.query('DELETE FROM users WHERE id=?', [student.user_id]);

    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.lowAttendance = async (req, res, next) => {
  try {
    const limit = Number(req.query.limit || 75);

    const [rows] = await db.query(`
      SELECT 
        s.id,
        s.name,
        s.roll_no,
        s.parent_email,
        s.student_email,
        d.name department_name,
        SUM(a.status='Present') present_days,
        COUNT(a.id) total_days,
        ROUND((SUM(a.status='Present') / NULLIF(COUNT(a.id),0)) * 100,2) percentage
      FROM students s 
      JOIN departments d ON s.department_id = d.id
      LEFT JOIN attendance a ON s.id = a.student_id
      GROUP BY s.id 
      HAVING percentage < ? OR percentage IS NULL
      ORDER BY percentage ASC
    `, [limit]);

    res.json(rows.map(r => ({
      ...r,
      percentage: r.percentage || 0
    })));
  } catch (err) {
    next(err);
  }
};

exports.sendLowAttendanceAlerts = async (req, res, next) => {
  try {
    const limit = Number(req.body.limit || 75);

    const [rows] = await db.query(`
      SELECT 
        s.id,
        s.name,
        s.roll_no,
        s.parent_email,
        s.student_email,
        ROUND((SUM(a.status='Present') / NULLIF(COUNT(a.id),0)) * 100,2) percentage
      FROM students s 
      LEFT JOIN attendance a ON s.id = a.student_id 
      GROUP BY s.id 
      HAVING percentage < ? OR percentage IS NULL
    `, [limit]);

    for (const s of rows) {
      const msg = `Low Attendance Warning: ${s.name} (${s.roll_no}) has attendance ${s.percentage || 0}%, below ${limit}%. Please improve attendance.`;

      await sendSnsMessage(msg, 'Low Attendance Warning');

      await db.query(
        'INSERT INTO notification_logs(student_id,type,message,recipient,status) VALUES(?,?,?,?,?)',
        [s.id, 'LOW_ATTENDANCE', msg, s.parent_email || s.student_email, 'SENT']
      );
    }

    res.json({
      message: 'Low attendance alerts sent',
      count: rows.length
    });
  } catch (err) {
    next(err);
  }
};