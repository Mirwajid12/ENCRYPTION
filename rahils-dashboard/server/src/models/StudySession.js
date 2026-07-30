import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    durationSeconds: { type: Number, required: true, min: 0 },
    type: { type: String, enum: ['timer', 'pomodoro'], default: 'timer' },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

studySessionSchema.set('toJSON', {
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('StudySession', studySessionSchema);
