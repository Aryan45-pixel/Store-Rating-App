# ⭐ FullStack Intern Coding Challenge

This project is a **full-stack web application** that allows users to submit ratings for stores. The platform supports multiple roles with role-based access and functionality.

---

## 🚀 Tech Stack
- **Frontend:** React.js  
- **Backend:** Express.js / Loopback / NestJS (choose one)  
- **Database:** PostgreSQL / MySQL  

---

## 📌 Features & Requirements

### 🔑 User Roles
1. **System Administrator**  
   - Add new stores, normal users, and admin users  
   - Dashboard displaying:  
     - Total users  
     - Total stores  
     - Total ratings  
   - Manage user & store lists with filters and sorting  
   - View full user details (with ratings if store owner)  
   - Logout  

2. **Normal User**  
   - Sign up / Log in  
   - Update password  
   - Browse store list (searchable by Name & Address)  
   - View store details (Name, Address, Rating, User’s rating)  
   - Submit & modify ratings (1–5 stars)  
   - Logout  

3. **Store Owner**  
   - Log in & update password  
   - Dashboard:  
     - View all users who rated their store  
     - See average store rating  
   - Logout  

---

## 📝 Form Validations
- **Name:** 20–60 characters  
- **Address:** max 400 characters  
- **Password:** 8–16 characters, must include **1 uppercase letter** & **1 special character**  
- **Email:** must follow standard email format  

---

## 📊 Additional Notes
- Sorting supported for key fields (Name, Email, etc.)  
- Follows frontend & backend best practices  
- Scalable database schema design  

---

## ⚡ Getting Started

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

### 2️⃣ Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 3️⃣ Setup Environment Variables
Create a `.env` file in both **frontend** and **backend** directories with values like:
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_db_user
DB_PASS=your_db_password
JWT_SECRET=your_secret_key
```

### 4️⃣ Run the Application
```bash
# Backend
npm run dev

# Frontend
npm start
```

---

## 📷 Screenshots (Optional)
_Add some UI screenshots once your app is ready._

---

## 🤝 Contributing
Pull requests are welcome. For major changes, please open an issue first to discuss what you’d like to change.  

---

## 📄 License
This project is licensed under the MIT License.  
