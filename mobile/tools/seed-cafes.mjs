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
const env = fs.readFileSync(envPath, 'utf8');
const key = env.match(/^EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=(.+)$/m)?.[1].trim();
if (!key) {
  console.error('Add EXPO_PUBLIC_GOOGLE_PLACES_API_KEY to mobile/.env first.');
  process.exit(1);
}

// Edit this list to add or remove places. Big cities have several entries because
// Google returns at most 60 results per search.
const AREAS = [
  // West
  'London Ontario',
  'Woodstock Ontario',
  'Stratford Ontario',
  'Kitchener Ontario',
  'Waterloo Ontario',
  'Cambridge Ontario',
  'Guelph Ontario',
  'Brantford Ontario',
  // Hamilton and Niagara
  'Hamilton Ontario',
  'Burlington Ontario',
  'St. Catharines Ontario',
  'Niagara Falls Ontario',
  // Greater Toronto Area
  'Oakville Ontario',
  'Mississauga Ontario',
  'Brampton Ontario',
  'Etobicoke Ontario',
  'Downtown Toronto',
  'Queen West Toronto',
  'Kensington Market Toronto',
  'The Annex Toronto',
  'Yorkville Toronto',
  'Leslieville Toronto',
  'North York Ontario',
  'Scarborough Ontario',
  'Markham Ontario',
  'Vaughan Ontario',
  'Richmond Hill Ontario',
  'Pickering Ontario',
  'Ajax Ontario',
  'Whitby Ontario',
  'Oshawa Ontario',
  // East
  'Clarington Ontario',
  'Cobourg Ontario',
  'Peterborough Ontario',
  'Belleville Ontario',
  'Kingston Ontario',
];

const TEMPLATES = [
  (area) => `cafes in ${area}`,
  (area) => `specialty coffee shop in ${area}`,
  (area) => `matcha cafe in ${area}`,
];

// Ignore results outside southern Ontario (stray matches elsewhere in the world)
const inBounds = (p) =>
  p.location.latitude > 41.9 &&
  p.location.latitude < 45.3 &&
  p.location.longitude > -83.6 &&
  p.location.longitude < -75.4;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function search(textQuery) {
  const places = [];
  let pageToken;
  for (let page = 0; page < 3; page++) {
    const body = { textQuery, includedType: 'cafe', pageSize: 20 };
    if (pageToken) body.pageToken = pageToken;
    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.location,nextPageToken',
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.error(`  "${textQuery}" failed:`, res.status, await res.text());
      break;
    }
    const data = await res.json();
    places.push(...(data.places ?? []));
    pageToken = data.nextPageToken;
    if (!pageToken) break;
    await sleep(150);
  }
  return places;
}

const found = new Map();
let requests = 0;
for (const area of AREAS) {
  const before = found.size;
  for (const template of TEMPLATES) {
    const places = await search(template(area));
    requests += 1;
    for (const p of places) if (inBounds(p)) found.set(p.id, p);
  }
  console.log(`${area}: +${found.size - before} new (${found.size} total)`);
}

if (found.size === 0) {
  console.error('No cafes found. Check the errors above.');
  process.exit(1);
}

// Remove old seed files, then write new ones in chunks small enough to paste into Supabase
for (const f of fs.readdirSync(here)) {
  if (/^seed-cafes.*\.sql$/.test(f)) fs.unlinkSync(path.join(here, f));
}

const esc = (s) => s.replace(/'/g, "''");
const rows = [...found.values()].map(
  (p) =>
    `('${esc(p.id)}', '${esc(p.displayName?.text ?? 'Cafe')}', ${p.location.latitude}, ${p.location.longitude})`,
);

const CHUNK = 400;
const files = [];
for (let i = 0; i < rows.length; i += CHUNK) {
  const n = files.length + 1;
  const file = path.join(here, `seed-cafes-${n}.sql`);
  const sql =
    'insert into public.cafes (google_place_id, name, latitude, longitude) values\n' +
    rows.slice(i, i + CHUNK).join(',\n') +
    '\non conflict (google_place_id) do nothing;\n';
  fs.writeFileSync(file, sql);
  files.push(file);
}

console.log(`\nSaved ${rows.length} unique cafes into ${files.length} file(s):`);
files.forEach((f) => console.log('  ' + f));
console.log(`Used about ${requests} searches (each may fetch up to 3 pages).`);