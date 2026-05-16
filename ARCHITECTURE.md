# MediLoop - Industry-Level Project Structure

A professional Node.js + Express + MongoDB application with clean architecture, separation of concerns, and best practices.

## Project Architecture

```
mediloopmain/
├── src/
│   ├── config/                    # Configuration files
│   │   ├── index.js              # Main config with env variables
│   │   └── database.js           # MongoDB connection management
│   │
│   ├── models/                    # Database models/repositories
│   │   ├── MedicineModel.js      # Medicine CRUD operations
│   │   └── UserModel.js          # User CRUD operations
│   │
│   ├── controllers/               # Business logic
│   │   ├── MedicineController.js # Medicine-related endpoints
│   │   └── AuthController.js     # Authentication endpoints
│   │
│   ├── routes/                    # API route definitions
│   │   ├── pages.js              # View routes and health check
│   │   ├── medicines.js          # Medicine API routes
│   │   └── auth.js               # Authentication routes
│   │
│   ├── middleware/                # Custom middleware
│   │   ├── validators.js         # Input validation middleware
│   │   └── errorHandler.js       # Error handling middleware
│   │
│   ├── utils/                     # Utility functions
│   │   └── helpers.js            # Reusable helper functions
│   │
│   └── validators/                # Data validation schemas
│       └── index.js              # Validation functions
│
├── views/                         # EJS templates
│   ├── index.ejs
│   ├── login.ejs
│   ├── signup.ejs
│   ├── donate.ejs
│   ├── find.ejs
│   ├── deliver.ejs
│   ├── profile.ejs
│   ├── verify.ejs
│   └── error.ejs
│
├── public/                        # Static files
│   ├── images/
│   ├── javascripts/
│   └── stylesheets/
│
├── bin/
│   └── www                        # Server entry point
│
├── app.js                         # Main application file
├── package.json                   # Dependencies
├── .env.example                   # Environment template
└── README.md                      # Documentation
```

## Design Patterns Used

### 1. **MVC Architecture**
- **Models**: Database access layer (MedicineModel, UserModel)
- **Views**: EJS templates for rendering
- **Controllers**: Business logic and request handling

### 2. **Repository Pattern**
Database operations are encapsulated in model classes:
```javascript
// Instead of direct DB queries everywhere
const medicine = await MedicineModel.create(data);
const medicines = await MedicineModel.findAll(query);
```

### 3. **Middleware Pattern**
Middleware for cross-cutting concerns:
- Validation middleware checks input
- Error handler middleware catches all errors
- Logger middleware tracks requests

### 4. **Separation of Concerns**
- **Config**: Environment and settings management
- **Models**: Data persistence
- **Controllers**: Business logic
- **Routes**: HTTP endpoints
- **Validators**: Input validation
- **Middleware**: Cross-cutting concerns
- **Utils**: Reusable utilities

## Core Components

### Configuration (src/config/index.js)
Centralized configuration for the entire application:
```javascript
- MongoDB connection URI
- Database names and collections
- Server port and environment
- Pagination defaults
- Security settings
```

### Database Connection (src/config/database.js)
Singleton pattern for database connection:
- Maintains single connection instance
- Lazy connection initialization
- Proper error handling
- Connection pooling with MongoDB driver

### Models (src/models/)

**MedicineModel.js**
- `create()`: Add new medicine donation
- `findAll()`: Query medicines with pagination
- `findById()`: Get single medicine
- `updateStatus()`: Change medicine status
- `delete()`: Remove medicine
- `search()`: Advanced search with filters

**UserModel.js**
- `create()`: Register new user
- `findByEmail()`: Lookup by email
- `findById()`: Get user by ID
- `update()`: Modify user data
- `delete()`: Remove user
- `verifyCredentials()`: Authenticate user

### Controllers (src/controllers/)

**MedicineController.js**
- REST endpoints for medicines
- Handles requests/responses
- Delegates to models
- Input validation checks

**AuthController.js**
- User registration logic
- Login authentication
- Profile management
- Password hashing

### Routes (src/routes/)

**pages.js**
- View rendering routes (`GET /`, `/login`, etc.)
- Health check endpoint (`GET /api/health`)

**medicines.js**
- Medicine CRUD operations
- Search and filtering
- Status updates

**auth.js**
- Registration (`POST /api/auth/register`)
- Login (`POST /api/auth/login`)
- Profile operations

### Middleware (src/middleware/)

**validators.js**
- Validates incoming request data
- Sets validated data on request object
- Returns 400 on validation failure

**errorHandler.js**
- Catches all errors
- Formats error responses
- Handles MongoDB-specific errors
- Provides stack traces in development

