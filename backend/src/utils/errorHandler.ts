import { Response } from 'express';

export interface ApiError {
  status: number;
  message: string;
  errors?: string[];
}

export class ApiErrorHandler {
  static badRequest(res: Response, message: string, errors?: string[]): Response {
    return res.status(400).json({
      status: 400,
      message,
      errors,
    });
  }

  static unauthorized(res: Response, message: string = 'Unauthorized'): Response {
    return res.status(401).json({
      status: 401,
      message,
    });
  }

  static notFound(res: Response, message: string = 'Resource not found'): Response {
    return res.status(404).json({
      status: 404,
      message,
    });
  }

  static conflict(res: Response, message: string, conflicts?: any): Response {
    return res.status(409).json({
      status: 409,
      message,
      conflicts,
    });
  }

  static internalError(res: Response, message: string = 'Internal server error', error?: any): Response {
    console.error('Internal error:', error);
    return res.status(500).json({
      status: 500,
      message,
    });
  }

  static success(res: Response, data: any, statusCode: number = 200): Response {
    return res.status(statusCode).json(data);
  }
}

export const asyncHandler = (fn: Function) => (req: any, res: any, next: any) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
