// Misst die Lernqualität aller Lektionen (Regeln: scripts/lernqualitaet-regeln.mjs, ADR 0013).
//
//   npm run lernqualitaet                    Übersicht über alle Phasen
//   npm run lernqualitaet -- --phase 3       nur Phase 3
//   npm run lernqualitaet -- --json b.json   Bericht zusätzlich als JSON schreiben
//   npm run lernqualitaet -- --strikt        Exit-Code 1, wenn eine Phase der Strikt-Liste Verstösse hat
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bericht, formatiereBericht, pruefeKonfig, schrittTypenAusSchema, striktVerstoesse } from './lernqualitaet-regeln.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONTENT = join(ROOT, 'content');

function argumente(argv) {
  const a = { phase: undefined, json: undefined, strikt: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === '--phase') a.phase = Number(argv[++i]);
    else if (x.startsWith('--phase=')) a.phase = Number(x.slice(8));
    else if (x === '--json') a.json = argv[++i];
    else if (x.startsWith('--json=')) a.json = x.slice(7);
    else if (x === '--strikt') a.strikt = true;
    else if (x === '--help' || x === '-h') {
      console.log('Aufruf: npm run lernqualitaet -- [--phase N] [--json datei] [--strikt]');
      process.exit(0);
    } else {
      console.error(`Unbekannte Option: ${x}`);
      process.exit(2);
    }
  }
  if (a.phase !== undefined && !(Number.isInteger(a.phase) && a.phase >= 1)) {
    console.error('--phase braucht eine Phasennummer, z. B. --phase 3');
    process.exit(2);
  }
  if (argv.includes('--json') && !a.json) {
    console.error('--json braucht einen Dateinamen');
    process.exit(2);
  }
  return a;
}

const args = argumente(process.argv.slice(2));
const konfig = JSON.parse(readFileSync(join(ROOT, 'scripts', 'lernqualitaet.json'), 'utf8'));
const konfigFehler = pruefeKonfig(konfig);
if (konfigFehler.length) {
  for (const f of konfigFehler) console.error(`✗ scripts/lernqualitaet.json: ${f}`);
  process.exit(1);
}
const schema = JSON.parse(readFileSync(join(ROOT, 'schema', 'lesson.schema.json'), 'utf8'));

const lektionen = readdirSync(CONTENT)
  .filter((d) => /^phase-\d+$/.test(d) && statSync(join(CONTENT, d)).isDirectory())
  .flatMap((d) => readdirSync(join(CONTENT, d)).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(CONTENT, d, f), 'utf8'))));

const b = bericht(lektionen, konfig, { schrittTypen: schrittTypenAusSchema(schema), phase: args.phase });
if (args.phase !== undefined && !b.phasen.length) {
  console.error(`Phase ${args.phase} hat keine Lektionen.`);
  process.exit(2);
}
console.log(formatiereBericht(b));

if (args.json) {
  const ziel = resolve(process.cwd(), args.json);
  writeFileSync(ziel, `${JSON.stringify(b, null, 2)}\n`);
  console.log(`\nJSON-Bericht: ${ziel}`);
}

if (args.strikt) {
  const v = striktVerstoesse(b);
  if (v.length) {
    console.error(`\n✗ ${v.length} Verstösse in strikten Phasen.`);
    process.exit(1);
  }
  console.log(`\n✓ Strikte Phasen (${b.konfig.strikt.join(', ') || 'keine'}) ohne Verstösse.`);
}
