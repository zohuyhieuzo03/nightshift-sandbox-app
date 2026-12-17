import { createApp, logger } from './app.js';

const port = Number(process.env.PORT) || 3000;

createApp({ log: true }).listen(port, () => {
  logger.info(`listening on port ${port}`);
});
