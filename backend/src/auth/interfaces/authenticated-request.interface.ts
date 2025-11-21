import { Request } from 'express';

export interface AuthenticatedUser {
  id: number;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'ADMIN';
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

export interface JwtPayload {
  sub: number;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
}
