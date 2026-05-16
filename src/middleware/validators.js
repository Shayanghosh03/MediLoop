const {
  validateMedicineDonation,
  validateRegistration,
  validateLogin
} = require('../validators');

/**
 * Middleware to validate medicine donation data
 */
function validateMedicineMiddleware(req, res, next) {
  const validation = validateMedicineDonation(req.body || {});

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors
    });
  }

  req.medicineData = validation.data;
  next();
}

/**
 * Middleware to validate user registration
 */
function validateRegistrationMiddleware(req, res, next) {
  const validation = validateRegistration(req.body || {});

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors
    });
  }

  req.userData = validation.data;
  next();
}

/**
 * Middleware to validate login credentials
 */
function validateLoginMiddleware(req, res, next) {
  const validation = validateLogin(req.body || {});

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validation.errors
    });
  }

  req.credentials = validation.data;
  next();
}

module.exports = {
  validateMedicineMiddleware,
  validateRegistrationMiddleware,
  validateLoginMiddleware
};
