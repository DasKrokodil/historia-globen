# Provläget 3D-figurer: byggnaderna efter mått och foton (#4906)

Datum: 2026-12-25. DasKrokodil: "inga figurer får se ut som leksaker". Stilgranskningen samma dag pekade ut 29 byggnader och landskap (grupp 4) som fortfarande såg ut som klossar. Gäller bara figurerna i `?prova=figurer` (och de som visas i `?prova=musik`).

## Beslut
1. **Egen förlaga för varje byggnad.** Figuren följer de mått och kännetecken som står i händelsens källor och på händelsens foto. En figur som delades av flera olika byggnader delas upp, så att varje händelse får sin egen byggnad.
2. **Som den byggdes, när källan säger att något kom senare.** Hagia Sofia på 530-talet har inga minareter, och Gröna moskén i Bursa har kupoler med kakel och inga minareter. Byggnader som tog lång tid (Kölnerdomen, Sagrada Família) visas som de ser ut färdiga eller i dag.
3. **Ett gemensamt verktyg**, `js/figurer-murverk.js`: huset blir ett enda nät, och materialen (sten, tegel, marmor, kakel, takpannor, trä, plåt) ritas i shadern ur ytans egna mått. Fogar och pannor blir därför lika stora på hela huset och tonar bort när figuren är liten. Skuggor i vrår och bakom torn räknas ur en höjdkarta över huset. Inga bilder hämtas och inget nytt beroende.
4. **Det som inte är belagt sägs.** Antal fönster, takvinklar och ornament är förenklade, och färgerna är dämpade enligt [den gemensamma stilen](2026-12-25-figurer-gemensam-stil.md). Figurerna är illustrationer, inga rekonstruktioner.

## Kyrkor, moskéer och gravmonument
Alla källor är öppnade 2026-12-25. "Foto" är händelsens egen bild i `images/events/`.

| Figur | Händelse | Ur källan | Valt eller avläst ur foto |
|---|---|---|---|
| `domed-church` | `hagia-sofia-byggs-532` | 82 × 73 m, 55 m hög, 40 fönster under kupolen, halvkupoler i öster och väster; minareterna är osmanska ([Wikipedia](https://en.wikipedia.org/wiki/Hagia_Sophia)) | Strävtornen, fönsterbågarna och tegelfärgen (foto) |
| `white-dome` | `taj-mahal` | Sockel 95,5 m i sida och 6 m hög, byggnad 57,3 m, portaler 33 m, trumma 12 m, kupol 23 m, spira 9,6 m, minareter över 40 m med tre delar ([Wikipedia](https://en.wikipedia.org/wiki/Taj_Mahal)) | Bågarna i sockeln |
| `gothic-twin-spires` | `kolnerdomen-byggs` | Torn 157 m, takås 61 m, takryttare 109 m, längd 145 m, bredd 86 m, genombrutna spiror, strävbågar; färdig 1880 ([Wikipedia](https://en.wikipedia.org/wiki/Cologne_Cathedral)) | Fönstrens antal (foto) |
| `spired-basilica` | `sagrada-familia-borjar-byggas-1882` | Jesustornet 172,5 m (klart 2026), Maria 138 m, evangelisterna 135 m, fyra torn 98–107 m vid Födelsefasaden och 107–112 m vid Passionsfasaden, 90 × 60 m ([Wikipedia](https://en.wikipedia.org/wiki/Sagrada_Fam%C3%ADlia)) | Härlighetsfasadens torn saknas, de är inte byggda |
| `twin-dome-madrasa` | `mir-i-arab-madrasan-buchara-1535` | 73 × 55 m, tvåvåningsfasad med kakel, två blå kupoler vid fasadens sidor, gård 37 × 33 m ([Wikipedia](https://en.wikipedia.org/wiki/Po-i-Kalyan)) | Loggiornas och trummornas mått |
| `domed-mosque` | `grona-moskeen-i-bursa` | Två våningar, kubisk, omvänd T-plan, marmorfasad, port med stalaktitvalv, kupoler som först hade blått och grönt kakel, mittkupolen högst; minareterna kom senare ([Wikipedia](https://en.wikipedia.org/wiki/Green_Mosque,_Bursa)) | Lanterninen på kupolen (foto), inga mått i källan |
| `touba-mosque` | `stora-mosken-i-touba-invigs-1963` | 100 × 80 m, tre stora kupoler ([Wikipedia](https://en.wikipedia.org/wiki/Great_Mosque_of_Touba)); fem minareter, Lamp Fall 87 m, blå och gröna kupoler ([Ancient Origins](https://www.ancient-origins.net/ancient-places-africa/great-mosque-touba-0011983)) | Källorna skiljer sig: Wikipedia anger sju minareter och 96 m. Fem visas, eftersom nya minareter har tillkommit genom åren ([allAfrica](https://fr.allafrica.com/stories/202608030218.html)). Vilken kupol som är blå och de fyra andra minareternas höjd är valda |
| `golden-dome-mosque` | `guldmosken-i-brunei-1958` | 69 × 26 m, gräddvit, guldkupol 52 m, minaret 51 m och fyra mindre torn ([Wikipedia](https://en.wikipedia.org/wiki/Omar_Ali_Saifuddien_Mosque)) | Lagunen och båten är utelämnade |
| `stub-minaret` | `kalta-minor-i-chiva-1852` | 29 m hög, 14,2 m bred vid foten, oavslutad, vitt, grönt och turkost kakel, vid Muhammad Amin Khans madrasa ([Wikipedia](https://en.wikipedia.org/wiki/Kaltaminor)) | Bandens ordning och de blå banden |
