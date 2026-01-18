# 📋 Task Management API

A production-ready RESTful API for managing tasks and users, built with **Node.js**, **Express**, and **MongoDB**. This backend system features secure authentication, role-based access control (RBAC), and advanced task management capabilities.

---

## 🚀 Features

### 🔐 Authentication & Security
* **JWT Authentication**: Secure Access Tokens (15 min) and Refresh Tokens (7 days).
* **HttpOnly Cookies**: Prevents XSS attacks by storing refresh tokens securely.
* **Password Hashing**: Uses `bcrypt` for secure password storage.
* **Rate Limiting**: Protects against brute-force attacks (100 requests / 15 mins).
* **Security Headers**: Implemented using best practices.

### 👤 User Management (RBAC)
* **Roles**: Support for `user` and `admin` roles.
* **Admin Privileges**: View all users, manage roles, and delete users.
* **Profile Management**: Users can view their own profile and logout securely.

### 📝 Task Management
* **CRUD Operations**: Create, Read, Update, and Delete tasks.
* **Task Assignment**: Tasks can be assigned to specific users.
* **Granular Permissions**:
    * **Creators/Admins**: Can update all task details.
    * **Assignees**: Can only update the task `status`.
* **Filtering**: Filter tasks by `status`, `priority`, or `search` keywords.
* **Statistics**: Aggregated task data (Completed, Pending, High Priority).

---

## 🛠️ Tech Stack

* **Runtime**: [Node.js](https://nodejs.org/)
* **Framework**: [Express.js](https://expressjs.com/)
* **Database**: [MongoDB](https://www.mongodb.com/) (Mongoose ODM)
* **Authentication**: JSON Web Tokens (JWT)
* **Environment**: Dotenv

---

## 📂 Project Structure

```bash
src/
├── config/         # Database connection logic
├── controllers/    # Request handlers (v1/)
├── middleware/     # Auth, Error, Rate Limiting
├── models/         # Mongoose Schemas (User, Task)
├── routes/         # API Routes (v1/)
├── utils/          # Helper functions (Token generation)
└── server.js       # App entry point
```
---

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd task-management-api
```
---

### 2. Install Dependencies
```bash
npm install
```
---

### 3. Configure Environment Variables
```bash
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/Task_Management_Api
JWT_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
```
---

### 4. Run the Server
```bash
# Development Mode (with nodemon)
npm run dev

# Production Mode
npm start
```
---

## 📡 API Documentation

### Base URL
`http://localhost:5000/api/v1`

### 1. Authentication
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new user | ❌ |
| `POST` | `/auth/login` | Login user & get tokens | ❌ |
| `POST` | `/auth/logout` | Logout & clear cookies | ✅ |
| `POST` | `/auth/refresh` | Get new Access Token | ❌ (Cookie) |
| `GET` | `/auth/profile` | Get current user info | ✅ |

### 2. Tasks
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/tasks` | Create a new task | ✅ |
| `GET` | `/tasks` | Get all tasks (User's own or Assigned) | ✅ |
| `GET` | `/tasks/:id` | Get a single task by ID | ✅ |
| `PUT` | `/tasks/:id` | Update task (Role restrictions apply) | ✅ |
| `DELETE` | `/tasks/:id` | Delete a task (Creator/Admin only) | ✅ |
| `GET` | `/tasks/stats` | Get task completion statistics | ✅ |

**Query Parameters (Filtering):**
* `GET /tasks?status=pending`
* `GET /tasks?priority=high`
* `GET /tasks?search=bug`

### 3. Admin Features
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/users` | Get list of all registered users | ✅ (Admin) |
| `PUT` | `/admin/users/:id/role`| Update a user's role (`admin`/`user`) | ✅ (Admin) |
| `DELETE`| `/admin/users/:id` | Delete a user permanently | ✅ (Admin) |

---

## 🧪 Testing

### Using Postman
1. Import the provided `Task_API_Collection.json` into Postman.
2. **Login** to automatically save the `accessToken` variable.
3. All subsequent requests will use this token automatically.

### Manual Verification
* **Admin Access**: To test admin routes, manually update a user's role to `"admin"` in your MongoDB database using Compass or CLI.
* **Rate Limiting**: Sending >100 requests in 15 minutes will result in `429 Too Many Requests`.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).


