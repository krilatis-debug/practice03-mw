export class AppError extends Error {
  constructor(status, message, { code = 'ERROR', details } = {}) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message, opts) {
    return new AppError(400, message, { code: 'BAD_REQUEST', ...opts });
  }

  static notFound(message = 'Ресурс не знайдено', opts) {
    return new AppError(404, message, { code: 'NOT_FOUND', ...opts });
  }

  static tooMany(message = 'Забагато запитів', opts) {
    return new AppError(429, message, { code: 'RATE_LIMITED', ...opts });
  }
}