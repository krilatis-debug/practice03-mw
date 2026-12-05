import { AppError } from '../errors.js';

export function notFound(req, res, next) {
  next(AppError.notFound(`Маршрут ${req.method} ${req.originalUrl} не існує`));
}