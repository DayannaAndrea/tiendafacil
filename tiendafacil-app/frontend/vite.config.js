import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuración de Vite con el plugin de React y de las pruebas con Vitest
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
  },
});
