import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import connectDB from './config/db.js';
import User from './models/User.js';
import SwapRequest from './models/SwapRequest.js';
import Message from './models/Message.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import swapRoutes from './routes/swap.js';
import messageRoutes from './routes/message.js';
import reviewRoutes from './routes/review.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const server = http.createServer(app);
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(v => v.trim());
const io = new Server(server, { cors: { origin: allowedOrigins, methods: ['GET','POST'] } });
app.set('io', io);
app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '20kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/swaps', swapRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/reviews', reviewRoutes);
app.use(notFound);
app.use(errorHandler);

io.use(async (socket, next) => {
  try { const token = socket.handshake.auth?.token; if (!token) return next(new Error('Authentication required')); const { id } = jwt.verify(token, process.env.JWT_SECRET); const user = await User.findById(id).select('_id'); if (!user) return next(new Error('Invalid user')); socket.userId = String(user._id); next(); }
  catch { next(new Error('Invalid authentication token')); }
});
io.on('connection', socket => {
  socket.on('joinRoom', async swapId => {
    if (typeof swapId !== 'string') return;
    const swap = await SwapRequest.findById(swapId).catch(() => null);
    if (swap?.status === 'accepted' && (String(swap.sender) === socket.userId || String(swap.receiver) === socket.userId)) socket.join(`swap:${swapId}`);
  });
  socket.on('sendMessage', async ({ swapId, text } = {}, acknowledge = () => {}) => {
    try {
      if (typeof swapId !== 'string' || typeof text !== 'string' || !text.trim() || text.trim().length > 2000) return acknowledge({ error: 'A message of 1–2000 characters is required' });
      const swap = await SwapRequest.findById(swapId);
      if (!swap || swap.status !== 'accepted' || (String(swap.sender) !== socket.userId && String(swap.receiver) !== socket.userId)) return acknowledge({ error: 'Chat is available to participants of accepted swaps only' });
      const message = await Message.create({ swapRequest: swapId, sender: socket.userId, text: text.trim() });
      await message.populate('sender', 'name avatar');
      io.to(`swap:${swapId}`).emit('receiveMessage', message);
      acknowledge({ message });
    } catch (error) { acknowledge({ error: 'Could not send message' }); }
  });
});

const port = process.env.PORT || 5000;
connectDB().then(() => server.listen(port, () => console.log(`Skill-Swap API listening on ${port}`))).catch(err => { console.error('Database startup failed:', err.message); process.exit(1); });
