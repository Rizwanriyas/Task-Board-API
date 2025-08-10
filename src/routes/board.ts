import express from 'express';
import Board from '../models/Board';
import Task from '../models/Task';
import User from '../models/User';
import { redisClient } from '../redis';
import { tasksCacheKey } from '../utils/cacheKey';
import { Server as IOServer } from 'socket.io';

const router = express.Router();

// To be set from index.ts
export let io: IOServer | null = null;
export const setIO = (socketIo: IOServer) => { io = socketIo; };


router.post('/', async (req, res) => {
  try {
    const { title, members } = req.body;
    const board = await Board.create({ title, members: members || [] });

   
    if (Array.isArray(members)) {
      await User.updateMany({ _id: { $in: members } }, { $addToSet: { boards: board._id } });
    }

    res.status(201).json(board);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not create board' });
  }
});


router.post('/:boardId/task', async (req, res) => {
  try {
    const { boardId } = req.params;
    const { title, description, status } = req.body;

    
    const board = await Board.findById(boardId);
    if (!board) return res.status(404).json({ error: 'Board not found' });

    const task = await Task.create({
      boardId,
      title,
      description,
      status: status || 'todo'
    });

    
    if (board.members && board.members.length) {
      await User.updateMany({ _id: { $in: board.members } }, { $addToSet: { tasks: task._id } });
    }

    try {
      const prefix = `tasks:${boardId}:`;
      const keys = await redisClient.keys(`${prefix}*`);
      if (keys.length) {
        await redisClient.del(keys);
      }
    } catch (e) {
      console.warn('Redis cache invalidation failed', e);
    }

    try {
      if (io) {
        io.to(`board:${boardId}`).emit('taskCreated', {
          task: {
            _id: task._id,
            boardId: task.boardId,
            title: task.title,
            description: task.description,
            status: task.status,
            createdAt: task.createdAt
          }
        });
      }
    } catch (e) {
      console.warn('Socket emit failed', e);
    }

    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not create task' });
  }
});


router.get('/:boardId/tasks', async (req, res) => {
  try {
    const { boardId } = req.params;
    const { status, q, sort = 'desc', page = '1', limit = '20' } = req.query;

    const key = tasksCacheKey(boardId, { status, q, sort, page, limit });

    try {
      const cached = await redisClient.get(key);
      if (cached) {
        const parsed = JSON.parse(cached);
        return res.json({ fromCache: true, ...parsed });
      }
    } catch (e) {
      console.warn('Redis get error', e);
    }

    const mongoQuery: any = { boardId };

    if (status) mongoQuery.status = status;
    if (q) {
      const regex = new RegExp(String(q), 'i');
      mongoQuery.$or = [{ title: regex }, { description: regex }];
    }

    const pageNum = Math.max(parseInt(String(page || '1')), 1);
    const lim = Math.max(parseInt(String(limit || '20')), 1);
    const skip = (pageNum - 1) * lim;
    const sortOrder = sort === 'asc' ? 1 : -1;

    const [items, total] = await Promise.all([
      Task.find(mongoQuery).sort({ createdAt: sortOrder }).skip(skip).limit(lim).lean(),
      Task.countDocuments(mongoQuery)
    ]);

    const result = { items, total, page: pageNum, limit: lim };

    try {
      await redisClient.set(key, JSON.stringify(result), { EX: 60 });
    } catch (e) {
      console.warn('Redis set error', e);
    }

    res.json({ fromCache: false, ...result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not fetch tasks' });
  }
});

export default router;
