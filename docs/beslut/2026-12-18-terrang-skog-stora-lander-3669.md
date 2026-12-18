# Terräng och skog för stora länder: Indien ja, Australien med villkor, Kanada väntar (#3669)

Beslutat: DasKrokodil 2026-12-18 (i chatten), "gör som rekommenderat" på rekommendationen i rapporten [terräng och skog för stora länder](../forstudier/2026-12-18-terrang-skog-stora-lander-3669.md) (PR #4006).

- **Indien: ja.** Terräng (`terrang-indien`, 20 px/grad) och skog (`skog-indien`) är nu med i raderna "terrang" och "skog" i `data/bildlager.json`. De täcker de indiska delstaterna som har platsens karta (Västbengalen, Rajasthan, Gujarat, Maharashtra, Karnataka, Tamil Nadu); skivväljaren väljer dem utan kodändring.
- **Australien: ja med villkor.** Ramen begränsas först (och verktyget lär sig datumlinjen), annars blir skivan onödigt grov (13 px/grad). Görs som ett eget issue; ingen Australienskiva publiceras före det.
- **Kanada: vänta.** Ingen provins är under 15° på marken, så en landsskiva skulle inte användas än.

Källor och licenser är oförändrade: Natural Earth Shaded Relief (public domain) och ESA WorldCover 2021 (CC BY 4.0, krediteringen står i kartans märkning).
