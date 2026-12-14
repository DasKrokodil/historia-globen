# Terräng för landskap ur GEBCO: Skåne och Blekinge (2026-12-11, del av #3019)

DasKrokodil svarade "Ja till rekommendationen" i #3019 och sedan 2026-12-11 "ja gå vidare med GEBCO", efter att Claude Code lagt fram att ETOPO 2022 troligen inte går att använda. Beslutet fattas inom den ramen: en ny höjdkälla (GEBCO_2026, public domain), ingen ny regel och inget nytt beroende (numpy och Pillow, som förut).

## Varför inte ETOPO

ETOPO 2022 följs av en källfil per bildpunkt (`sid`). NOAA:s användarguide (`1.2 ETOPO 2022 User Guide.pdf`, tabellen över källor) anger att land kommer från Copernicus DEM 30 m (id 9) och FABDEM (id 10). Rutan som täcker Skåne och Blekinge (N60E000, nedladdad 2026-12-11) har i delrutan 55,3–56,5° N, 12,4–15,2° E (Skåne och Blekinge) 117 393 av 118 018 landbildpunkter (99,5 %) från FABDEM, 5 från Copernicus och 620 från havsdata. FABDEMs licens är enligt pilotbeslutet 2026-12-07 CC BY-NC-SA 4.0; Bristols sida (data.bris.ac.uk) svarade 503 och gick inte att läsa själv, så licensen är inte kontrollerad direkt mot källan. En relief ur FABDEM vore en bearbetning av icke-kommersiell data, vilket projektets datalicens (CC BY 4.0) inte rymmer. ETOPO används därför inte.

## Beslut

1. **Källa: GEBCO_2026 Grid** (15 bågsekunder, 240 bildpunkter per grad, fyra gånger Natural Earths upplösning). Användarvillkoren (https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use) öppnades och lästes 2026-12-11: "The GEBCO Grid is placed in the public domain and may be used free of charge", och användare får kopiera, publicera, distribuera, bearbeta och kommersiellt utnyttja den, om källan anges och inget antyder officiell status. Källposten `gebco-2026` ligger i `data/sources.json` med källangivelsen från GEBCO:s sida. På land söder om 60° N är höjderna GEBCO:s bas SRTM15+ V2.8 (GEBCO:s sida om rutnätet); norr om 60° N kommer de ur flera andra källor (BedMachine, GMTED2010 m.fl.), så Lappland och andra nordliga landskap behöver en egen kontroll innan de görs.
2. **Hämtning ur molnet.** Rutnätet går att nå som OPeNDAP hos CEDA (https://dap.ceda.ac.uk/thredds/dodsC/bodc/gebco/global/gebco_2026/ice_surface_elevation/netcdf/GEBCO_2026.nc): `tools/terrang.py --hojd --plats …` hämtar bara ramens celler (några MB), så ingen nedladdning hemifrån och ingen e-postkö behövs. Verktyget skuggar själv (hillshade, ljus från nordväst 45° över horisonten, höjdlägesfaktor 8; `--hojd-z` ändrar den) och går sedan samma väg som Natural Earth-skivorna: samma sepiaton, samma landmask `ne_10m_land`, samma WebP.
3. **Skåne och Blekinge** får egna skivor (`terrang-skane`, `terrang-blekinge`), samma ruta och marginal (0,5) som för andra platser. De ligger inom Sveriges och delvis Danmarks skivor; `groundSliceFor` väljer den vars mitt ligger närmast platsens mitt vid lika täckning (beslutet #3342), alltså landskapets egen. Inget i appen ändras: raden `terrang`, märket "Relief i dag" och noten är desamma (landskapen står nu i listan över platser med relief).
4. **Höjdlägesfaktor 8.** Med 4 syns knappt relief i Skåne, med 10 blir den brusig i norr. Berg (Alperna, fjäll) kräver lägre faktor; verktyget får kallas med `--hojd-z`.

## Storlek

| Plats | Bild | Avkodad | Bildpunkter per grad |
|---|---|---|---|
| Skåne | 243 kB, 1023 × 572 | 2,2 MiB | 240 |
| Blekinge | 131 kB, 802 × 343 | 1,0 MiB | 240 |

Ingen liten bild för smal skärm behövs (båda är under 1100 px). Båda är långt under det största på listan (5,4 MiB).

## Gränser och nästa steg

- GEBCO:s land är SRTM15+ med 15 bågsekunder (cirka 460 m); Skåne blir tydligt men inte fotografiskt skarpt. Öland (pilotens skiva ur Natural Earth) och övriga landskap (Halland, Småland, Gotland m.fl.) kan göras om på samma sätt: `python3 tools/terrang.py --hojd --plats oland …`. Att ersätta Ölands skiva ändrar en befintlig bild och tas inte här.
- Landskap norr om 60° N och högt berg behöver ett eget prov av källan (punkt 1 och 4).
- Ramar över cirka 4 miljoner celler (till exempel ett helt land) delas inte i GEBCO-läget; de hör till Natural Earth.

## Berör

#3019, #2556, `tools/terrang.py` (läget `--hojd`), `data/sources.json` (`gebco-2026`), `data/licenses.json`, `data/bildlager.json` (två skivor och noten på fem språk), `images/karta/terrang-{skane,blekinge}.webp`, `README.md`, `docs/kallor.md`, `docs/datamodell.md`, `tests/terrang-test.py`, `tests/grund-skivor.test.mjs`, `data/oversattning.json`.
