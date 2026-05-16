const crypto = require('crypto');
const { promisify } = require('util');
const config = require('../config');

const scryptAsync = promisify(crypto.scrypt);

/**
 * Normalize a string value by trimming whitespace
 */
function normalizeString(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

/**
 * Normalize and lowercase an email address
 */
function normalizeEmail(value) {
  return normalizeString(value).toLowerCase();
}

/**
 * Escape special regex characters
 */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Hash a password using crypto.scrypt
 */
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scryptAsync(password, salt, config.security.scryptKeyLength);
  return `${salt}:${derivedKey.toString('hex')}`;
}

/**
 * Verify a password against a stored hash
 */
async function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(':');

  if (!salt || !key) {
    return false;
  }

  try {
    const derivedKey = await scryptAsync(password, salt, config.security.scryptKeyLength);
    const storedBuffer = Buffer.from(key, 'hex');
    return storedBuffer.length === derivedKey.length && crypto.timingSafeEqual(storedBuffer, derivedKey);
  } catch (error) {
    return false;
  }
}

/**
 * Build MongoDB search query from query parameters
 */
function buildSearchQuery(queryParams) {
  const clauses = [];
  const searchText = normalizeString(queryParams.q);
  const category = normalizeString(queryParams.category);
  const location = normalizeString(queryParams.location);
  const status = normalizeString(queryParams.status);

  if (searchText) {
    const regex = new RegExp(escapeRegex(searchText), 'i');
    clauses.push({
      $or: [
        { medicineName: regex },
        { donorName: regex },
        { category: regex },
        { location: regex },
        { deliveryMethod: regex },
        { notes: regex }
      ]
    });
  }

  if (category && category !== 'all') {
    clauses.push({ category: new RegExp(`^${escapeRegex(category)}$`, 'i') });
  }

  if (location && location !== 'all') {
    clauses.push({
      $or: [
        { location: new RegExp(escapeRegex(location), 'i') },
        { deliveryMethod: new RegExp(escapeRegex(location), 'i') }
      ]
    });
  }

  if (status && status !== 'all') {
    clauses.push({ status: new RegExp(`^${escapeRegex(status)}$`, 'i') });
  }

  if (!clauses.length) {
    return {};
  }

  if (clauses.length === 1) {
    return clauses[0];
  }

  return { $and: clauses };
}

/**
 * Parse pagination parameters
 */
function parsePagination(query) {
  let limit = Math.max(Number.parseInt(query.limit, 10) || config.pagination.defaultLimit, config.pagination.minLimit);
  limit = Math.min(limit, config.pagination.maxLimit);
  
  const skip = Math.max(Number.parseInt(query.skip, 10) || 0, 0);
  
  return { limit, skip };
}

/**
 * Format API response
 */
function formatResponse(success, message, data = null, meta = null) {
  const response = {
    success,
    message
  };

  if (data !== null) {
    response.data = data;
  }

  if (meta !== null) {
    response.meta = meta;
  }

  return response;
}

/**
 * Generate error response
 */
function errorResponse(message, statusCode = 400) {
  return {
    response: formatResponse(false, message),
    statusCode
  };
}

/**
 * Validate MongoDB ObjectId
 */
function isValidObjectId(id) {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

module.exports = {
  normalizeString,
  normalizeEmail,
  escapeRegex,
  hashPassword,
  verifyPassword,
  buildSearchQuery,
  parsePagination,
  formatResponse,
  errorResponse,
  isValidObjectId
};
