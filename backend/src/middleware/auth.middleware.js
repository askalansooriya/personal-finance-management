const { verifyAccessToken } = require('../utils/jwt');
const { errorResponse } = require('../utils/response');
const { User } = require('../models');

/**
 * Protect routes — validate JWT and attach user to req
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'UNAUTHORIZED', 'Authorization token required', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await User.findByPk(decoded.userId);
    if (!user) {
      return errorResponse(res, 'UNAUTHORIZED', 'User no longer exists', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return errorResponse(res, 'TOKEN_EXPIRED', 'Access token has expired', 401);
    }
    if (error.name === 'JsonWebTokenError') {
      return errorResponse(res, 'INVALID_TOKEN', 'Invalid access token', 401);
    }
    next(error);
  }
};

module.exports = { authenticate };
