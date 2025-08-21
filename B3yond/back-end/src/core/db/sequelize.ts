import { Sequelize } from 'sequelize';
import { env } from '../config';
import { logger } from '../logger';

export const sequelize = new Sequelize(env.POSTGRES_DB, env.POSTGRES_USER, env.POSTGRES_PASSWORD, {
  host: env.POSTGRES_HOST,
  port: env.POSTGRES_PORT,
  dialect: 'postgres',
  logging: env.SEQUELIZE_LOGGING ? (msg) => logger.debug(msg) : false,
});

export default sequelize;
