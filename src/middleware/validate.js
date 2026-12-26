function isJsonObject(body) {
  return typeof body === 'object' && body !== null && !Array.isArray(body);
}

// Creates a middleware that checks req.body with the validation function of any model.
// The function must return { errors, value }; the clean value replaces req.body.
function validate(validateBody, options) {
  return (req, res, next) => {
    if (!isJsonObject(req.body)) {
      return res.status(400).json({
        error: { status: 400, message: 'Request body must be a JSON object' },
      });
    }

    const { errors, value } = validateBody(req.body, options);
    if (errors.length > 0) {
      return res.status(400).json({
        error: { status: 400, message: 'Validation failed', details: errors },
      });
    }

    req.body = value;
    next();
  };
}

module.exports = validate;
