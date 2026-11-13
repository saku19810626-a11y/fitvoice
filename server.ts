import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ttsCache = new Map<string, Buffer>();
const MAX_TTS_CACHE = 500;

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  // Dynamic single-voice Web Audio TTS proxy for custom user-created exercises
  app.get('/api/tts', async (req, res) => {
    try {
      const qRaw = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const tlRaw = typeof req.query.tl === 'string' && req.query.tl === 'en' ? 'en' : 'ja';
      if (!qRaw || qRaw.length > 200) {
        res.status(400).json({ error: 'Invalid query' });
        return;
      }

      const cacheKey = `${tlRaw}:${qRaw}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.send(cached);
        return;
      }

      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(qRaw)}&tl=${tlRaw}&client=tw-ob`;
      const upstream = await fetch(ttsUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0',
        },
      });

      if (!upstream.ok) {
        res.status(502).json({ error: 'TTS upstream error' });
        return;
      }

      const arrBuf = await upstream.arrayBuffer();
      const buffer = Buffer.from(arrBuf);

      if (ttsCache.size >= MAX_TTS_CACHE) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, buffer);

      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(buffer);
    } catch (err) {
      console.error('TTS proxy error:', err);
      res.status(500).json({ error: 'TTS failed' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // When HMR/WS is disabled, prevent @vite/client from attempting a doomed WebSocket handshake
    app.get('/@vite/client', async (req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) return next();
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('index.html') ||
            filePath.endsWith('sw.js') ||
            filePath.endsWith('manifest.webmanifest')
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );

    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`FITVOICE server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
