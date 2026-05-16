# MediLoop - Medication Sharing & Donation Platform

A community-driven platform that addresses healthcare accessibility by creating a sustainable medication sharing ecosystem.

## Project Structure

```
mediloopmain/
├── app.js                 # Main application with consolidated backend logic
├── package.json           # Project dependencies
├── .env.example           # Environment variables template
├── bin/
│   └── www               # Server entry point
├── public/
│   ├── images/
│   ├── javascripts/       # Client-side JavaScript
│   └── stylesheets/       # CSS stylesheets
└── views/                 # EJS view templates
    ├── index.ejs          # Home page
    ├── login.ejs          # Login page
    ├── signup.ejs         # Registration page
    ├── donate.ejs         # Medicine donation form
    ├── find.ejs           # Find medicines search page
    ├── deliver.ejs        # Delivery form
    ├── profile.ejs        # User profile page
    ├── verify.ejs         # Medicine verification form
    └── error.ejs          # Error page
```

## Features

- **Donate Medications**: Share unused medicines with the community
- **Find Medications**: Search for available medications in your area
- **Verify Safety**: Community-driven verification of medications
- **Delivery Support**: Coordinate delivery of medications
- **User Profiles**: Manage your donations and activities
- **Authentication**: Secure login and registration

## Installation

1. **Clone or extract the project**
   ```bash
   cd mediloopmain
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Copy `.env.example` to `.env`
   - Update MongoDB URI and database name

4. **Start the server**
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Access the application**
   - Open http://localhost:3000 in your browser

## API Routes

### Public Routes
- `GET /` - Home page
- `GET /login` - Login page
- `GET /signup` - Registration page

### Protected Routes (Require Login)
- `GET /donate` - Donation form
- `GET /find` - Find medications
- `GET /deliver` - Delivery form
- `GET /profile` - User profile
- `GET /verify` - Verification form

### API Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/medicines` - Add medicine donation
- `GET /api/medicines` - Search medicines
- `GET /api/medicines/:id` - Get medicine details
- `GET /api/health` - Health check

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Frontend**: EJS, Tailwind CSS
- **Authentication**: Password hashing with crypto.scrypt
- **Middleware**: CORS, Cookie Parser, Morgan Logger

## Dependencies

- express: Web framework
- ejs: Template engine
- mongodb: Database driver
- cors: Cross-origin resource sharing
- dotenv: Environment configuration
- morgan: HTTP logger
- cookie-parser: Cookie parsing
- http-errors: HTTP error handling

## Development Dependencies

- nodemon: Auto-reload on file changes

## Configuration

Create a `.env` file based on `.env.example`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB_NAME=mediloop
PORT=3000
NODE_ENV=development
```

## Consolidated Structure

This project has been refactored to consolidate the backend logic:

- **Before**: Separate `backend/`, `routes/`, and `models/` folders
- **After**: All backend logic consolidated into `app.js`

- **Before**: HTML files in `frontend/` folder
- **After**: EJS template files in `views/` folder

This improves maintainability and reduces file complexity.

## Error Handling

The application includes comprehensive error handling:
- Invalid routes return 404 errors
- Invalid requests return 400 errors
- Server errors return 500 errors
- All errors are logged and displayed appropriately

## Database

### Collections
1. **medicines**: Stores medication donations
   - Fields: donorName, contact, medicineName, category, location, quantity, deliveryMethod, notes, expiryDate, status, createdAt, updatedAt

2. **users**: Stores user accounts
   - Fields: firstName, lastName, email, phone, passwordHash, authProvider, createdAt, updatedAt

### Indexes
- Medicines: Composite index on status, category, location, createdAt
- Users: Unique index on email

## Performance Notes

- Database connections are cached and reused
- Indexes are created for optimized queries
- Query limits prevent excessive data retrieval
- Password hashing uses crypto.scrypt for security

## Next Steps

1. Add email verification for registrations
2. Implement JWT tokens for sessions
3. Add admin dashboard for moderation
4. Implement real-time notifications
5. Add image uploads for medicines
6. Implement payment/transaction system
7. Add search filters and sorting

## Support

For issues or questions, contact: info@mediloop.org
Phone: +91 96414037781

## License

This project is part of Status Code 2 Hackathon 2024
