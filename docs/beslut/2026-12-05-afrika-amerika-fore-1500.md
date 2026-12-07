# Afrika och Amerika före 1500: visningssätt och källor (#2905)

DasKrokodil godkände den 5 december 2026 rekommendationerna i källplanen [docs/granskningar/2026-12-05-kallplan-afrika-amerika-fore-1500.md](../granskningar/2026-12-05-kallplan-afrika-amerika-fore-1500.md) ([#2905](https://github.com/DasKrokodil/historia-globen/issues/2905)).

## Beslut

1. **Sex poster ur Cliopatria v0.2.1 (CC BY 4.0), i ett eget issue.** Sossoriket som rike med gräns. Teotihuacan, Tolteker, Klassisk Veracruzkultur, Anasazikulturen (Chaco och Aztec Regional System) och eventuellt Nordbornas Grönland som kulturområden (`areaKind`, beslutet [2026-11-13](2026-11-13-omraden-som-inte-ar-stat-1300.md)). Wikidata-id byts till rätt post där Cliopatrias id är plats, folk eller period; nivån stannar på `source-checked`; faktarutorna granskas av `antropolog` och `historiker` före release.
2. **Punkt på huvudstaden för historiska stater utan öppen yta**, som pilot med högst fem afrikanska stater (till exempel Zimbabwe, Mapungubwe, Kilwa, Benin, Jolof), koordinat och årtal ur Wikidata (CC0). Ett nytt visningssätt i rikeslagret: utformning och datamodell föreslås först i ett eget issue och ändras inte utan DasKrokodils ok.
3. **Historical Basemaps används inte nu.** Upphovet är oklart och ytorna är "approximate". Kan prövas senare, yta för yta mot en öppnad forskningskälla.
4. **Inget lager för levande folk** (Taíno, Haudenosaunee m.fl.) utan granskare, i linje med beslutet [2026-12-02](2026-12-02-version-9-efter-kallsokningen.md) och antropologens regler.
5. **Arkeologiska kulturer utan öppen yta** (Nok, Caral-Supe, Mississippikulturen, Hohokam, Chachapoya) och platsposter som Cahokia blir händelser med källa i `data/handelser/`, inte poster i rikeslagret.

## Varför

Cliopatria tar bara med stater som skrivna källor belägger, minst 5 000 km² och minst 50 år, så Afrika söder om Sahara och Amerika är tunt täckta. En fylld yta för stater utan känd gräns ger fel bild; punkt eller kulturområde är ärligare. Inga polygoner görs för hand.

## Risker

En punkt för en historisk stat är ett nytt visningssätt och kan misstolkas som en nutida plats. Källor skiljer sig i årtal för flera kandidater (Zimbabwe, Benin, Nazca, Chavín, Chachapoya, Sosso); varje sådan post får `note` ("Källorna skiljer sig").
