import { createLogger, defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const BACKEND_TARGET = 'http://127.0.0.1:5000';
const TRANSIENT_PROXY_CODES = new Set(['ECONNRESET', 'ECONNABORTED', 'EPIPE']);

function extractErrorCodes(err: unknown): string[] {
  if (!err || typeof err !== 'object') return [];
  const codes: string[] = [];
  const e = err as { code?: unknown; errors?: unknown[] };
  if (typeof e.code === 'string') codes.push(e.code);
  if (Array.isArray(e.errors)) {
    for (const inner of e.errors) {
      codes.push(...extractErrorCodes(inner));
    }
  }
  return codes;
}

const logger = createLogger();
const baseError = logger.error.bind(logger);
let lastRefusedWarnAt = 0;

logger.error = (msg, options) => {
  const isProxyMsg =
    msg.includes('ws proxy error') ||
    msg.includes('ws proxy socket error') ||
    msg.includes('http proxy error');

  if (isProxyMsg) {
    const codes = extractErrorCodes(options?.error);
    if (codes.some((c) => TRANSIENT_PROXY_CODES.has(c))) {
      return;
    }
    if (codes.includes('ECONNREFUSED') || msg.includes('ECONNREFUSED')) {
      const now = Date.now();
      if (now - lastRefusedWarnAt > 10000) {
        lastRefusedWarnAt = now;
        logger.warn(
          `Backend not reachable at ${BACKEND_TARGET} yet — ensure the backend server is running.`,
          { timestamp: true }
        );
      }
      return;
    }
  }

  baseError(msg, options);
};

export default defineConfig({
  customLogger: logger,
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/socket.io': {
        target: BACKEND_TARGET,
        ws: true,
        changeOrigin: true,
        rewriteWsOrigin: true
      },
      '/health': {
        target: BACKEND_TARGET,
        changeOrigin: true
      },
      '/api': {
        target: BACKEND_TARGET,
        changeOrigin: true
      }
    }
  }
});
