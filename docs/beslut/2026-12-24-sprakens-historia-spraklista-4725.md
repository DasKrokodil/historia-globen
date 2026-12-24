# Språkens historia: 69 språk och ett vanligt läge (#4725)

**Datum:** 2026-12-24

DasKrokodil: "ja, kör på dina rekommendationer för språklistan", och samma dag: "Hoppa över piloten och kör på med allt". Listan: [förstudien](../forstudier/2026-12-24-sprakens-historia-spraklista.md).

## Beslut

1. **Alla språk på listan byggs nu**, utan att vänta på att piloten bedöms. Ett språk som inte går att belägga utelämnas hellre än gissas.
2. **Språkens historia är ett vanligt läge** och öppnas i Lager, bredvid Månen som klot. Modulen och datan hämtas först när någon trycker. Länken `?prova=sprakhistoria` öppnar läget direkt på dev. Det når den publika sidan först med en release, som DasKrokodil godkänner.
3. **Språk där talarna bör tillfrågas** visas med allmänna uppgifter och källa, och med länk till folkets egen sida när en sådan har öppnats. Inga ord eller ljud från dem visas förrän talarna har sagt ja. Därför är ordet på guugu yimithirr borttaget. DasKrokodil avgör om och när någon hör av sig.
4. **Engelska, svenska och latin får inga egna kort.** Raden "Var är svenskan?" säger varför och leder till Släktingar.
5. **Ainu och haida får stå som ensamma**, med texten att de har nära syskonspråk men ingen annan känd släkt.
6. **Yámana är struket så länge, så det är 69 språk.** DasKrokodil: "Vi stryker Yamana sa länge". Yagánfolkets eget protokoll från 2017 kräver deras tillstånd för att berätta om dem ([protokollet](https://www.pueblosoriginarios.gob.cl/sites/www.pueblosoriginarios.gob.cl/files/2021-09/FolletoProtocolo_Yag%C3%A1n.pdf)). Språket kan tas upp igen om folkets organisation säger ja.
7. **Vyn Röster heter Första texterna.** DasKrokodil: "när jag läser röster så tänker jag att jag förväntar mig att jag ska höra någon som pratar språket". Namnet ska inte lova ljud. Förstudierna och pilotbeslutet använder det gamla namnet, och i koden heter vyn fortfarande `roster`.

Ersätter punkt 7 (provläge) i [pilotbeslutet](2026-12-24-sprakens-historia-pilot-4725.md).

## Kvar att pröva
Tror någon att mörkret var folktomt, eller att det första ljuset är världens äldsta språk? Då måste formen ändras. Bör göras före release.

## Berör
`data/sprak.json`, `data/sources.json`, `schemas/sprak.schema.json`, `js/sprakhistoria.js`, `js/main.js`, `scripts/validate-site.py`; #4725.
