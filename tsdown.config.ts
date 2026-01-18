import { defineConfig } from 'tsdown';

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: 'iife',
    minify: false,
    sourcemap: false,
    clean: true,
    dts: false,
    outputOptions: {
      entryFileNames: 'weread-shelf-backup.js',
    },
  },
  {
    entry: ['src/index.ts'],
    format: 'iife',
    minify: true,
    sourcemap: false,
    clean: false,
    dts: false,
    outputOptions: {
      entryFileNames: 'weread-shelf-backup.min.js',
    },
  },
]);
