const router = require('express').Router();
const c = require('../controllers/notificationController');
const { verifyToken, allowRoles } = require('../middleware/authMiddleware');
router.get('/', verifyToken, allowRoles('admin'), c.logs);
module.exports = router;
