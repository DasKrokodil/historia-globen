// Licensrader på valt språk (#5078, F-25). data/sources.json skriver licensraderna på svenska i fri text (cirka 550 olika
// rader). Datamodellen och källornas titlar rörs inte; här ersätts bara de återkommande fasta fraserna vid visning.
// Mekanism: ordagrann frasersättning, längsta fras först, hela ord, versal behålls. Egennamn, CC-koder, PD-koder, ©-rader,
// årtal och "beslut ÅÅÅÅ-MM-DD" är inga fraser och står orörda. Svenska visas som de står. Fraserna är gränssnittstexter
// (data/ui/*.json, nycklar lic.*) där svenskan är originalfrasen; tests/licenstext.test.mjs kontrollerar att tabellen och
// svenskan stämmer. Sökning använder både originalet och den visade texten.

export const LICENSE_PHRASES = [
  ['lic.allRights', 'alla rättigheter förbehållna'],
  ['lic.linkedAsSource', 'bara länkad som källa'],
  ['lic.linkedSource', 'bara länkad källa'],
  ['lic.linkedOnly', 'bara länkad'],
  ['lic.linkedForCheck', 'bara länkad för kontroll'],
  ['lic.linkedForYearPlace', 'bara länkad för årtal och plats'],
  ['lic.linkedSourceYearPlace', 'länkad källa för årtal och plats'],
  ['lic.linkedSourceCap', 'länkad källa'],
  ['lic.linkedAs', 'länkad som källa'],
  ['lic.linkedFactSource', 'bara länkad faktakälla'],
  ['lic.noTextCopied', 'ingen text kopierad'],
  ['lic.noTextIsCopied', 'ingen text kopieras'],
  ['lic.textNotCopied', 'texten kopieras inte'],
  ['lic.noTextOrDataCopied', 'ingen text eller data kopierad'],
  ['lic.noTextOrImageCopied', 'ingen text eller bild kopierad'],
  ['lic.noTextOrMapCopied', 'ingen text eller karta kopierad'],
  ['lic.noDataCopied', 'inga data kopierade'],
  ['lic.licenceNotReviewed', 'licens ej granskad'],
  ['lic.licenceNotStatedOnPage', 'licens inte angiven på sidan'],
  ['lic.licenceNotStated', 'licens inte angiven'],
  ['lic.licenceNotStated2', 'licens ej angiven'],
  ['lic.licenceNotRead', 'licens inte läst'],
  ['lic.licenceNotDetermined', 'licens ej fastställd'],
  ['lic.noLicenceStated', 'ingen licens angiven'],
  ['lic.noCcLicenceStated', 'ingen CC-licens angiven'],
  ['lic.noCcLicence', 'ingen CC-licens'],
  ['lic.noOpenLicenceStated', 'ingen öppen licens angiven'],
  ['lic.noOpenLicence', 'ingen öppen licens'],
  ['lic.limitedLicence', 'begränsad licens'],
  ['lic.limitedReuse', 'begränsad återanvändning'],
  ['lic.limitedUse', 'begränsad användning'],
  ['lic.freeLicence', 'fri licens'],
  ['lic.allowsNoCommercial', 'sidan tillåter inte kommersiellt bruk'],
  ['lic.closedArticle', 'stängd artikel'],
  ['lic.freeToRead', 'fri att läsa'],
  ['lic.abstractRead', 'bara sammanfattningen läst'],
  ['lic.abstractRead2', 'sammanfattningen läst'],
  ['lic.onlyRead', 'bara läst'],
  ['lic.notCopyrighted', 'inte upphovsrättsskyddat'],
  ['lic.copyrighted', 'upphovsrättsskyddat'],
  ['lic.copyrighted2', 'upphovsrättsskyddad'],
  ['lic.copyright', 'upphovsrätt'],
  ['lic.publicDomainUS', 'Public domain i USA'],
  ['lic.publicDomain', 'Public domain'],
  ['lic.usFederalAgency', 'USA:s federala myndighet'],
  ['lic.usFederalGovernment', 'USA:s federala regering'],
  ['lic.publicRecord', 'offentlig handling'],
  ['lic.freeWork', 'fritt verk'],
  ['lic.theWork', 'verket'],
  ['lic.published', 'utgiven'],
  ['lic.accordingTo', 'enligt'],
  ['lic.or', 'eller'],
  ['lic.and', 'och'],
];

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Bygger en översättare för licensrader. `lookup(key)` ger frasens text på visningsspråket. `isSv` ger raden orörd.
 * Ger en funktion (rad) => visad rad; tom eller saknad rad ges tillbaka som den är.
 */
export function makeLicenseText(lookup, isSv = false) {
  if (isSv) return raw => raw;
  const byPhrase = new Map(LICENSE_PHRASES.map(([key, sv]) => [sv.toLowerCase(), key]));
  const phrases = [...byPhrase.keys()].sort((a, b) => b.length - a.length);
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${phrases.map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const cache = new Map();
  return raw => {
    if (!raw || typeof raw !== 'string') return raw;
    let out = cache.get(raw);
    if (out === undefined) {
      // ©-rader: namnet på upphovsrättsinnehavaren (fram till första tecken av , ; : eller parentes) lämnas orört.
      const skydd = raw.startsWith('©') ? raw.search(/[,;:(]/) : 0;
      const keep = skydd < 0 ? raw.length : skydd;
      out = raw.slice(0, keep) + raw.slice(keep).replace(re, m => {
        const tr = lookup(byPhrase.get(m.toLowerCase()));
        if (typeof tr !== 'string') return m;
        // Börjar den svenska frasen med versal (meningens början) får översättningen versal.
        return m[0] !== m[0].toLowerCase() && tr[0] === tr[0].toLowerCase() ? tr[0].toUpperCase() + tr.slice(1) : tr;
      });
      cache.set(raw, out);
    }
    return out;
  };
}
