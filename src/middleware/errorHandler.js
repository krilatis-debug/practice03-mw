import { AppError } from '../errors.js';

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Внутрішня помилка сервера';
  let details;

  if (err instanceof AppError) {
    ({ status, code, message, details } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    code = 'INVALID_JSON';
    message = 'Тіло запиту не є коректним JSON';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Тіло запиту завелике';
  }

  if (status >= 500) {
    console.error(`[${req.requestId}]`, err);
  }

  res.status(status).json({
    error: { code, message, ...(details && { details }), requestId: req.requestId },
  });
}