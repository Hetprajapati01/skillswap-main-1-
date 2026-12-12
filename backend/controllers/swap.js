import { body, validationResult } from 'express-validator';
import SwapRequest from '../models/SwapRequest.js';
import User from '../models/User.js';

export const createRules = [
  body('receiver')
    .isMongoId()
    .withMessage('A valid receiver is required'),

  body('skillOffered')
    .trim()
    .notEmpty()
    .withMessage('Choose a skill to offer'),

  body('skillRequested')
    .trim()
    .notEmpty()
    .withMessage('Choose a skill to learn'),

  body('message')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Message is too long'),
];

export async function createSwap(req, res, next) {
  try {
    const errs = validationResult(req);

    if (!errs.isEmpty())
      return res.status(400).json({ message: errs.array()[0].msg });

    const {
      receiver,
      skillOffered,
      skillRequested,
      message = '',
    } = req.body;

    if (String(req.user._id) === receiver)
      return res.status(400).json({
        message: 'You cannot request a swap with yourself',
      });

    const target = await User.findById(receiver);

    if (!target)
      return res.status(404).json({ message: 'User not found' });

    const duplicate = await SwapRequest.findOne({
      sender: req.user._id,
      receiver,
      skillOffered,
      skillRequested,
      status: 'pending',
    });

    if (duplicate)
      return res.status(409).json({
        message: 'A matching pending request already exists',
      });

    const swap = await SwapRequest.create({
      sender: req.user._id,
      receiver,
      skillOffered,
      skillRequested,
      message,
    });

    res.status(201).json({ swap });
  } catch (e) {
    next(e);
  }
}

export async function listSwaps(req, res, next) {
  try {
    const swaps = await SwapRequest.find({
      $or: [
        { sender: req.user._id },
        { receiver: req.user._id },
      ],
    })
      .populate('sender', 'name avatar averageRating')
      .populate('receiver', 'name avatar averageRating')
      .sort({ updatedAt: -1 });

    res.json({ swaps });
  } catch (e) {
    next(e);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const { action } = req.body;

    if (!['accept', 'reject', 'complete'].includes(action))
      return res.status(400).json({
        message: 'Action must be accept, reject, or complete',
      });

    const swap = await SwapRequest.findById(req.params.id);

    if (!swap)
      return res.status(404).json({
        message: 'Swap request not found',
      });

    const isSender = swap.sender.equals(req.user._id),
      isReceiver = swap.receiver.equals(req.user._id);

    if (!isSender && !isReceiver)
      return res.status(403).json({
        message: 'You are not part of this swap',
      });

    if (['accept', 'reject'].includes(action)) {
      if (!isReceiver)
        return res.status(403).json({
          message: 'Only the receiver can respond to a request',
        });

      if (swap.status !== 'pending')
        return res.status(400).json({
          message: 'This request is no longer pending',
        });

      swap.status = action === 'accept' ? 'accepted' : 'rejected';
    } else {
      if (swap.status !== 'accepted')
        return res.status(400).json({
          message: 'Only accepted swaps can be completed',
        });

      swap.status = 'completed';
    }

    await swap.save();

    await swap.populate('sender', 'name avatar averageRating');
    await swap.populate('receiver', 'name avatar averageRating');

    res.json({ swap });
  } catch (e) {
    next(e);
  }
}