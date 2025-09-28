import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import pollRoutes from './routes/polls.js';
import voteRoutes from './routes/votes.js';

const app = express();
const server = http.createServer(app);
// Configure CORS with multiple origins
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:3000').split(',').map(origin => origin.trim());

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (process.env.NGROK_ENABLED === 'true' && origin.endsWith('.ngrok.io')) {
      return callback(null, true);
    }
    
    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

const io = new SocketIOServer(server, {
  cors: corsOptions
});

app.set('io', io);

io.on('connection', (socket) => {
  // Client should join a room for a poll to receive updates
  socket.on('joinPoll', (pollId) => {
    socket.join(String(pollId));
  });
});

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.get('/', (_req, res) => res.send('Quick Polls API'));

app.use('/auth', authRoutes);
app.use('/polls', pollRoutes);
app.use('/polls', voteRoutes);

const PORT = process.env.PORT || 4000;
const URI = process.env.MONGODB_URI;

server.listen(PORT, async () => {
  try {
    await connectDB(URI);
    console.log(`Server running on http://localhost:${PORT}`);
  } catch (e) {
    console.error('Failed to connect DB', e);
    console.log('\n🔧 Database Connection Solutions:');
    console.log('1. Install MongoDB locally: https://www.mongodb.com/try/download/community');
    console.log('2. Use MongoDB Atlas (free): https://www.mongodb.com/cloud/atlas');
    console.log('3. Update MONGODB_URI in .env file');
    console.log('\nServer will continue running but database operations will fail.');
  }
});
