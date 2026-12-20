import express from 'express';
import _ from 'lodash';
import dayjs from 'dayjs';
import { v4 as uuidv4 } from 'uuid';
import semver from 'semver';
import chalk from 'chalk';
import mime from 'mime';

export const logger = {
  info: (msg) => console.log(chalk.green('[info]'), msg),
  warn: (msg) => console.warn(chalk.yellow('[warn]'), msg),
  error: (msg) => console.error(chalk.red('[error]'), msg),
};

export function createApp({ log = false } = {}) {
  const app = express();
  app.use(express.json());

  if (log) {
    app.use((req, _res, next) => {
      logger.info(`${req.method} ${req.url}`);
      next();
    });
  }

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/slug', (req, res) => {
    const { text } = req.query;
    if (typeof text !== 'string' || text === '') {
      return res.status(400).json({ error: 'text query parameter is required' });
    }
    res.json({ slug: _.kebabCase(text) });
  });

  app.get('/days-until', (req, res) => {
    const { date } = req.query;
    const target = typeof date === 'string' ? dayjs(date) : null;
    if (!target || !target.isValid()) {
      return res.status(400).json({ error: 'date query parameter must be a valid date' });
    }
    const days = target.startOf('day').diff(dayjs().startOf('day'), 'day');
    res.json({ date: target.format('YYYY-MM-DD'), days });
  });

  app.post('/id', (_req, res) => {
    res.status(201).json({ id: uuidv4() });
  });

  app.get('/satisfies', (req, res) => {
    const { version, range } = req.query;
    if (typeof version !== 'string' || typeof range !== 'string' || !version || !range) {
      return res.status(400).json({ error: 'version and range query parameters are required' });
    }
    if (!semver.valid(version)) {
      return res.status(400).json({ error: 'version is not valid semver' });
    }
    if (!semver.validRange(range)) {
      return res.status(400).json({ error: 'range is not a valid semver range' });
    }
    res.json({ version, range, satisfies: semver.satisfies(version, range) });
  });

  app.get('/mime', (req, res) => {
    const { file } = req.query;
    if (typeof file !== 'string' || file === '') {
      return res.status(400).json({ error: 'file query parameter is required' });
    }
    res.json({ type: mime.getType(file) });
  });

  return app;
}
