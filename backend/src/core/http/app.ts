import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from '../../routes';
import { requestId } from '../middlewares/requestId';
import { errorHandler } from '../errors/errorHandler';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestId);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'backend', uptime: process.uptime() });
});

app.use('/v1', routes);

app.use(errorHandler);
