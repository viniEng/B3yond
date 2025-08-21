// src/core/http/server.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';            // <—
import { env } from '../config/env';
import { authRouter } from '../../modules/auth/auth.routes';
import { profileRouter } from '../../modules/profile/http/routes';
import { iniciativasRouter } from '../../modules/initiatives/iniciativa.routes';
import { ideiasRouter } from '../../modules/ideia/ideia.routes';

import { gamificacaoRouter } from "../../modules/gamificacao/gamificacao.routes";



const app = express();
app.use(express.json());
app.use(cookieParser());                             // <—
app.use(cors({ origin: [env.APP_ORIGIN], credentials: true }));
app.use(helmet());

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/auth', authRouter);
app.use(profileRouter);           // /profile, /profile/options

app.use('/iniciativas', iniciativasRouter);

app.use('/ideias', ideiasRouter);

app.use('/gamification', gamificacaoRouter);


app.listen(env.PORT, () => {
  console.log(`API on ${env.API_ORIGIN}`);
});

export default app;
