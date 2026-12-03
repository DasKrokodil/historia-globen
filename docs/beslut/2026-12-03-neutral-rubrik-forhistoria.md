# Neutral rubrik över "nära i tid" när fönstret är större än 1 000 år (#2158, punkt 2)

**Datum:** 2026-12-03 (DasKrokodils ja 2026-11-23 på #2158, punkt 2)

## Beslut
1. Rubrikerna i panelen Samtidigt är beslutade i #1312 (Hände, Pågick då, Strax före eller efter). **Undantag:** när det avrundade tidsfönstret är större än 1 000 år (förhistorien, där fönstret är ±10 000 år och mer) heter gruppen **"Före eller efter, inom ±{n} år"** (`panel.groupNearWide`). Annars gäller "Strax före eller efter" som förut.
2. Skälet: före 10 000 f.Kr. betyder "strax" tusentals år, och en elev kan tro att det hände samtidigt (`larare`, expertgranskningen före v6.5.0).
3. Texten finns på sv, en, de, es och fr i `data/ui/`; platshållaren `{n}` är densamma överallt och får språkets tusentalsavgränsare. Tilltal berörs inte (rubrik utan tilltal). Antalet oöversatta texter är oförändrat.
4. Webbläsarkontrollen "rubriken över det nära i tid är neutral i förhistorien …" provar 40 000 f.Kr. och år 1889.

## Motivering
Det är samma fönstertal som redan står i raden under årtalet ("även 10 000 år före och efter"), så rubriken säger inget nytt och inget som inte stämmer.
