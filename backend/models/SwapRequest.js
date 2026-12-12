import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    skillOffered: {
      type: String,
      required: true,
      trim: true,
    },

    skillRequested: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },

    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true }
);

schema.index({
  sender: 1,
  receiver: 1,
  skillOffered: 1,
  skillRequested: 1,
  status: 1,
});

export default mongoose.model('SwapRequest', schema);