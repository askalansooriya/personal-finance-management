/**
 * Standard API response helpers
 */

const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
  });
};

const createdResponse = (res, data, message = 'Created successfully') => {
  return res.status(201).json({
    success: true,
    data,
    message,
  });
};

const errorResponse = (res, code, message, statusCode = 400) => {
  return res.status(statusCode).json({
    success: false,
    error: { code, message },
  });
};

const paginatedResponse = (res, data, pagination, message = 'Success') => {
  return res.status(200).json({
    success: true,
    data,
    pagination,
    message,
  });
};

module.exports = { successResponse, createdResponse, errorResponse, paginatedResponse };
