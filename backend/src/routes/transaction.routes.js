const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate, validateQuery } = require('../middleware/validate.middleware');
const { createTransactionSchema, updateTransactionSchema, listTransactionQuerySchema } = require('../validators/transaction.validator');

router.use(authenticate);

router.get('/suggest-category', transactionController.suggestCategory);
router.get('/',    validateQuery(listTransactionQuerySchema), transactionController.list);
router.post('/',   validate(createTransactionSchema),         transactionController.create);
router.get('/:id', transactionController.getOne);
router.put('/:id', validate(updateTransactionSchema),         transactionController.update);
router.delete('/:id', transactionController.delete);

module.exports = router;
