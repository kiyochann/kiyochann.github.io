import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  if (isProd) {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.use(express.static(__dirname, { extensions: ['html'] }));
    app.use((_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });

    app.use('/assets/aistudio', express.static(path.join(__dirname, 'assets', 'aistudio')));
    app.use('/assets/code-drawer.js', (_req, res) => {
      res.sendFile(path.join(__dirname, 'assets', 'code-drawer.js'));
    });
    app.use('/assets/code-page.css', (_req, res) => {
      res.sendFile(path.join(__dirname, 'assets', 'code-page.css'));
    });
    app.use('/downloads', express.static(path.join(__dirname, 'downloads')));
    app.use('/images', express.static(path.join(__dirname, 'images')));
    app.get(/^\/code-[a-z-]+\.html$/, (req, res) => {
      res.sendFile(path.join(__dirname, req.path.slice(1)));
    });

    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer();
