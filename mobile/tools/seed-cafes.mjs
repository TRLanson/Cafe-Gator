import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

// Finds mobile/.env whether this script is in <root>/tools or <root>/mobile/tools
const envPath = [
  path.join(here, '..', 'mobile', '.env'),
  path.join(here, '..', '.env'),
].find((p) => fs.existsSync(p));
if (!envPath) {
  console.error('Could not find mobile/.env');
  process.exit(1);
}
console.log('Using env file:', envPath);

const env = fs.readFileSync(envPath, 'utf8');
const key = env.match(/^EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=(.+)$/m)?.[1].trim();
if (!key) {
  console.error('Add EXPO_PUBLIC_GOOGLE_PLACES_API_KEY to mobile/.env first.');
  process.exit(1);
}

// Edit these to cover the areas you care about
const QUERIES = [
  'cafes in Mississauga Ontario',
  'cafes in downtown Toronto',
  'matcha cafe Toronto',
  'specialty coffee Queen West Toronto',
  'cafes in Etobicoke Ontario',
  'cafes in Oakville Ontario',
];

const found = new Map();
for (const textQuery of QUERIES) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.location',
    },
    body: JSON.stringify({ textQuery, includedType: 'cafe', pageSize: 20 }),
  });
  if (!res.ok) {
    console.error(`"${textQuery}" failed:`, res.status, await res.text());
    continue;
  }
  const data = await res.json();
  for (const p of data.places ?? []) found.set(p.id, p);
  console.log(`"${textQuery}": ${data.places?.length ?? 0} results`);
}

const esc = (s) => s.replace(/'/g, "''");
const rows = [...found.values()].map(
  (p) =>
    `('${esc(p.id)}', '${esc(p.displayName?.text ?? 'Cafe')}', ${p.location.latitude}, ${p.location.longitude})`,
);
if (rows.length === 0) {
  console.error('No cafes found. Check the errors above.');
  process.exit(1);
}

const sql =
  'insert into public.cafes (google_place_id, name, latitude, longitude) values\n' +
  rows.join(',\n') +
  '\non conflict (google_place_id) do nothing;\n';

const outPath = path.join(here, 'seed-cafes.sql');
fs.writeFileSync(outPath, sql);
console.log(`Saved ${rows.length} unique cafes to ${outPath}`);