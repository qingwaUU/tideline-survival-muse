// Tideline entry point: hands the game in for the make.fun survival bounty.
// It copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's official library (vendor/makefun-game.ts).
// The output is deterministic: same input files, same dossier bytes.
// Run it with Node 22.18 or later:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });

for (const folder of ['game', 'screenshots']) {
  cpSync(join(root, folder), join(outDir, folder), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
