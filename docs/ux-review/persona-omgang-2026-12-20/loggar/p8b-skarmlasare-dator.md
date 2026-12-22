# Logg – skärmläsare, dator

*Obs: detta är en simulering som bara läser tillgänglighetsträdet. Inget av det här ersätter en riktig skärmläsarattest.*

## Uppgift 1 – Vad är det här?
Läste `trad`. Jag hör: en region om en snurrbar jordglob (lång beskrivning med tangentbordshjälp), rubrik "Historia-globen" nivå 1, knapp "1325", "1300-talet", en förklaring om tonade markörer (jag vet inte vad "tonade" ser ut som), Dagens citat (rubrik nivå 2), vyval Glob/Platt karta, Utforska-grupp (Samtidigt, Teman, Sök och följ, Turer, Lager, Jämför), ett "Visste du?"-kort, och längst ner en tidsrad med −100…+100, spela upp, ett reglage "År" med ca 75 namnlösa-lika knappar "Visste du? · 1324–1337".
Min tolkning: en interaktiv historieglob med tidslinje där man bläddrar år och ser händelser. Klar.

Första intryck/gnäll:
- "Samtidigt av" – knappnamnet är "Samtidigt, Händelser är avstängda, så listan är tom." Jag vet inte om "av" är tillstånd. Irritation 3.
- Reglaget har ~75 knappar "Visste du? · årtal" inuti sig innan jag når något annat; blir en mur att Tab:a igenom. Irritation 4.
- Globens region ligger först i trädet före rubriken (läsordning). Irritation 2.
- Tidslinjens år-etiketter (3000 f.Kr. 500 f.Kr. …) är ren text utan knapp-roll.

| steg | mål | jag förväntade mig | jag gjorde | det hände | stämde det? | irritation | skärmbild |
|---|---|---|---|---|---|---|---|
| 1 | förstå sidan | tydlig översikt | `trad` | se ovan | delvis | 3 | – |

## Uppgift 2
Förväntan: "Samtidigt" öppnar en lista med händelser. Jag trycker på knappen "Samtidigt".
Hände: panel "Samtidigt i världen" (complementary, rubrik nivå 2) öppnades och fokus hamnade på "Stäng" – bra. MEN listan är tom: "Händelser är avstängda, så listan är tom." Stämde inte (förväntade mig poster). Irritation 3: varför är funktionen tom från start? Jag måste trycka "Slå på Händelser". Dessutom: knappen "Kategorier: alla 14" i en tom panel, förvirrande. Texten "Markeringarna från Visste du?-kortet hör inte hit" säger mig inget (markeringar ser jag inte).
Ingen live-region meddelade (så vitt jag kan se) att panelen öppnats, men fokusflytten gör det ok.
| 2 | öppna Samtidigt | lista | tryckpa Samtidigt | tom panel, fokus på Stäng | nej | 3 | – |

Steg: tryckte "Slå på Händelser". Förväntade: listan fylls. Hände: listan fylldes, fokus hamnade på fliken "Afrika, 29 händelser" (varför Afrika och inte Europa? jag vet inte varför just den världsdelen valdes; förvirrande, irritation 2). Rubriker "Hände år 1325 1", "Pågick då 17" – siffran efter rubriken läses ihop utan skiljetecken, "Hände år 1325 1" låter som ett årtal. Irritation 3. Texten "Flikarnas siffror räknar … Talet på knappen Samtidigt räknar bara det som pågår" är krånglig (4 olika antal: 64, 95, 53/29…). Irritation 2.
De tre första posterna (Afrika): 1) Ibn Battuta ger sig av, Upptäcktsresor, 14 juni 1325, Tanger; 2) Dogonfolket kommer till Bandiagaraklippan, cirka 1301–1400; 3) Handelsplatsen Ing'ombe Ilede vid Zambezi, cirka 1301–1600. Posternas namn är mycket tydliga och rika (datum, kategori, källstatus). Bra.
Skärmläsaren skulle inte säga var det fokuserade i "Pågick då 17" slutar; "Visa 11 till i Afrika" är ok.
| 2b | slå på händelser | fylld lista | tryckpa | fylld, fokus på flik Afrika | ja (utom Afrika-valet) | 2 | – |

