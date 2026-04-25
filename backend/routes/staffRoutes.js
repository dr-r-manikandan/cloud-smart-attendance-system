const router = require('express').Router();
const c = require('../controllers/staffController');
const { verifyToken, allowRoles } = require('../middleware/authMiddleware');
router.use(verifyToken, allowRoles('staff'));
router.get('/dashboard', c.dashboard);
router.get('/students', c.myDepartmentStudents);
router.post('/attendance', c.markAttendance);
router.get('/report', c.departmentReport);
module.exports = router;
