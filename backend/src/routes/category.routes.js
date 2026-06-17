const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createCategorySchema, updateCategorySchema } = require('../validators/category.validator');

router.use(authenticate);

router.get('/',       categoryController.list);
router.post('/',      validate(createCategorySchema), categoryController.create);
router.put('/:id',    validate(updateCategorySchema), categoryController.update);
router.delete('/:id', categoryController.delete);

module.exports = router;
