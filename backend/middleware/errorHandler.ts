import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.ts';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function notFoundHandler(req: Request, res: Response): void {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ message: `Endpoint not found: ${req.method} ${req.path}` });
    return;
  }
  res.status(404).send('Not Found');
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  if (err && typeof err === 'object' && 'code' in err && (err as { code: number }).code === 11000) {
    res.status(409).json({ message: 'A record with that unique value already exists.' });
    return;
  }

  if (err && typeof err === 'object' && 'name' in err && (err as { name: string }).name === 'CastError') {
    res.status(400).json({ message: 'Invalid resource identifier.' });
    return;
  }

  console.error('Unhandled API error:', err);
  const message =
    !env.isProd && err instanceof Error
      ? err.message
      : 'An unexpected internal error occurred.';

  res.status(500).json({ message });
}
