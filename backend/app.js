import express from 'express';
import path from 'path';
import logger from 'morgan';
import __dirname from './utils.js';
import indexRouter from './routes/index.js';
import errorHandler from './middlewares/errorHandler.js';
import notFoundHandler from './middlewares/notFoundHandler.js';

let app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1); // Render recibe las visitas detras de un proxy

if (process.env.NODE_ENV !== 'test') app.use(logger('dev'));
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', indexRouter);
app.use('/api', notFoundHandler);

// Catch-all para React Router
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
