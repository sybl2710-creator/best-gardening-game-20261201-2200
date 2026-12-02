// Hands in KEBUN SENJA: copies game/ and screenshots/ to /output and writes dossier.json
// with the kit's own buildDossier, unchanged, from vendor/makefun-game.ts.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });

const game = join(here, 'game');
const shots = join(here, 'screenshots');
if (!existsSync(game)) {
  console.error('main.ts: game/ is missing beside main.ts');
  process.exit(1);
}
cpSync(game, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shots)) cpSync(shots, join(out, 'screenshots'), { recursive: true });

// The scorer's caps, as in the kit's gate.json: text_max_bytes shapes the bytes, the rest refuse
// an entry the scorer would refuse.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const parsed = JSON.parse(Buffer.from(dossier).toString('utf8'));
  const files = parsed.game?.files ?? parsed.game?.entries ?? [];
  console.log('wrote ' + join(out, 'dossier.json'));
  console.log('  game entries: ' + (Array.isArray(files) ? files.length : 'n/a'));
  console.log('  screenshots: ' + (parsed.screenshots?.length ?? 'n/a'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: buildDossier refused this entry: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
