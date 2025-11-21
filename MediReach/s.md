# MediReach - Project Synopsis

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture](#architecture)
4. [Database Schema](#database-schema)
5. [Features](#features)
6. [User Workflows](#user-workflows)
7. [API Endpoints](#api-endpoints)
8. [Project Structure](#project-structure)
9. [Setup Instructions](#setup-instructions)
10. [Key Services](#key-services)
11. [Security Features](#security-features)
12. [Future Enhancements](#future-enhancements)

---

## 🎯 Project Overview

**MediReach** is a mobile application platform designed to connect individuals with surplus medicines to Non-Governmental Organizations (NGOs) and healthcare facilities in need. The platform facilitates medicine donation, tracks expiry dates, manages inventory, and enables NGOs to create drives requesting specific medicines.

### Core Purpose
- **Reduce Medicine Waste**: Help individuals donate unused/expiring medicines instead of disposing them
- **Bridge Healthcare Gap**: Connect donors with organizations serving underprivileged communities
- **Inventory Management**: Track medicine expiry dates and receive timely alerts
- **Transparent Donation Process**: Enable NGOs to request medicines and manage donations efficiently

---

## 🛠 Technology Stack

### Frontend (Mobile App)
- **Framework**: React Native with Expo
- **Navigation**: React Navigation (Native Stack, Bottom Tabs)
- **State Management**: React Hooks (useState, useEffect)
- **Storage**: AsyncStorage for local data persistence
- **HTTP Client**: Axios/Fetch API
- **Authentication**: JWT (JSON Web Tokens)
- **UI Components**: Custom components with Expo Vector Icons
- **Additional Libraries**:
  - Expo Camera (for QR code scanning)
  - Expo Barcode Scanner
  - Expo Audio/AV (for notifications)
  - React Native Swiper

### Backend (Server)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL (with mysql2 driver)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Email Service**: Nodemailer
- **Cron Jobs**: node-cron (for scheduled tasks)
- **Environment Variables**: dotenv

### Database
- **RDBMS**: MySQL
- **Connection**: Connection pooling for efficient database access

---

## 🏗 Architecture

### System Architecture
```
┌─────────────────┐
│  React Native   │
│  Mobile App     │
│  (Expo)         │
└────────┬────────┘
         │
         │ HTTP/REST API
         │
┌────────▼────────┐
│  Express.js     │
│  Backend Server │
│  (Node.js)      │
└────────┬────────┘
         │
         │ SQL Queries
         │
┌────────▼────────┐
│     MySQL       │
│   Database      │
└─────────────────┘
```

### Application Flow
1. **Client-Server Communication**: RESTful API architecture
2. **Authentication**: JWT-based token authentication
3. **Data Persistence**: MySQL database with relational structure
4. **Background Services**: Scheduled tasks for expiry checks
5. **Email Notifications**: Automated email service for OTP and alerts

---

## 🗄 Database Schema

### Tables Overview

#### 1. **users**
- Stores user account information
- Fields: `id`, `name`, `email`, `password`, `phone`, `user_type` (individual/organization), `is_verified`, `created_at`, `updated_at`
- Indexes on `email` (unique)

#### 2. **otps**
- Manages OTP codes for email verification and password reset
- Fields: `id`, `email`, `otp_code`, `type` (signup/reset_password), `expires_at`, `is_used`, `created_at`
- Foreign key to `users.email`

#### 3. **medicines**
- Stores medicine inventory for individual users
- Fields: `id`, `user_id`, `name`, `batch_number`, `expiry_date`, `manufacturer`, `quantity`, `qr_code`, `status` (active/donated/expired/disposed), `created_at`, `updated_at`
- Indexes on `user_id`, `expiry_date`, `status`
- Foreign key to `users.id`

#### 4. **ngo_drives**
- Stores medicine requests created by NGOs
- Fields: `id`, `ngo_id`, `medicine_name`, `quantity_needed`, `urgency` (low/medium/high), `location`, `description`, `proof_document`, `status` (active/fulfilled/cancelled), `created_at`, `updated_at`
- Indexes on `ngo_id`, `status`, `urgency`
- Foreign key to `users.id`

#### 5. **donations**
- Tracks medicine donations from individuals to NGOs
- Fields: `id`, `donor_id`, `ngo_id`, `medicine_id`, `drive_id`, `quantity_donated`, `donation_date`, `status` (pending/approved/rejected/completed), `notes`, `created_at`, `updated_at`
- Foreign keys to `users.id` (donor & NGO), `medicines.id`, `ngo_drives.id`
- Indexes on `donor_id`, `ngo_id`, `medicine_id`, `status`

#### 6. **notifications**
- Manages user notifications and alerts
- Fields: `id`, `user_id`, `title`, `message`, `type` (expiry_alert/donation_request/donation_approved/donation_rejected/general), `is_read`, `related_id`, `created_at`
- Foreign key to `users.id`
- Indexes on `user_id`, `is_read`, `type`

---

## ✨ Features

### For Individual Users
1. **User Registration & Authentication**
   - Email-based signup with OTP verification
   - Secure login with JWT tokens
   - Password reset functionality
   - User type selection (Individual/Organization)

2. **Medicine Inventory Management**
   - Add medicines with details (name, batch number, expiry date, manufacturer, quantity)
   - QR code scanning for medicine entry
   - View inventory with filtering (status, search)
   - Update medicine details
   - Delete medicines
   - Track expiry dates

3. **Expiry Alerts**
   - Automatic notifications for medicines expiring within 30 days
   - Daily background checks for expiring medicines
   - Visual indicators for expiry status (safe/expiring/expired)

4. **Donation Management**
   - Browse NGO drives (medicine requests)
   - Donate medicines to NGOs
   - Track donation status (pending/approved/rejected/completed)
   - View donation history

5. **Notifications**
   - Real-time notifications for expiry alerts
   - Donation request updates
   - Approval/rejection notifications

### For NGO/Organization Users
1. **Drive Management**
   - Create medicine drives (requests)
   - Specify medicine name, quantity needed, urgency level
   - Add location and description
   - Upload proof documents
   - Update drive status

2. **Donation Management**
   - View incoming donation requests
   - Approve or reject donations
   - Track fulfilled drives
   - View donation history

3. **Inventory Tracking**
   - View received medicines
   - Track donation status

4. **Notifications**
   - New donation request alerts
   - Drive fulfillment notifications

---

## 🔄 User Workflows

### Individual User Flow

#### 1. **Registration Flow**
```
Onboarding Screen → Signup Screen → OTP Verification → User Type Selection → Login
```

#### 2. **Medicine Management Flow**
```
Home → Add Medicine → (Manual Entry / QR Scan) → Save → Inventory View
```

#### 3. **Donation Flow**
```
Home → Browse Drives → Select Drive → Select Medicine → Create Donation → Track Status
```

#### 4. **Expiry Alert Flow**
```
Background Service → Check Expiry Dates → Create Notification → User Views Alert → Donate/Dispose
```

### NGO User Flow

#### 1. **Drive Creation Flow**
```
Home → Create Drive → Enter Details → Upload Proof → Publish Drive
```

#### 2. **Donation Approval Flow**
```
Notification → View Donation Request → Review Details → Approve/Reject → Update Status
```

---

## 🔌 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /signup` - User registration
- `POST /verify-signup-otp` - Verify OTP for signup
- `POST /resend-otp` - Resend OTP code
- `POST /login` - User login
- `POST /forgot-password` - Request password reset
- `POST /verify-reset-otp` - Verify OTP for password reset
- `POST /reset-password` - Reset password
- `POST /update-user-type` - Update user type
- `POST /logout` - User logout
- `GET /test` - Test connection

### Medicine Routes (`/api/medicine`)
- `POST /add` - Add medicine to inventory (Protected)
- `GET /` - Get user's medicines (Protected)
- `PUT /:id` - Update medicine (Protected)
- `DELETE /:id` - Delete medicine (Protected)
- `GET /expiring` - Get expiring medicines (Protected)

### Donation Routes (`/api/donation`)
- `POST /drives` - Create NGO drive (Protected)
- `GET /drives` - Get all drives (Protected)
- `GET /drives/my` - Get my drives (Protected)
- `PUT /drives/:id/status` - Update drive status (Protected)
- `POST /create` - Create donation (Protected)
- `GET /requests` - Get donations for NGO (Protected)
- `PUT /requests/:id/status` - Update donation status (Protected)
- `GET /my` - Get my donations (Protected)

### Notification Routes (`/api/notifications`)
- `GET /` - Get user notifications (Protected)
- `GET /count` - Get unread notification count (Protected)
- `PUT /:id/read` - Mark notification as read (Protected)
- `PUT /mark-all-read` - Mark all notifications as read (Protected)
- `DELETE /:id` - Delete notification (Protected)

---

## 📁 Project Structure

```
MediReach/
│
├── client/                          # React Native Mobile App
│   ├── App.js                       # Main app entry point
│   ├── index.js                     # App initialization
│   ├── app.json                     # Expo configuration
│   ├── package.json                 # Client dependencies
│   │
│   ├── assets/                      # Static assets
│   │   ├── images/                  # Image files
│   │   └── audio/                   # Audio files (beep.mp3)
│   │
│   └── src/
│       ├── components/             # Reusable components
│       │   └── ui/                  # UI components
│       │       ├── Button.js
│       │       └── NotificationBadge.js
│       │
│       ├── config/                  # Configuration files
│       │   └── api.js               # API configuration & endpoints
│       │
│       ├── navigation/             # Navigation setup
│       │   ├── AppNavigator.js     # Main navigator
│       │   ├── AuthNavigator.js    # Authentication flow
│       │   ├── MainNavigator.js    # Main app navigator
│       │   ├── IndividualNavigator.js  # Individual user navigation
│       │   ├── NGONavigator.js     # NGO user navigation
│       │   └── OnboardingNavigator.js  # Onboarding flow
│       │
│       └── screens/                 # Screen components
│           ├── auth/                # Authentication screens
│           │   ├── LoginScreen.js
│           │   ├── SignupScreen.js
│           │   ├── SignupSecondScreen.js
│           │   ├── OTPVerificationScreen.js
│           │   ├── OTPVerificationResetScreen.js
│           │   ├── ForgotPasswordScreen.js
│           │   └── CreateNewPasswordScreen.js
│           │
│           ├── common/              # Common screens
│           │   ├── SplashScreen.js
│           │   └── LoadingScreen.js
│           │
│           ├── onboarding/         # Onboarding screens
│           │   └── OnboardingScreen.js
│           │
│           └── main/                # Main app screens
│               ├── HomeScreenIndividual.js
│               ├── HomeScreenNGO.js
│               ├── individual/      # Individual user screens
│               │   ├── IndAddScreen.js
│               │   ├── IndIventory.js
│               │   └── InvDonate.js
│               ├── ngo/             # NGO user screens
│               │   ├── NgoAddScreen.js
│               │   ├── NgoDonations.js
│               │   └── NgoInventory.js
│               └── shared/          # Shared screens
│                   ├── NotificationScreen.js
│                   └── ProfileScreen.js
│
├── server/                          # Node.js Backend
│   ├── package.json                 # Server dependencies
│   │
│   └── src/
│       ├── server.js                # Server entry point
│       ├── app.js                   # Express app configuration
│       │
│       ├── config/                  # Configuration files
│       │   ├── db.js                # Database connection
│       │   ├── email.config.js      # Email service configuration
│       │   └── emailTempletes.js    # Email templates
│       │
│       ├── controllers/             # Request handlers
│       │   ├── authController.js    # Authentication logic
│       │   ├── medicineController.js  # Medicine management
│       │   ├── donationController.js   # Donation management
│       │   └── notificationController.js  # Notification management
│       │
│       ├── routes/                  # API routes
│       │   ├── authRoutes.js
│       │   ├── medicineRoutes.js
│       │   ├── donationRoutes.js
│       │   └── notificationRoutes.js
│       │
│       ├── services/                # Business logic services
│       │   ├── emailService.js      # Email sending service
│       │   ├── otpService.js        # OTP generation & verification
│       │   └── expiryCheckService.js # Medicine expiry checking
│       │
│       └── utils/                     # Utility functions
│           └── tokenUtils.js         # JWT token utilities
│
├── database_schema.sql              # Database schema file
└── MEDI.mwb                         # MySQL Workbench model file
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server (v8.0 or higher)
- Expo CLI (for mobile app development)
- Git

### Backend Setup

1. **Navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file in the `server` directory:
   ```env
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASS=your_mysql_password
   DB_NAME=medireach
   DB_PORT=3306
   JWT_SECRET=your_jwt_secret_key
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

4. **Set up the database**
   - Create MySQL database:
     ```sql
     CREATE DATABASE medireach;
     ```
   - Run the schema file:
     ```bash
     mysql -u your_username -p medireach < ../database_schema.sql
     ```

5. **Start the server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```
   Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API endpoint**
   Update `client/src/config/api.js` with your server IP address:
   ```javascript
   export const BASE_URL = "http://YOUR_SERVER_IP:5000/api"
   ```

4. **Start the Expo development server**
   ```bash
   npm start
   # or
   expo start
   ```

5. **Run on device/emulator**
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Scan QR code with Expo Go app on your phone

---

## 🔧 Key Services

### 1. Authentication Service
- **Email Verification**: OTP-based email verification during signup
- **Password Reset**: Secure password reset flow with OTP verification
- **JWT Token Management**: Token generation, validation, and refresh
- **User Type Management**: Support for Individual and Organization user types

### 2. Medicine Management Service
- **CRUD Operations**: Create, Read, Update, Delete medicines
- **Expiry Tracking**: Automatic tracking of medicine expiry dates
- **Status Management**: Track medicine status (active/donated/expired/disposed)
- **QR Code Support**: QR code generation and scanning for medicine entry
- **Batch Number Tracking**: Prevent duplicate entries with batch number validation

### 3. Donation Service
- **Drive Management**: NGOs can create and manage medicine drives
- **Donation Processing**: Handle donation requests from individuals
- **Status Workflow**: Manage donation status (pending → approved/rejected → completed)
- **Matching System**: Connect donors with relevant NGO drives

### 4. Notification Service
- **Expiry Alerts**: Automatic notifications for expiring medicines
- **Donation Updates**: Notify users about donation status changes
- **Real-time Alerts**: Push notifications for important events
- **Notification Management**: Mark as read, delete, and filter notifications

### 5. Email Service
- **OTP Delivery**: Send OTP codes via email for verification
- **Welcome Emails**: Send welcome messages to new users
- **Password Reset**: Email notifications for password reset
- **Template System**: HTML email templates for professional communication

### 6. Expiry Check Service
- **Scheduled Checks**: Daily automated checks for expiring medicines
- **Alert Generation**: Create notifications for medicines expiring within 7-30 days
- **Status Updates**: Automatically update status of expired medicines
- **Background Processing**: Run checks without user intervention

---

## 🔒 Security Features

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage (10 salt rounds)
- **Token Expiration**: 7-day token expiration for security
- **Protected Routes**: All API endpoints require authentication except signup/login
- **User Verification**: Email verification required before account activation

### Data Security
- **SQL Injection Prevention**: Parameterized queries using mysql2
- **Input Validation**: Server-side validation for all user inputs
- **CORS Configuration**: Cross-origin resource sharing configured
- **Environment Variables**: Sensitive data stored in `.env` files
- **Password Requirements**: Enforced password complexity (handled client-side)

### API Security
- **Request Validation**: Validate all incoming requests
- **Error Handling**: Generic error messages to prevent information leakage
- **Rate Limiting**: (Recommended for production) Prevent abuse
- **HTTPS**: (Recommended for production) Encrypt data in transit

### Database Security
- **Connection Pooling**: Efficient and secure database connections
- **Foreign Key Constraints**: Maintain referential integrity
- **Indexed Queries**: Optimized queries for performance and security
- **Transaction Support**: (Can be implemented) For critical operations

---

## 🚀 Future Enhancements

### Short-term Improvements
1. **Push Notifications**
   - Implement Firebase Cloud Messaging (FCM) or Expo Push Notifications
   - Real-time push notifications for expiry alerts and donation updates

2. **Image Upload**
   - Add medicine image upload functionality
   - Support for proof document uploads for NGO drives
   - Cloud storage integration (AWS S3, Cloudinary)

3. **Search & Filter Enhancements**
   - Advanced search with multiple filters
   - Location-based search for NGO drives
   - Medicine category classification

4. **Analytics Dashboard**
   - User statistics and donation metrics
   - Medicine expiry trends
   - NGO drive performance analytics

5. **Rating & Review System**
   - Rate NGOs and donors
   - Review donation experiences
   - Build trust and transparency

### Medium-term Features
1. **Chat/Messaging System**
   - Direct communication between donors and NGOs
   - In-app messaging for donation coordination
   - Real-time chat notifications

2. **Payment Integration**
   - Support for monetary donations
   - Payment gateway integration (Stripe, Razorpay)
   - Transaction history

3. **Medicine Verification**
   - Government database integration for medicine verification
   - Batch number validation
   - Expiry date verification

4. **Multi-language Support**
   - Internationalization (i18n)
   - Support for regional languages
   - Localized content

5. **Advanced Inventory Management**
   - Barcode scanning improvements
   - Batch management
   - Stock alerts

### Long-term Vision
1. **AI/ML Integration**
   - Predictive analytics for medicine demand
   - Smart matching between donors and NGOs
   - Expiry prediction and recommendations

2. **Blockchain Integration**
   - Transparent donation tracking
   - Immutable donation records
   - Trust and verification system

3. **Mobile App Enhancements**
   - Offline mode support
   - Data synchronization
   - Progressive Web App (PWA) version

4. **Admin Dashboard**
   - Web-based admin panel
   - User management
   - System monitoring and analytics
   - Content moderation

5. **Integration with Healthcare Systems**
   - Hospital management system integration
   - Pharmacy network integration
   - Government health department APIs

6. **Social Features**
   - Social sharing of drives
   - Community forums
   - Success stories and testimonials

7. **Gamification**
   - Points and badges for donations
   - Leaderboards
   - Rewards program

---

## 📊 Project Statistics

### Codebase Metrics
- **Frontend**: React Native with Expo
- **Backend**: Node.js with Express.js
- **Database**: MySQL with 6 main tables
- **API Endpoints**: 25+ RESTful endpoints
- **Screens**: 20+ mobile screens
- **Services**: 6 core services

### Technology Versions
- React Native: 0.81.4
- Expo: ^54.0.13
- Node.js: (Latest LTS recommended)
- Express.js: ^5.1.0
- MySQL: 8.0+
- React Navigation: ^7.x

---

## 📝 Development Notes

### Code Organization
- **MVC Pattern**: Controllers handle requests, Services contain business logic
- **Separation of Concerns**: Clear separation between routes, controllers, and services
- **Reusable Components**: UI components are modular and reusable
- **Navigation Structure**: Hierarchical navigation with role-based routing

### Best Practices Implemented
- Environment variables for configuration
- Error handling and logging
- Input validation
- Database connection pooling
- RESTful API design
- JWT authentication
- Email templates for consistency

### Areas for Improvement
- Add unit tests and integration tests
- Implement request rate limiting
- Add API documentation (Swagger/OpenAPI)
- Implement caching for frequently accessed data
- Add database migrations system
- Implement proper logging system (Winston, Morgan)
- Add monitoring and error tracking (Sentry)

---

## 🤝 Contributing

### Development Workflow
1. Create feature branch from main
2. Implement changes with proper commits
3. Test thoroughly on both client and server
4. Update documentation if needed
5. Create pull request for review

### Code Style
- Follow JavaScript/React Native conventions
- Use meaningful variable and function names
- Add comments for complex logic
- Maintain consistent indentation (2 spaces)
- Use async/await for asynchronous operations

---

## 📄 License

This project is proprietary software. All rights reserved.

---

## 👥 Team & Credits

**MediReach Development Team**

For questions or support, please contact the development team.

---

## 📞 Support & Contact

For technical support or inquiries:
- Check the documentation
- Review the codebase
- Contact the development team

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Active Development

---

*This synopsis provides a comprehensive overview of the MediReach project, including architecture, features, workflows, and future plans. For detailed implementation, refer to the source code and inline documentation.*