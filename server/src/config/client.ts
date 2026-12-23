import path from 'node:path';
import express, { type Express } from 'express';
import { notFoundHandler } from '../middlewares/errorHandler.js';

const CLIENT_DIST = path.resolve(import.meta.dirname, '../../../client/dist');

export const serveClient = (app: Express) => {
  app.use(
    '/assets',
    express.static(path.join(CLIENT_DIST, 'assets'), {
      immutable: true,
      maxAge: '1y',
    }),
    notFoundHandler
  );
  app.use(express.static(CLIENT_DIST, { index: false }));
  app.get('/{*path}', (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
};
