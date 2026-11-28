import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'node:path';

function htmlFallbackPlugin(): Plugin {
  return {
    name: 'html-fallback-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const parsed = req.url.split('?')[0];

        // Root redirect to base
        if (parsed === '/' || parsed === '') {
          res.writeHead(302, { Location: '/AMPLE-managment/' });
          return res.end();
        }

        // If request lacks the /AMPLE-managment base prefix, prepend it
        if (!parsed.startsWith('/AMPLE-managment/')) {
          req.url = '/AMPLE-managment' + req.url;
        }

        const baseParsed = req.url.split('?')[0];
        // Route extensionless page aliases
        if (baseParsed === '/AMPLE-managment/visuals' || baseParsed === '/AMPLE-managment/visuals/') {
          req.url = '/AMPLE-managment/visuals.html';
        } else if (baseParsed === '/AMPLE-managment/services' || baseParsed === '/AMPLE-managment/services/') {
          req.url = '/AMPLE-managment/services.html';
        } else if (baseParsed === '/AMPLE-managment/about' || baseParsed === '/AMPLE-managment/about/') {
          req.url = '/AMPLE-managment/about.html';
        } else if (baseParsed === '/AMPLE-managment/cart' || baseParsed === '/AMPLE-managment/cart/') {
          req.url = '/AMPLE-managment/cart.html';
        }

        next();
      });
    },
  };
}

export default defineConfig({
  root: '.',
  base: '/AMPLE-managment/',
  plugins: [htmlFallbackPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        services: resolve(import.meta.dirname, 'services.html'),
        about: resolve(import.meta.dirname, 'about.html'),
        cart: resolve(import.meta.dirname, 'cart.html'),
        visuals: resolve(import.meta.dirname, 'visuals.html'),
      },
    },
  },
  server: {
    port: 5173,
  },
});
