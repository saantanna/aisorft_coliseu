import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import authRouter from './routes/auth.js';
import storeRouter from './routes/store.js';

const app = express();
const webOrigin = process.env.WEB_ORIGIN || 'http://localhost:5173';

app.use(helmet());
app.use(cors({ origin: webOrigin, credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    application: 'Coliseu Airsoft API',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', (request, response, next) => {
  const origin = request.get('origin');
  if (origin && origin !== webOrigin) {
    return response.status(403).json({ error: 'Origem nÃ£o autorizada.' });
  }
  return next();
}, authRouter);

app.use('/api/store', storeRouter);

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'Rota nÃ£o encontrada.' });
});

app.use((error, _request, response, _next) => {
  if (response.headersSent) return;
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) {
    console.error('Falha na API:', { name: error.name, code: error.code || 'UNEXPECTED' });
  }
  response.status(status).json({
    error: status >= 500 ? 'NÃ£o foi possÃ­vel concluir a solicitaÃ§Ã£o.' : error.message
  });
});

export default app;

