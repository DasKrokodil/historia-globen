// Orkesterns versionskontroll (.github/workflows/orkesterversion.yml).
// Läser installerad version ur .orchestra/project.md, hämtar upstreams taggar och jämför. Finns en nyare stabil
// version öppnar flödet en pull request som importerar den med git subtree (beslut 2026-12-12, DasKrokodil slår ihop);
// går det inte skapas eller uppdateras ett issue (kontrollera). Förhandsversioner (v1.2.0-rc1 o.d.) räknas inte.
const fs = require('node:fs');

const UPSTREAM = { owner: 'solwation', repo: 'dirigenten-och-orkestern' };
const RUBRIK = 'Orkestern: ny version av dirigenten och orkestern finns';

/** "v0.8.2" → [0, 8, 2], annars null (förhandsversioner och andra taggar). */
function tolka(tagg) {
  const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(tagg);
  return m ? m.slice(1).map(Number) : null;
}
function jamfor(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}
/** Installerad tagg ur raden "Installerad version" i project.md, till exempel (tagg `v0.8.2`, …). */
function installerad(text) {
  const rad = text.split('\n').find(r => r.includes('**Installerad version:**'));
  const m = rad && /tagg `(v\d+\.\d+\.\d+)`/.exec(rad);
  return m ? m[1] : null;
}
/** Nyaste stabila taggen bland namnen, eller null. */
function nyaste(namn) {
  return namn.map(n => [n, tolka(n)]).filter(([, v]) => v).sort((a, b) => jamfor(b[1], a[1]))[0]?.[0] ?? null;
}

async function kontrollera({ github, context }) {
  const inst = installerad(fs.readFileSync('.orchestra/project.md', 'utf8'));
  if (!inst) throw new Error('hittade inte "Installerad version" med tagg i .orchestra/project.md');
  const taggar = await github.paginate(github.rest.repos.listTags, { ...UPSTREAM, per_page: 100 });
  const senaste = nyaste(taggar.map(t => t.name));
  if (!senaste) throw new Error('hittade inga stabila taggar i upstream');
  if (jamfor(tolka(senaste), tolka(inst)) <= 0) return `Aktuell: installerad ${inst}, nyaste ${senaste}.`;

  const repo = { owner: context.repo.owner, repo: context.repo.repo };
  const oppna = await github.paginate(github.rest.issues.listForRepo, { ...repo, state: 'open', per_page: 100 });
  const befintligt = oppna.find(i => !i.pull_request && i.title.startsWith(RUBRIK));
  const lank = `https://github.com/${UPSTREAM.owner}/${UPSTREAM.repo}`;
  const text = [
    `Den automatiska kontrollen hittade en nyare version av dirigenten och orkestern.`,
    '',
    `- **Installerad:** ${inst} (raden "Installerad version" i \`.orchestra/project.md\`)`,
    `- **Nyaste stabila:** ${senaste}`,
    `- **Ändringar:** ${lank}/blob/${senaste}/CHANGELOG.md och ${lank}/compare/${inst}...${senaste}`,
    '',
    'Nästa steg (Claude Code): läs ändringarna, bedöm om något är en felrättning som berör oss och vad som behöver ändras i `.orchestra/project.md`, och skriv en kort rekommendation här. Uppdateringen görs enligt `.orchestra/shared/INSTALL.md` i en egen pull request, först när Rikard har godkänt.',
    '',
    '_Skapat av flödet Orkesterns version (`.github/workflows/orkesterversion.yml`)._',
  ].join('\n');

  if (befintligt) {
    if (befintligt.title.endsWith(`(${senaste})`)) return `Issue #${befintligt.number} gäller redan ${senaste}.`;
    await github.rest.issues.update({ ...repo, issue_number: befintligt.number, title: `${RUBRIK} (${senaste})`, body: text });
    await github.rest.issues.createComment({ ...repo, issue_number: befintligt.number, body: `Ännu nyare version: ${senaste}. Texten ovan är uppdaterad.` });
    return `Uppdaterade issue #${befintligt.number} till ${senaste}.`;
  }
  const nytt = await github.rest.issues.create({ ...repo, title: `${RUBRIK} (${senaste})`, body: text, labels: ['teknik'] });
  return `Skapade issue #${nytt.data.number} för ${senaste}.`;
}

const GREN = 'orkester/uppdatera-';

