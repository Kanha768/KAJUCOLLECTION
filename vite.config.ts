import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'generate-firestore-sitemap',
        apply: 'build',
        async buildStart(): Promise<void> {
          const siteOrigin = 'https://kajucollection.unaux.com';
          const projectId = 'kaju-collection-be1ca';
          const baseApi = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products?pageSize=300`;
          const productEntries: Array<{ id: string; lastmod: string }> = [];
          let pageToken = '';
          let fetchOk = true;

          try {
            for (let page = 0; page < 10; page++) {
              const url = pageToken
                ? `${baseApi}&pageToken=${encodeURIComponent(pageToken)}`
                : baseApi;
              const res = await fetch(url, {
                signal: AbortSignal.timeout(8000),
              });
              if (!res.ok) {
                fetchOk = false;
                break;
              }
              const data = (await res.json()) as {
                documents?: Array<{ name?: string; updateTime?: string }>;
                nextPageToken?: string;
              };
              for (const docItem of data.documents || []) {
                const rawId = docItem.name?.split('/').pop() || '';
                if (!/^[a-zA-Z0-9_-]{1,128}$/.test(rawId)) continue;
                const lastmod = docItem.updateTime
                  ? docItem.updateTime.slice(0, 10)
                  : new Date().toISOString().slice(0, 10);
                productEntries.push({ id: rawId, lastmod });
              }
              if (!data.nextPageToken) break;
              pageToken = data.nextPageToken;
            }
          } catch {
            fetchOk = false;
          }

          if (!fetchOk) return;

          const today = new Date().toISOString().slice(0, 10);
          const urlBlocks = [
            `  <url>\n    <loc>${siteOrigin}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>`,
            ...productEntries.map(
              (entry) =>
                `  <url>\n    <loc>${siteOrigin}/product/${encodeURIComponent(entry.id)}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`
            ),
          ];

          const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlBlocks.join('\n')}\n</urlset>\n`;
          const publicSitemap = path.resolve(__dirname, 'public/sitemap.xml');
          fs.writeFileSync(publicSitemap, xml, 'utf8');
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const htdocsDir = path.resolve(__dirname, 'htdocs');
          if (fs.existsSync(distDir)) {
            fs.rmSync(htdocsDir, {recursive: true, force: true});
            fs.cpSync(distDir, htdocsDir, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('firebase')) return 'vendor-firebase';
            if (
              id.includes('react-dom') ||
              id.includes('/react/') ||
              id.includes('react-router')
            ) {
              return 'vendor-react';
            }
            if (id.includes('lucide-react')) return 'vendor-icons';
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
