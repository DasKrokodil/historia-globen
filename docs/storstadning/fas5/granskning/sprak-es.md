# Språkgranskning spanska (es), 68 nya/ändrade gränssnittstexter

Sammanfattning: Spanskan är genomgående korrekt, naturlig och har artigt tilltal (usted: compruebe, elija, pulse, toque, use, continúe) och inga fakta ändras. Inga fynd blockerar. Det viktigaste är att ordlistans regel "ämne = ámbito (inte tema)" bryts i nio `amnen.*`-texter, som säger "tema" (spanskans tema betyder de 22 handplockade temana). Därutöver några avvikelser från ordlistan (kartdata, faktaruta, händelse, rike, Samtidigt) och ett ord som inte är neutralt (móvil). Övriga 44 texter är godkända. Inga antaganden om textlängd behöver åtgärdas utom `curve.million` (se sist). Inget fynd om saknade översättningar: alla 68 nycklar finns på es.

## Viktigt

1. `amnen.sok.annat`: "Otro tema: {namn}" -> "Otro ámbito: {namn}". Skäl: ordlistan (avsnittet Ämne): ámbito, inte tema.
2. `amnen.sok.tema`: "Tema: {namn}" -> "Ámbito: {namn}". Skäl: samma.
3. `amnen.andra`: "A la vez en otros temas: {namn}" -> "Al mismo tiempo en otros ámbitos: {namn}". Skäl: ämne = ámbito; Samtidigt = "Al mismo tiempo" i ordlistan (avsnitt 5).
4. `amnen.spela.start`: "Reproducir el tema" -> "Reproducir el ámbito". Skäl: ämne = ámbito.
5. `amnen.spela.slut`: "Fin del tema" -> "Fin del ámbito". Skäl: samma.
6. `amnen.spela.tragedi`: "En pausa ante un hecho difícil. Continúe cuando quiera seguir." -> "En pausa ante un acontecimiento difícil. Continúe cuando quiera seguir." Skäl: händelse = acontecimiento (ordlistan avsnitt 18; "hecho" används inte för händelser på kartan).
7. `amnen.spela.tom`: "No hay más en este tema a partir de este año." -> "No hay nada más en este ámbito a partir de este año." Skäl: ämne = ámbito; "nada más" är mer naturligt.
8. `fel.year`: "No se pudieron cargar los hechos de este año porque no se pudieron obtener. Compruebe su conexión e inténtelo de nuevo." -> "No se pudieron cargar los acontecimientos de este año porque no fue posible obtenerlos. Compruebe su conexión e inténtelo de nuevo." Skäl: acontecimiento enligt ordlistan; upprepningen "no se pudieron ... no se pudieron" låter klumpig.
9. `fel.empire`: "No se pudo cargar el estado {name}, por lo que falta en el mapa." -> "No se pudo cargar el imperio {name}, por lo que falta en el mapa." Skäl: svenskans "riket" är "imperio" överallt i es.json (facts.development, legend.loadingEmpire m.fl.). Gemenen "estado" är dessutom tvetydig (Estado med versal är ordlistans ord för stat).
10. `curve.note`: "La superficie según los datos del mapa (Cliopatria). Las cifras de las fuentes pueden diferir; véase el recuadro de datos." -> "La superficie según los datos cartográficos (Cliopatria). Las cifras de las fuentes pueden diferir; véase la ficha." Skäl: kartdata = "datos cartográficos" och faktaruta = "ficha" (ordlistan avsnitt 5 och 18). Texten ska peka på samma ord som rutans rubrik (`detail.sheetName` = Ficha).
11. `curve.noData`: "{year}: sin datos de mapa" -> "{year}: sin datos cartográficos". Skäl: kartdata = "datos cartográficos".

## Önskvärt

12. `amne.all`: "A la vez: todos los ámbitos" -> "Al mismo tiempo: todos los ámbitos". Skäl: Samtidigt = "Al mismo tiempo" som knappen och listan (ordlistan avsnitt 5), för att orden inte ska glida isär mellan etiketter.
13. `settings.bigTextNote`: "... En pantallas más pequeñas, como un móvil, es el 125 %." -> "... En pantallas más pequeñas, como las de un teléfono, es el 125 %." Skäl: "móvil" är spanskt från Spanien; i Latinamerika säger man "celular". "Teléfono" är neutralt och används redan i `compare.blocked.narrow`. (`qr.title` har också "móvil", ligger utanför den här granskningen men bör rättas på samma sätt.)
14. `story.mark.end`: "Ficha final: cómo terminó la guerra" -> "Tarjeta final: cómo terminó la guerra". Skäl (antagande): ficha är ordlistans ord för faktaruta/landskort, medan svenskans "slutkort" är ett kort i berättelsen; tarjeta undviker förväxling.
15. `fel.tour`: "No se pudo abrir el recorrido porque no se pudo obtener. ..." -> "No se pudo abrir el recorrido porque no fue posible obtenerlo. Compruebe su conexión e inténtelo de nuevo." Skäl: upprepat "no se pudo".
16. `curve.million`: "{n} millones de km²" (antagande: används i små etiketter vid kurvan; texten är längre än svenskans "milj."). Kortare alternativ "{n} M km²" (M för millón är godtaget i tabeller). Ändra bara om etiketten inte ryms på 400 px; kontrollera också att {n}=1 inte kan ge "1 millones" (decimaltal som "1,0 millones" är korrekt).

## Godkända utan ändring (44)
`theme.species.note`, `common.retry`, `detail.loadFailed`, `fel.layerImage`, `amnen.hemvy.besked`, `amnen.kallor.label`, `amnen.kallor.saknas`, `amnen.skiljer`, `amnen.spela.paus`, `amnen.spela.forts`, `amnen.spela.om`, `amnen.spela.npm`, `marker.*` (6), `story.mark.major`, `story.mark.unsure`, `story.band.*` (4), `curve.total`, `curve.area`, `curve.totalTip`, `curve.peakAt`, `curve.peakFrom`, `curve.aria`, `curve.ariaMulti`, `amne.open`, `amne.now`, `amne.nowOwn`, `amne.own`, `amne.allSub`, `amne.sheetTitle`, `amne.sheetNote`, `amne.count`, `amne.nearby`, `amne.nearNone`, `amne.goNearest`, `amne.themes`, `amne.tours`, `amne.chosen`, `detail.sheetName`, `detail.handle.*` (5), `amne.bigText`.

Anmärkning: `amne.themes` ("Temas del ámbito") är rätt: där betyder tema de handplockade temana.

Flaggor till historikern: inga möjliga sakfel.
