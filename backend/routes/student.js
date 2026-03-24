const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);

router.get('/tests', studentController.getPublishedTests);
router.get('/tests/:test_id', studentController.getTestDetails);
router.post('/tests/:test_id/problems/:problem_id/submit', studentController.submitCode);
router.post('/tests/:test_id/violations', studentController.reportViolation);
router.get('/analytics', studentController.getAnalytics);

module.exports = router;
