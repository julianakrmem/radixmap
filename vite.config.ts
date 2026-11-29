import { defineConfig } from 'vite';

// base relativa para funcionar no GitHub Pages (https://<usuario>.github.io/radixmap/)
export default defineConfig({
  base: './',
  build: { target: 'es2022', sourcemap: true },
});
