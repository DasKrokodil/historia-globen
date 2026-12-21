# Regel för rutor som är öppna samtidigt (2026-12-21, #4354, #4339)

DasKrokodil 2026-12-21 (fråga 1 i [beslutet om rutor, menyer och ikoner](2026-12-21-rutor-menyer-ikoner.md)): högst 2 rutor på dator och 1 på iPad, mobil och liggande telefon. Det här beslutet säger hur regeln är byggd. Fynd S-05, S-06 och S-07 i [rapporten](../ux-review/2026-12-21-rutor-menyer-ikoner/samtidigt-oppna.md).

## Beslut

- **Regeln står i stängregistret** (`js/surfaces.js`, `RUTREGEL`), inte i panelerna. Skärmen ger en klass (`skarmklass()`: `dator`, `datorTrang`, `ipad`, `mobil`, `liggande`) och klassen ger `max` (rutor) och `las` (läsrutor av dem). När en yta öppnas stänger `trim()` de äldsta av de andra om gränsen annars överskrids, Visste du? först: den som öppnas sist vinner. `CLOSES` är kvar och gäller som förut.
- **Dator delas vid 1400 px.** Från 1400 px: 2 rutor och 2 läsrutor (Samtidigt till höger, Visste du? till vänster). Under 1400 px: 2 rutor men en läsruta, så Visste du? fälls ihop till fliken när Samtidigt öppnas, och ett tryck på fliken stänger Samtidigt. iPad (761-1100 px, pekskärm upp till 1194 px, samma gräns som Visste du?-kortets surfplatteläge), mobil och liggande telefon: en ruta åt gången.
- **Visste du? är en yta i registret** (gruppen `lasning`). Kortet viker sig utan att besökarens val sparas (`foldForSurface()`, `hg-ff-min` rörs inte) och kommer tillbaka först när besökaren trycker på fliken eller handtaget. Ett tryck stänger det som annars blir kvar. Visas kortet av sig självt (ett år får nya kort) vinner de som redan är öppna och kortet viker sig i stället, så att en öppen Samtidigt-panel inte stängs av att man drar i tiden.
- **Räknas:** läsrutor, menyer, dialoger och av popoverna bara Hoppa till år och intervallformuläret. Rutorna på kartan (rikets, religionens, vägens och klungans) räknas inte.
- **#4339 (S-07) ingår:** Samtidigt-panelen stänger händelsekortet på alla skärmar, inte bara i smal skärm (raden `by === 'panel' && !narrow.matches` är borttagen). Knappen blev förut mässingsfärgad utan att panelen syntes bakom kortet.

## Tolkningar

- **Dialog och Visste du? på dator:** tabellen i issuet säger både "högst 2" och "dialoger ensamma". Jag har tolkat "ensam" som "utan andra dialoger, menyer och läsrutor till höger", så en dialog och Visste du? är två rutor och får ligga samtidigt på dator. Vill DasKrokodil att Visste du? också viker sig för dialoger på dator är det en rad i `trim()`.
- **Panel dold under kort (#2781):** en Samtidigt-panel som redan är öppen när ett kort öppnas ur dess lista ligger kvar dold under kortet och kommer tillbaka när kortet stängs. Den räknas inte som en öppen ruta (den syns inte), och händelsekortet anropar inte `opened()`.
- **Liggande telefon och turkortet:** "aldrig turkort och händelsekort samtidigt" ligger i läget tur (`MODE_RULES`), inte i registret, och byggs i #4204 (pull request #4375).

## Lämnat utanför

- Esc, modalitet och fokus (#4336, ihopslagen före den här), årshoppets stängning av läsrutor på smal skärm och täckande bakgrund (#4337), en läsyta åt gången för Samtidigt och Visste du? på mobil och iPad (#4338, pull request #4366) och turkortet i liggande läge (#4204) är egna issues. Registret gör den generella regeln, så att den håller även innan de är ihopslagna; dubbla stängningar skadar inte.
- Mobilens låga ark (S-04) och menyträdet ligger i #4261.

## Berör

#4354, #4339, #4336, #4337, #4338, #4204, #4261, [2026-12-21-rutor-menyer-ikoner.md](2026-12-21-rutor-menyer-ikoner.md), [2026-12-12-stangregel-del-1.md](2026-12-12-stangregel-del-1.md). Filer: `js/surfaces.js`, `js/main.js`, `js/ui/funfact.js`, `docs/arkitektur.md`, `tests/oppna-rutor.test.mjs`, `tests/webblasare.mjs`.
