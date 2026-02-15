import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extend Express Request type to include tenant context
declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      user?: {
        id: string;
        email: string;
        role: string;
        tenantId: string;
      };
    }
  }
}

export const tenantMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Use type assertion to bypass potential type definition mismatches
  const authHeader = (req as any).headers?.authorization;

  if (!authHeader) {
    return (res as any).status(401).json({ error: 'No authorization header provided' });
  }

  // Format: "Bearer <token>"
  const token = authHeader.split(' ')[1]; 

  if (!token) {
    return (res as any).status(401).json({ error: 'Malformed authorization header' });
  }

  try {
    // Verify token
    // In production, use process.env.JWT_SECRET
    const secret = process.env.JWT_SECRET || 'dev_secret_key';
    const decoded = jwt.verify(token, secret) as any;

    // CRITICAL SECURITY STEP:
    // We must ensure the token actually contains the tenant scope.
    if (!decoded.tenantId) {
       return (res as any).status(403).json({ error: 'Critical: Token missing Tenant Identity' });
    }

    // Attach context to the request object for downstream controllers
    (req as any).user = decoded;
    (req as any).tenantId = decoded.tenantId;

    next();
  } catch (error) {
    return (res as any).status(401).json({ error: 'Invalid or expired token' });
  }
};