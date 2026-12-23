import { existsSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Exposes the list of files the user has dropped into public/assets, so the game knows which
 * slots are filled without probing for files that are not there (no 404s in the console).
 */
function assetList(): Plugin {
  const id = 'virtual:asset-list';
  const root = join(import.meta.dirname, 'public');
  const walk = (dir: string): string[] =>
    existsSync(dir)
      ? readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory() ? walk(join(dir, e.name)) : e.name.startsWith(".") ? [] : [relative(root, join(dir, e.name)).split(sep).join('/')],
        )
      : [];
  return {
    name: 'ebbmarket-asset-list',
    resolveId: (s) => (s === id ? '\0' + id : null),
    load: (s) => (s === '\0' + id ? `export default ${JSON.stringify(walk(join(root, 'assets')))}` : null),
    configureServer(server) {
      const refresh = (file: string) => {
        if (!file.startsWith(join(root, 'assets'))) return;
        const mod = server.moduleGraph.getModuleById('\0' + id);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [assetList()],
  assetsInclude: ['**/*.bin'],
  build: { target: 'es2022', chunkSizeWarningLimit: 2000, // The pages in front of the game must arrive fast, so their pictures stay files of their own.
    assetsInlineLimit: (file, content) => !file.includes('/src/front/art/') && content.length < 100000 },
});
