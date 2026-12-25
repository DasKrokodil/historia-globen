# 3D-figurer för himlens händelser (#4904)

Datum: 2026-12-25. DasKrokodil: "Så genomgången vill jag ha 3D figurer till animationerna" och "Gå igenom de andra händelserna oxå och skapa 3D figurer för dessa". Gäller bara provlägena `?prova=animationer` och `?prova=figurer`. DasKrokodil har inte bedömt figurerna än.

1. **Egna former i `js/figurer-himmel.js`.** Samma fil ger formerna till händelsernas figurer och de rörliga figurerna i scenerna `komet`, `meteor`, `stjarnfall`, `manskugga` och `skugga`.
2. **Inzoomning.** Kameran går nära kometen när den är som närmast jorden (`close` i händelsens fil i `data/animationer/`) och nära meteoren när den bryts sönder, och sedan tillbaka. I skissen med Eratosthenes går den nära Syene, sedan Alexandria, och tillbaka till hela skissen. Slutbilden har samma innehåll som förut, nu med figurerna, och Stäng ger tillbaka vyn.
3. **Tunguska:** skogen visas som få, kraftigt förstorade träd. Inga människor och inga hus.
4. **Lugn och minskad rörelse:** bara slutbilden, som förut.
5. **Inte som leksaker** (DasKrokodil 2026-12-25: "jag inte vill att animationerna och figurerna ser ut som leksaker"). Stenarna har ojämn yta med gropar, svansar och eld är ljus och inte färgade koner, färgerna är dämpade, och ingen figur har fot, platta eller svart kantlinje. Det som hör till himlen syns i luften ovanför platsen, och den fällda skogen ligger direkt på marken.

## Vad varje figur bygger på
Sidorna öppnades 2026-12-25.

| Händelse | Drag och källa | Påhittat eller utelämnat |
|---|---|---|
| `halleys-komet-over-england-1066` | Kärna ungefär 15 × 8 km, alltså avlång ([NASA, 1P/Halley](https://science.nasa.gov/solar-system/comets/1p-halley/)). Rak, blåaktig gassvans och bred, böjd, ljus stoftsvans ([NASA Space Place](https://spaceplace.nasa.gov/comets/en/)) | Kärnans kanter, svansarnas längd och hur mycket stoftet böjer sig. |
| `tebbutts-komet-1861` | Samma två svansar | Kärnans form är inte känd ur någon öppnad källa |
| `tjeljabinskmeteoren-2013` | Sönderfall omkring 30 km upp, två huvudbitar varav den ena bröts sönder omkring 18,5 km upp ([Wikipedia](https://en.wikipedia.org/wiki/Chelyabinsk_meteor)) | Stenens form, de små bitarnas antal och spridning |
| `tunguskaexplosionen` | Träden föll i strålform ([Wikipedia](https://en.wikipedia.org/wiki/Tunguska_event)). Nära mitten stod stammar kvar utan grenar och bark ([NASA](https://www.nasa.gov/history/115-years-ago-the-tunguska-asteroid-impact-event/)) | Trädens antal, storlek och art. Området med stående stammar är ritat ungefär 13 km brett, större än de cirka 8 km som Wikipedia anger, så att stammarna syns. Skogen var i verkligheten formad som en fjäril, inte en cirkel. Himlakroppens form |
| `leoniderna-1833` | Stora eldklot med spår som ibland dröjde kvar, och allt strålade ut från en punkt ([Olmsted 1834](https://archive.org/details/sim_american-journal-of-science_1834-01_25)) | Eldklotens antal, plats, storlek och stenens form. Figuren i provläget visar åtta |
| `formorkelsen-i-sobral-1919` | Ett runt stålrör och ett fyrkantigt trärör på kant, var sin spegel (coelostat) på murad pelare och ett skjul av trä och duk ([Dyson, Eddington och Davidson 1920](https://zenodo.org/records/1432106)). Skjulets sadeltak och rörens läge efter [fotot från Sobral](https://commons.wikimedia.org/wiki/File:Eclipse_instruments_at_Sobral.jpg) | Mått, avstånd och färger. Inga människor. Solen och månen ovanför |
| `eddingtons-formorkelse-pa-principe` | Ett stålrör som pekar svagt nedåt, en spegel på stenpelare, en duk mot solen och en liten inhägnad med mur (samma rapport) | Mått och färger, murens stenar och dukens stolpar. Rapporten säger bara att en duk skyddade röret. Molnen och huset intill är utelämnade. Inga människor. Solen och månen ovanför, och den totala fasen visas längre än i verkligheten |
| `eratosthenes-mater-jordens-omkrets` | Solur med skål och visare ([Kleomedes](https://college.cengage.com/history/primary_sources/west/the_genius_hellenistic_science.htm)). Brunnen i Syene som solen lyste upp helt ([Plinius, bok 2](https://www.gutenberg.org/ebooks/57493)) | Solurets, visarnas och brunnens utseende. Kleomedes nämner ingen brunn. I scenen saknar visarna skål och brunnen står bredvid Syene. Plinius knyter inte brunnen till Eratosthenes: han skriver bara att den grävdes för försöket |