/** Skriver om raden "Installerad version" i project.md till den nya taggen och committen. */
function nyPin(text, tagg, sha, datum) {
  const re = /uppströms release \*\*(v\d+\.\d+\.\d+)\*\*, commit `([0-9a-f]+)` \(tagg `v\d+\.\d+\.\d+`, [\d-]+\), via git subtree med squash\.[^\n]*?(?= Slå ihop uppdateringar)/;
  const m = re.exec(text);
  if (!m) throw new Error('hittade inte raden "Installerad version" i den form som flödet skriver om');
  const ny = `uppströms release **${tagg}**, commit \`${sha}\` (tagg \`${tagg}\`, ${datum}), via git subtree med squash. Uppdaterad automatiskt av flödet Orkesterns version och godkänd när DasKrokodil slog ihop pull requesten (tidigare: ${m[1]}, \`${m[2].slice(0, 7)}\`).`;
  return text.replace(re, () => ny);
}

/** Avgör om en uppdateringsgren ska skapas. Resultat: { inst, senaste, uppdatera, skal }. */
async function forbered({ github, context }) {
  const inst = installerad(fs.readFileSync('.orchestra/project.md', 'utf8'));
  if (!inst) throw new Error('hittade inte "Installerad version" med tagg i .orchestra/project.md');
  const taggar = await github.paginate(github.rest.repos.listTags, { ...UPSTREAM, per_page: 100 });
  const senaste = nyaste(taggar.map(t => t.name));
  if (!senaste) throw new Error('hittade inga stabila taggar i upstream');
  if (jamfor(tolka(senaste), tolka(inst)) <= 0) return { inst, senaste, uppdatera: false, skal: `Aktuell: installerad ${inst}, nyaste ${senaste}.` };
  const repo = { owner: context.repo.owner, repo: context.repo.repo };
  const oppna = await github.paginate(github.rest.pulls.list, { ...repo, state: 'open', per_page: 100 });
  const befintlig = oppna.find(p => p.head.ref.startsWith(GREN));
  if (befintlig) {
    const text = befintlig.head.ref === GREN + senaste ? `Pull request #${befintlig.number} gäller redan ${senaste}.`
      : `Pull request #${befintlig.number} (${befintlig.head.ref}) är öppen; ännu nyare version ${senaste} väntar tills den är ihopslagen eller stängd.`;
    return { inst, senaste, uppdatera: false, skal: text };
  }
  return { inst, senaste, uppdatera: true, skal: `Uppdaterar ${inst} till ${senaste}.` };
}

/** Öppnar pull requesten för en redan pushad gren. Ett öppet issue om samma sak stängs när den slås ihop. */
async function oppnaPr({ github, context, tagg, inst }) {
  const repo = { owner: context.repo.owner, repo: context.repo.repo };
  const oppna = await github.paginate(github.rest.issues.listForRepo, { ...repo, state: 'open', per_page: 100 });
  const issue = oppna.find(i => !i.pull_request && i.title.startsWith(RUBRIK));
  const lank = `https://github.com/${UPSTREAM.owner}/${UPSTREAM.repo}`;
  const body = [
    `Automatisk uppdatering av dirigenten och orkestern från ${inst} till ${tagg} (flödet Orkesterns version, beslut 2026-12-12).`,
    '',
    `- **Ändringar:** ${lank}/blob/${tagg}/CHANGELOG.md och ${lank}/compare/${inst}...${tagg}`,
    '- Importen gjordes med `git subtree pull --prefix=.orchestra/shared … --squash` enligt `.orchestra/shared/INSTALL.md`; raden "Installerad version" i `.orchestra/project.md` är uppdaterad.',
    '- **Slå ihop med "Create a merge commit"** (inte squash eller rebase), annars förloras subtree-historiken som nästa uppdatering behöver.',
    '- Flödet har inte bedömt om ändringarna kräver ändringar i `.orchestra/project.md` eller rutinerna. Läs ändringarna först; vid tveksamhet, be Claude Code granska pull requesten.',
    ...(issue ? ['', `Closes #${issue.number}`] : []),
    '',
    '---',
    '_Skapat av flödet Orkesterns version (`.github/workflows/orkesterversion.yml`)._',
  ].join('\n');
  const pr = await github.rest.pulls.create({ ...repo, title: `Uppdatera orkestern till ${tagg}`, head: GREN + tagg, base: 'main', body });
  return `Öppnade pull request #${pr.data.number} för ${tagg}.`;
}

// Anrop från flödet: node .github/scripts/orkesterversion.cjs pin <tagg> <sha> <datum>
if (require.main === module) {
  const [, , kommando, tagg, sha, datum] = process.argv;
  if (kommando !== 'pin' || !tagg || !sha || !datum) { console.error('användning: pin <tagg> <sha> <datum>'); process.exit(2); }
  const fil = '.orchestra/project.md';
  fs.writeFileSync(fil, nyPin(fs.readFileSync(fil, 'utf8'), tagg, sha, datum));
}

module.exports = { kontrollera, forbered, oppnaPr, nyPin, tolka, jamfor, installerad, nyaste, GREN };
