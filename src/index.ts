import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import { connectDB } from './db';
import { connectRedis, redisClient } from './redis';
import boardsRouter, { setIO } from './routes/board'
import { Server as IOServer } from 'socket.io';

const PORT = process.env.PORT || 5000;

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/boards', boardsRouter);

// Start server + socket.io
const server = http.createServer(app);

const io = new IOServer(server, {
  cors: { origin: '*' }
});

setIO(io);


io.on('connection', (socket) => {
  console.log('Socket connected', socket.id);

  socket.on('joinBoard', (boardId: string) => {
    const room = `board:${boardId}`;
    socket.join(room);
    console.log(`${socket.id} joined ${room}`);
  });

  socket.on('leaveBoard', (boardId: string) => {
    const room = `board:${boardId}`;
    socket.leave(room);
    console.log(`${socket.id} left ${room}`);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected', socket.id);
  });
});

async function start() {
  await connectDB();
  await connectRedis();
  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch(err => {
  console.error('Failed to start', err);
  process.exit(1);
});
