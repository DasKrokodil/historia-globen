# Gudar och gestalter att läsa om i varje mytologi (#5598)

**Datum:** 2026-12-31. DasKrokodil skrev i #5598 att man ska kunna hitta gudarna "och läsa om dem mer". På frågan om listan ska börja med kort att läsa, sökbara från varje mytologis inledning och utan kartfigurer utom för de tre som redan har en, svarade DasKrokodil "Ja".

## Beslutet

Varje mytologi får en kort lista med de fyra till åtta viktigaste gudarna och gestalterna. Varje gestalt har ett kort: vem det är, vad man berättar, vilken text det kommer ur, var berättelsen hör hemma och källorna. Listan nås från mytologins inledning, från ämnesarket (knappen **Läs**), från turens första steg och från Sök.

- **Inga nya figurer på klotet.** Bara Herakles, Tor och Ammut har en figur, som förut.
- **Ingen påhittad plats.** Gestalterna har inga koordinater i datan. Att en gud dyrkades i Heliopolis står i texten, men guden står inte där på klotet.

## Byggsessionens val inom beslutet

1. **Namnen i listan, texterna i en fil per mytologi.** `data/prova-vasen.json` läses när sidan startar. Där ligger bara id, namn och en rad om vem det är (`intros[].characters`), så att listan och Sök har dem direkt. Korten ligger i `data/gestalter/<mytologi>.json` och hämtas först när någon öppnar ett kort. Starten blir knappt tyngre, och två pull requests om olika mytologier ändrar inte samma textfil.
2. **Gudarna hittas alltid i Sök.** Förut hittades Herakles bara när Mytologi var påslaget i Lager (#5510). Nu är det en text man söker efter, inte en figur på klotet. Väsen ur folktron hittas som förut bara när området är på.
3. **Samma ruta.** Korten öppnas i rutan för Väsen och Mytologi, i stället för i ett nytt fönster.
4. **Fältet är frivilligt.** En mytologi utan lista ser ut som förut. De fylldes på i fem omgångar, och alla 25 mytologier har nu en lista. En ny mytologi ska få sin lista samtidigt; ett prov kontrollerar det.
5. **Källorna är bara `source-checked`.** Där de är oense står det på kortet, till exempel om Set är bror eller farbror till Horus.
6. **Levande religioner** skrivs sakligt och inifrån, med "man berättar" eller "enligt traditionen", och utan figurer. Det som ett folk bara berättar för invigda, som bara får berättas av ägaren eller som hör till en ceremoni återges inte. Samma gränser gäller som i turerna om samma folk.

## Datamodell

`intros[].characters` och `data/gestalter/<mytologi>.json` beskrivs i [datamodellen](../datamodell.md#prova-vasenjson-väsen-5019). Schemat är `schemas/gestalter.schema.json`. `gestalt_problems` i `scripts/validate-site.py` kontrollerar att listan och korten är desamma, att det är fyra till åtta och att inga andra fält (som koordinater) finns.

## Källor per gestalt

Varje sida öppnades 2026-12-31. Texterna är egna sammanfattningar.

| Mytologi | Gestalt | Öppnade källor |
|---|---|---|
| Grekisk | Zeus | [Zevs, Store norske leksikon](https://snl.no/Zevs), [Hesiodos, Theogonin, översatt av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HesiodTheogony.html), [Apollodoros, Biblioteket, bok 1, översatt av J. G. Frazer, Theoi](https://www.theoi.com/Text/Apollodorus1.html), [Homeros, Iliaden, sång 15, översatt av A. T. Murray, Theoi](https://www.theoi.com/Text/HomerIliad15.html) |
| Grekisk | Hera | [Hera, Store norske leksikon](https://snl.no/Hera), [Hesiodos, Theogonin, översatt av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HesiodTheogony.html) |
| Grekisk | Poseidon | [Poseidon, Store norske leksikon](https://snl.no/Poseidon), [Homeros, Odysséen, sång 9, översatt av A. T. Murray, Theoi](https://www.theoi.com/Text/HomerOdyssey9.html) |
| Grekisk | Hades och Persefone | [Hades, Store norske leksikon](https://snl.no/Hades), [De homeriska hymnerna 1–3, översatta av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HomericHymns1.html), [Persephone, Wikipedia](https://en.wikipedia.org/wiki/Persephone) |
| Grekisk | Athena | [Athene, Store norske leksikon](https://snl.no/Athene), [Hesiodos, Theogonin, översatt av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HesiodTheogony.html) |
| Grekisk | Apollon | [Apollon, Store norske leksikon](https://snl.no/Apollon), [De homeriska hymnerna 1–3, översatta av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HomericHymns1.html) |
| Grekisk | Afrodite | [Afrodite, Store norske leksikon](https://snl.no/Afrodite), [Hesiodos, Theogonin, översatt av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HesiodTheogony.html) |
| Nordisk | Oden | [Odin, Store norske leksikon](https://snl.no/Odin), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Frigg | [Frigg, Store norske leksikon](https://snl.no/Frigg), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Freja | [Frøya, Store norske leksikon](https://snl.no/Fr%C3%B8ya), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Frej | [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Freyr, Wikipedia](https://en.wikipedia.org/wiki/Freyr), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Loke | [Loke, Store norske leksikon](https://snl.no/Loke), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Balder | [Balder, Store norske leksikon](https://snl.no/Balder), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Hel | [Hel, Store norske leksikon](https://snl.no/Hel), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Egyptisk | Ra | [Ra, Wikipedia](https://en.wikipedia.org/wiki/Ra), [Isis, Store norske leksikon](https://snl.no/Isis) |
| Egyptisk | Osiris | [Osiris, Store norske leksikon](https://snl.no/Osiris), [Osirismyten, Store norske leksikon](https://snl.no/Osirismyten) |
| Egyptisk | Isis | [Isis, Store norske leksikon](https://snl.no/Isis), [Horus, Store norske leksikon](https://snl.no/Horus) |
| Egyptisk | Horus | [Horus, Store norske leksikon](https://snl.no/Horus) |
| Egyptisk | Set | [Set (deity), Wikipedia](https://en.wikipedia.org/wiki/Set_%28deity%29), [Horus, Store norske leksikon](https://snl.no/Horus) |
| Egyptisk | Anubis | [Anubis, Store norske leksikon](https://snl.no/Anubis), [Osirismyten, Store norske leksikon](https://snl.no/Osirismyten) |
| Egyptisk | Thot | [Thot, Store norske leksikon](https://snl.no/Thot), [Thoth, Wikipedia](https://en.wikipedia.org/wiki/Thoth) |
| Mesopotamisk | Inanna (Ishtar) | [Inanna, Store norske leksikon](https://snl.no/Inanna), [Enki, Store norske leksikon](https://snl.no/Enki), [Inanna, Wikipedia](https://en.wikipedia.org/wiki/Inanna) |
| Mesopotamisk | Enki (Ea) | [Enki, Store norske leksikon](https://snl.no/Enki), [Atrahasis, Store norske leksikon](https://snl.no/Atrahasis), [Enlil, Store norske leksikon](https://snl.no/Enlil) |
| Mesopotamisk | Enlil | [Enlil, Store norske leksikon](https://snl.no/Enlil) |
| Mesopotamisk | Marduk | [Marduk, Store norske leksikon](https://snl.no/Marduk) |
| Mesopotamisk | Ereshkigal | [Ereshkigal, Store norske leksikon](https://snl.no/Ereshkigal) |
| Mesopotamisk | Gilgamesh | [Gilgamesh, Store norske leksikon](https://snl.no/Gilgamesh), [Epic of Gilgamesh, Wikipedia](https://en.wikipedia.org/wiki/Epic_of_Gilgamesh) |
| Romersk | Jupiter | [Jupiter (romersk gud), Store norske leksikon](https://snl.no/Jupiter_-_romersk_gud), [Livius, Roms historia, bok 1–8, översatt av D. Spillan, Project Gutenberg](https://www.gutenberg.org/ebooks/19725) |
| Romersk | Juno | [Juno, Store norske leksikon](https://snl.no/Juno), [Vergilius, Aeneiden, översatt av J. W. Mackail, Project Gutenberg](https://www.gutenberg.org/ebooks/22456) |
| Romersk | Mars | [Mars (mythology), Wikipedia](https://en.wikipedia.org/wiki/Mars_(mythology)), [Romulus og Remus, Store norske leksikon](https://snl.no/Romulus_og_Remus), [Livius, Roms historia, bok 1–8, översatt av D. Spillan, Project Gutenberg](https://www.gutenberg.org/ebooks/19725) |
| Romersk | Venus | [Venus (gudinna), Store norske leksikon](https://snl.no/Venus_-_gudinne), [Venus (mythology), Wikipedia](https://en.wikipedia.org/wiki/Venus_(mythology)), [Vergilius, Aeneiden, översatt av J. W. Mackail, Project Gutenberg](https://www.gutenberg.org/ebooks/22456) |
| Romersk | Vesta | [Vesta, Store norske leksikon](https://snl.no/Vesta), [Vesta (mythology), Wikipedia](https://en.wikipedia.org/wiki/Vesta_(mythology)), [Romulus og Remus, Store norske leksikon](https://snl.no/Romulus_og_Remus) |
| Romersk | Janus | [Janus (romersk gud), Store norske leksikon](https://snl.no/Janus_-_romersk_gud), [Janus, Wikipedia](https://en.wikipedia.org/wiki/Janus), [Vergilius, Aeneiden, översatt av J. W. Mackail, Project Gutenberg](https://www.gutenberg.org/ebooks/22456) |
| Romersk | Aeneas | [Aeneas, Store norske leksikon](https://snl.no/Aeneas), [Vergilius, Aeneiden, översatt av J. W. Mackail, Project Gutenberg](https://www.gutenberg.org/ebooks/22456) |
| Romersk | Romulus och Remus | [Romulus og Remus, Store norske leksikon](https://snl.no/Romulus_og_Remus), [Livius, Roms historia, bok 1–8, översatt av D. Spillan, Project Gutenberg](https://www.gutenberg.org/ebooks/19725) |
| Keltisk | Dagda | [The Dagda, Wikipedia](https://en.wikipedia.org/wiki/The_Dagda) |
| Keltisk | Lugh | [Lugh, Wikipedia](https://en.wikipedia.org/wiki/Lugh) |
| Keltisk | Brigid | [Brigid, Wikipedia](https://en.wikipedia.org/wiki/Brigid) |
| Keltisk | Morrígan | [The Morrígan, Wikipedia](https://en.wikipedia.org/wiki/The_Morr%C3%ADgan) |
| Keltisk | Cú Chulainn | [Cú Chulainn, Wikipedia](https://en.wikipedia.org/wiki/C%C3%BA_Chulainn) |
| Keltisk | Medb | [Medb, Wikipedia](https://en.wikipedia.org/wiki/Medb) |
| Keltisk | Branwen | [Branwen ferch Llŷr, Wikipedia](https://en.wikipedia.org/wiki/Branwen_ferch_Ll%C5%B7r) |
| Finsk | Väinämöinen | [Who’s Who in the Kalevala, Kalevalaseura](https://kalevalaseura.fi/en/whos-who-in-the-kalevala), [Kalevala, Wikipedia](https://en.wikipedia.org/wiki/Kalevala), [Väinämöinen, Wikipedia](https://en.wikipedia.org/wiki/V%C3%A4in%C3%A4m%C3%B6inen) |
| Finsk | Ilmarinen | [Who’s Who in the Kalevala, Kalevalaseura](https://kalevalaseura.fi/en/whos-who-in-the-kalevala), [Kalevala, Wikipedia](https://en.wikipedia.org/wiki/Kalevala), [Ilmarinen, Wikipedia](https://en.wikipedia.org/wiki/Ilmarinen), [Sampo, Wikipedia](https://en.wikipedia.org/wiki/Sampo) |
| Finsk | Louhi | [Who’s Who in the Kalevala, Kalevalaseura](https://kalevalaseura.fi/en/whos-who-in-the-kalevala), [Kalevala, Wikipedia](https://en.wikipedia.org/wiki/Kalevala), [Louhi, Wikipedia](https://en.wikipedia.org/wiki/Louhi) |
| Finsk | Lemminkäinen | [Who’s Who in the Kalevala, Kalevalaseura](https://kalevalaseura.fi/en/whos-who-in-the-kalevala), [Kalevala, Wikipedia](https://en.wikipedia.org/wiki/Kalevala), [Lemminkäinen, Wikipedia](https://en.wikipedia.org/wiki/Lemmink%C3%A4inen) |
| Finsk | Ukko | [Ukko, Wikipedia](https://en.wikipedia.org/wiki/Ukko), [Lemminkäinen, Wikipedia](https://en.wikipedia.org/wiki/Lemmink%C3%A4inen) |
| Finsk | Tapio | [Tapio (spirit), Wikipedia](https://en.wikipedia.org/wiki/Tapio_(spirit)) |
| Finsk | Aino | [Who’s Who in the Kalevala, Kalevalaseura](https://kalevalaseura.fi/en/whos-who-in-the-kalevala), [Kalevala, Wikipedia](https://en.wikipedia.org/wiki/Kalevala) |
| Persisk | Ahura Mazda | [Ahura Mazda, Wikipedia](https://en.wikipedia.org/wiki/Ahura_Mazda) |
| Persisk | Anahita | [Anahita, Wikipedia](https://en.wikipedia.org/wiki/Anahita) |
| Persisk | Mithra | [Mithra, Wikipedia](https://en.wikipedia.org/wiki/Mithra) |
| Persisk | Simorg | [Simorḡ, Encyclopaedia Iranica](https://www.iranicaonline.org/articles/simorg/), [Zāl, Encyclopaedia Iranica](https://www.iranicaonline.org/articles/zal/) |
| Persisk | Rostam | [Rostam, Wikipedia](https://en.wikipedia.org/wiki/Rostam), [Rostam and Sohrab, Wikipedia](https://en.wikipedia.org/wiki/Rostam_and_Sohrab) |
| Persisk | Zahhak | [Zahhak, Wikipedia](https://en.wikipedia.org/wiki/Zahhak), [Kāva, Encyclopaedia Iranica](https://www.iranicaonline.org/articles/kava-hero/), [Fereydun, Wikipedia](https://en.wikipedia.org/wiki/Fereydun) |
| Persisk | Jamshid | [Jamšid, Encyclopaedia Iranica](https://www.iranicaonline.org/articles/jamsid-ii/), [Jamshid, Wikipedia](https://en.wikipedia.org/wiki/Jamshid) |
| Hinduisk | Vishnu | [Vishnu, Store norske leksikon](https://snl.no/Vishnu), [Vamana, Wikipedia](https://en.wikipedia.org/wiki/Vamana) |
| Hinduisk | Shiva | [Shiva, Store norske leksikon](https://snl.no/Shiva) |
| Hinduisk | Ganesha | [Ganesha, Store norske leksikon](https://snl.no/Ganesha) |
| Hinduisk | Durga och Kali | [Durga, Store norske leksikon](https://snl.no/Durga), [Durga, Wikipedia](https://en.wikipedia.org/wiki/Durga), [Kali, Store norske leksikon](https://snl.no/Kali) |
| Hinduisk | Krishna | [Krishna, Store norske leksikon](https://snl.no/Krishna) |
| Hinduisk | Rama och Sita | [Rama, Store norske leksikon](https://snl.no/Rama), [Ramayana, Store norske leksikon](https://snl.no/Ramayana), [Rama, Wikipedia](https://en.wikipedia.org/wiki/Rama) |
| Hinduisk | Hanuman | [Hanuman, Store norske leksikon](https://snl.no/Hanuman), [Hanuman, Wikipedia](https://en.wikipedia.org/wiki/Hanuman) |
| Hinduisk | Lakshmi | [Lakshmi, Store norske leksikon](https://snl.no/Lakshmi), [divali, Store norske leksikon](https://snl.no/divali) |
| Japansk | Izanagi och Izanami | [Izanagi, Wikipedia](https://en.wikipedia.org/wiki/Izanagi), [Izanami, Wikipedia](https://en.wikipedia.org/wiki/Izanami) |
| Japansk | Amaterasu | [Amaterasu, Wikipedia](https://en.wikipedia.org/wiki/Amaterasu), [Ame-no-Uzume, Wikipedia](https://en.wikipedia.org/wiki/Ame-no-Uzume) |
| Japansk | Susanoo | [Susanoo-no-Mikoto, Wikipedia](https://en.wikipedia.org/wiki/Susanoo-no-Mikoto) |
| Japansk | Ame-no-Uzume | [Ame-no-Uzume, Wikipedia](https://en.wikipedia.org/wiki/Ame-no-Uzume), [Amaterasu, Wikipedia](https://en.wikipedia.org/wiki/Amaterasu) |
| Japansk | Ōkuninushi | [Ōkuninushi, Wikipedia](https://en.wikipedia.org/wiki/%C5%8Ckuninushi) |
| Japansk | Tsukuyomi | [Tsukuyomi-no-Mikoto, Wikipedia](https://en.wikipedia.org/wiki/Tsukuyomi-no-Mikoto) |
| Japansk | Inari | [Inari Ōkami, Wikipedia](https://en.wikipedia.org/wiki/Inari_%C5%8Ckami) |
| Kinesisk | Pangu | [Pangu, Wikipedia](https://en.wikipedia.org/wiki/Pangu), [Nüwa, Wikipedia](https://en.wikipedia.org/wiki/N%C3%BCwa) |
| Kinesisk | Nüwa | [Nüwa, Wikipedia](https://en.wikipedia.org/wiki/N%C3%BCwa) |
| Kinesisk | Chang’e och Yi | [Chang’e, Wikipedia](https://en.wikipedia.org/wiki/Chang%27e), [Hou Yi, Wikipedia](https://en.wikipedia.org/wiki/Hou_Yi) |
| Kinesisk | Västerns drottningmoder | [Queen Mother of the West, Wikipedia](https://en.wikipedia.org/wiki/Queen_Mother_of_the_West) |
| Kinesisk | Jadekejsaren | [Jade Emperor, Wikipedia](https://en.wikipedia.org/wiki/Jade_Emperor) |
| Kinesisk | Mazu | [Mazu, Wikipedia](https://en.wikipedia.org/wiki/Mazu) |
| Kinesisk | Yu den store | [Yu the Great, Wikipedia](https://en.wikipedia.org/wiki/Yu_the_Great) |
| Kinesisk | Sun Wukong | [Sun Wukong, Wikipedia](https://en.wikipedia.org/wiki/Sun_Wukong) |
| Mayafolkets | Huracán | [Popol Vuh (Allen J. Christenson), Mesoweb](https://www.mesoweb.com/publications/Christenson/PopolVuh.pdf), [Popol Wuj, Store norske leksikon](https://snl.no/Popol_Vuh), [Huracan, Wikipedia](https://en.wikipedia.org/wiki/Huracan) |
| Mayafolkets | Xmucane | [Popol Vuh (Allen J. Christenson), Mesoweb](https://www.mesoweb.com/publications/Christenson/PopolVuh.pdf), [Xmucane and Xpiacoc, Wikipedia](https://en.wikipedia.org/wiki/Xmucane_and_Xpiacoc) |
| Mayafolkets | Xquic | [Popol Vuh (Allen J. Christenson), Mesoweb](https://www.mesoweb.com/publications/Christenson/PopolVuh.pdf), [Xquic, Wikipedia](https://en.wikipedia.org/wiki/Xquic), [Maya Hero Twins, Wikipedia](https://en.wikipedia.org/wiki/Maya_Hero_Twins) |
| Mayafolkets | Hunahpú och Xbalanqué | [Popol Vuh (Allen J. Christenson), Mesoweb](https://www.mesoweb.com/publications/Christenson/PopolVuh.pdf), [Maya Hero Twins, Wikipedia](https://en.wikipedia.org/wiki/Maya_Hero_Twins) |
| Mayafolkets | Vucub Caquix | [Popol Vuh (Allen J. Christenson), Mesoweb](https://www.mesoweb.com/publications/Christenson/PopolVuh.pdf), [Vucub Caquix, Wikipedia](https://en.wikipedia.org/wiki/Vucub_Caquix) |
| Mayafolkets | Kukulkan | [Kukulkan, Wikipedia](https://en.wikipedia.org/wiki/Kukulkan) |
| Mayafolkets | Chaac | [Chaac, Wikipedia](https://en.wikipedia.org/wiki/Chaac) |
| Mayafolkets | Ixchel | [Ixchel, Wikipedia](https://en.wikipedia.org/wiki/Ixchel) |
| Aztekisk | Huitzilopochtli | [Huītzilōpōchtli, Wikipedia](https://en.wikipedia.org/wiki/Huitzilopochtli), [Aztlán, Wikipedia](https://en.wikipedia.org/wiki/Aztl%C3%A1n) |
| Aztekisk | Coatlicue | [Cōātlīcue, Wikipedia](https://en.wikipedia.org/wiki/Coatlicue), [Coyolxāuhqui, Wikipedia](https://en.wikipedia.org/wiki/Coyolxauhqui), [Huītzilōpōchtli, Wikipedia](https://en.wikipedia.org/wiki/Huitzilopochtli) |
| Aztekisk | Coyolxauhqui | [Coyolxāuhqui, Wikipedia](https://en.wikipedia.org/wiki/Coyolxauhqui), [Huītzilōpōchtli, Wikipedia](https://en.wikipedia.org/wiki/Huitzilopochtli) |
| Aztekisk | Tlaloc | [Tláloc, Wikipedia](https://en.wikipedia.org/wiki/Tlaloc), [Tezcatlipoca, Wikipedia](https://en.wikipedia.org/wiki/Tezcatlipoca) |
| Aztekisk | Quetzalcoatl | [Quetzalcōātl, Wikipedia](https://en.wikipedia.org/wiki/Quetzalcoatl), [Mictlāntēcutli, Wikipedia](https://en.wikipedia.org/wiki/Mictl%C4%81nt%C4%93cutli), [Quetzalcóatl, Store norske leksikon](https://snl.no/Quetzalc%C3%B3atl) |
| Aztekisk | Tezcatlipoca | [Tezcatlipoca, Wikipedia](https://en.wikipedia.org/wiki/Tezcatlipoca) |
| Aztekisk | Mictlantecuhtli | [Mictlāntēcutli, Wikipedia](https://en.wikipedia.org/wiki/Mictl%C4%81nt%C4%93cutli) |
| Aztekisk | Nanahuatzin | [Nanahuatzin, Wikipedia](https://en.wikipedia.org/wiki/Nanahuatzin), [Five Suns, Wikipedia](https://en.wikipedia.org/wiki/Five_Suns) |
| Andinsk | Viracocha | [Viracocha, Wikipedia](https://en.wikipedia.org/wiki/Viracocha), [Pedro Sarmiento de Gamboa, History of the Incas, 1572 (Project Gutenberg)](https://www.gutenberg.org/ebooks/20218) |
| Andinsk | Inti | [Inti, Wikipedia](https://en.wikipedia.org/wiki/Inti) |
| Andinsk | Mama Killa | [Mama Killa, Wikipedia](https://en.wikipedia.org/wiki/Mama_Killa) |
| Andinsk | Manco Capac | [Pedro Sarmiento de Gamboa, History of the Incas, 1572 (Project Gutenberg)](https://www.gutenberg.org/ebooks/20218), [Manco Cápac, Wikipedia](https://en.wikipedia.org/wiki/Manco_C%C3%A1pac) |
| Andinsk | Illapa | [Inca mythology, Wikipedia](https://en.wikipedia.org/wiki/Inca_mythology) |
| Andinsk | Pacha Kamaq | [Pacha Kamaq, Wikipedia](https://en.wikipedia.org/wiki/Pacha_Kamaq), [Sabine Dedenbach-Salazar Sáenz, Indigenous Andean Voices, University of Stirling](https://storre.stir.ac.uk/retrieve/39a72e69-4f7f-4586-b2d0-06c256b2272a/Dedenbach%20-%20Andean%20Voices%20Huarochiri.pdf), [Pachacamac, Wikipedia](https://en.wikipedia.org/wiki/Pachacamac) |
| Andinsk | Pariacaca | [Pariacaca (god), Wikipedia](https://en.wikipedia.org/wiki/Pariacaca_(god)), [Sabine Dedenbach-Salazar Sáenz, Indigenous Andean Voices, University of Stirling](https://storre.stir.ac.uk/retrieve/39a72e69-4f7f-4586-b2d0-06c256b2272a/Dedenbach%20-%20Andean%20Voices%20Huarochiri.pdf) |
| Andinsk | Pachamama | [Pachamama, Wikipedia](https://en.wikipedia.org/wiki/Pachamama) |
| Slavisk | Perun | [Perun, Wikipedia](https://en.wikipedia.org/wiki/Perun), [Mokosh, Wikipedia](https://en.wikipedia.org/wiki/Mokosh) |
| Slavisk | Volos (Veles) | [Veles (god), Wikipedia](https://en.wikipedia.org/wiki/Veles_(god)) |
| Slavisk | Mokosj | [Mokosh, Wikipedia](https://en.wikipedia.org/wiki/Mokosh) |
| Slavisk | Triglav | [Triglav (mythology), Wikipedia](https://en.wikipedia.org/wiki/Triglav_(mythology)) |
| Slavisk | Svantevit | [Svetovit, Wikipedia](https://en.wikipedia.org/wiki/Svetovit) |
| Slavisk | Svarozjits | [Svarozhits, Wikipedia](https://en.wikipedia.org/wiki/Svarozhits), [Rethra, Wikipedia](https://en.wikipedia.org/wiki/Rethra) |
| Koreansk | Hwanung | [Tan'gun, Wikipedia](https://en.wikipedia.org/wiki/Tan%27gun), [Hwanung, Wikipedia](https://en.wikipedia.org/wiki/Hwanung), [三國遺事 (Samguk yusa), Wikisource](https://zh.wikisource.org/wiki/%E4%B8%89%E5%9C%8B%E9%81%BA%E4%BA%8B/%E5%8D%B7%E7%AC%AC%E4%B8%80) |
| Koreansk | Ungnyeo | [Ungnyeo, Wikipedia](https://en.wikipedia.org/wiki/Ungnyeo), [Tan'gun, Wikipedia](https://en.wikipedia.org/wiki/Tan%27gun), [三國遺事 (Samguk yusa), Wikisource](https://zh.wikisource.org/wiki/%E4%B8%89%E5%9C%8B%E9%81%BA%E4%BA%8B/%E5%8D%B7%E7%AC%AC%E4%B8%80) |
| Koreansk | Dangun | [Tan'gun, Wikipedia](https://en.wikipedia.org/wiki/Tan%27gun) |
| Koreansk | Jumong | [Dongmyeong of Goguryeo, Wikipedia](https://en.wikipedia.org/wiki/Dongmyeong_of_Goguryeo), [Gwanggaeto Stele, Wikipedia](https://en.wikipedia.org/wiki/Gwanggaeto_Stele) |
| Koreansk | Prinsessan Bari | [Princess Bari, Wikipedia](https://en.wikipedia.org/wiki/Princess_Bari), [Korean mythology, Wikipedia](https://en.wikipedia.org/wiki/Korean_mythology) |
| Koreansk | Seolmundae Halmang | [Seolmundae Halmang, Wikipedia](https://en.wikipedia.org/wiki/Seolmundae_Halmang) |
| Koreansk | Yeongdeung | [Jeju Chilmeoridang Yeongdeunggut, UNESCO](https://ich.unesco.org/en/RL/jeju-chilmeoridang-yeongdeunggut-00187), [Yeongdeung Halmang, Wikipedia](https://en.wikipedia.org/wiki/Yeongdeung_Halmang) |
| Hawaiisk | Kāne och Kanaloa | [Kāne, Wikipedia](https://en.wikipedia.org/wiki/K%C4%81ne), [Kanaloa, Wikipedia](https://en.wikipedia.org/wiki/Kanaloa) |
| Hawaiisk | Kū | [Kū, Wikipedia](https://en.wikipedia.org/wiki/K%C5%AB) |
| Hawaiisk | Lono | [Lono, Wikipedia](https://en.wikipedia.org/wiki/Lono), [Makahiki, Wikipedia](https://en.wikipedia.org/wiki/Makahiki) |
| Hawaiisk | Pele | [Pele (deity), Wikipedia](https://en.wikipedia.org/wiki/Pele_(deity)) |
| Hawaiisk | Hiʻiaka | [Hiʻiaka, Wikipedia](https://en.wikipedia.org/wiki/Hi%CA%BBiaka) |
| Hawaiisk | Māui | [Deities, Haleakalā National Park, National Park Service](https://www.nps.gov/hale/learn/historyculture/deities.htm), [Māui (mythology), Wikipedia](https://en.wikipedia.org/wiki/M%C4%81ui_(mythology)) |
| Hawaiisk | Poliʻahu | [Poliʻahu, Wikipedia](https://en.wikipedia.org/wiki/Poli%CA%BBahu), [Makahiki, Wikipedia](https://en.wikipedia.org/wiki/Makahiki) |
| Maorisk | Ranginui och Papatūānuku | [Rangi and Papa, Wikipedia](https://en.wikipedia.org/wiki/Rangi_and_Papa), [Rūaumoko, Wikipedia](https://en.wikipedia.org/wiki/R%C5%ABaumoko), [George Grey, Polynesian Mythology (Standard Ebooks)](https://standardebooks.org/ebooks/george-grey/polynesian-mythology/text/single-page) |
| Maorisk | Tāne | [Tāne, Wikipedia](https://en.wikipedia.org/wiki/T%C4%81ne), [George Grey, Polynesian Mythology (Standard Ebooks)](https://standardebooks.org/ebooks/george-grey/polynesian-mythology/text/single-page) |
| Maorisk | Tangaroa | [Tangaroa, Wikipedia](https://en.wikipedia.org/wiki/Tangaroa), [Rangi and Papa, Wikipedia](https://en.wikipedia.org/wiki/Rangi_and_Papa), [George Grey, Polynesian Mythology (Standard Ebooks)](https://standardebooks.org/ebooks/george-grey/polynesian-mythology/text/single-page) |
| Maorisk | Tāwhirimātea | [Rangi and Papa, Wikipedia](https://en.wikipedia.org/wiki/Rangi_and_Papa), [George Grey, Polynesian Mythology (Standard Ebooks)](https://standardebooks.org/ebooks/george-grey/polynesian-mythology/text/single-page) |
| Maorisk | Rongo | [Rongo, Wikipedia](https://en.wikipedia.org/wiki/Rongo), [Rangi and Papa, Wikipedia](https://en.wikipedia.org/wiki/Rangi_and_Papa), [George Grey, Polynesian Mythology (Standard Ebooks)](https://standardebooks.org/ebooks/george-grey/polynesian-mythology/text/single-page) |
| Maorisk | Rūaumoko | [Rūaumoko, Wikipedia](https://en.wikipedia.org/wiki/R%C5%ABaumoko) |
| Maorisk | Māui | [Māui (Māori mythology), Wikipedia](https://en.wikipedia.org/wiki/M%C4%81ui_(M%C4%81ori_mythology)), [George Grey, Polynesian Mythology (Standard Ebooks)](https://standardebooks.org/ebooks/george-grey/polynesian-mythology/text/single-page) |
| Maorisk | Hine-nui-te-pō | [Hine-nui-te-pō, Wikipedia](https://en.wikipedia.org/wiki/Hine-nui-te-p%C5%8D), [Tāne, Wikipedia](https://en.wikipedia.org/wiki/T%C4%81ne), [Māui (Māori mythology), Wikipedia](https://en.wikipedia.org/wiki/M%C4%81ui_(M%C4%81ori_mythology)), [George Grey, Polynesian Mythology (Standard Ebooks)](https://standardebooks.org/ebooks/george-grey/polynesian-mythology/text/single-page) |
| Yorubafolkets | Obatala och Oduduwa | [Ọbatala, Wikipedia](https://en.wikipedia.org/wiki/Obatala), [Oduduwa, Wikipedia](https://en.wikipedia.org/wiki/Oduduwa) |
| Yorubafolkets | Orunmila | [Ọrunmila, Wikipedia](https://en.wikipedia.org/wiki/%E1%BB%8Crunmila), [Ifa divination system, UNESCO](https://ich.unesco.org/en/RL/ifa-divination-system-00146) |
| Yorubafolkets | Shango | [Shango, Wikipedia](https://en.wikipedia.org/wiki/Shango) |
| Yorubafolkets | Oya | [Ọya, Wikipedia](https://en.wikipedia.org/wiki/%E1%BB%8Cya) |
| Yorubafolkets | Osun | [Osun-Osogbo, Wikipedia](https://en.wikipedia.org/wiki/Osun-Osogbo), [Oshun, Wikipedia](https://en.wikipedia.org/wiki/Oshun) |
| Yorubafolkets | Ogun | [Ogun, Wikipedia](https://en.wikipedia.org/wiki/Ogun) |
| Yorubafolkets | Yemoja | [Yemọja, Wikipedia](https://en.wikipedia.org/wiki/Yem%E1%BB%8Dja) |
| Yorubafolkets | Eshu | [Eshu, Wikipedia](https://en.wikipedia.org/wiki/Eshu) |
| Buddhistisk | Siddhartha Gautama, Buddha | [Buddha, Store norske leksikon](https://snl.no/Buddha), [The Buddha, Wikipedia](https://en.wikipedia.org/wiki/Gautama_Buddha) |
| Buddhistisk | Maya | [Maya (mother of the Buddha), Wikipedia](https://en.wikipedia.org/wiki/Maya_(mother_of_the_Buddha)), [Buddha, Store norske leksikon](https://snl.no/Buddha) |
| Buddhistisk | Mara | [Mara (demon), Wikipedia](https://en.wikipedia.org/wiki/Mara_(demon)), [Buddha, Store norske leksikon](https://snl.no/Buddha) |
| Buddhistisk | Avalokiteshvara (Guanyin) | [Avalokiteśvara, Wikipedia](https://en.wikipedia.org/wiki/Avalokite%C5%9Bvara), [Guanyin, Wikipedia](https://en.wikipedia.org/wiki/Guanyin) |
| Buddhistisk | Maitreya | [Maitreya, Wikipedia](https://en.wikipedia.org/wiki/Maitreya), [Buddha, Store norske leksikon](https://snl.no/Buddha) |
| Akanfolkets | Nyame | [Nyame ne Aberewa: Towards a History of Akan Notions of ‘God’, Jan G. Platvoet, Ghana Bulletin of Theology 4, 2012](https://jangplatvoet.nl/wp-content/uploads/2016/10/NyameNeAberewa.2016.pdf), [Akan religion, Wikipedia](https://en.wikipedia.org/wiki/Akan_religion) |
| Akanfolkets | Asase Yaa | [Asase Ya, Wikipedia](https://en.wikipedia.org/wiki/Asase_Ya), [Nyame ne Aberewa: Towards a History of Akan Notions of ‘God’, Jan G. Platvoet, Ghana Bulletin of Theology 4, 2012](https://jangplatvoet.nl/wp-content/uploads/2016/10/NyameNeAberewa.2016.pdf), [Akan religion, Wikipedia](https://en.wikipedia.org/wiki/Akan_religion) |
| Akanfolkets | Tano | [Ashanti, R. S. Rattray, Oxford 1923 (Internet Archive)](https://archive.org/details/in.ernet.dli.2015.5672), [Akan religion, Wikipedia](https://en.wikipedia.org/wiki/Akan_religion) |
| Akanfolkets | Twe i Bosomtwesjön | [Ashanti, R. S. Rattray, Oxford 1923 (Internet Archive)](https://archive.org/details/in.ernet.dli.2015.5672) |
| Akanfolkets | Ananse | [Akan-Ashanti Folk-Tales, R. S. Rattray, Oxford 1930 (Internet Archive)](https://archive.org/details/akanashantifolkt0000ratt), [Anansi, Wikipedia](https://en.wikipedia.org/wiki/Anansi) |
| Akanfolkets | Aso | [Akan-Ashanti Folk-Tales, R. S. Rattray, Oxford 1930 (Internet Archive)](https://archive.org/details/akanashantifolkt0000ratt), [Anansi, Wikipedia](https://en.wikipedia.org/wiki/Anansi) |
| Södra Afrika | ǀKaggen (Cagn) | [A Glimpse into the Mythology of the Maluti Bushmen, J. M. Orpen, med kommentar av W. H. I. Bleek, Cape Monthly Magazine, juli 1874 (Cory Library, Rhodes University)](https://www.ru.ac.za/media/rhodesuniversity/content/corylibrary/documents/Orpen1874.pdf), [W. H. I. Bleek och L. C. Lloyd, Specimens of Bushman Folklore (London 1911), Internet Archive](https://archive.org/details/cu31924029904830) |
| Södra Afrika | Månen och haren | [W. H. I. Bleek och L. C. Lloyd, Specimens of Bushman Folklore (London 1911), Internet Archive](https://archive.org/details/cu31924029904830) |
| Södra Afrika | Flickan som gjorde Vintergatan | [W. H. I. Bleek och L. C. Lloyd, Specimens of Bushman Folklore (London 1911), Internet Archive](https://archive.org/details/cu31924029904830) |
| Södra Afrika | Unkulunkulu | [The Religious System of the Amazulu, Henry Callaway, 1868–1870 (Internet Archive)](https://archive.org/details/relamazulu00calluoft), [Unkulunkulu, Wikipedia](https://en.wikipedia.org/wiki/Unkulunkulu) |
| Södra Afrika | Mwari | [Mwari, Wikipedia](https://en.wikipedia.org/wiki/Mwari), [Matobo Hills, UNESCO](https://whc.unesco.org/en/list/306) |
| Aboriginsk | Namarrkon | [Stories – Kakadu National Park, Parks Australia](https://kakadu.gov.au/discover/culture/stories/), [Culture – Kakadu National Park, Parks Australia](https://kakadu.gov.au/discover/culture/) |
| Aboriginsk | Baiame (Baayami) | [Australian Legendary Tales, K. Langloh Parker, 1896 (Project Gutenberg)](https://www.gutenberg.org/ebooks/3833), [Yuwaalaraay, Wikipedia](https://en.wikipedia.org/wiki/Yuwaalaraay), [First Nations – Brewarrina Shire Council](https://brewarrina.nsw.gov.au/first-nations/), [Baiame, Wikipedia](https://en.wikipedia.org/wiki/Baiame), [Brewarrina Aboriginal Fish Traps, Wikipedia](https://en.wikipedia.org/wiki/Brewarrina_Aboriginal_Fish_Traps) |
| Aboriginsk | Budj Bim | [Gunditjmara Culture & People, Budj Bim Cultural Landscape](https://www.budjbim.com.au/about-us/our-culture/) |
| Aboriginsk | Regnbågsormen (Almudj) | [Stories – Kakadu National Park, Parks Australia](https://kakadu.gov.au/discover/culture/stories/) |
| Inuitisk | Sedna | [Franz Boas, The Central Eskimo (Bureau of Ethnology, Washington 1888), Project Gutenberg](https://www.gutenberg.org/ebooks/42084) |
| Inuitisk | Nuliajuk | [The story of Nuliajuk (Inuit), berättad av Peter Irniq, Naujaat (Canadian Museum of History)](https://www.historymuseum.ca/wp-content/uploads/2020/06/Nuliajuk-EN.pdf) |
| Inuitisk | Nerrivik, havskvinnan | [Knud Rasmussen, Eskimo Folk-Tales, översatt av W. Worster (Gyldendal 1921), Project Gutenberg](https://www.gutenberg.org/ebooks/28932), [Havkvinden, Lex](https://lex.dk/Havkvinden) |
| Inuitisk | Månens man | [Franz Boas, The Central Eskimo (Bureau of Ethnology, Washington 1888), Project Gutenberg](https://www.gutenberg.org/ebooks/42084) |
| Inuitisk | De två gamla kvinnorna | [Knud Rasmussen, Eskimo Folk-Tales, översatt av W. Worster (Gyldendal 1921), Project Gutenberg](https://www.gutenberg.org/ebooks/28932) |
| Nordamerikas urfolk | Första mannen och Första kvinnan | [Navaho Legends, Washington Matthews, 1897 (Project Gutenberg)](https://www.gutenberg.org/ebooks/60165), [Navajo, Wikipedia](https://en.wikipedia.org/wiki/Navajo), [Winter stories: ‘Bring the tobacco, turn off the recorder’, Kalle Benallie, ICT, 12 januari 2026](https://ictnews.org/news/winter-stories-bring-the-tobacco-turn-off-the-recorder/) |
| Nordamerikas urfolk | Monsterdödaren (Nayénezgani) | [Navaho Legends, Washington Matthews, 1897 (Project Gutenberg)](https://www.gutenberg.org/ebooks/60165), [Winter stories: ‘Bring the tobacco, turn off the recorder’, Kalle Benallie, ICT, 12 januari 2026](https://ictnews.org/news/winter-stories-bring-the-tobacco-turn-off-the-recorder/) |
| Nordamerikas urfolk | Spindelkvinnan | [Navaho Legends, Washington Matthews, 1897 (Project Gutenberg)](https://www.gutenberg.org/ebooks/60165), [Winter stories: ‘Bring the tobacco, turn off the recorder’, Kalle Benallie, ICT, 12 januari 2026](https://ictnews.org/news/winter-stories-bring-the-tobacco-turn-off-the-recorder/) |
| Nordamerikas urfolk | Vattenspindeln | [Myths of the Cherokee, James Mooney, 1900 (Project Gutenberg)](https://www.gutenberg.org/ebooks/45634) |
| Nordamerikas urfolk | Judaculla (Tsul`kalû') | [Myths of the Cherokee, James Mooney, 1900 (Project Gutenberg)](https://www.gutenberg.org/ebooks/45634), [Judaculla Rock, Wikipedia](https://en.wikipedia.org/wiki/Judaculla_Rock) |
| Nordamerikas urfolk | Korpen hos tlingit | [Tlingit Myths and Texts, John R. Swanton, 1909 (Project Gutenberg)](https://www.gutenberg.org/ebooks/78871) |
| Nordamerikas urfolk | Korpen hos haida | [Haida Texts and Myths, Skidegate Dialect, John R. Swanton, 1905 (Project Gutenberg)](https://www.gutenberg.org/ebooks/74172), [Skaay, Wikipedia](https://en.wikipedia.org/wiki/Skaay), [The Raven and the First Men, Wikipedia](https://en.wikipedia.org/wiki/The_Raven_and_the_First_Men) |

## Före release

Historiker och språkgranskare bör läsa texterna. Berättelserna finns i flera versioner; korten återger den version som källorna ovan ger.
