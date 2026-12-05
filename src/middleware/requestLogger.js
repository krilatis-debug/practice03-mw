import { randomUUID } from 'node:crypto';

export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  req.requestId = req.get('X-Request-Id') ?? randomUUID();
  res.setHeader('X-Request-Id', req.requestId);

  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(
      `${new Date().toISOString()} ${req.requestId.slice(0, 8)} ` +
      `${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(1)} мс`
    );
  });

  next();
}