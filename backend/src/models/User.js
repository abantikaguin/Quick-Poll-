import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      index: true,
      lowercase: true,
      trim: true
    },
    passwordHash: { 
      type: String, 
      required: true,
      select: false
    },
    resetPasswordToken: {
      type: String,
      index: true
    },
    resetPasswordExpires: Date
  },
  { 
    timestamps: true,
    toJSON: {
      transform: function(doc, ret) {
        delete ret.passwordHash;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        return ret;
      }
    }
  }
);

export const User = mongoose.model('User', userSchema);
