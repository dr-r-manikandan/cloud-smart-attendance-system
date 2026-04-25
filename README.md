# Cloud-Based Smart Attendance Monitoring & Alert System using AWS

This is a beginner-friendly full-stack project for college attendance monitoring.

## Main Features

- 3 login roles: Admin, Department Staff, Student
- Admin can add departments, staff, and students
- One staff is assigned to one department
- Staff can mark attendance only for their own department students
- Student can view only their own profile and attendance percentage
- Automatic absent alert after staff attendance submission
- Admin can send below-75% warning alerts
- PDF report download
- PDF report upload to AWS S3
- AWS-ready backend, frontend, RDS MySQL, Lambda, SNS, CloudWatch, EC2, Route 53 guidance

## Demo Login

After importing `backend/schema.sql`, use:

- Admin: `admin@college.com` / `password123`
- CSE Staff: `cse.staff@college.com` / `password123`
- ECE Staff: `ece.staff@college.com` / `password123`
- Student: `mani@student.com` / `password123`

## Project Structure

```text
attendance-system
  backend
    controllers
    routes
    middleware
    services
    utils
    uploads
    .env.example
    db.js
    schema.sql
    server.js
    package.json
  frontend
    src
      components
      layouts
      pages
      services
    .env.example
    package.json
    vite.config.js
  lambda
    attendanceNotifier
      index.mjs
      package.json
  docs
    BEGINNER_GUIDE.md
```

## Local Setup in VS Code

### 1. Install Requirements

Install:

- Node.js
- MySQL Server or use AWS RDS MySQL
- VS Code

### 2. Database Setup

Open MySQL and run:

```sql
SOURCE backend/schema.sql;
```

Or copy and paste the full SQL from `backend/schema.sql`.

### 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Edit `.env` with your local MySQL or AWS RDS values.

### 4. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open:

```text
http://localhost:5173
```

## Important Flow

### Admin Flow

1. Login as admin.
2. Add department.
3. Add department staff and assign department.
4. Add students under department.
5. View all students and reports.
6. Download PDF report.
7. Upload PDF report to S3.
8. Send below-75% email alert.

### Staff Flow

1. Login as staff.
2. Staff sees only assigned department students.
3. Staff selects date.
4. Staff marks Present or Absent.
5. Submit attendance.
6. Absent student alert is sent using SNS logic.

### Student Flow

1. Login as student.
2. View profile.
3. View attendance history.
4. View attendance percentage.
5. Warning is shown if attendance is below 75%.

## AWS Deployment Summary

### RDS MySQL

1. AWS Console → RDS → Create database.
2. Choose MySQL.
3. Select Free tier if available.
4. Set username and password.
5. Enable public access only for learning/testing.
6. Add EC2 security group access to RDS port 3306.
7. Import `backend/schema.sql`.

### EC2

1. AWS Console → EC2 → Launch Instance.
2. Choose Ubuntu.
3. Create or select key pair.
4. Allow ports: 22, 80, 443, 5000, 5173 for testing.
5. Connect using SSH.
6. Install Node.js, npm, nginx, git.
7. Upload project or clone from your GitHub.
8. Run backend using PM2.
9. Build frontend using `npm run build` and serve through nginx.

### Elastic IP

1. EC2 → Elastic IPs.
2. Allocate Elastic IP.
3. Associate with EC2 instance.
4. Now your server IP will not change.

### S3

1. S3 → Create bucket.
2. Name example: `college-attendance-reports`.
3. Keep public access blocked.
4. Give IAM user/role permission for `s3:PutObject`.
5. Add bucket name in backend `.env`.

### SNS

1. SNS → Create topic.
2. Choose Standard topic.
3. Add email subscription.
4. Confirm subscription from email inbox.
5. Copy Topic ARN to `.env`.

### Lambda

1. Lambda → Create function.
2. Runtime: Node.js 20.
3. Upload `lambda/attendanceNotifier` as zip.
4. Add environment variables: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, AWS_REGION, SNS_TOPIC_ARN.
5. Add IAM permission for SNS and CloudWatch Logs.
6. If RDS is private, attach Lambda to same VPC.

### EventBridge Scheduler

1. EventBridge → Scheduler → Create schedule.
2. Choose daily time, for example 6:00 PM.
3. Target: Lambda function.
4. Enable schedule.

### CloudWatch

- Backend EC2 logs can be checked using PM2 logs.
- Lambda logs are automatically visible in CloudWatch Logs.
- Go to CloudWatch → Log groups → select Lambda log group.

### Route 53

1. Route 53 → Hosted zones.
2. Create hosted zone for your domain.
3. Add A record pointing to Elastic IP.
4. Example: `attendance.yourdomain.com` → Elastic IP.

## Testing Checklist

- Admin login works.
- Admin can add department.
- Admin can add staff.
- Admin can add student.
- Staff login shows only own department students.
- Staff cannot mark other department student attendance.
- Duplicate attendance for same date is blocked.
- Student login shows only own attendance.
- Attendance percentage is calculated.
- PDF download works.
- S3 upload works after AWS credentials are configured.
- SNS alerts work after topic and subscription are configured.
- Notification history is saved.
