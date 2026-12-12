import { body, validationResult } from 'express-validator';
import Message from '../models/Message.js';
import SwapRequest from '../models/SwapRequest.js';

export const messageRules = [
  body('text')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message must be 1–2000 characters'),
];

async function accessible(id, userId) {
  const swap = await SwapRequest.findById(id);

  return swap &&
    swap.status === 'accepted' &&
    (swap.sender.equals(userId) || swap.receiver.equals(userId))
    ? swap
    : null;
}

export async function getMessages(req, res, next) {
  try {
    if (!await accessible(req.params.swapId, req.user._id))
      return res.status(403).json({
        message: 'Chat is available to participants of accepted swaps only',
      });

    const messages = await Message.find({
      swapRequest: req.params.swapId,
    })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 })
      .limit(500);

    res.json({ messages });
  } catch (e) {
    next(e);
  }
}

export async function sendMessage(req, res, next) {
  try {
    const errs = validationResult(req);

    if (!errs.isEmpty())
      return res.status(400).json({ message: errs.array()[0].msg });

    if (!await accessible(req.params.swapId, req.user._id))
      return res.status(403).json({
        message: 'Chat is available to participants of accepted swaps only',
      });

    const message = await Message.create({
      swapRequest: req.params.swapId,
      sender: req.user._id,
      text: req.body.text,
    });

    await message.populate('sender', 'name avatar');

    req.app
      .get('io')
      ?.to(`swap:${req.params.swapId}`)
      .emit('receiveMessage', message);

    res.status(201).json({ message });
  } catch (e) {
    next(e);
  }
}