import { Schema, model, Types } from 'mongoose';

interface IUser {
  username: string;
  email: string;
  password: string;
  boards: Types.ObjectId[];
  tasks: Types.ObjectId[];
  createdAt?: Date;
}

const UserSchema = new Schema<IUser>({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  boards: [{ type: Schema.Types.ObjectId, ref: 'Board' }],
  tasks: [{ type: Schema.Types.ObjectId, ref: 'Task' }],
  createdAt: { type: Date, default: Date.now }
});

export default model<IUser>('User', UserSchema);
