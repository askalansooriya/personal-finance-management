const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budget.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createBudgetSchema, updateBudgetSchema } = require('../validators/budget.validator');

router.use(authenticate);

router.get('/summary',  budgetController.getSummary);
router.get('/',         budgetController.list);
router.post('/',        validate(createBudgetSchema), budgetController.create);
router.get('/:id',      budgetController.getOne);
router.put('/:id',      validate(updateBudgetSchema), budgetController.update);
router.delete('/:id',   budgetController.delete);

module.exports = router;