## Uppgift 3
Förväntan: Enter på första posten "Ibn Battuta ger sig av" öppnar ett kort med text. Mitt första försök (kort text) hittade ingen knapp – bara ett tryckpa-fel, ingen handling. Notering: nu när händelser är på ligger ~20 klusterknappar ("8 händelser nära varandra… Zooma in") och markörer FÖRE rubriken i trädet. Läsordningen är fel: jag måste höra ett par tiotal globmarkörer innan jag når "Historia-globen". Irritation 4. Klusternamnen är dock bra beskrivna.
Steg 3: tryckpa med knappens hela tillgänglighetsnamn fungerade inte (bara synlig text) – det är mitt verktyg, inte sidan. Tryckte "Tanger, Marocko".
Hände: regionen "Om händelsen" öppnades (rubrik nivå 3 "Ibn Battuta ger sig av", datum, plats, kategori, brödtext, "Visa linjen på kartan: Ibn Battutas resor", bild med lång alt-text, "Källor och osäkerhet · 3 källor"). Fokus på "Stäng". Samtidigt-panelen försvann samtidigt (ersattes) – oväntat, irritation 3: knappen Samtidigt står kvar som [expanded] fast panelen är borta (ljuger om tillstånd). Irritation 3.
Saknar namn/förklaring:
- "status" (två tomma live-regioner) – tomma, jag vet inte vad de ska säga.
- `group "Källor och osäkerhet · 3 källor …"` är en hopfällbar grupp utan tydlig roll/tillstånd i trädet (öppen? stängd?). Jag vet inte vilken källa det är utan att öppna. Irritation 3.
- "Om bilden och källan" – group utan innehåll. 
- Stäng-knappen heter bara "Stäng" (visuellt ×) men flera "Stäng" finns; inte unikt. Irritation 2.
- Rubriknivån hoppar: h1 → h3 (ingen h2 i kortet). Irritation 2.
- Bildtexten avkortad "…" men alt-text är lång; ok.
- Knappen "Visste du? 4: visa kortet" dök upp – vad är "4"? Irritation 2.
| 3 | öppna händelse | kort | tryckpa Tanger, Marocko | kort öppnat, fokus på Stäng | ja | 2 | – |

## Uppgift 4
Förväntan: Enter på fokuserad "Stäng" stänger kortet; fokus borde gå tillbaka dit jag kom ifrån. Gjorde: tangent Enter.
Hände: kortet stängdes, Samtidigt-listan kom tillbaka och fokus hamnade på posten "14 juni 1325, Ibn Battuta ger sig av, Upptäcktsresor, Afrika" – exakt rätt. Stämde, mycket bra. Ingen uttalad "stängd"-signal, men fokusplatsen räcker.
| 4 | stänga kort | fokus tillbaka | Enter | fokus på posten | ja | 1 | – |

## Uppgift 5
Förväntan: "1 år framåt" ändrar året till 1326 och något säger det högt (live-region). Gjorde: tryckpa "+1".
Hände: året blev 1326 (knappen i bannern "1326", Samtidigt-listan uppdaterades: "62 händelser pågår år 1326, 97 till inom ±50 år"). Fokus låg kvar på "1 år framåt" – bra. MEN den tomma `status`-regionen längst ner hade ingen text efter ändringen; jag fick alltså inget meddelande om att året ändrats eller vad som visas. Jag måste själv leta upp texten i panelen. Irritation 4. Dessutom: Ibn Battuta-posten ändrar plats i listan och etikett till "1 år före" utan förvarning. Slidern "År, 3000 f.Kr.–i dag" står utan angivet värde i trädet (inget "1326" som värde jag kan läsa). Irritation 3.
| 5 | byta år | meddelande | +1 | året bytt, inget meddelande | nej | 4 | – |

