import { Schema, model, Types } from 'mongoose';

interface IBoard {
  title: string;
  members: Types.ObjectId[]; // user ids
  createdAt?: Date;
}

const BoardSchema = new Schema<IBoard>({
  title: { type: String, required: true },
  members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

export default model<IBoard>('Board', BoardSchema);
