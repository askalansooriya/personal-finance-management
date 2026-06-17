const Joi = require('joi');

/**
 * Factory: returns an Express middleware that validates req.body against a Joi schema.
 */
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    const details = error.details.map((d) => d.message).join('; ');
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: details },
    });
  }
  req.body = value; // use sanitized value
  next();
};

/**
 * Validate query parameters
 */
const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, { abortEarly: false, allowUnknown: false, stripUnknown: true });
  if (error) {
    const details = error.details.map((d) => d.message).join('; ');
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: details },
    });
  }
  req.query = value;
  next();
};

module.exports = { validate, validateQuery };
