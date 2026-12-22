import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const buildProductionCsp = (apiUrl) => {
  let apiOrigin = 'https://healthy-purple-narwhal-74.hostingersite.com';
  try {
    if (apiUrl) {
      apiOrigin = new URL(apiUrl).origin;
    }
  } catch {
    // Fallback to default HTTPS API origin
  }

  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    `connect-src 'self' ${apiOrigin}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join('; ');
};

const securityMetaPlugin = (apiUrl) => ({
  name: 'inject-production-csp',
  apply: 'build',
  transformIndexHtml(html) {
    const csp = buildProductionCsp(apiUrl);
    return html.replace(
      '<head>',
      `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`
    );
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), securityMetaPlugin(env.VITE_API_URL)],
    build: {
      sourcemap: false,
    },
    server: {
      port: 5173,
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      },
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  };
});
