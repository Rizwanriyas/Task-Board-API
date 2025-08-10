import { Schema, model, Types } from 'mongoose';

type Status = 'todo' | 'in-progress' | 'done';

interface ITask {
  boardId: Types.ObjectId;
  title: string;
  description?: string;
  status: Status;
  createdAt?: Date;
}

const TaskSchema = new Schema<ITask>({
  boardId: { type: Schema.Types.ObjectId, ref: 'Board', required: true },
  title: { type: String, required: true },
  description: { type: String },
  status: { type: String, enum: ['todo','in-progress','done'], default: 'todo' },
  createdAt: { type: Date, default: Date.now }
});

export default model<ITask>('Task', TaskSchema);
