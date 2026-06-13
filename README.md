# Nettworkk Task & Leave Tracker

An internal full-stack web application for Nettworkk to manage employee tasks, daily progress updates, and leave requests.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Auth | JWT (JSON Web Tokens) |

---

## Features

- **Role-based access** — Super Admin and Employee roles
- **Task Management** — Create tasks, update daily progress (%), view full timeline
- **Leave Management** — Apply for leave, admin approve/reject with notifications
- **Admin Dashboard** — Charts, employee overview, pending leave requests
- **Employee Dashboard** — Personal task stats, leave balance, due-soon tasks
- **Reports** — Daily, Weekly, Monthly reports with Excel & PDF export
- **Notifications** — In-app bell for task due, overdue, leave status updates
- **Employee Profiles** — Full task + leave history per employee

---

## Prerequisites

### Mac
- [Homebrew](https://brew.sh/)
- Node.js v18+
- MongoDB 7.0

### Windows
- [Node.js](https://nodejs.org/) v18+ (download installer from nodejs.org)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) 7.0

---

## Setup — macOS

### 1. Install Node.js (if not installed)
```bash
brew install node
```

### 2. Install MongoDB
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
```

### 3. Start MongoDB
```bash
brew services start mongodb-community@7.0
```

### 4. Clone the repository
```bash
git clone https://github.com/Yash611537/nettworkk-management.git
cd nettworkk-management
```

### 5. Install backend dependencies
```bash
cd backend
npm install
```

### 6. Install frontend dependencies
```bash
cd ../frontend
npm install
```

### 7. Seed the database (first time only)
```bash
cd ../backend
npm run seed
```

### 8. Start the backend
```bash
# Inside /backend
npm run dev
```

### 9. Start the frontend (new terminal tab)
```bash
# Inside /frontend
npm run dev
```

### 10. Open the app
```
http://localhost:5173
```

---

## Setup — Windows

### 1. Install Node.js
Download and run the installer from: https://nodejs.org/  
Choose the **LTS** version. Verify:
```cmd
node -v
npm -v
```

### 2. Install MongoDB

1. Download MongoDB Community Server from:  
   https://www.mongodb.com/try/download/community
2. Run the `.msi` installer
3. Select **"Install MongoDB as a Service"** during setup
4. MongoDB will start automatically on Windows startup

Verify MongoDB is running:
```cmd
mongosh
```
You should see a `>` prompt. Type `exit` to quit.

### 3. Clone the repository
```cmd
git clone https://github.com/Yash611537/nettworkk-management.git
cd nettworkk-management
```

### 4. Install backend dependencies
```cmd
cd backend
npm install
```

### 5. Install frontend dependencies
```cmd
cd ..\frontend
npm install
```

### 6. Seed the database (first time only)
```cmd
cd ..\backend
npm run seed
```

### 7. Start the backend
```cmd
rem Inside \backend
npm run dev
```

### 8. Start the frontend (new Command Prompt window)
```cmd
rem Inside \frontend
npm run dev
```

### 9. Open the app
```
http://localhost:5173
```

---

## Environment Variables

The backend `.env` file is located at `backend/.env`. Default values:

```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/nettworkk
JWT_SECRET=nettworkk_super_secret_jwt_key_change_in_production_2024
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> For production, change `JWT_SECRET` to a long random string and set `NODE_ENV=production`.

---

## Default Login Credentials

After running `npm run seed`:

### Super Admins
| Name | Email | Password |
|------|-------|----------|
| Jasmeeta | jasmeeta@nettworkk.com | Admin@123 |
| Himnish | himnish@nettworkk.com | Admin@123 |
| Dave | dave@nettworkk.com | Admin@123 |
| Yash | yash@nettworkk.com | Admin@123 |
| Nakshatra | nakshatra@nettworkk.com | Admin@123 |

### Sample Employees
| Name | Email | Password |
|------|-------|----------|
| Alice Johnson | alice@nettworkk.com | Employee@123 |
| Bob Smith | bob@nettworkk.com | Employee@123 |
| Carol White | carol@nettworkk.com | Employee@123 |
| David Brown | david@nettworkk.com | Employee@123 |
| Eva Martinez | eva@nettworkk.com | Employee@123 |

---

## Project Structure

```
nettworkk-management/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Route logic (auth, tasks, leaves, reports...)
│   ├── middleware/      # JWT auth, role check, error handler
│   ├── models/          # Mongoose schemas (User, Task, Leave...)
│   ├── routes/          # Express route definitions
│   ├── scripts/         # Database seed script
│   ├── utils/           # Task reminder cron helper
│   ├── .env             # Environment variables
│   └── server.js        # Express app entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # Auth context (React)
│   │   ├── layouts/     # Dashboard layout wrapper
│   │   ├── pages/       # Auth, Employee, Admin pages
│   │   ├── services/    # Axios API calls
│   │   └── utils/       # Helpers, constants
│   ├── index.html
│   └── vite.config.js
│
└── README.md
```

---

## Available Scripts

### Backend (`/backend`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start backend with nodemon (auto-reload) |
| `npm start` | Start backend (production) |
| `npm run seed` | Seed database with sample data |

### Frontend (`/frontend`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

---

## Troubleshooting

**Port 5001 already in use (Mac)**
```bash
lsof -ti :5001 | xargs kill -9
```

**Port 5001 already in use (Windows)**
```cmd
netstat -ano | findstr :5001
taskkill /PID <PID_NUMBER> /F
```

**MongoDB not connecting**
- Mac: `brew services restart mongodb-community@7.0`
- Windows: Open Services → restart **MongoDB Server**

**npm cache permission error (Mac)**
```bash
sudo chown -R $(whoami) ~/.npm
```

---

## License

Internal use only — Nettworkk © 2024
