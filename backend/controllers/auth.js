import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';

export const registerRules = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be 2–80 characters'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email'),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
];

export const loginRules = [
  body('email')
    .isEmail()
    .withMessage('Enter a valid email'),

  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty())
      return res.status(400).json({ message: errors.array()[0].msg });

    const { name, email, password } = req.body;

    if (await User.exists({ email: email.toLowerCase() }))
      return res.status(409).json({
        message: 'An account with that email already exists',
      });

    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
    });

    res.status(201).json({
      token: tokenFor(user),
      user: safeUser(user),
    });
  } catch (e) {
    next(e);
  }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty())
      return res.status(400).json({ message: errors.array()[0].msg });

    const user = await User.findOne({
      email: req.body.email.toLowerCase(),
    }).select('+password');

    if (!user || !(await bcrypt.compare(req.body.password, user.password)))
      return res.status(401).json({
        message: 'Email or password is incorrect',
      });

    res.json({
      token: tokenFor(user),
      user: safeUser(user),
    });
  } catch (e) {
    next(e);
  }
}

export function me(req, res) {
  res.json({ user: safeUser(req.user) });
}

function tokenFor(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

export function safeUser(user) {
  const data = user.toObject ? user.toObject() : { ...user };

  delete data.password;

  return data;
}