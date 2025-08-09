import { app } from './app';
import { env } from '../config';
import { logger } from '../logger';

const PORT = env.PORT;

export function start() {
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });
}

if (require.main === module) {
  start();
}
