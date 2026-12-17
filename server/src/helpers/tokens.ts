import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { ENV } from '../config/env.js';

interface AccessPayload {
  sub: string;
}

export const signAccessToken = (userId: string) =>
  jwt.sign({ sub: userId }, ENV.JWT_ACCESS_SECRET, {
    expiresIn: ENV.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
    algorithm: 'HS256',
  });

export const verifyAccessToken = (token: string) => {
  const payload = jwt.verify(token, ENV.JWT_ACCESS_SECRET, {
    algorithms: ['HS256'],
  });

  if (typeof payload === 'string' || !payload.sub) {
    throw new Error('Invalid token payload');
  }
  return payload as AccessPayload;
};

export const generateRefreshToken = () =>
  crypto.randomBytes(48).toString('base64url');

export const generateInviteToken = () =>
  crypto.randomBytes(32).toString('base64url');

export const hashToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex');
