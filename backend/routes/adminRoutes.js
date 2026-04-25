const router = require('express').Router();

const c = require('../controllers/adminController');
const { verifyToken, allowRoles } = require('../middleware/authMiddleware');

router.use(verifyToken, allowRoles('admin'));

router.get('/dashboard', c.dashboard);

router.post('/departments', c.addDepartment);
router.get('/departments', c.getDepartments);

router.post('/staff', c.addStaff);
router.get('/staff', c.getStaff);
router.put('/staff/:id', c.updateStaff);
router.delete('/staff/:id', c.deleteStaff);

router.post('/students', c.addStudent);
router.get('/students', c.getStudents);
router.put('/students/:id', c.updateStudent);
router.delete('/students/:id', c.deleteStudent);

router.get('/low-attendance', c.lowAttendance);
router.post('/send-low-alerts', c.sendLowAttendanceAlerts);

module.exports = router;