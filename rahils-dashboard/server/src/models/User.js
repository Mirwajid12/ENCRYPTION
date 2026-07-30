import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    earnedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    points: { type: Number, default: 0 },
    badges: { type: [badgeSchema], default: [] },
    streak: {
      count: { type: Number, default: 0 },
      lastActiveDate: { type: String, default: null }, // YYYY-MM-DD
    },
  },
  { timestamps: true }
);

// Level curve: level N requires 100 * N * (N-1) / 2 cumulative points (triangular).
userSchema.virtual('level').get(function () {
  return Math.floor((1 + Math.sqrt(1 + (8 * this.points) / 100)) / 2);
});

userSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
