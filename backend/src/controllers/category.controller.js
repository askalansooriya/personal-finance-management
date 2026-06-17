const { Op } = require('sequelize');
const { Category } = require('../models');
const { successResponse, createdResponse, errorResponse } = require('../utils/response');
const { v4: uuidv4 } = require('uuid');

class CategoryController {
  // List all categories: system defaults (user_id IS NULL) + user's custom ones
  async list(req, res, next) {
    try {
      const categories = await Category.findAll({
        where: {
          [Op.or]: [
            { user_id: null },           // system defaults
            { user_id: req.user.user_id }, // user's custom
          ],
        },
        order: [['is_default', 'DESC'], ['name', 'ASC']],
      });
      return successResponse(res, categories);
    } catch (err) {
      next(err);
    }
  }

  async create(req, res, next) {
    try {
      const { name, icon, color, type } = req.body;

      const category = await Category.create({
        user_id: req.user.user_id,
        name,
        icon,
        color,
        type,
        is_default: false,
      });

      return createdResponse(res, category, 'Category created successfully');
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const category = await Category.findOne({
        where: { category_id: req.params.id, user_id: req.user.user_id },
      });

      if (!category) {
        return errorResponse(res, 'NOT_FOUND', 'Category not found or cannot be modified', 404);
      }

      await category.update(req.body);
      return successResponse(res, category, 'Category updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async delete(req, res, next) {
    try {
      const category = await Category.findOne({
        where: { category_id: req.params.id, user_id: req.user.user_id },
      });

      if (!category) {
        return errorResponse(res, 'NOT_FOUND', 'Category not found or cannot be deleted', 404);
      }

      await category.destroy();
      return successResponse(res, null, 'Category deleted successfully');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new CategoryController();
