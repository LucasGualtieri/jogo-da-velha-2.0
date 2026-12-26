import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Caminhos relativos: funciona em usuario.github.io/qualquer-repositorio/
  base: './',
  plugins: [react()],
  worker: { format: 'es' },
});
