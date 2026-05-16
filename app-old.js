require('dotenv').config();
const createError = require('http-errors');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');
const crypto = require('crypto');
const { promisify } = require('util');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DATABASE_NAME = process.env.MONGODB_DB_NAME || 'mediloop';
const MEDICINES_COLLECTION = 'medicines';
const USERS_COLLECTION = 'users';
const scryptAsync = promisify(crypto.scrypt);

// ============ VIEW ENGINE SETUP ============
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// ============ MIDDLEWARE SETUP ============
app.use(logger('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// ============ DATABASE CONNECTION ============
let database = null;
let databasePromise = null;
let medicineIndexesPromise = null;
let userIndexesPromise = null;

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getDatabase() {
  if (database) {
    return database;
  }

  if (!databasePromise) {
    const client = new MongoClient(MONGODB_URI);
    databasePromise = client.connect()
      .then((connectedClient) => {
        database = connectedClient.db(DATABASE_NAME);
        return database;
      })
      .catch((error) => {
        databasePromise = null;
        throw error;
      });
  }

  return databasePromise;
}

async function getMedicinesCollection() {
  const db = await getDatabase();
  const collection = db.collection(MEDICINES_COLLECTION);

  if (!medicineIndexesPromise) {
    medicineIndexesPromise = collection.createIndex(
      { status: 1, category: 1, location: 1, createdAt: -1 },
      { name: 'medicine_filters_index' }
    ).catch((error) => {
      medicineIndexesPromise = null;
      throw error;
    });
  }

  await medicineIndexesPromise;
  return collection;
}

async function getUsersCollection() {
  const db = await getDatabase();
  const collection = db.collection(USERS_COLLECTION);

  if (!userIndexesPromise) {
    userIndexesPromise = collection.createIndex(
      { email: 1 },
      { unique: true, name: 'unique_user_email' }
    ).catch((error) => {
      userIndexesPromise = null;
      throw error;
    });
  }

  await userIndexesPromise;
  return collection;
}

// ============ HELPER FUNCTIONS ============
function normalizeString(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

function normalizeEmail(value) {
  return normalizeString(value).toLowerCase();
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scryptAsync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

async function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(':');

  if (!salt || !key) {
    return false;
  }

  const derivedKey = await scryptAsync(password, salt, 64);
  const storedBuffer = Buffer.from(key, 'hex');
  return storedBuffer.length === derivedKey.length && crypto.timingSafeEqual(storedBuffer, derivedKey);
}

function buildMedicineDocument(body) {
  const donorName = normalizeString(body.donorName);
  const contact = normalizeString(body.contact);
  const medicineName = normalizeString(body.medicineName);
  const category = normalizeString(body.category) || 'general';
  const location = normalizeString(body.location);
  const quantity = normalizeString(body.quantity);
  const deliveryMethod = normalizeString(body.deliveryMethod) || 'pickup';
  const notes = normalizeString(body.notes);

  if (!donorName || !contact || !medicineName) {
    return {
      error: 'donorName, contact, and medicineName are required'
    };
  }

  return {
    document: {
      donorName,
      contact,
      medicineName,
      category,
      location,
      quantity,
      deliveryMethod,
      notes,
      expiryDate: normalizeString(body.expiryDate) || null,
      status: 'available',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  };
}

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

// ============ ROUTES - PAGE RENDERS ============
app.get('/', (req, res) => {
  res.render('index', { title: 'MediLoop - Medication Sharing & Donation' });
});

app.get('/login', (req, res) => {
  res.render('login', { title: 'Login - MediLoop' });
});

app.get('/signup', (req, res) => {
  res.render('signup', { title: 'Sign Up - MediLoop' });
});

app.get('/donate', (req, res) => {
  res.render('donate', { title: 'Donate Medicine - MediLoop' });
});

app.get('/find', (req, res) => {
  res.render('find', { title: 'Find Medicine - MediLoop' });
});

app.get('/deliver', (req, res) => {
  res.render('deliver', { title: 'Deliver Medicine - MediLoop' });
});

app.get('/profile', (req, res) => {
  res.render('profile', { title: 'My Profile - MediLoop' });
});

app.get('/verify', (req, res) => {
  res.render('verify', { title: 'Verify Medicine - MediLoop' });
});

// ============ API ROUTES - HEALTH ============
app.get('/api/health', async (req, res) => {
  try {
    await getDatabase();
    res.json({ status: 'ok', message: 'MediLoop backend running', database: DATABASE_NAME });
  } catch (error) {
    res.status(503).json({
      status: 'degraded',
      message: 'MediLoop backend running, but MongoDB is unavailable',
      error: error.message
    });
  }
});

// ============ API ROUTES - MEDICINES ============
app.post(['/api/donations', '/api/medicines'], async (req, res, next) => {
  try {
    const payload = buildMedicineDocument(req.body || {});

    if (payload.error) {
      return res.status(400).json({ success: false, message: payload.error });
    }

    const collection = await getMedicinesCollection();
    const result = await collection.insertOne(payload.document);

    res.status(201).json({
      success: true,
      message: 'Medicine donation saved successfully',
      data: {
        id: result.insertedId,
        ...payload.document,
        _id: result.insertedId
      }
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/medicines', async (req, res, next) => {
  try {
    const collection = await getMedicinesCollection();
    const query = buildSearchQuery(req.query || {});
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 24, 1), 100);

    const medicines = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    res.json({
      success: true,
      count: medicines.length,
      data: medicines
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/medicines/:id', async (req, res, next) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid medicine id' });
    }

    const collection = await getMedicinesCollection();
    const medicine = await collection.findOne({ _id: new ObjectId(req.params.id) });

    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }

    res.json({ success: true, data: medicine });
  } catch (error) {
    next(error);
  }
});

// ============ API ROUTES - AUTHENTICATION ============
app.post('/api/auth/login', (req, res) => {
  (async () => {
    const email = normalizeEmail(req.body?.email);
    const password = normalizeString(req.body?.password);

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const usersCollection = await getUsersCollection();
    const user = await usersCollection.findOne({ email });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    return res.json({
      success: true,
      message: 'Login successful',
      data: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone
      }
    });
  })().catch((error) => {
    console.error(error);
    res.status(500).json({ success: false, message: 'Unable to complete login' });
  });
});

app.post('/api/auth/register', (req, res) => {
  (async () => {
    const firstName = normalizeString(req.body?.firstName);
    const lastName = normalizeString(req.body?.lastName);
    const email = normalizeEmail(req.body?.email);
    const phone = normalizeString(req.body?.phone);
    const password = normalizeString(req.body?.password);

    if (!firstName || !lastName || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const usersCollection = await getUsersCollection();
    const existingUser = await usersCollection.findOne({ email });

    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();

    const result = await usersCollection.insertOne({
      firstName,
      lastName,
      email,
      phone,
      passwordHash,
      authProvider: 'local',
      createdAt: now,
      updatedAt: now
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        id: result.insertedId,
        firstName,
        lastName,
        email,
        phone
      }
    });
  })().catch((error) => {
    if (error && error.code === 11000) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    console.error(error);
    res.status(500).json({ success: false, message: 'Unable to complete registration' });
  });
});

// ============ ERROR HANDLING ============
app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error', { error: err.message });
});

module.exports = app;
