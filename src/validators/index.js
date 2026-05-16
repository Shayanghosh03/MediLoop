const { normalizeString, normalizeEmail } = require('../utils/helpers');
const config = require('../config');

/**
 * Validate medicine donation data
 */
function validateMedicineDonation(body) {
  const errors = [];

  const donorName = normalizeString(body?.donorName);
  const contact = normalizeString(body?.contact);
  const medicineName = normalizeString(body?.medicineName);

  if (!donorName) errors.push('donorName is required');
  if (!contact) errors.push('contact is required');
  if (!medicineName) errors.push('medicineName is required');

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      donorName,
      contact,
      medicineName,
      category: normalizeString(body.category) || 'general',
      location: normalizeString(body.location),
      quantity: normalizeString(body.quantity),
      deliveryMethod: normalizeString(body.deliveryMethod) || 'pickup',
      notes: normalizeString(body.notes),
      expiryDate: normalizeString(body.expiryDate) || null,
      ocrText: normalizeString(body.ocrText),
      ocrMedicineName: normalizeString(body.ocrMedicineName),
      ocrBatchNumber: normalizeString(body.ocrBatchNumber),
      ocrExpiryDate: normalizeString(body.ocrExpiryDate) || null,
      verificationStatus: normalizeString(body.verificationStatus),
      verifiedAt: normalizeString(body.verifiedAt) || null
    }
  };
}

/**
 * Validate user registration data
 */
function validateRegistration(body) {
  const errors = [];

  const firstName = normalizeString(body?.firstName);
  const lastName = normalizeString(body?.lastName);
  const email = normalizeEmail(body?.email);
  const phone = normalizeString(body?.phone);
  const password = normalizeString(body?.password);

  if (!firstName) errors.push('firstName is required');
  if (!lastName) errors.push('lastName is required');
  if (!email) errors.push('email is required');
  if (!phone) errors.push('phone is required');
  if (!password) errors.push('password is required');

  if (password && password.length < config.security.passwordMinLength) {
    errors.push(`password must be at least ${config.security.passwordMinLength} characters`);
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { firstName, lastName, email, phone, password }
  };
}

/**
 * Validate login data
 */
function validateLogin(body) {
  const errors = [];

  const email = normalizeEmail(body?.email);
  const password = normalizeString(body?.password);

  if (!email) errors.push('email is required');
  if (!password) errors.push('password is required');

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { email, password }
  };
}

module.exports = {
  validateMedicineDonation,
  validateRegistration,
  validateLogin
};
