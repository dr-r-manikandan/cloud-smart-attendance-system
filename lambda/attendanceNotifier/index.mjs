import mysql from 'mysql2/promise';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';

const sns = new SNSClient({ region: process.env.AWS_REGION });

async function sendMessage(message, subject) {
  console.log(message);
  if (!process.env.SNS_TOPIC_ARN) return;
  await sns.send(new PublishCommand({ TopicArn: process.env.SNS_TOPIC_ARN, Subject: subject.slice(0, 100), Message: message }));
}

export const handler = async (event) => {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    const today = new Date().toISOString().slice(0, 10);
    const [absents] = await db.execute(`SELECT s.id,s.name,s.roll_no,s.parent_email,s.parent_phone
      FROM attendance a JOIN students s ON a.student_id=s.id
      WHERE a.attendance_date=? AND a.status='Absent'`, [today]);

    for (const s of absents) {
      const msg = `Absent Alert: ${s.name} (${s.roll_no}) is absent today (${today}).`;
      await sendMessage(msg, 'Daily Absent Alert');
      await db.execute('INSERT INTO notification_logs(student_id,type,message,recipient,status) VALUES(?,?,?,?,?)', [s.id, 'ABSENT', msg, s.parent_email || s.parent_phone, 'SENT']);
    }

    const [low] = await db.execute(`SELECT s.id,s.name,s.roll_no,s.parent_email,s.student_email,
      ROUND((SUM(a.status='Present')/NULLIF(COUNT(a.id),0))*100,2) percentage
      FROM students s LEFT JOIN attendance a ON s.id=a.student_id
      GROUP BY s.id HAVING percentage < 75 OR percentage IS NULL`);

    for (const s of low) {
      const msg = `Low Attendance Warning: ${s.name} (${s.roll_no}) attendance is ${s.percentage || 0}%, below 75%.`;
      await sendMessage(msg, 'Low Attendance Warning');
      await db.execute('INSERT INTO notification_logs(student_id,type,message,recipient,status) VALUES(?,?,?,?,?)', [s.id, 'LOW_ATTENDANCE', msg, s.parent_email || s.student_email, 'SENT']);
    }

    return { statusCode: 200, body: JSON.stringify({ absents: absents.length, lowAttendance: low.length }) };
  } finally {
    await db.end();
  }
};
