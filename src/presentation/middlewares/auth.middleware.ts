import { NextFunction, Request, Response } from "express";
import { TokenManager } from "../../config/plugins";

export class AuthMiddleware {

  static authenticate = (req: Request, res: Response, next: NextFunction) => {

    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided or invalid format' });
    }

    const token: string = authHeader.split(' ')[1] || '';

    try {
      const decoded = TokenManager.verifyJwt(token);

      if (!decoded.obj || !decoded.email || !decoded.role) throw new Error('Invalid token payload');

      req.body.user = { id: +decoded.obj, email: decoded.email, role: decoded.role };

      next();

    } catch (error: any) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

  }

}
