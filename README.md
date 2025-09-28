# QuickPolls

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A modern, real-time polling application built with the MERN stack (MongoDB, Express.js, React, Node.js) and Socket.IO for instant updates.

## ✨ Features

- 🔐 **Secure Authentication** - JWT-based user authentication with password reset
- 📊 **Real-time Polling** - Live results updates via WebSockets
- 🎨 **Modern UI** - Beautiful, responsive design with smooth animations
- 🔗 **Shareable Polls** - Public polls with unique shareable links
- 👤 **Anonymous Voting** - Support for both registered and anonymous voting
- 📱 **Mobile Responsive** - Works perfectly on all devices
- ⚡ **Fast & Lightweight** - Optimized for performance

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB (local or MongoDB Atlas)

### Option 1: Run Everything at Once
```bash
# Install all dependencies
npm run install:all

# Copy and configure environment variables
cp backend/.env.example backend/.env
# Edit backend/.env with your MongoDB URI and other settings

# Start both frontend and backend
npm run dev
```

### Option 2: Run Separately

**Backend Setup:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your settings
npm run dev
```

**Frontend Setup:**
```bash
cd frontend  
npm install
npm run dev
```

## 🌐 Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000

## ⚙️ Environment Variables

Copy `backend/.env.example` to `backend/.env` and configure:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/quickpolls

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-here

# Server Configuration  
PORT=4000
NODE_ENV=development

# CORS Configuration
CLIENT_ORIGIN=http://localhost:5173,http://localhost:3000

# Email Configuration (for password reset)
EMAIL_FROM=noreply@quickpolls.app
CLIENT_URL=http://localhost:5173

# SMTP Configuration (for production)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

## 🛠️ Available Scripts

```bash
npm run dev              # Start both frontend and backend
npm run dev:frontend     # Start only frontend
npm run dev:backend      # Start only backend
npm run build            # Build frontend for production
npm run start            # Start backend in production mode
npm run install:all      # Install dependencies for both projects
```

## 🏗️ Project Structure

```
Quick Pull App 1/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── middleware/      # Authentication middleware
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Email service
│   │   └── server.js        # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable React components
│   │   ├── pages/           # Page components
│   │   ├── api.js           # API client
│   │   ├── App.jsx          # Main App component
│   │   └── styles.css       # Global styles
│   └── package.json
└── package.json             # Root package.json for scripts
```

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- CORS protection
- Input validation and sanitization
- Rate limiting
- Secure password reset flow

## 📱 Usage

1. **Sign up/Login** - Create an account or sign in
2. **Create Polls** - Add questions with 2-10 options
3. **Share Polls** - Get shareable links for your polls
4. **Vote** - Vote on polls (anonymous or authenticated)
5. **View Results** - See real-time results as votes come in

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/yourusername/quick-polls/issues) page
2. Create a new issue with detailed information
3. Contact us at support@quickpolls.app

---

Made with ❤️ by the QuickPolls team
