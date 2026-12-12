import mongoose from 'mongoose';

const offered = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },

  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Expert'],
    default: 'Beginner',
  },

  description: {
    type: String,
    trim: true,
    maxlength: 300,
    default: '',
  },
});

const wanted = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },

  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Expert'],
    default: 'Beginner',
  },
});

const schema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },

    avatar: {
      type: String,
      trim: true,
      default: '',
    },

    location: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },

    skillsOffered: {
      type: [offered],
      default: [],
    },

    skillsWanted: {
      type: [wanted],
      default: [],
    },

    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },

    totalReviews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', schema);