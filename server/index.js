const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts');
const budgetPostRoutes = require('./routes/budgetPosts');
const experiencePostRoutes = require('./routes/experiencePosts');
const collabPostRoutes = require('./routes/collabPosts');
const videoRoutes = require('./routes/videos');
const commentRoutes = require('./routes/comments');
const followRoutes = require('./routes/follows');
const searchRoutes = require('./routes/search');
const notificationRoutes = require('./routes/notifications');
const storiesRoutes = require('./routes/stories');
const messagesRoutes = require('./routes/messages');
const aiRoutes = require('./routes/ai');

const http = require('http');
const { Server } = require('socket.io');

const app = express();

// Middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(cors({ origin: 'http://localhost:5173', credentials: true })); 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/budget-posts', budgetPostRoutes);
app.use('/api/experience-posts', experiencePostRoutes);
app.use('/api/collab-posts', collabPostRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/follows', followRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/stories', storiesRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/ai', aiRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Server Error' });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:5173', credentials: true }
});

// Set io on app for middleware
app.set('io', io);

// Socket auth middleware
io.use((socket, next) => {
  const jwt = require('jsonwebtoken');
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Auth required'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_dev_jwt_secret_very_long_random_string_for_dev_only_change_in_prod');
    socket.userId = decoded.id;
    socket.user = decoded;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

// Socket connection
io.on('connection', (socket) => {
  console.log('Socket connected:', socket.userId);
  socket.join(socket.userId); // Room per user for notifications

  socket.on('disconnect', () => console.log('Socket disconnected:', socket.userId));
});

// Connect DB and start
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/vlogger')
  .then(() => {
    console.log('MongoDB connected');
    server.listen(process.env.PORT || 5000, () =>
      console.log(`Server + Socket.io running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch(err => console.error('DB connection error:', err));

