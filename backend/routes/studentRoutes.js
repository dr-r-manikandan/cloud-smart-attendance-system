const router = require('express').Router();
const c = require('../controllers/studentController');
const { verifyToken, allowRoles } = require('../middleware/authMiddleware');
router.use(verifyToken, allowRoles('student'));
router.get('/profile', c.profile);
router.get('/attendance', c.attendance);
module.exports = router;
