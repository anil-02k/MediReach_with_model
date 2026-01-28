
# 🏥 MediReach – AI-Enabled Healthcare Management Platform

MediReach is a **full-stack healthcare management application** designed to securely manage medicines and healthcare users with a **modern mobile UI**, **scalable backend**, and an **AI-powered fraud detection system** for donation data.

---

## ✨ Features

### 🔐 Authentication & Security

* Secure **Signup, Login, OTP verification, and Password Reset**
* **Email-based OTP** delivery
* **JWT-based authentication**
* Environment-based configuration using `.env`

### 👥 Role-Based User Management

* **Patients** – access medicine information
* **Doctors** – manage medical-related workflows
* **Admins** – oversee system operations
* Role-based access control (RBAC)

### 📱 Frontend (React Native)

* Modern **React Native (Expo)** UI
* Smooth **onboarding flow**
* Modular and scalable component structure

### ⚙️ Backend (Node.js)

* RESTful APIs using **Express.js**
* Modular architecture for maintainability
* Secure communication with frontend

### 🤖 AI / ML – Fraud Detection

* Machine Learning model to detect **fraudulent medicine donations**
* Helps prevent misuse and ensures data integrity

---

## 🧠 Fraud Detection Model (ML)

### 📊 Dataset

* **10,000 donation records**
* Target variable: `is_fraud` (1 = Fraud, 0 = Genuine)
* Class distribution:

  * Fraudulent: **~10.58%**
  * Non-fraudulent: **~89.42%**

### 🛠 Preprocessing

* Dropped non-informative columns (`id`, `donation_date`, `notes`)
* Missing `drive_id` values filled with `-1`
* One-hot encoding applied to categorical `status`
* Stratified train–test split (80/20) to preserve class balance

### 🧪 Model Details

* Algorithm: **Random Forest Classifier**
* `n_estimators = 100`
* `class_weight = balanced`
* Random seed: `42`

### 📦 Output

* Trained model saved as:

  ```
  donation_fraud_model_mediReach.pkl
  ```
* Ready for backend inference and future integration

---

## 🧰 Tech Stack

### Frontend

* React Native (Expo)

### Backend

* Node.js
* Express.js

### Database

* MySQL

### ML & Tools

* scikit-learn
* Pandas, NumPy
* JWT, Nodemailer, dotenv

---

## 🚀 Getting Started

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/anil-02k/MediReach.git
cd MediReach
```

### 2️⃣ Install Dependencies

```bash
# Frontend
cd client
npm install

# Backend
cd ../server
npm install
```

### 3️⃣ Environment Configuration

Create a `.env` file inside the `server/` directory:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=medireach
JWT_SECRET=your_jwt_secret
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your_app_password
```

### 4️⃣ Run the Application

```bash
# Start frontend
cd client
npx expo start -c

# Start backend
cd ../server
npm run dev
```

---

## 📁 Project Structure

```
MediReach/
 ├── client/    # React Native frontend (Expo)
 └── server/    # Node.js backend with Express & MySQL
```

---

## 🔮 Future Enhancements

* Real-time chat between patients and doctors
* Appointment scheduling system
* Push notifications for reminders and alerts
* Telemedicine API integration

---

## 👨‍💻 Author

**Anil Kumar**
🔗 GitHub: [https://github.com/anil-02k](https://github.com/anil-02k)

---
