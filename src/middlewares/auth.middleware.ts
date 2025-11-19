import { NextFunction, Response } from 'express';

import { authController } from '../controllers/AuthController';
import { IRequest } from '../shared/types/base.types';
import { ResponseStatus, UserRole } from '../shared/constants/global.constants';
import { INVALID_JWT, NOT_ALLOWED_MODIFY } from '../shared/constants/message.constants';
import { handleError } from '../shared/utils/error';

export const authenticate = (req: IRequest, res: Response, next: NextFunction) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return handleError(res, 401, INVALID_JWT, ResponseStatus.FAILED);
  }

  return authController.verifyJWT(req, res, next);
};

export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: IRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return handleError(res, 401, INVALID_JWT, ResponseStatus.FAILED);
      }

      if (allowedRoles.length === 0 || allowedRoles.indexOf(req.user.role) !== -1) {
        return next();
      }

      return handleError(res, 403, NOT_ALLOWED_MODIFY, ResponseStatus.FAILED);
    } catch (error) {
      next(error);
    }
  };
};
