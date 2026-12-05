import express from 'express';
import { books } from './data.js';
import { AppError } from './errors.js';
import { requestLogger } from './middleware/requestLogger.js';
import { rateLimit } from './middleware/rateLimit.js';
import { validateId } from './middleware/validateId.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp({ rateLimitMax = 20 } = {}) {
  const app = express();

  app.use(requestLogger);
  app.use(rateLimit({ max: rateLimitMax }));

  app.get('/api/books', (req, res) => {
    res.json(books);
  });

  app.get('/api/books/:id', validateId, (req, res) => {
    const book = books.find(b => b.id === req.resourceId);
    if (!book) throw AppError.notFound(`Книгу з id=${req.resourceId} не знайдено`);
    res.json(book);
  });

  app.post('/api/books', express.json(), (req, res) => {
    res.status(201).json(req.body);
  });

  app.get('/api/boom', () => {
    throw new Error('синхронний збій із секретними подробицями');
  });

  app.get('/api/async-boom', async () => {
    await new Promise(r => setTimeout(r, 50));
    throw new Error('асинхронний збій');
  });

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export const app = createApp();