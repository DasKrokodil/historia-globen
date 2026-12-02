// Besökarnas ändringslogg (#553). Bara publicerade releaser, skrivna i release-PR:en.
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
export function releaseNotes(doc) {
  if (doc?.schema !== 'historia-globen/nytt@1' || !Array.isArray(doc.releases)) throw new Error('Fel format i data/nytt.json');
  const versions = new Set();
  for (const entry of doc.releases) {
    if (!entry || typeof entry.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(entry.version) || versions.has(entry.version)) throw new Error('Ogiltig eller upprepad releaseversion');
    versions.add(entry.version);
    if (typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)
      || !Number.isFinite(Date.parse(`${entry.date}T00:00:00Z`))
      || new Date(`${entry.date}T00:00:00Z`).toISOString().slice(0, 10) !== entry.date) throw new Error('Ogiltigt releasedatum');
    if (!Array.isArray(entry.points) || entry.points.length < 3 || entry.points.length > 6
      || entry.points.some(point => LANGS.some(lang => typeof point?.[lang] !== 'string' || !point[lang].trim()))) throw new Error('Varje release behöver 3–6 punkter på alla fem språk');
  }
  return [...doc.releases].sort((a, b) => b.date.localeCompare(a.date) || b.version.localeCompare(a.version, 'en', { numeric: true }));
}
