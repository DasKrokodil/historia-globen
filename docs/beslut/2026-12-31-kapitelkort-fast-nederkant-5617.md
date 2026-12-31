# Kapitelkortet på telefon: knapparna fast i nederkanten (#5617)

Datum: 2026-12-31

## DasKrokodils ord

Ordagrant, på frågan om sex beslut, där det första var kapitelkortet på telefon (#5617):

> Gör som rekommenderat på dem och kör granskningen. Datasessionerna kan vänta. Annars kör i den upptäcktsresor och alltså 1:an och menyn 2:an.

Rekommendationen i issuet: ”Lägg de tre knapparna fast i kortets nederkant på telefon, så att de alltid syns medan texten rullar ovanför. Liten ändring i `css/style.css`.”

## Claudes tolkning (inte DasKrokodils ord)

- Ja till rekommendationen: Föregående, Spela och Nästa ligger fast längst ned i **kapitelkortet i ett ämne** (faktarutan för ett kapitel) på telefon.
- ”Kapitelkortet” är kortet i ett ämne (#5332), inte turkortet i en guidad tur: bara kapitelkortet har en Spela-knapp. Turkortets knappar ligger redan fast (#1793) och är orörda.
- ”Telefon” är bredd högst 760 px, eller liggande läge med höjd högst 480 px. Datorn är oförändrad.
- Raden flyttas sist i kortet (`js/ui/panel.js`), inte bara visuellt med CSS, så att tangentbords- och läsordningen stämmer med det som syns.
- Ihopfällt kort (bara rubriken) är oförändrat.
- I liggande telefon rullar kapitlets rubrik med texten, eftersom fast rubrik och fasta knappar nästan inte lämnade någon plats för text.
- Är kortet hopklämt (mindre än 80 px för innehållet, till exempel liggande telefon när pausraden ”Pausad vid …” är framme) fästs knapparna inte, utan ligger som förut vid kapitelraden. Fasta knappar skulle täcka hela kortet. På stående telefon i de beslutade måtten är kortet aldrig så lågt i proven.
