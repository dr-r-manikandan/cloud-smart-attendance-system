const db = require('../db');
const { sendSnsMessage, sendEmail } = require('../services/emailService');

exports.dashboard = async (req, res, next) => {
  try {
    const departmentId = req.user.department_id;

    const [[students]] = await db.query(
      'SELECT COUNT(*) total FROM students WHERE department_id=?',
      [departmentId]
    );

    const [low] = await db.query(`
      SELECT s.id
      FROM students s
      LEFT JOIN attendance a ON s.id = a.student_id
      WHERE s.department_id = ?
      GROUP BY s.id
      HAVING ROUND((SUM(a.status='Present') / NULLIF(COUNT(a.id),0)) * 100,2) < 75 
      OR COUNT(a.id) = 0
    `, [departmentId]);

    res.json({
      departmentStudents: students.total,
      lowAttendance: low.length
    });
  } catch (err) {
    next(err);
  }
};

exports.myDepartmentStudents = async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT s.*, d.name department_name
      FROM students s
      JOIN departments d ON s.department_id = d.id
      WHERE s.department_id = ?
      ORDER BY s.roll_no
    `, [req.user.department_id]);

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.markAttendance = async (req, res, next) => {
  const connection = await db.getConnection();

  try {
    const { attendance_date, entries } = req.body;

    if (!attendance_date || !Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({
        message: 'Date and entries required'
      });
    }

    let presentCount = 0;
    let absentCount = 0;

    await connection.beginTransaction();

    for (const entry of entries) {
      const [studentRows] = await connection.query(
        'SELECT * FROM students WHERE id=? AND department_id=?',
        [entry.student_id, req.user.department_id]
      );

      if (studentRows.length === 0) {
        throw new Error('You can mark attendance only for your department students');
      }

      await connection.query(
        'INSERT INTO attendance(student_id, department_id, attendance_date, status, marked_by) VALUES(?,?,?,?,?)',
        [entry.student_id, req.user.department_id, attendance_date, entry.status, req.user.id]
      );

      if (entry.status === 'Present') {
        presentCount++;
      }

      if (entry.status === 'Absent') {
        absentCount++;

        const s = studentRows[0];
        const msg = `Absent Alert: ${s.name} (${s.roll_no}) was absent on ${attendance_date}.`;

        await sendSnsMessage(msg, 'Student Absent Alert');

        if (s.parent_email) {
          await sendEmail(
            s.parent_email,
            'Student Attendance Alert',
            `Dear Parent,

Your ward ${s.name} (${s.roll_no}) was marked ABSENT on ${attendance_date}.

Please contact the department staff for more details.

Regards,
Smart Attendance System`
          );
        }

        await connection.query(
          'INSERT INTO notification_logs(student_id, type, message, recipient, status) VALUES(?,?,?,?,?)',
          [s.id, 'ABSENT', msg, s.parent_email || s.parent_phone, 'SENT']
        );
      }
    }

    await sendSnsMessage(
      `Daily Attendance Summary

Date: ${attendance_date}
Department ID: ${req.user.department_id}

Present Students: ${presentCount}
Absent Students: ${absentCount}
Total Students: ${entries.length}

Attendance submitted successfully.`,
      'Department Attendance Summary'
    );

    await connection.commit();

    res.json({
      message: `Attendance marked successfully. Present: ${presentCount}, Absent: ${absentCount}.`
    });
  } catch (err) {
    await connection.rollback();

    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'Duplicate attendance: attendance already marked for this date'
      });
    }

    next(err);
  } finally {
    connection.release();
  }
};

exports.departmentReport = async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        s.id,
        s.name,
        s.roll_no,
        SUM(a.status='Present') present_days,
        COUNT(a.id) total_days,
        ROUND((SUM(a.status='Present') / NULLIF(COUNT(a.id),0)) * 100,2) percentage
      FROM students s
      LEFT JOIN attendance a ON s.id = a.student_id
      WHERE s.department_id = ?
      GROUP BY s.id
      ORDER BY s.roll_no
    `, [req.user.department_id]);

    res.json(rows.map(r => ({
      ...r,
      percentage: r.percentage || 0
    })));
  } catch (err) {
    next(err);
  }
};