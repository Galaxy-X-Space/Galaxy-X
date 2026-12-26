import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'public/vendor',
    emptyOutDir: true,
    lib: {
      entry: 'src/three-bundle.js',
      formats: ['es'],
      fileName: () => 'three-bundle.js'
    }
  }
});
