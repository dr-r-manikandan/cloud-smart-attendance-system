import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Layout from './layouts/Layout.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import StaffDashboard from './pages/StaffDashboard.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import AddDepartment from './pages/AddDepartment.jsx';
import AddStaff from './pages/AddStaff.jsx';
import AddStudent from './pages/AddStudent.jsx';
import StudentList from './pages/StudentList.jsx';
import StaffList from './pages/StaffList.jsx';
import MarkAttendance from './pages/MarkAttendance.jsx';
import AttendanceReport from './pages/AttendanceReport.jsx';
import LowAttendance from './pages/LowAttendance.jsx';
import NotificationHistory from './pages/NotificationHistory.jsx';
import Profile from './pages/Profile.jsx';

function PrivateRoute({ children, role }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/login" />;
  return children;
}

export default function App(){
  return <Routes>
    <Route path="/login" element={<Login/>}/>
    <Route path="/admin" element={<PrivateRoute role="admin"><Layout/><AdminDashboard/></PrivateRoute>}/>
    <Route path="/admin/add-department" element={<PrivateRoute role="admin"><Layout/><AddDepartment/></PrivateRoute>}/>
    <Route path="/admin/add-staff" element={<PrivateRoute role="admin"><Layout/><AddStaff/></PrivateRoute>}/>
    <Route path="/admin/add-student" element={<PrivateRoute role="admin"><Layout/><AddStudent/></PrivateRoute>}/>
    <Route path="/admin/students" element={<PrivateRoute role="admin"><Layout/><StudentList/></PrivateRoute>}/>
    <Route path="/admin/staff" element={<PrivateRoute role="admin"><Layout/><StaffList/></PrivateRoute>}/>
    <Route path="/admin/reports" element={<PrivateRoute role="admin"><Layout/><AttendanceReport/></PrivateRoute>}/>
    <Route path="/admin/low-attendance" element={<PrivateRoute role="admin"><Layout/><LowAttendance/></PrivateRoute>}/>
    <Route path="/admin/notifications" element={<PrivateRoute role="admin"><Layout/><NotificationHistory/></PrivateRoute>}/>
    <Route path="/staff" element={<PrivateRoute role="staff"><Layout/><StaffDashboard/></PrivateRoute>}/>
    <Route path="/staff/attendance" element={<PrivateRoute role="staff"><Layout/><MarkAttendance/></PrivateRoute>}/>
    <Route path="/staff/reports" element={<PrivateRoute role="staff"><Layout/><AttendanceReport staff/></PrivateRoute>}/>
    <Route path="/student" element={<PrivateRoute role="student"><Layout/><StudentDashboard/></PrivateRoute>}/>
    <Route path="/student/profile" element={<PrivateRoute role="student"><Layout/><Profile/></PrivateRoute>}/>
    <Route path="*" element={<Navigate to="/login"/>}/>
  </Routes>
}
