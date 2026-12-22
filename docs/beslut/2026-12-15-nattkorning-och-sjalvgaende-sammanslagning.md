# Nattkörning 18–28 december och sammanslagning utan manuell genomgång

**Datum:** 2026-12-15. **Beslut av:** DasKrokodil (egna ord i chatten, se nedan).

## Bakgrund
DasKrokodil har sin sista arbetsdag hos Svep torsdag 2026-12-17, är därefter på resande fot med bara telefon och vet inte hur länge han har kvar sitt Claude-konto. Han vill utnyttja kontot maximalt i den tid som finns och kan inte läsa ofta eller noga.

## Beslut
- Tretton parallella spår startar som schemalagda sessioner **fredag 2026-12-18 kl 02:05** och startar om var sjätte timme (02:05, 08:05, 14:05, 20:05) till och med **2026-12-28**, så att arbetet fortsätter när femtimmarsgränsen har återställts. Spåren och reglerna: [docs/referens/natt-korning.md](../referens/natt-korning.md). Tillsyn och stoppknapp: issue #3805 (stängs det, stannar alla spår).
- **Taket på fyra öppna pull requests ignoreras under natten.** Spåren är valda så att de rör olika filer.
- **Sessionerna slår själva ihop sina pull requests till `main`** (inte till `production`) när alla kontroller utom Firefox och WebKit är gröna, ändringen inte rör förbjudna ytor och ingen konflikt finns. Det går tack vare ruleset-undantaget för administratörer; nekas det försöker inte sessionen komma runt det. Det ändrar uttryckligen regeln "Bara DasKrokodil slår ihop" i CLAUDE.md för just den här körningen; reglerna om att aldrig pusha direkt till `main` eller `production` och aldrig force-pusha gäller oförändrat.
- **Fel i CI stoppar inte en sammanslagning** (tillägg 2026-12-15, DasKrokodil: "fel i CI skapas upp i issues och kan lösas separat och att original PR där felet uppstår ändå mergas"): varje fel blir ett eget issue `CI-fel: …` (ett per fel, inte per pull request) som spår 12 löser, och pull requesten slås ihop. Enda undantaget: kontrollen "Bygg och validera dist/" röd på grund av pull requestens egen diff, eftersom `main` då blir röd för alla andra spår; den rättas en gång, annars slås den inte ihop men felet blir ändå ett issue.
- **Beslut med rekommendation:** issues med `beslut-krävs` får tas och byggas enligt rekommendationen i issuet, med en beslutsfil märkt "Beslutat på delegerat ok".
- Källpolicyn, licenserna, arkitekturen (inget byggsteg), förbudet mot nya beroenden, nya kategorier och oförenliga licenser gäller oförändrat. Releaser och `production` hanterar DasKrokodil.

## DasKrokodils ord (2026-12-15)
"På fredag kl 02:05 vill jag ha flera promptar som startar och kör parallellt. Gränsen på 4 PR kan ignoreras men helst försöker vi köra trådar där de inte påverkar samma filer så det blir enklare att slå ihop. Om det går att lösa så kan jag ta risken att du slår ihop dem på main själv. Om det finns beslut så säger jag att du tar fram rekommendationer och gör på det sättet. Anledningen är att jag inte vet hur länge jag har kvar claude kontot och jag vill passa på att maximera min användning, jag kommer också vara på resande fot med telefon och har inte möjlighet att läsa så noggrant och ofta. När 5 timmarsgränsen tar slut så fortsätt automatiskt när den återställs."

## Följder
- Sakgranskningen sker som tidigare i batch före release (beslut 2026-11-23): `historiker`, `ux-tillganglighet` vid gränssnittsändringar och ett översättningspass. Innan en release ska allt som slagits ihop under nattkörningen gås igenom därefter.
- Slås något fel ihop återställs det med en revert-pull request.
- Nattkörningen upphör 2026-12-28 eller när #3805 stängs. Förlängning kräver nya schemalagda uppgifter.

## Berör
`docs/referens/natt-korning.md`, `docs/beslut/` (den här filen). Ingen kod.
