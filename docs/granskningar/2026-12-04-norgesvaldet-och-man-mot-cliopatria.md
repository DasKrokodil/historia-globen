# Norgesväldet och Kungariket Man mot Cliopatria (#1765, punkt 7)

**Datum:** 2026-12-04. **Av:** Claude Code (DasKrokodil). Punkt 7 i [pilotrapporten](2026-11-20-delade-granser-pilot.md) och [steg 2](2026-11-26-delade-granser-steg-2.md): kontroll av `data/empires/norgesvaldet.json` och `kungariket-man.json` mot Cliopatria v0.2.1. Ingen data ändrad.

## Norgesväldet (Old Kingdom of Norway, 866–1401)
Jämfört period för period med Cliopatrias egen post (yta och överlappsandel IoU, båda med geometrin som ritas):

| Period | Yta mot källan | IoU | Kommentar |
|---|---:|---:|---|
| 866–1027, 1040–1084 | 97–99 % | 0,90–0,92 | Förenklad kust (fjordar), som väntat |
| 1028–1039 | 6 % | 0,06 | Avsiktligt: Nordsjöväldets del klipps bort (`minus`, #1602); resten är de delar av Norge som Nordsjöväldet inte omfattar |
| 1085–1187 | 94,5 % | 0,88 | Kungariket Man (Isles) klipps bort; en bit Yorkshire klipps bort 1072–1168 (#1742) |
| 1188–1401 | 98–99 % | 0,92 | |

**Luckan 1046–1055** är ingen lucka: Cliopatria har där posten Norway–Denmark (379 163 km²), som ritas som `norge-danmark` i gruppen Nordsjöväldet. Norgesväldets egen post saknas de åren också i källan. Efter 1401 följer Kalmarunionen och Danmark–Norge (inget Norgesväldet i källan).

## Kungariket Man (Kingdom of the Isles och Kingdom of Mann, 1085–1271; Isle of Man 1344–1401)
Perioderna och ytorna är lika med källan (12 242, 14 607 och 6 003 km² samt 767 km²). Perioden 1094–1168 delas vid 1099 av täckningen (en gränsändring i Alba). **Luckan 1272–1343** finns också i Cliopatria (Kingdom of Mann slutar 1271, Isle of Man börjar 1344) och ändras inte.

## Slutsats
Inga avvikelser från Cliopatria som inte är avsiktliga och dokumenterade. Punkt 7 är klar.

Kvar i #1765: Habsburg–Frankrike (26,5 kvadratgrader gånger år), Ryska imperiet vid datumgränsen, gränsen vid kanten 1600, överlapp mot grannar utanför regionerna och att Isle of Man ska gå att klicka i.
