// Emberfield Cup — entry runner.
// Copies the playable game and its screenshots into the output
// directory named by MAKEFUN_OUTPUT_DIR (default /output) and writes
// /output/dossier.json with make.fun's own buildDossier, so the
// dossier the scorer rebuilds matches byte for byte. Node 22 only,
// standard library plus the vendored ./vendor/makefun-game.ts.

import { buildDossier } from './vendor/makefun-game.ts';
import {
  cpSync, existsSync, mkdirSync, readFileSync, readdirSync,
  rmSync, statSync, writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isPlainFile(p: string): boolean {
  return statSync(p).isFile();
}

function copyTree(src: string, dst: string): number {
  let copied = 0;
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src).sort()) {
    if (name.startsWith('.')) continue; // never ship dotfiles
    const from = join(src, name);
    const to = join(dst, name);
    if (statSync(from).isDirectory()) copied += copyTree(from, to);
    else if (isPlainFile(from)) { cpSync(from, to); copied += 1; }
  }
  return copied;
}

function main(): void {
  const gameSrc = join(here, 'game');
  const shotsSrc = join(here, 'screenshots');
  if (!existsSync(join(gameSrc, 'index.html'))) {
    throw new Error('game/index.html is missing next to main.ts');
  }
  if (!existsSync(shotsSrc) || readdirSync(shotsSrc).filter((n) => !n.startsWith('.')).length < 3) {
    throw new Error('screenshots/ needs at least 3 images');
  }
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const gameFiles = copyTree(gameSrc, join(outDir, 'game'));
  const shotFiles = copyTree(shotsSrc, join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, dossierCaps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  const report = {
    output: outDir,
    gameFiles,
    screenshots: shotFiles,
    dossierBytes: dossier.length,
  };
  console.log(JSON.stringify(report));
}

main();
