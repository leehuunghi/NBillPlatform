import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const groupName = (env.VITE_GROUP_NAME || '').trim();
  const appTitle =
    (env.VITE_APP_TITLE || '').trim() || `${groupName || 'NBill'} - Chia tiền nhóm`;
  const escapeHtml = value =>
    value.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

  return {
    plugins: [
      react(),
      {
        name: 'group-title',
        transformIndexHtml: html => html.replace('__APP_TITLE__', escapeHtml(appTitle)),
      },
    ],
    server: {
      proxy: {
        '/api': 'http://localhost:5174',
      },
    },
  };
});
