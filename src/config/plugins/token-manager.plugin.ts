
import jwt from 'jsonwebtoken';
import { v4 as uuid} from 'uuid';
import { envs } from '../envs';
import { JwtNotValidError } from '../../domain/errors';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export class TokenManager {

  // La duration s'envia en format string, per exemple: '1h', '15m', '7d'
  static generateJwt(payload: object, duration?: string): { token: string, expiresIn: number } {
    try {
      const token = jwt.sign(payload, envs.JWT_SECRET, { expiresIn: duration || envs.JWT_EXPIRES_IN } as jwt.SignOptions);
      
      const decoded = jwt.decode(token) as { exp: number, iat: number };
      const expiresIn = decoded.exp - decoded.iat;

      return { token, expiresIn };
    } catch (error) {
      throw error;
    }
  }

  static verifyJwt(token: string): { [key: string]: any } {
    try {
      const decoded = jwt.verify(token, envs.JWT_SECRET) as { [key: string]: any };
      return decoded;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) throw new JwtNotValidError();
      throw error;
    }
  }

  static generateRefreshToken(): {refreshToken: string, expiresAt: Date} {
    const refreshToken = uuid();
    return { refreshToken, expiresAt: new Date(Date.now() + envs.DAYS_TO_EXPIRE_REFRESH_TOKEN * MS_PER_DAY) };
  }

}
