const { Op } = require('sequelize');
const { Category } = require('../models');

class CategoryService {
  /** Returns system defaults (user_id = null) + the user's own custom categories */
  async listForUser(userId) {
    return Category.findAll({
      where: {
        [Op.or]: [
          { user_id: null },
          { user_id: userId },
        ],
      },
      order: [
        ['is_default', 'DESC'],
        ['name', 'ASC'],
      ],
    });
  }

  async create(userId, { name, icon, color, type }) {
    return Category.create({
      user_id: userId,
      name,
      icon,
      color,
      type,
      is_default: false,
    });
  }

  async update(userId, categoryId, data) {
    const category = await Category.findOne({
      where: { category_id: categoryId, user_id: userId },
    });
    if (!category) {
      const err = new Error('Category not found or cannot be modified');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
    await category.update(data);
    return category;
  }

  async delete(userId, categoryId) {
    const deleted = await Category.destroy({
      where: { category_id: categoryId, user_id: userId },
    });
    if (!deleted) {
      const err = new Error('Category not found or cannot be deleted');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
  }
}

module.exports = new CategoryService();
