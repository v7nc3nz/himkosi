import jwt from 'jsonwebtoken';
const secret = process.env.JWT_SECRET;

export const signToken = (payload, opts = {}) =>
  jwt.sign(payload, secret, { expiresIn: '7d', ...opts });

export const verifyToken = (token) => jwt.verify(token, secret);