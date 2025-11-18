# Authentication Implementation Guide

## Overview
This project now includes a complete authentication system using Basic Auth with hashed passwords stored in SQLite database.

## File Structure

```
lab4/
├── server.js          # Updated with auth routes and middleware
├── db.js              # Original database module for books
├── auth.js            # NEW: Authentication database module
├── middleware.js      # NEW: Authentication middleware
├── public/
│   ├── index.html     # Updated: Protected book management page
│   ├── signup.html    # NEW: User registration page
│   └── login.html     # NEW: User login page
└── books.db           # SQLite database (auto-created)
```

## Features

### 1. **User Registration (signup.html)**
   - Email validation
   - Password confirmation
   - Minimum 6 characters for password
   - Duplicate email detection
   - SHA-256 password hashing

### 2. **User Login (login.html)**
   - Email/password authentication
   - Session storage for credentials
   - Automatic redirection to book management

### 3. **Protected Routes**
   - All book API endpoints require authentication
   - Basic Auth headers on every request
   - Automatic logout on session expiry

### 4. **Security Features**
   - Passwords hashed using SHA-256
   - Basic Auth implementation
   - Session-based credential storage
   - Secure database storage

## Installation & Setup

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Start the server**:
   ```bash
   npm start
   ```
   or for development with auto-reload:
   ```bash
   npm run dev
   ```

3. **Access the application**:
   - Navigate to: `http://localhost:3000/signup.html`
   - Or: `http://localhost:3000/login.html`

## Usage Flow

1. **First Time Users**:
   - Go to `signup.html`
   - Enter email and password (min 6 chars)
   - Confirm password
   - Click "Зареєструватися"
   - Automatically redirected to login page

2. **Returning Users**:
   - Go to `login.html`
   - Enter email and password
   - Click "Увійти"
   - Redirected to book management page

3. **Managing Books**:
   - Once logged in, access `index.html`
   - Add, view, and delete books
   - User email displayed in header
   - Logout button available

## API Endpoints

### Authentication Endpoints (Public)
- `POST /api/auth/signup` - Register new user
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

- `POST /api/auth/login` - Authenticate user
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

### Book Endpoints (Protected - Require Auth)
- `GET /api/books` - Get all books
- `POST /api/books` - Add new book
- `DELETE /api/books` - Delete all books
- `DELETE /api/books/:id` - Delete specific book

All protected endpoints require `Authorization: Basic <credentials>` header.

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,  -- SHA-256 hashed
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Books Table
(Existing structure unchanged)

## Security Notes

1. **Password Hashing**: All passwords are hashed using SHA-256 before storage
2. **Basic Auth**: Uses HTTP Basic Authentication with Base64 encoding
3. **Session Storage**: Credentials stored in sessionStorage (cleared on logout)
4. **Protected Routes**: Middleware validates credentials on every request
5. **Error Handling**: Proper error messages without exposing sensitive info

## Testing

1. **Test Registration**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"email":"test@test.com","password":"test123"}'
   ```

2. **Test Login**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@test.com","password":"test123"}'
   ```

3. **Test Protected Route**:
   ```bash
   curl -X GET http://localhost:3000/api/books \
     -H "Authorization: Basic dGVzdEB0ZXN0LmNvbTp0ZXN0MTIz"
   ```

## Common Issues & Solutions

1. **"Authentication required" error**:
   - Make sure you're logged in
   - Check sessionStorage has authCredentials
   - Try logging out and back in

2. **"Email already exists" error**:
   - Email is already registered
   - Use a different email or login with existing account

3. **Redirected to login unexpectedly**:
   - Session expired or credentials invalid
   - Simply log in again

## Future Enhancements

- JWT tokens instead of Basic Auth
- Password reset functionality
- Remember me option
- User profile management
- Role-based access control
- OAuth integration

## Credits
Developed for Lab 4/5 - Web Development Course
