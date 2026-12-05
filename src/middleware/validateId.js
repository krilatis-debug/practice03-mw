import { AppError } from '../errors.js';

export function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return next(
      AppError.badRequest('Ідентифікатор має бути додатним цілим числом', {
        code: 'INVALID_ID',
        details: { received: req.params.id },
      })
    );
  }
  req.resourceId = id;
  next();
}