import { Link, useNavigate } from 'react-router-dom';
export default function Layout(){
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const nav = useNavigate();
  const logout = () => { localStorage.clear(); nav('/login'); };
  return <div className="sidebar">
    <h2>Smart Attendance</h2>
    <p>{user.name}<br/><small>{user.role}</small></p>
    {user.role==='admin' && <>
      <Link to="/admin">Dashboard</Link><Link to="/admin/add-department">Add Department</Link><Link to="/admin/add-staff">Add Staff</Link><Link to="/admin/add-student">Add Student</Link><Link to="/admin/students">Students</Link><Link to="/admin/staff">Staff</Link><Link to="/admin/reports">Reports</Link><Link to="/admin/low-attendance">Low Attendance</Link><Link to="/admin/notifications">Notifications</Link>
    </>}
    {user.role==='staff' && <><Link to="/staff">Dashboard</Link><Link to="/staff/attendance">Mark Attendance</Link><Link to="/staff/reports">Department Report</Link></>}
    {user.role==='student' && <><Link to="/student">Dashboard</Link><Link to="/student/profile">Profile</Link></>}
    <button onClick={logout}>Logout</button>
  </div>
}
