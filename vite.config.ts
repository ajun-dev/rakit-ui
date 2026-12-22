import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function htmlTransformPlugin(mode: string, verificationToken: string): Plugin {
  return {
    name: 'rakitui-html-transform',
    transformIndexHtml(html: string): string {
      let transformed = html;

      if (verificationToken.trim().length > 0) {
        transformed = transformed.replace(
          '<!-- GOOGLE_SITE_VERIFICATION -->',
          `<meta name="google-site-verification" content="${verificationToken.trim()}" />`,
        );
      } else {
        transformed = transformed.replace('<!-- GOOGLE_SITE_VERIFICATION -->', '');
      }

      if (mode === 'development') {
        transformed = transformed.replace(
          "script-src 'self'",
          "script-src 'self' 'unsafe-inline'",
        );
        transformed = transformed.replace(
          "connect-src 'self'",
          "connect-src 'self' ws: wss:",
        );
      }

      return transformed;
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const verificationToken = env.VITE_GOOGLE_SITE_VERIFICATION ?? '';

  return {
    plugins: [react(), tailwindcss(), htmlTransformPlugin(mode, verificationToken)],
    server: {
      port: 5173,
      strictPort: true,
    },
    preview: {
      port: 4173,
      strictPort: true,
    },
  };
});
