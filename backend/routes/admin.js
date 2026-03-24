const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.use(verifyToken, isAdmin);

router.get('/tests', adminController.getAllTests);
router.post('/tests', adminController.createTest);
router.post('/tests/:test_id/problems', adminController.addProblem);
router.put('/tests/:test_id/publish', adminController.publishTest);
router.put('/tests/:test_id/end', adminController.endTest);
router.get('/analytics', adminController.getAllAnalytics);
router.get('/tests/:test_id/leaderboard', adminController.getLeaderboard);
router.get('/tests/:test_id/plagiarism', adminController.getPlagiarismFlags);

module.exports = router;
