const nodemailer = require('nodemailer');
const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');

// 🔹 Nodemailer (Parent Email)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function sendEmail(to, subject, text) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject,
    text
  });
}

// 🔹 SNS (System Notification)
const sns = new SNSClient({ region: process.env.AWS_REGION });

async function sendSnsMessage(message, subject) {
  if (!process.env.SNS_TOPIC_ARN) {
    console.log('SNS_TOPIC_ARN missing. Demo message:', message);
    return;
  }

  const command = new PublishCommand({
    TopicArn: process.env.SNS_TOPIC_ARN,
    Message: message,
    Subject: subject
  });

  await sns.send(command);
}

module.exports = { sendEmail, sendSnsMessage };