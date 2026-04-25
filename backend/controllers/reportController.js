const db = require('../db');
const { generateAttendancePdf } = require('../utils/pdfGenerator');
const { uploadFileToS3 } = require('../services/s3Service');

exports.overallReport = async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        s.id,
        s.name,
        s.roll_no,
        d.name AS department_name,
        SUM(a.status = 'Present') AS present_days,
        COUNT(a.id) AS total_days,
        ROUND((SUM(a.status = 'Present') / NULLIF(COUNT(a.id), 0)) * 100, 2) AS percentage
      FROM students s
      JOIN departments d ON s.department_id = d.id
      LEFT JOIN attendance a ON s.id = a.student_id
      GROUP BY s.id
      ORDER BY d.name, s.roll_no
    `);

    res.json(rows.map(r => ({ ...r, percentage: r.percentage || 0 })));
  } catch (err) {
    next(err);
  }
};

exports.dailyReport = async (req, res, next) => {
  try {
    const date = req.query.date;

    const [rows] = await db.query(`
      SELECT 
        s.name,
        s.roll_no,
        d.name AS department_name,
        a.status,
        a.attendance_date
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      JOIN departments d ON a.department_id = d.id
      WHERE a.attendance_date = ?
      ORDER BY d.name, s.roll_no
    `, [date]);

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.generatePdfReport = async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        s.name,
        s.roll_no,
        d.name AS department_name,
        SUM(a.status = 'Present') AS present_days,
        COUNT(a.id) AS total_days,
        ROUND((SUM(a.status = 'Present') / NULLIF(COUNT(a.id), 0)) * 100, 2) AS percentage
      FROM students s
      JOIN departments d ON s.department_id = d.id
      LEFT JOIN attendance a ON s.id = a.student_id
      GROUP BY s.id
      ORDER BY d.name, s.roll_no
    `);

    const fileName = `attendance-report-${Date.now()}.pdf`;

    const filePath = await generateAttendancePdf({
      title: 'Attendance Report',
      rows: rows.map(r => ({ ...r, percentage: r.percentage || 0 })),
      fileName
    });

    await db.query(
      'INSERT INTO reports(report_type, report_date, file_name, created_by) VALUES(?,?,?,?)',
      ['OVERALL', new Date(), fileName, req.user.id]
    );

    res.download(filePath, fileName);
  } catch (err) {
    next(err);
  }
};

exports.generateAndUploadS3 = async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        s.name,
        s.roll_no,
        d.name AS department_name,
        SUM(a.status = 'Present') AS present_days,
        COUNT(a.id) AS total_days,
        ROUND((SUM(a.status = 'Present') / NULLIF(COUNT(a.id), 0)) * 100, 2) AS percentage
      FROM students s
      JOIN departments d ON s.department_id = d.id
      LEFT JOIN attendance a ON s.id = a.student_id
      GROUP BY s.id
      ORDER BY d.name, s.roll_no
    `);

    const fileName = `daily-attendance-${Date.now()}.pdf`;

    const filePath = await generateAttendancePdf({
      title: 'Daily Attendance Report',
      rows: rows.map(r => ({ ...r, percentage: r.percentage || 0 })),
      fileName
    });

    const s3Url = await uploadFileToS3(filePath, `reports/${fileName}`);

    await db.query(
      'INSERT INTO reports(report_type, report_date, file_name, s3_url, created_by) VALUES(?,?,?,?,?)',
      ['DAILY', new Date(), fileName, s3Url, req.user.id]
    );

    res.json({
      message: 'Report generated and uploaded to S3',
      s3Url
    });
  } catch (err) {
    next(err);
  }
};

exports.listReports = async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT * FROM reports 
      ORDER BY created_at DESC
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
};