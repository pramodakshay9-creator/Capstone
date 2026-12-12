import mongoose, { Schema } from 'mongoose';
import type { Document } from 'mongoose';

export interface ActivityEntry {
  action: string;
  detail: string;
  createdAt: Date;
}

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: 'user' | 'admin';
  refreshTokenHash: string | null;
  resetTokenHash: string | null;
  resetTokenExpires: Date | null;
  recentActivities: ActivityEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<ActivityEntry>(
  {
    action: { type: String, required: true, maxlength: 120 },
    detail: { type: String, required: true, maxlength: 300 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      minlength: [7, 'Phone number is too short'],
      maxlength: [30, 'Phone number is too long'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    refreshTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    resetTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    resetTokenExpires: {
      type: Date,
      default: null,
      select: false,
    },
    recentActivities: {
      type: [activitySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as Record<string, unknown>;
        delete obj.passwordHash;
        delete obj.refreshTokenHash;
        delete obj.resetTokenHash;
        delete obj.resetTokenExpires;
        return obj;
      },
    },
  }
);

userSchema.index({ role: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
