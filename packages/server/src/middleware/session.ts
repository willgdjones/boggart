import session from 'express-session';
import { createRequire } from 'node:module';
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { config } from '../config';

const require = createRequire(import.meta.url);
const SQLiteStore = require('connect-sqlite3')(session);

const isProduction = config.BASE_URL.startsWith('https');

const dbDir = path.dirname(process.env.SQLITE_PATH || './data/boggart.db');
mkdirSync(dbDir, { recursive: true });

export const sessionMiddleware = session({
  store: new SQLiteStore({
    db: 'sessions.db',
    dir: dbDir,
  }),
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProduction,
    httpOnly: true,
    sameSite: isProduction ? 'lax' : false,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
});
