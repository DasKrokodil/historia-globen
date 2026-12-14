// Plats ovanför tidsreglaget (#3418, U-14): menyerna och korten som hänger ned från knapparna överst (Turer, Hjälp, För lärare, Lager, Sök och följ,
// Inställningar, Dagens citat) räknade sin högsta höjd från skärmens underkant och gick därför ner över tidsreglagets knappar (spela, +10, +100,
// nivåknappen) på iPad och dator. De slutar i stället ovanför tidsraden och rullar internt. Lagerordningen (z-index) är oförändrad (beslut 2026-12-11, punkt 10).
//
// Gäller bara bred skärm (över 760 px) med normal höjd (minst 500 px). I smal skärm är menyerna ark som med flit täcker allt, och i en låg liggande
// yta (800 × 360) finns inte höjd nog för både meny och tidsrad: där ligger rutan över tidsreglaget som förut (#1932, #1947).

/**
 * Kortar rutans högsta höjd så att den slutar `gap` px ovanför tidsraden. Anropas när rutan är synlig (efter att den fått sin `top` och sin vanliga
 * `maxHeight`). Rutan rullar redan internt (overflow-y), så innehållet försvinner inte.
 * @param {HTMLElement} el rutan som ska rymmas
 * @param {number} [gap] luft mellan rutans nederkant och tidsraden, px
 * @returns {boolean} sant om höjden sattes
 */
export function fitAboveTimebar(el, gap = 8) {
  if (!el || el.hidden || innerWidth <= 760 || innerHeight < 500) return false;
  const bar = document.querySelector('.timebar');
  if (!bar) return false;
  const limit = bar.getBoundingClientRect().top - gap;
  const top = el.getBoundingClientRect().top;
  if (top >= limit - 120) return false; // rutan börjar så långt ner att det inte finns plats att kortas: låt den vara
  const cs = getComputedStyle(el);
  // max-height gäller innehållsrutan om rutan inte är border-box: dra bort fyllning och ram från måttet
  const extra = cs.boxSizing === 'border-box' ? 0
    : ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((sum, k) => sum + (parseFloat(cs[k]) || 0), 0);
  // Sätts alltid, inte bara när rutan redan går över: en meny som växer efteråt (en sökning, en utfälld grupp) ska också stanna ovanför tidsraden
  el.style.maxHeight = `${Math.floor(limit - top - extra)}px`;
  return true;
}

/**
 * Turkortets utgång fri (#3522, stängregeln del 3): i smal skärm är menyerna ark som täcker allt, men under en tur ligger turkortet kvar under
 * en öppnad meny (turen avslutas inte av en meny, läget tur i MODE_RULES), och då ska dess "Lämna turen" gå att nå. Menyn slutar `gap` px ovanför
 * turkortets fot och rullar internt. Kortets nederkant står fast (--tour-card-b), så foten ligger på samma ställe; är foten dold (faktarutan är
 * öppen ovanför ett hopfällt turkort, som menyn just stänger) räknas den om i nästa bildruta. Gör inget utanför en tur eller i bred skärm.
 * @param {HTMLElement} el menyn som ska sluta ovanför turkortets fot
 * @param {number} [gap] luft mellan menyns nederkant och foten, px
 * @returns {boolean} sant om höjden sattes
 */
export function fitAboveTourExit(el, gap = 8, again = true) {
  if (!el || el.hidden || innerWidth > 760) return false;
  const card = document.getElementById('tour-card'), foot = card?.querySelector('.tour-foot');
  if (!card || card.hidden || !foot) return false;
  if (again) requestAnimationFrame(() => fitAboveTourExit(el, gap, false));
  if (!foot.getClientRects().length) return false;
  const limit = foot.getBoundingClientRect().top - gap;
  const top = el.getBoundingClientRect().top;
  if (top >= limit - 120) return false; // ingen plats att korta: menyn ligger kvar som förut
  const cs = getComputedStyle(el);
  const extra = cs.boxSizing === 'border-box' ? 0
    : ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((sum, k) => sum + (parseFloat(cs[k]) || 0), 0);
  const now = parseFloat(cs.maxHeight);
  const want = Math.floor(limit - top - extra);
  if (Number.isFinite(now) && now <= want) return false;
  el.style.maxHeight = `${want}px`;
  return true;
}