### Utils (src/utils/helpers.js)
Reusable utility functions:
- `normalizeString()`: Trim and clean strings
- `normalizeEmail()`: Lowercase and normalize emails
- `hashPassword()`: Secure password hashing
- `verifyPassword()`: Compare passwords
- `buildSearchQuery()`: MongoDB query builder
- `parsePagination()`: Validate pagination params

### Validators (src/validators/index.js)
Input validation functions:
- `validateMedicineDonation()`: Validate medicine data
- `validateRegistration()`: Validate signup data
- `validateLogin()`: Validate login credentials

## Request/Response Flow

### Adding a Medicine (Example)
```
1. POST /api/medicines
   ↓
2. validateMedicineMiddleware (validates input)
   ↓
3. MedicineController.create()
   ↓
4. MedicineModel.create() (saves to DB)
   ↓
5. Response with created medicine
```

### User Registration (Example)
```
1. POST /api/auth/register
   ↓
2. validateRegistrationMiddleware (validates input)
   ↓
3. AuthController.register()
   ↓
4. Check existing user (UserModel.findByEmail)
   ↓
5. Hash password (hashPassword util)
   ↓
6. UserModel.create() (saves to DB)
   ↓
7. Response with new user data
```

## Error Handling

Global error handler catches all errors:
```javascript
- MongoDB connection errors → 503
- Duplicate key errors → 409
- Validation errors → 400
- Not found errors → 404
- Default errors → 500
```

## Database Indexes

Automatically created on first run:

**Medicines Collection**
```javascript
{ status: 1, category: 1, location: 1, createdAt: -1 }
```
Purpose: Optimize filtering and sorting

**Users Collection**
```javascript
{ email: 1 } // Unique index
```
Purpose: Ensure email uniqueness and fast lookups

## API Endpoints

### Pages (View Routes)
- `GET /` - Home
- `GET /login` - Login page
- `GET /signup` - Register page
- `GET /donate` - Donation form
- `GET /find` - Search medicines
- `GET /deliver` - Delivery form
- `GET /profile` - User profile
- `GET /verify` - Verification form
- `GET /api/health` - Health check

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile
- `PATCH /api/auth/profile` - Update profile

### Medicines
- `POST /api/medicines` - Add medicine
- `GET /api/medicines` - List medicines
- `GET /api/medicines/:id` - Get single
- `PATCH /api/medicines/:id/status` - Update status
- `DELETE /api/medicines/:id` - Delete medicine

## Development Best Practices

### 1. Configuration Management
All config in `src/config/index.js` - no hardcoded values

### 2. Database Connection
- Single connection instance (singleton pattern)
- Lazy initialization
- Proper error handling

### 3. Error Handling
- Try-catch blocks in controllers
- Global error handler
- Meaningful error messages

### 4. Input Validation
- Validate at middleware layer
- Sanitize user input
- Reject early

### 5. Code Organization
- Controllers handle HTTP logic
- Models handle database logic
- Utils for reusable functions
- Validators for input rules

### 6. Security
- Password hashing with crypto.scrypt
- Timing-safe password comparison
- Input sanitization
- CORS enabled

## Dependencies

### Core
- **express**: Web framework
- **mongodb**: Database driver
- **ejs**: Template engine
- **cors**: Cross-origin support
- **dotenv**: Environment variables
- **morgan**: HTTP logging
- **cookie-parser**: Cookie parsing
- **http-errors**: Error utilities

### Dev
- **nodemon**: Auto-reload

## Environment Variables

```env
# Database
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB_NAME=mediloop

# Server
PORT=3000
NODE_ENV=development

# Collections
MEDICINES_COLLECTION=medicines
USERS_COLLECTION=users

# Logging
LOG_FORMAT=dev
LOG_LEVEL=info
```

## Running the Application

### Installation
```bash
npm install
```

### Development
```bash
npm run dev    # with auto-reload
npm start      # normal start
```

### Testing
```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Test medicine creation
curl -X POST http://localhost:3000/api/medicines \
  -H "Content-Type: application/json" \
  -d '{...}'
```

## Scaling Considerations

### Current Features
✓ Separation of concerns
✓ Reusable middleware
✓ Consistent error handling
✓ Database pooling
✓ Indexed queries
✓ Pagination support

### Future Enhancements
- [ ] JWT authentication middleware
- [ ] Rate limiting
- [ ] Request caching
- [ ] Database sharding
- [ ] Microservices architecture
- [ ] Async task queues
- [ ] API versioning
- [ ] Unit/Integration tests
- [ ] API documentation (Swagger)
- [ ] Performance monitoring

## Code Quality

This structure supports:
- **Testability**: Each layer independently testable
- **Maintainability**: Clear separation of concerns
- **Scalability**: Easy to add new features
- **Reusability**: Shared utilities and patterns
- **Debuggability**: Clear error messages and logging

## Status Code 2 Hackathon 2024

This project demonstrates industry-level best practices and professional architecture suitable for production applications.
