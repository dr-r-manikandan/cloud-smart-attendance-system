CREATE DATABASE IF NOT EXISTS smart_attendance;
USE smart_attendance;

DROP TABLE IF EXISTS notification_logs;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS departments;

CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','staff','student') NOT NULL,
  department_id INT NULL,
  status ENUM('active','inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  roll_no VARCHAR(50) NOT NULL UNIQUE,
  department_id INT NOT NULL,
  year VARCHAR(20) NOT NULL,
  section VARCHAR(20) NOT NULL,
  parent_phone VARCHAR(20),
  parent_email VARCHAR(150),
  student_email VARCHAR(150) NOT NULL UNIQUE,
  status ENUM('active','inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);

CREATE TABLE attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  department_id INT NOT NULL,
  attendance_date DATE NOT NULL,
  status ENUM('Present','Absent') NOT NULL,
  marked_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_attendance (student_id, attendance_date),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE,
  FOREIGN KEY (marked_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_type VARCHAR(50) NOT NULL,
  report_date DATE NOT NULL,
  department_id INT NULL,
  file_name VARCHAR(255),
  s3_url TEXT,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE notification_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NULL,
  type ENUM('ABSENT','LOW_ATTENDANCE') NOT NULL,
  message TEXT NOT NULL,
  recipient VARCHAR(200) NOT NULL,
  status ENUM('SENT','FAILED') DEFAULT 'SENT',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
);

-- Password for all demo users: password123
-- Demo password is stored plain only for easy college demo import.
SET @pass = 'password123';

INSERT INTO departments (name) VALUES ('CSE'), ('ECE'), ('EEE'), ('MECH');

INSERT INTO users (name, email, password, role, department_id) VALUES
('Admin User', 'admin@college.com', @pass, 'admin', NULL),
('CSE Staff', 'cse.staff@college.com', @pass, 'staff', 1),
('ECE Staff', 'ece.staff@college.com', @pass, 'staff', 2),
('Manikandan Student', 'mani@student.com', @pass, 'student', 1),
('Arun Student', 'arun@student.com', @pass, 'student', 1),
('Divya Student', 'divya@student.com', @pass, 'student', 2);

INSERT INTO students (user_id, name, roll_no, department_id, year, section, parent_phone, parent_email, student_email) VALUES
(4, 'R. Manikandan', 'CSE001', 1, 'Final Year', 'A', '+919876543210', 'parent1@example.com', 'mani@student.com'),
(5, 'Arun Kumar', 'CSE002', 1, 'Final Year', 'A', '+919876543211', 'parent2@example.com', 'arun@student.com'),
(6, 'Divya S', 'ECE001', 2, 'Third Year', 'B', '+919876543212', 'parent3@example.com', 'divya@student.com');
