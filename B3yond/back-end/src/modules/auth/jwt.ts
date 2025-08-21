import * as jwt from 'jsonwebtoken';
import type { Secret, SignOptions, JwtPayload as LibJwtPayload } from 'jsonwebtoken';
import { env } from '../../core/config/env';

export type AppJwtPayload = {
  sub: string;
  iat?: number;
  exp?: number;
};

export function issueJwt(userId: string, expiresIn: string | number = '7d') {
  const payload: AppJwtPayload = { sub: userId };

  const secret: Secret = env.JWT_SECRET;
  const options: SignOptions = { expiresIn: expiresIn as SignOptions['expiresIn'] };

  return jwt.sign(payload, secret, options);
}

export function verifyJwt(token: string): AppJwtPayload | null {
  try {
    const secret: Secret = env.JWT_SECRET;
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload | string;
    if (typeof decoded === 'string') return null;

    return {
      sub: decoded.sub as string,
      iat: decoded.iat,
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}
