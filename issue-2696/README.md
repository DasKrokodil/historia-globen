# Ofärdig rättning av överkanten (#2696)

Detta är diagnostik för överlämning, inte bevis på en färdig rättning.

Före-/provbilder i 1280×900 och 400×800 togs med Chromium utan pekläge. I dator är tidsradens nederkant 133 px och rutans överkant 141 px både före och efter kandidatändringen: 8 px avstånd. Rättningen slår alltså inte igenom vid första öppningen i detta fall.

Det riktade webbläsarprovet använder pekläge även i datorbredd och gick igenom efter att rubrikytan lagts till i storleksbevakningen. Slutkontrollen ovan visar att det provet inte täcker problemet tillräckligt.

Kombinationsbilderna testar #2695:s nya tidsrad genom att styra svaren för render.js och den svenska språkfilen i Playwright, utan ändring av filerna på grenen. Då ändrar rubrikytan storlek och rättningen slår igenom: datorns tidsrad slutar vid 133 px, rutan börjar vid 163 px (30 px avstånd). I mobil slutar den radbrutna tidsraden vid 85,375 px och rutan börjar vid 88 px (2,625 px avstånd).

Nästa steg föreslås i PR:ens överlämningsrapport: mät om när kartläget faktiskt har startat och stärk provet för första öppningen utan pekläge. Ingen ytterligare rättning har gjorts efter det redan använda försöket.
