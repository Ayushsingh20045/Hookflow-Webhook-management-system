import { JwtPayload } from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      user?: {
        sub:number,
        email:string;
      }
    }
  }
}

export {};
