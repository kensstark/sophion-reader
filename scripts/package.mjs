// Packages the built app into a runnable Electron app folder with @electron/packager.
//
//   node scripts/package.mjs [--platform=linux] [--arch=x64] [--out=out]
//
// Defaults to the machine you run it on. Run `npm run build` first (the npm
// "package" script does that for you).
import { packager } from '@electron/packager';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')),
);

// Only these paths go into the app. The web app is already compiled into dist/
// (Vite inlines React, pdf.js and the rest), so no source, no node_modules.
const KEEP = ['/dist', '/electron', '/package.json'];

const appPaths = await packager({
  dir: '.',
  out: args.out ?? 'out',
  name: 'sophion',
  platform: args.platform ?? process.platform,
  arch: args.arch ?? process.arch,
  overwrite: true,
  asar: true,
  prune: true,
  // The packager passes each file path (relative to the project, with a leading
  // "/"). Returning true means "leave this out". The root itself is "".
  ignore: (p) => p !== '' && !KEEP.some((k) => p === k || p.startsWith(k + '/')),
});

console.log('Packaged to:', appPaths.join('\n'));
