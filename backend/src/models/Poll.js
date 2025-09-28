import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true }
  },
  { _id: false }
);

const pollSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: { type: [optionSchema], validate: [arr => arr.length >= 2 && arr.length <= 10, 'options must be 2-10'] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isPublic: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Poll = mongoose.model('Poll', pollSchema);