## Uppgift 6
Förväntan: "Turer" öppnar en lista; fokus flyttas dit; varje tur har en tydlig startknapp. Gjorde: tryckpa "Turer".
Hände: panel `group "Guidade turer"` öppnades, fokus på första turens `summary` ("Hur vet vi det här? Sex saker många tror") – bra att fokus flyttas. Gnäll: panelen är en "group", inte region/dialog; rubriken "Guidade turer" är bara ett stycke (paragraph), inte en rubrik; även kategorierna ("Källkritik", "Krig", "Hur föll det?") är stycken, inte rubriker, så jag kan inte hoppa mellan dem. Irritation 4. Turerna är "group" utan tydlig knapp; jag vet ännu inte hur man startar. "Turer" står som [expanded] ok. Lång lista (~30 turer) utan sökning.
| 6a | öppna turer | lista | tryckpa Turer | lista, fokus på första | delvis | 3 | – |
Steg: Enter på tur-`summary` (fällde ut beskrivning + knappen "Starta turen: …"), därefter tryckpa "Starta turen", sedan Enter på "Nästa →".
Hände: turen startade. Fokus på "Nästa →". Region med rubrik nivå 2 (turnamn) och nivå 3 (stegets rubrik), "Steg 1 av 6". Live-regionen längst ner (`status`) läste upp hela stegtexten ("Steg 1 av 6. Bilder kan vilseleda. Påskön…"), och en andra status sa "Turen: … · Turen styr tiden". Efter Nästa blev det "Steg 2 av 6", ny rubrik, fokus kvar på Nästa. Meddelas steget? Ja – bäst på hela sidan. Gnäll: (a) uppläsningen är lång, hela stycket läses upp automatiskt, kan inte avbrytas, irritation 3; (b) samtidigt öppnas "Om händelsen" med en tredje del "Vanlig missuppfattning" och steget – tre regioner med egna rubriker på en gång, irritation 3; (c) tidsknappar och Samtidigt är [disabled] under turen med "Samtidigt väntar tills turen är slut" – ok, men "Fortsätt" bytte namn från "Spela upp tiden" utan förklaring, irritation 2; (d) "i"-knappen "Visa vad som är osäkert" har bara bokstaven i som synlig text – jag tolkar det som info; (e) group-namn utan innehåll: "Varifrån kom missuppfattningen?", "Om bilden och källan" – oklart om öppna/stängda, irritation 3; (f) group "Tecken händelse Visste du? resa ny skala" i tidslinjen = teckenförklaring utan rubrik, jag förstår inte "resa" och "ny skala".
| 6b | starta tur, ett steg | stegmeddelande | Starta turen, Nästa | meddelas via status | ja | 3 | – |

# Sammanfattning

**Resultat per uppgift** (totalt 9 handlingar av 50):
1. Vad är det här? – klar (1 `trad`, ingen handling). Svårast: läsordningen och murar av namnlösa-lika "Visste du? · år"-knappar.
2. Samtidigt – klar, 2 handlingar (öppnades tom; måste slå på Händelser).
3. Öppna händelse – klar, 1 handling.
4. Stäng – klar, 1 handling. Fokus gick exakt tillbaka till posten jag öppnade från.
5. Byta år – delvis, 1 handling: året bytte, men ingen meddelande-text i live-regionen.
6. Tur – klar, 4 handlingar (Turer, Enter, Starta turen, Nästa).

**Där jag tvekade eller blev förvirrad**
- Steg 1: ~75 "Visste du? · årtal"-knappar inne i reglaget ger en mur vid Tab.
- Steg 2: Samtidigt öppnades tom – jag förstod inte varför, och den valde Afrika-fliken utan förklaring.
- Steg 3: globens markörer och ~20 klusterknappar står före rubriken i trädet.
- Steg 6: turer är `group` med rubriker som bara är stycken, och startknappen syns först efter Enter på `summary`.

**Där det jag förväntade mig inte hände**
- Steg 2: tom lista från start.
- Steg 3: Samtidigt-panelen försvann när kortet öppnades, men knappen sa fortfarande [expanded].
- Steg 5: inget meddelande om nytt år i `status`; slidern har inget läsbart värde.

**Ord/saker jag inte förstod**
"Tonade markörer", "Samtidigt av", "Kategorier: alla 14", "Visste du? 4", "i"-knappen, "resa" och "ny skala" i teckenförklaringen, "Hände år 1325 1" (siffran läses ihop med rubriken), de olika antalen 64/95/53/29.

**Det som fungerade bra och borde behållas**
- Knappnamnen på händelser (datum, kategori, region, källstatus).
- Fokus flyttas rätt vid öppna och stäng.
- Tur-stegen meddelas via live-region.
- Klusterknappar med tydlig innehållsbeskrivning.
- Alt-texter som ärligt säger att en bild är en fantasiteckning.

**Det jag skulle ändra**
- Lägg globmarkörerna efter banner och kontroller, eller bakom en hoppa-över-länk.
- Gör reglagets "Visste du?"-knappar till en separat lista, eller göm dem för skärmläsare.
- Låt `status` säga "År 1326, 62 händelser pågår" vid årsbyte och ge slidern aria-valuetext.
- Gör panel- och kategorinamn till riktiga rubriker.
- Visa tillstånd (öppen/stängd) på `group`/`summary`-delarna.
- Lägg händelser på som standard i Samtidigt, eller förklara tomt läge bättre.
- Ge Stäng-knapparna unika namn.

**Att kolla**
- Dagens citat är från "1893" men beskrivs som kvinnornas rösträttspetition i "kolonin" – jag kan inte bedöma det, men det står mitt i en sida om 1325.
- "Stäng"-knappen som "×" och "Hände år 1325 1": oklart om siffran är ett antal.

*Inget av detta ersätter en riktig skärmläsarattest – det här var en simulering som bara läste tillgänglighetsträdet.*
