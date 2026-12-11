// Filmtips i faktarutan (#2620): vilka poster i händelsens fält watch (#2619, docs/datamodell.md) som får visas som länk.
// Valideraren (scripts/validate-site.py) kontrollerar redan datan; här sållas en gång till, så att en felaktig post aldrig
// blir en klickbar länk (bara https, högst två, känd kanal). Ingen DOM här, så reglerna går att prova med node --test.

/** Högst två filmtips per händelse (beslutet 2026-12-01, #2619). */
export const WATCH_MAX = 2;

/** En adress som får bli en filmlänk: https, med värdnamn och utan inloggningsuppgifter (samma regel som valideraren). */
export function isWatchUrl(url) {
  if (typeof url !== 'string') return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password;
  } catch {
    return false;
  }
}

/**
 * Posterna som visas, i datans ordning (svenska först, det kräver valideraren). known(kanal) säger om kanal-id:t har ett
 * namn i gränssnittets texter; en okänd kanal visas inte, eftersom rutan då inte kan säga varifrån filmen kommer.
 */
export function watchLinks(watch, known = () => true) {
  if (!Array.isArray(watch)) return [];
  return watch.filter(v => v && typeof v === 'object' && isWatchUrl(v.url)
    && typeof v.title === 'string' && v.title.trim() !== ''
    && typeof v.channel === 'string' && known(v.channel)).slice(0, WATCH_MAX);
}

/** Kontrolldatumet (ÅÅÅÅ-MM-DD) som ett datum på sidans språk, eller '' om det saknas eller inte är ett riktigt datum. */
export function checkedDate(iso, lang) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) return '';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { dateStyle: 'long', timeZone: 'UTC' }).format(d);
}
