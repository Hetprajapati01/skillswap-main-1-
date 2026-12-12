import User from '../models/User.js';
import Review from '../models/Review.js';

export async function listUsers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1),
      limit = Math.min(30, Math.max(1, parseInt(req.query.limit) || 12));

    const filter = { _id: { $ne: req.user?._id } };

    if (req.query.skill)
      filter.$or = [
        {
          'skillsOffered.name': {
            $regex: escapeRegex(req.query.skill),
            $options: 'i',
          },
        },
        {
          'skillsWanted.name': {
            $regex: escapeRegex(req.query.skill),
            $options: 'i',
          },
        },
      ];

    if (req.query.q)
      filter.name = {
        $regex: escapeRegex(req.query.q),
        $options: 'i',
      };

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-email')
        .sort({ averageRating: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      User.countDocuments(filter),
    ]);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function getMatches(req, res, next) {
  try {
    const me = await User.findById(req.user.id);

    const offered = me.skillsOffered.map((s) => s.name.toLowerCase()),
      wanted = me.skillsWanted.map((s) => s.name.toLowerCase());

    if (!offered.length || !wanted.length)
      return res.json({ users: [] });

    const users = await User.find({
      _id: { $ne: me._id },

      skillsOffered: {
        $elemMatch: {
          name: {
            $in: wanted
              .map(escapeRegex)
              .map((x) => new RegExp(`^${x}$`, 'i')),
          },
        },
      },

      skillsWanted: {
        $elemMatch: {
          name: {
            $in: offered
              .map(escapeRegex)
              .map((x) => new RegExp(`^${x}$`, 'i')),
          },
        },
      },
    })
      .select('-email')
      .limit(12);

    res.json({ users });
  } catch (e) {
    next(e);
  }
}

export async function getUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('-email');

    if (!user)
      return res.status(404).json({ message: 'User not found' });

    res.json({ user });
  } catch (e) {
    next(e);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const allowed = [
      'name',
      'bio',
      'avatar',
      'location',
      'skillsOffered',
      'skillsWanted',
    ];

    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowed.includes(key))
    );

    if (updates.name && (updates.name.length < 2 || updates.name.length > 80))
      return res.status(400).json({
        message: 'Name must be 2–80 characters',
      });

    if (updates.avatar && !/^https?:\/\//i.test(updates.avatar))
      return res.status(400).json({
        message: 'Avatar must be a valid HTTP(S) URL',
      });

    if (updates.skillsOffered?.length > 20 || updates.skillsWanted?.length > 20)
      return res.status(400).json({
        message: 'You can add up to 20 skills in each list',
      });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({ user });
  } catch (e) {
    next(e);
  }
}

export async function getReviews(req, res, next) {
  try {
    const reviews = await Review.find({
      reviewedUser: req.params.userId,
    })
      .populate('reviewer', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (e) {
    next(e);
  }
}

function escapeRegex(v) {
  return String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}