# 2027-01-01: rättningar efter språkgranskningen (del av #5722)

Rättningsomgång för granskningsrapporterna för engelska, tyska, spanska och franska i #5722. Gjort: BÖR-punkterna och de KAN-punkter som är rena ordval enligt ordlistan. Ingen svensk text är ändrad och inga fakta är ändrade: översättningarna följer svenskan. Blockerande texter och fakta tas av en egen pull request (grenen `claude/ratt-fakta-5722`).

## Bedömningar som går utöver rapporternas förslag

- **Figurtexternas tak på 200 tecken** (`scripts/validate-site.py`): där ett återinsatt led inte fick plats har övriga ord kortats (oxustemplet es, tjuktjerna es och fr, noshörningen fr, Jao Modo en). Försiktighetsleden är kvar.
- **Wohn- oder Besitzauflagen (1918):** tyskan följer nu svenskan (bara ”Wohnauflagen”). Om svenskan är för snäv är en fråga till historikern, se nedan. Engelskan nämner fortfarande ett egendomskrav och är inte ändrad (ingen rapportpunkt).
- **Oxustemplet:** spanskan följer nu svenskans ”oftast tolkad som Marsyas” i stället för ”kanske”. Säkerhetsgraden är en fråga till historikern.
- **Samye eller Samyé (franska):** Samyé, som händelsens rubrik och plats redan har.
- **`prova.sprak.lager.slackt`:** också tyskan (”des Bereichs”) följer ordlistans ämnesord, fast bara engelskan, spanskan och franskan var anmärkta.
- **Santo Domingo (franska):** bara stegtexten i rörelsen om Brasiliens självständighet. ”Saint-Domingue” står kvar där det menar den franska kolonin (Haiti).

## Inte gjort, och varför

### Kräver DasKrokodils ok

Två punkter rättar svenskan. Då räknar översättningsspärren (`tools/oversattning.py`) de oförändrade översättningarna som inaktuella, trots att de redan stämmer. Flaggan `--godta-inaktuella` får bara användas med DasKrokodils ok, så svenskan är oförändrad:

1. `gestalter/yoruba` yemoja: ”När människor fördes som slavar över Atlanten” → ”När förslavade människor fördes över Atlanten” (ordlistan §26). Engelskan och tyskan är ändrade; spanskan och franskan hade redan rätt ord.
2. `konst` juan-antonio-cuervo: ”Porträtt av Juan Antonio Cuervo” → ”Porträtt av don Juan Antonio Cuervo” (museets titel, som alla fyra översättningarna följer).

### Lämnat till den andra pull requesten

Krak des Chevaliers, Santo Domingo-animationens tider, Campos, noten om myntverket i Mexico City (där står också franskans ”Saint-Domingue” och spanskans ”toscas monedas”), Salk, vaccinseriens steg 4, Oden och onsdagen (tyska, spanska, franska), förbehållen i figurtexterna för anandatemplet, Bagerhat, Tinmel, Malé och Bodruzal, El Mirador, Xujiayao och Bianfu, bodhiträdet, Lono, seriefigurernas figurtext och jordturernas lärarfält.

Ett annat fel i en av de fem figurtexterna återstår när den pull requesten är inne: engelskan för Bagerhat har ”pitched roofs” där svenskan har fyrsidiga tak (”four-sided roofs”).

### Stilfrågor och breda svep

- Alla språk: Ogun har ”machete” där svenskan har kniv (kontrollera källan först). Handtagen i `data/vyer.json` säger fortfarande ”Samtidigt-listan”.
- Engelska: pronomen för gudar, ”white-shaft pikeman”, versaler i konsttitlar.
- Tyska: ”Änderbar unter”, ”Künstler”, ”Jedes Volk, jeder Iwi”, ”Stettin” utan ”(heute Szczecin)”. Decennier med bindestreck (”1830er-Jahren”) finns kvar i många äldre händelsetexter.
- Spanska: ”ordenador”, ”Vale para todos los años”, ”Explorar”, ”filme”, ”talud”, ”recinto”, ”aguja” och andra stilval, ”Aversión”, ”Túnez”, platsradernas ”(actual X)”.
- Franska: hårt mellanrum före m, km och cm (hela datan), ”fleurons”, ”chaussée”, ”maquette”, ”coiffé”, ”Lgr22” utan förklaring, etiketten för miljoner år, ”Viêt Nam” och ”Vietnam”. Äldre händelsetexter har ”les Inuits”, ”Asante”, ”Fante” och ”Goguryeo”.

## Frågor till historikern (inget ändrat)

1. Benin-plattan: är ”tog” rätt ord för 1897?
2. Rösträtten i Schweiz 1971: ska det stå att det gällde på förbundsnivå?
3. Rösträtten i Storbritannien 1918: krävdes bostad, egendom eller båda?
4. Ungnyeo: är ”malört” rätt växt (tyskan har ”Beifuß”)?
5. Konstfrågan om ”prydnadsapel” (spanskan: ”Manzano silvestre”): vilken växt menas?
6. Zeus: ”Aigaion” eller engelskans ”Aegaeum”?
7. Oxustemplet: hur säker är tolkningen som Marsyas?
