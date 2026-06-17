const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/monthly-summary',    reportController.monthlySummary);
router.get('/category-breakdown', reportController.categoryBreakdown);
router.get('/trend',              reportController.trend);
router.get('/savings-rate',       reportController.savingsRate);

module.exports = router;
