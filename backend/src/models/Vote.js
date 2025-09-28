import mongoose from 'mongoose';

const voteSchema = new mongoose.Schema(
  {
    pollId: { type: mongoose.Schema.Types.ObjectId, ref: 'Poll', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    voterKey: { type: String, required: true, index: true },
    optionIndex: { type: Number, required: true }
  },
  { timestamps: true }
);

voteSchema.index({ pollId: 1, voterKey: 1 }, { unique: true });

export const Vote = mongoose.model('Vote', voteSchema);
