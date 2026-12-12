import { body, validationResult } from 'express-validator';
import Review from '../models/Review.js';
import SwapRequest from '../models/SwapRequest.js';
import User from '../models/User.js';

export const reviewRules = [
  body('swapRequest')
    .isMongoId()
    .withMessage('A valid swap is required'),

  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be from 1 to 5'),

  body('comment')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Comment is too long'),
];

export async function createReview(req, res, next) {
  try {
    const errs = validationResult(req);

    if (!errs.isEmpty())
      return res.status(400).json({ message: errs.array()[0].msg });

    const swap = await SwapRequest.findById(req.body.swapRequest);

    if (!swap || swap.status !== 'completed')
      return res.status(400).json({
        message: 'Reviews are available after a swap is completed',
      });

    if (!swap.sender.equals(req.user._id) && !swap.receiver.equals(req.user._id))
      return res.status(403).json({
        message: 'You are not part of this swap',
      });

    const reviewedUser = swap.sender.equals(req.user._id)
      ? swap.receiver
      : swap.sender;

    const review = await Review.create({
      reviewer: req.user._id,
      reviewedUser,
      swapRequest: swap._id,
      rating: req.body.rating,
      comment: req.body.comment || '',
    });

    const stats = await Review.aggregate([
      { $match: { reviewedUser } },
      {
        $group: {
          _id: null,
          average: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    await User.findByIdAndUpdate(reviewedUser, {
      averageRating: Math.round(stats[0].average * 10) / 10,
      totalReviews: stats[0].count,
    });

    await review.populate('reviewer', 'name avatar');

    res.status(201).json({ review });
  } catch (e) {
    next(e);
  }
}