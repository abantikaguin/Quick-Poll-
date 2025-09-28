# Quick Setup Guide for QuickPolls

## 🚀 Quick Start (Choose One Option)

### Option 1: Use MongoDB Atlas (Recommended - Free Cloud Database)

1. **Create a free MongoDB Atlas account:**
   - Go to: https://www.mongodb.com/cloud/atlas
   - Click "Try Free"
   - Create an account (free forever)

2. **Create a cluster:**
   - Choose "Shared" (free tier)
   - Select your preferred region
   - Click "Create Cluster"

3. **Get your connection string:**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)

4. **Update your .env file:**
   ```bash
   cd backend
   # Edit .env file and replace MONGODB_URI with your Atlas connection string
   ```

5. **Start the application:**
   ```bash
   npm run dev
   ```

### Option 2: Install MongoDB Locally

1. **Download MongoDB Community Server:**
   - Go to: https://www.mongodb.com/try/download/community
   - Download for Windows
   - Install with default settings

2. **Start MongoDB:**
   - Open Command Prompt as Administrator
   - Run: `mongod`
   - Keep this window open

3. **Start the application:**
   ```bash
   npm run dev
   ```

### Option 3: Use Docker (If you have Docker installed)

1. **Start MongoDB with Docker:**
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

2. **Start the application:**
   ```bash
   npm run dev
   ```

## 🔧 Troubleshooting

### If you see "Network Error":
- Make sure the backend server is running: `cd backend && npm run dev`
- Check that MongoDB is connected (you'll see "MongoDB connected" in the terminal)
- Verify the .env file has the correct MONGODB_URI

### If you see "Database Connection Error":
- Follow one of the MongoDB setup options above
- Make sure your .env file has the correct database URL

## 📱 Running the Application

1. **Start Backend:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Start Frontend (in another terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Access the app:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:4000

## ✅ Success Indicators

- Backend terminal shows: "Server running on http://localhost:4000"
- Backend terminal shows: "MongoDB connected"
- Frontend loads without network errors
- You can create an account successfully
