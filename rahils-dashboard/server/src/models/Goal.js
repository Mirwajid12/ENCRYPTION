import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    period: { type: String, enum: ['daily', 'weekly'], default: 'daily' },
    metric: { type: String, enum: ['hours', 'tasks'], default: 'hours' },
    target: { type: Number, required: true, min: 0.1 },
  },
  { timestamps: true }
);

goalSchema.set('toJSON', {
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Goal', goalSchema);
