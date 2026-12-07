import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." still resolve in production builds. Do not remove.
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
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          home: path.resolve(__dirname, 'index.html'),
          aboutUs: path.resolve(__dirname, 'about-us.html'),
          ourTeam: path.resolve(__dirname, 'our-team.html'),
          cookingMethods: path.resolve(__dirname, 'cooking-methods.html'),
          healthAndSafety: path.resolve(__dirname, 'health-and-safety.html'),
          protectiveEquipments: path.resolve(__dirname, 'protective-equipments.html'),
          training: path.resolve(__dirname, 'training.html'),
          policy: path.resolve(__dirname, 'policy.html'),
          services: path.resolve(__dirname, 'services.html'),
          schoolCollegeCatering: path.resolve(__dirname, 'school-college-catering.html'),
          manufacturingIndustries: path.resolve(__dirname, 'manufacturing-industries.html'),
          facilityManagement: path.resolve(__dirname, 'facility-management.html'),
          outdoorCaterings: path.resolve(__dirname, 'outdoor-caterings.html'),
          itSectors: path.resolve(__dirname, 'it-sectors.html'),
          siteOperations: path.resolve(__dirname, 'site-operations.html'),
          gallery: path.resolve(__dirname, 'gallery.html'),
          clients: path.resolve(__dirname, 'clients.html'),
          career: path.resolve(__dirname, 'career.html'),
          admin: path.resolve(__dirname, 'admin.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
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
