#!/usr/bin/env python3
"""Hämtar filer från Wikimedia Commons (och andra adresser) till DIN dator och kan lägga upp dem på en gren i repot.

Varför: molnsessionerna delar en utgående adress som Wikimedia ofta stoppar (HTTP 429 från upload.wikimedia.org).
Hemifrån går samma hämtning snabbt. Verktyget gör bara det mekaniska: hämtar, kontrollerar att varje fil är en riktig
fil (inte ett felmeddelande), sparar den under ett eget filnamn i en mapp och skriver ett register (index.json).
Det kontrollerar INTE licensen och det väljer ingenting: licens, bildtext och källpost görs efteråt av en agent med
tools/bild_hamta.py --lokal-mapp (bilder) eller för hand (vapen, flaggor).

Arbetsflödet "Hämta allt kvar" i GitHub Actions kör --fran-indata, som läser LAGE, NAMN, URVAL, ADRESSER och TORR ur
miljön (#4498; se docs/hamta-lokalt.md). Utan TORR=false hämtas ingenting.

Bara standardbiblioteket (Python 3.7 eller nyare) och git för --push. Ingen installation.

Tre sätt att ange vad som ska hämtas (kan kombineras):
  --lista FIL    samma format som tools/bild_hamta.py --lista: en rad per bild, "referens<TAB>händelse-id", där referensen är
                 File:Namn.jpg eller filsidans adress. En rad som börjar med # hoppas över. De "ej hämtade"-filer som
                 bildverktygen skriver (data/utkast/bildbatch/*-ej-hamtade.txt) går direkt att använda.
  --fil NAMN     en Commons-fil (File:Namn.svg), kan upprepas
  --urls FIL     en rad per fil, "adress<TAB>filnamn" (filnamn är valfritt): för andra källor än Commons; en webbsida sparas
                 bara när filnamnet slutar på .html (#3204)
  --bildbacklogg alla bilder i data/utkast/bildbatch/ (både *-ej-hamtade.txt och godkända rader i *-lista.txt) vars händelse
                 ännu saknar images/events/<id>.webp: allt som väntar på en nedladdning, utan att du letar upp listorna
  --bildsok TEMA|ID,ID|alla
                 söker OCH hämtar bilder i ett kommando (#2463–#2467): för händelserna i ett tema i data/teman.json (till exempel
                 sprak-skrift), för några händelse-id, eller för alla, som saknar bild (images/events/<id>.webp) och inte är
                 draft. Skriptet söker Commons själv (tools/bildkandidater.py, med samma cache och väntan på 429), hoppar över
                 händelser som redan har kandidater, och hämtar sedan de två främsta kandidaterna per händelse. Kandidaternas
                 licens, upphovsperson och filsida sparas i bildsok.json bredvid bilderna, så att agenten kan bedöma licens och
                 motiv utan att söka om. Begränsa med --region, --limit N och --per-handelse N; --sok-om söker även händelser som
                 redan har kandidater. Händelser vars sökning stoppades av 429 tas om vid nästa körning av samma kommando.
                 Verktyget godkänner ingen bild och väljer inget motiv
  --personbilder bilder till alla synliga personer utan riktig bild (#5361), som --figurbilder.
  --figurbilder bilder till alla händelser som har en 3D-figur (fältet figure) men saknar riktig bild (#5334), i ett kommando utan
                 lista: skriptet hittar händelserna själv, söker och hämtar som --bildsok, och hoppar dessutom över filer som redan
                 ligger på grenarna origin/inkommande/* (skriver ut hur många). Licens och motiv kontrolleras inte här
  --licenskontroll LISTA  licens och metadata (bild_hamta.py --dry-run) för bilderna i data/utkast/hamta-kvar/<LISTA>.licens, som licens.json i
                 omgångens mapp (#5334); ingen bild hämtas. För bilder vars kontroll stoppades av 429 i molnet
  --artikelbilder  tillägg till --figurbilder, --personbilder eller --bildsok (#5334): söker också bilderna i händelsens Wikipedia-artikel
                 (Wikidata-postens engelska sida, annars första träffen på titeln) och lägger dem till kandidaterna med samma
                 licensklassning. Händelser som redan sökts i artikeln hoppas över (--sok-om söker om). Väljer ingen bild
  --artbilder    kandidater till artkortens steg "Visa tolkning av utseende" (#3728, del av #1877): för de arter som saknar
                 bild (neandertalare, Harbin, denisovaner, Homo erectus, luzonensis, naledi och arkaisk människa) söker skriptet Commons (fasta söktexter, ARTBILDER_SOK) och hämtar de
                 --per-art främsta träffarna per art. Licens, upphovsperson, kredit och beskrivning sparas i artbilder.json.
                 Verktyget godkänner ingen bild: skulptörens rätt (uppladdad av skulptören, VRTS-bekräftelse eller fritt av
                 ålder) och fotografens licens bedöms av en agent som öppnar filsidan (beslut 2026-12-15-ansiktsrekonstruktioner-1877)
  --huvudstader ID,ID eller FIL
                 källorna för rikenas huvudstäder (#3181, del av #3074): rikenas id i data/empires/index.json, kommaseparerade
                 eller en fil med ett id per rad (# är kommentar). Hämtar Wikidatas huvudstad (P36) med årtal och städernas
                 koordinater och namn på fem språk (en fråga till Wikidatas SPARQL-tjänst) och Wikipedia-artikelns inledning
                 med faktarutan för varje rike. Sparas oförändrat som JSON; agenten sammanställer med tools/huvudstader_lokalt.py
                 och skriver datan själv. Verktyget väljer ingen huvudstad. Ordet kvar i stället för id tar alla riken som ännu
                 saknar huvudstad (inte stater utan känd gräns eller områden som inte är stater); Wikidata frågas då i bitar
                 om 40 riken. Riken utan Wikidata-källa i faktarutan (#3303) får först sina kandidater: Wikipedias API
                 slår upp Wikidata-id för rikets engelska Wikipedia-källor och för rikets och delarnas engelska namn
                 (wikipedia-id-*.json), och Wikidata ger varje kandidats etikett, beskrivning, typ och år
                 (wikidata-kandidater-*.json). Kandidaternas huvudstäder och artiklar hämtas som för andra riken;
                 agenten avgör vilken kandidat som är riket
  --stader       med --huvudstader (#3384): läget för städerna som faktarutorna länkar till. Efter rikenas varv läses
                 fälten capital, capital_exile och seat i varje hämtad faktaruta; länkarnas Wikidata-id slås upp via engelska
                 Wikipedia (wikipedia-stader-*.json) och Wikidata ger varje stads läge, namn på fem språk och engelska artikel
                 (wikidata-stader-*.json, 100 städer per fråga). Verktyget väljer ingen stad och inget år.
                 data/utkast/huvudstader/extra-titlar.txt (id<TAB>titel) lägger till artiklar för riken vars källor pekar fel,
                 och riken i data/utkast/huvudstader/utan-huvudstad.txt räknas inte till kvar.
                 data/utkast/huvudstader/extra-stader.txt (id<TAB>stadens artikel, #3433) lägger till städer som rikets
                 källor nämner utan länk; deras läge och namn hämtas som för faktarutornas städer
  --hela         med --stader (#3433): hela artikeln (wikipedia-hel__*.json) för varje rikes Wikipedia-källor och för
                 städerna i extra-stader.txt, eftersom huvudstaden ofta står längre ner än faktarutan. Väljer ingenting
  --huvudstader-sedan ID,ID eller FIL eller kvar
                 sedan när staden är huvudstad (#3359, del av #3074), för stater vars källor bara anger dagens huvudstad.
                 kvar tar de moderna stater (modernState) som ännu saknar huvudstad. Stater utan Wikidata-källa får först
                 kandidater som för --huvudstader. En SPARQL-fråga per 20 stater ger alla städer som har varit statens eller
                 föregångarens (P1365, P155) huvudstad: P36 med alla ranger och städer med P1376, med start- och sluttid,
                 läge, namn på fem språk och engelsk artikel (wikidata-huvudstader-sedan-*.json). Sedan hämtas hela artikeln
                 om varje sådan stad (wikipedia-hel__*.json), där det oftast står när staden blev huvudstad. Agenten
                 sammanställer med tools/huvudstader_lokalt.py; verktyget väljer ingen huvudstad och inget år
  --teman [FIL … | N]
                 de godkända temaurvalen. Omgång 1 (beslut 2026-12-10): byggnadsverk #2646, utbildning #2648, teknik och
                 medicin #2663, politik #2649, kulturpaketet #2651, krigare #2655 och personerna #2643. Omgång 2 (#3263,
                 2026-12-11): himlen #2641, miljöhistoria #2658, transport och kommunikation #2659, mat och grödor #2660.
                 Utan filer tas alla; med ett tal (--teman 2) bara den omgången. Ur varje
                 urvalsfil läses Wikidata-id (tredje kolumnen på numrerade tabellrader) och engelska Wikipedia-länkar.
                 Hämtar Wikidata (bitar om 40 poster: årtal med precision, koordinater, bild, namn på fem språk, artikel),
                 Wikipedia-inledningen med faktarutan och högst två P18-bilder per post i 960 px. teman.json säger vilken
                 fil som hör till vilken post. Verktyget väljer inget och skriver ingen data; agenten jämför och skriver
  --bildkandidater  kandidaterna i data/utkast/bildkandidater/ för händelser som saknar bild: de två främsta per händelse
                 (licens "trolig" före "flagga", aldrig "avvisad"). Begränsa med --region Afrika|Amerika|Asien|Europa|Oceanien och
                 --per-handelse N. Filer som redan hämtats till en annan mapp under inkommande/ hoppas över. Underlag för
                 agenten, som får se bilderna och bedöma licens och motiv; ingenting godkänns av nedladdningen
  --allmanbildning
                 bilderna till allmänbildningsquizet (#1126): hittar själv alla frågor i data/allmanbildning/*.json vars bildfil
                 (image.file) saknas och hämtar museets bild (image.url) som <fråge-id>.<ändelse>. Sedan gör
                 tools/allmanbildning_bilder.py <mappen> webp-filerna. Licensen står redan i datan; verktyget kontrollerar den inte.
                 En fråga utan bildfil visas inte på sidan
  --lander kvar|alla|SE,NO
                 källmaterialet för länderkorten i hela världen (#3205, beslut 2026-12-10): alla självständiga stater ur
                 Wikidata. kvar tar de länder som saknas i data/platser.json, alla tar alla, eller ange ISO-koder. Hämtar
                 Wikidata (huvudstäder med tid och koordinat, grundande, flaggor, vapen, regioner på första nivån), inledningen
                 av landets och historikens artikel på engelska Wikipedia och högst två flaggor och två vapen från Commons.
                 lander.json säger vilken fil som hör till vilket land. Gränserna tar tools/platser_gransar.py
  --regionkort   underlaget för regionkorten (#579, U9): verktyget räknar själv ut vilka regioner (Natural Earth admin 1) som har minst
                 --minst (standard 3) synliga händelser i data/events.json och hämtar för varje: namn på fem språk (saknas ett språk
                 används engelska, annars det lokala namnet; regionkort.json säger vilket), ISO 3166-2, typ, koordinat, grundande,
                 artikelns inledning (engelska, annars sv, de, es eller fr) och högst två flaggor och två vapen från Commons. Regionerna
                 paras med Wikidata via Natural Earths eget fält wikidataid, så det fungerar även där Wikidatas lista är en annan
                 nivå (Frankrike, Italien, Spanien: --slaihop slår ihop enheterna till regioner). Sverige hoppas över (--utom). Filer som
                 redan finns i en annan mapp under inkommande/ (lander-1, lander-2) hämtas inte igen. Natural Earth (40 MB) hämtas
                 en gång till inkommande/_cache/. Verktyget väljer ingen text och skriver ingen data; agenten bedömer
  --regioner     med --lander: även inledningen av artikeln för varje region på första nivån (delstat, provins, län)
  --jordens-historia
                 underlaget för version 8 (#3206): Paleobiology Database (CC0, licensen står i varje svar) med tidsskalan och,
                 för dinosaurier, flygödlor, fisködlor, svanödlor, mosasaurier och trilobiter, alla fynd (nutida och forntida
                 koordinater) och alla släkten. Dessutom Wikidata, Wikipedia och bilder för 19 händelser i jordens historia,
                 som --teman. jordens-historia.json anger licensen och antalet poster per fil
  --jordens-arter
                 andra steget för version 8 (#52): för de släkten som står i data/utkast/jordens-historia/urval-arter.json hämtas
                 Wikidata (läge, namn, artikel), den engelska Wikipedia-inledningen och högst två Commons-bilder per släkte, som
                 --teman. Hämtar inte om PBDB. Ett släkte utan artikel med samma namn som i PBDB står som ej hämtat

  --naturdata [skog|klimat|forr|alla]
                 naturdata för skogens historia (#3667) och klimatzoner (#55), förstudierna 2026-12-15 i docs/forstudier/.
                 skog: LandClimII (PANGAEA 937075, CC BY 4.0), pollenbaserad andel träd och öppen mark i Europa för 25
                 tidsfönster, krympt till rutans id, läge och de tre marktyperna, med medelfel och rutornas kvalitet, och
                 REVEALS för Nordamerika (Dryad, CC0). klimat: Köppen–Geiger 1901–2020 (Beck m.fl. 2023, figshare 21789074,
                 CC BY 4.0) i 0,1° och 0,5° med teckenförklaringen, utplockade ur ett arkiv på 130 MB med HTTP Range så att
                 bara cirka 1 MB hämtas. forr: BIOME 6000 (Reading, CC BY 4.0), biom ur pollen för 6 000 och 21 000 år
                 sedan. Utan värde tas alla. Det som redan finns i inkommande/<namn>/ hoppas över, och finns grenen
                 inkommande/<namn> redan på GitHub hämtas ingenting. naturdata.json anger källa, licens och det som skiljer
                 sig mellan källorna. Verktyget väljer inga steg och skriver ingen data i data/

  --allt-kvar    ETT kommando för allt som ännu väntar på en nedladdning (beslut 2026-12-10, skript för stora hämtningar): kör en
                 omgång i taget enligt ALLT_KVAR (i dag artbilder #3728, huvudstäderna som saknas #3074 och ljudklippen #2628) och dessutom varje
                 fil *.txt i data/utkast/hamta-kvar/ som en --urls-lista (filnamnet blir omgångens namn), och varje *.bildsok där (ett händelse-id per rad)
                 som en --bildsok-omgång. En omgång vars gren
                 inkommande/<namn> redan finns på GitHub hoppas över, så att det som redan är hämtat aldrig hämtas om, även i en
                 ny kopia av repot. Står ensamt (ingen --namn): till exempel
                     python3 tools/hamta_lokalt.py --allt-kvar --push
                 --torr visar bara vad som skulle köras. Hämtningen stannar inte vid första felet; en omgång som stoppas av 429
                 tas om vid nästa körning av samma kommando

Vad som hämtas för en Commons-fil:
  standard       en bild i 960 px bredd (samma storlek som bildverktyget ber om, vanligen 100–300 kB); misslyckas den hämtas
                 originalfilen i stället om den är högst --max-mb stor
  --original     originalfilen, alltid (SVG-vapen och flaggor, där en rasterbild vore fel)

Exempel (från projektets rot):
    python3 tools/hamta_lokalt.py --namn afrika-1 --lista data/utkast/bildbatch/2104-2105-ej-hamtade.txt
    python3 tools/hamta_lokalt.py --namn bilder --bildbacklogg --push
    python3 tools/hamta_lokalt.py --namn kandidater-afrika --bildkandidater --region Afrika --push
    python3 tools/hamta_lokalt.py --namn vapen --original --lista vapen.txt --push
    python3 tools/hamta_lokalt.py --namn ljud --original --lista data/utkast/ljud/hamta.txt --push   (ljudklipp, #2628)
    python3 tools/hamta_lokalt.py --namn sprak-skrift --bildsok sprak-skrift --push
    python3 tools/hamta_lokalt.py --namn artbilder-2 --artbilder --push
    python3 tools/hamta_lokalt.py --namn allmanbildning-konst --allmanbildning --push
    python3 tools/hamta_lokalt.py --namn huvudstader-3 --huvudstader data/utkast/huvudstader/omgang-3.txt --push
    python3 tools/hamta_lokalt.py --namn huvudstader-kvar --huvudstader kvar --push
    python3 tools/hamta_lokalt.py --namn huvudstader-sedan --huvudstader-sedan kvar --push
    python3 tools/hamta_lokalt.py --namn huvudstader-stader --huvudstader kvar --stader --push
    python3 tools/hamta_lokalt.py --namn huvudstader-hela --huvudstader kvar --stader --hela --push
    python3 tools/hamta_lokalt.py --namn teman-1 --teman 1 --push
    python3 tools/hamta_lokalt.py --namn teman-2 --teman 2 --push
    python3 tools/hamta_lokalt.py --namn lander-1 --lander kvar --regioner --push
    python3 tools/hamta_lokalt.py --namn regionkort-1 --regionkort --original --push
    python3 tools/hamta_lokalt.py --namn jordens-historia-1 --jordens-historia --push
    python3 tools/hamta_lokalt.py --namn jordens-historia-2 --jordens-arter --push
    python3 tools/hamta_lokalt.py --namn naturdata-1 --naturdata --push
    python3 tools/hamta_lokalt.py --allt-kvar --push

Mappen blir inkommande/<namn>/ med filerna och index.json. Kör du samma kommando igen hoppar verktyget över det som redan
är hämtat och fortsätter där det slutade (bra när Wikimedia säger åt oss att vänta). --push lägger mappen på en egen gren
(inkommande/<namn>), committar bara den mappen och pushar grenen; den rör aldrig main och går tillbaka till din gren efteråt.
"""
import argparse
import csv
import hashlib
import importlib.util
import io
import json
import os
import re
import shlex
import subprocess
import sys
import tempfile
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from datetime import date, datetime
from pathlib import Path

USER_AGENT = 'HistoriaGlobenLokalHamtning/1.0 (https://github.com/DasKrokodil/historia-globen; tools/hamta_lokalt.py)'
SCHEMA = 'historia-globen/inkommande@1'
MINIATYR_BREDD = 960
MAX_FORSOK = 3
MAX_VANTA = 120          # längsta väntan på Retry-After (sekunder) innan filen läggs åt sidan
TIMEOUT = 60             # sekunder per anrop
PAUS = 3.0               # sekunder mellan två filer (vänligt mot Wikimedia)
MAX_MB = 50              # större filer hämtas inte
STOPPA_EFTER = 3         # så många filer i rad som nekas med 429/503: stanna och be om en paus
COMMONS_FILEPATH = 'https://commons.wikimedia.org/wiki/Special:FilePath/'
TILLATNA_VARDAR = re.compile(r'(?:commons|upload)\.wikimedia\.org|(?:www|query)\.wikidata\.org|(?:[a-z]{2,3}(?:-[a-z]+)*\.)?(?:m\.)?wikipedia\.org')
SAKRA_TECKEN = re.compile(r'[^\w.\-()+,À-ɏ]+', re.UNICODE)
LJUDANDELSER = re.compile(r'\.(?:ogg|oga|opus|wav|mp3|flac)$', re.I)
LJUDTYPER = ('ogg', 'wav', 'mp3', 'flac')
ACCEPT_WEBBSIDA = 'text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8'
# Värdar som svarar 403 med en webbläsarkontroll (Cloudflare) på varje anrop från GitHubs och molnets servrar, även
# robots.txt och även med ärlig User-Agent och Accept (provat 2026-12-24, #3204). Kontrollen kringgås inte: hämta hemifrån.
STOPPAR_DATACENTER = ('teara.govt.nz', 'nzhistory.govt.nz')


class EjHamtad(Exception):
    pass


class ForStor(EjHamtad):
    pass


class Stopp(Exception):
    """Wikimedia säger åt oss att sluta för stunden: avbryt hela körningen, spara det som redan är klart."""


# ---------------------------------------------------------------- referenser och filnamn
def commons_titel(ref):
    """'File:Namn med mellanslag.jpg' ur File:Namn_med_mellanslag.jpg eller en commons-adress. None om det inte är Commons."""
    ref = ref.strip()
    m = re.match(r'^(?:https?://commons\.wikimedia\.org/wiki/)?(?:File|Fil|Bild):(.+?)(?:[#?].*)?$', ref, re.I)
    if not m:
        return None
    return 'File:' + urllib.parse.unquote(m.group(1)).replace('_', ' ').strip()


def filepath_url(titel, bredd=None):
    namn = titel.split(':', 1)[1].replace(' ', '_')
    url = COMMONS_FILEPATH + urllib.parse.quote(namn, safe='')
    return url + (f'?width={int(bredd)}' if bredd else '')


def mp3_url(titel):
    """Commons egen mp3-version av en ljudfil (#4723): samma inspelning, omkodad av Wikimedia och mycket mindre."""
    namn = titel.split(':', 1)[1].replace(' ', '_')
    namn = namn[:1].upper() + namn[1:]
    h, q = hashlib.md5(namn.encode('utf-8')).hexdigest(), urllib.parse.quote(namn, safe='')
    return f'https://upload.wikimedia.org/wikipedia/commons/transcoded/{h[0]}/{h[:2]}/{q}/{q}.mp3'


def sakert_filnamn(text):
    text = SAKRA_TECKEN.sub('_', text.strip()).strip('._') or 'fil'
    return text[:120]


def filtyp(data):
    """Filändelse efter filens första byte (inte efter vad servern påstår), eller None om det inte liknar en riktig fil."""
    if data[:3] == b'\xff\xd8\xff':
        return 'jpg'
    if data[:8] == b'\x89PNG\r\n\x1a\n':
        return 'png'
    if data[:6] in (b'GIF87a', b'GIF89a'):
        return 'gif'
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return 'webp'
    if data[:4] in (b'II*\x00', b'MM\x00*'):
        return 'tif'
    if data[:5] == b'%PDF-':
        return 'pdf'
    # Ljud (#2407, #2628): ogg (Vorbis och Opus), mp3, wav (Lingua Libre) och flac. Hämtas med --original och en --lista
    if data[:4] == b'OggS':
        return 'ogg'
    if data[:4] == b'RIFF' and data[8:12] == b'WAVE':
        return 'wav'
    if data[:4] == b'fLaC':
        return 'flac'
    if data[:3] == b'ID3' or (len(data) > 2 and data[0] == 0xFF and data[1] & 0xE0 == 0xE0 and data[1] & 0x06 != 0):
        return 'mp3'
    if data[:4] == b'PK\x03\x04':
        return 'zip'  # datafiler som Gazetteers platsnamn (#3735); packas inte upp här
    huvud = data[:2000].lstrip(b'\xef\xbb\xbf \t\r\n').lower()
    if (huvud.startswith(b'<?xml') or huvud.startswith(b'<svg') or huvud.startswith(b'<!--')) and b'<svg' in data[:20000].lower():
        return 'svg'
    return None


def ar_webbsida(post):
    """Listan ber om en webbsida (#3204): filnamnet slutar på .html eller .htm."""
    return bool(re.search(r'\.html?$', post.get('filnamn') or '', re.I))


def htmltyp(data):
    """'html' för en riktig webbsida, None för annat och för en webbläsarkontroll ("Just a moment...")."""
    huvud = data[:5000].lstrip(b'\xef\xbb\xbf \t\r\n').lower()
    if not re.match(rb'(?:<\?xml[^>]*>\s*)?(?:<!--.*?-->\s*)*<(?:!doctype html|html)', huvud, re.S):
        return None
    return None if b'<title>just a moment' in huvud or b'challenges.cloudflare.com' in huvud else 'html'


def jsontyp(data):
    """'json' om svaret är ett JSON-objekt utan fel från tjänsten (Wikipedias API svarar 200 med {"error": …}), annars None."""
    try:
        d = json.loads(data.decode('utf-8'))
    except (UnicodeDecodeError, ValueError):
        return None
    return 'json' if isinstance(d, dict) and 'error' not in d else None


# ---------------------------------------------------------------- nätet
def tillaten_adress(url):
    """Sant bara för en https-adress hos Wikimedia Commons, Wikidata eller Wikipedia, utan användarnamn, port eller
    konstiga tecken. Används för adresser som skrivs in i arbetsflödet "Hämta allt kvar" (#4498)."""
    if not url.isascii() or any(c <= ' ' or c in '\\\x7f' for c in url) or not url.startswith('https://'):
        return False
    try:
        netloc = urllib.parse.urlsplit(url).netloc
    except ValueError:
        return False
    return bool(TILLATNA_VARDAR.fullmatch(netloc.lower()))


class _BaraTillatnaOmdirigeringar(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not tillaten_adress(newurl):
            return None  # omdirigeringen följs inte: svaret blir ett HTTP-fel och filen hämtas inte
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def wikimedia_transport(url, headers, timeout, max_bytes):
    """Som urllib_transport, men en omdirigering till en annan värd än de tillåtna följs inte."""
    return urllib_transport(url, headers, timeout, max_bytes,
                            oppna=urllib.request.build_opener(_BaraTillatnaOmdirigeringar).open)


def urllib_transport(url, headers, timeout, max_bytes, oppna=None):
    """(status, huvud med små bokstäver, kropp). Omdirigeringar följs. Nätfel kastas som OSError."""
    req = urllib.request.Request(url, headers=headers)
    try:
        with (oppna or urllib.request.urlopen)(req, timeout=timeout) as r:
            return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read(max_bytes + 1)
    except urllib.error.HTTPError as e:
        return e.code, {k.lower(): v for k, v in (e.headers or {}).items()}, b''


def retry_after(varde):
    if varde is None:
        return None
    varde = str(varde).strip()
    return int(varde) if re.fullmatch(r'\d+', varde) else None


class Hamtare:
    def __init__(self, transport=urllib_transport, sleep=time.sleep, max_vanta=MAX_VANTA, max_mb=MAX_MB, forsok=MAX_FORSOK,
                 timeout=TIMEOUT, logg=print):
        self.transport, self.sleep, self.max_vanta, self.max_mb, self.forsok = transport, sleep, max_vanta, max_mb, forsok
        self.timeout, self.logg = timeout, logg
        self.nekade_i_rad = 0

    def hamta(self, url, intervall=None, med_huvud=False, accept=None):
        """Kroppen (bytes). Kastar EjHamtad vid slutgiltigt fel och Stopp när Wikimedia nekar flera filer i rad.
        intervall=(start, slut) ber om en del av filen (HTTP Range, svaret 206; #3667); med_huvud ger (kropp, huvud)."""
        headers = {'User-Agent': USER_AGENT, 'Accept-Encoding': 'identity'}
        if accept:
            headers['Accept'] = accept
        if intervall:
            headers['Range'] = f'bytes={intervall[0]}-{intervall[1]}'
        tak = self.max_mb * 1_000_000
        fel = 'inget svar'
        for n in range(1, self.forsok + 1):
            vanta = None
            try:
                status, huvud, kropp = self.transport(url, headers, self.timeout, tak)
            except (OSError, TimeoutError) as e:
                status, huvud, kropp = None, {}, b''
                fel = f'nätfel ({type(e).__name__})'
            else:
                if status == 200 or (intervall and status == 206):
                    if len(kropp) > tak:
                        langd = retry_after(huvud.get('content-length'))  # samma form: ett heltal
                        raise ForStor(f'filen är större än {self.max_mb} MB' + (f' ({langd / 1_000_000:.0f} MB)' if langd else ''))
                    self.nekade_i_rad = 0
                    return (kropp, huvud) if med_huvud else kropp
                fel = f'HTTP {status}'
                if status not in (429, 503) and status < 500:
                    self.nekade_i_rad = 0
                    if huvud.get('cf-mitigated') == 'challenge':
                        fel += ' (webbläsarkontroll: sidan stoppar automatiska hämtningar)'
                    raise EjHamtad(fel)  # 404 och liknande: ingen mening att försöka igen
                vanta = retry_after(huvud.get('retry-after'))
            if n == self.forsok:
                break
            if vanta is None:
                vanta = 2 ** n * 2
            if vanta > self.max_vanta:
                break
            self.logg(f'    {fel}: väntar {vanta} s och försöker igen ({n}/{self.forsok - 1})')
            self.sleep(vanta)
        if fel in ('HTTP 429', 'HTTP 503'):
            self.nekade_i_rad += 1
            if self.nekade_i_rad >= STOPPA_EFTER:
                raise Stopp(f'{fel}: {self.nekade_i_rad} nekade anrop i rad')
        raise EjHamtad(f'{fel} efter {n} försök')


# ---------------------------------------------------------------- indata
def las_lista(fil):
    """[(referens, id eller None, passa-in)] ur en --lista-fil."""
    poster = []
    for rad in Path(fil).read_text(encoding='utf-8').splitlines():
        rad = rad.strip()
        if not rad or rad.startswith('#'):
            continue
        d = [x.strip() for x in rad.split('\t')]
        poster.append({'ref': d[0], 'id': d[1] if len(d) > 1 and d[1] else None, 'passa': len(d) > 2 and d[2] == 'passa-in',
                       'filnamn': None})
    return poster


def las_urls(fil):
    poster = []
    for rad in Path(fil).read_text(encoding='utf-8').splitlines():
        rad = rad.strip()
        if not rad or rad.startswith('#'):
            continue
        d = [x.strip() for x in rad.split('\t')]
        post = {'ref': d[0], 'id': None, 'passa': False, 'filnamn': d[1] if len(d) > 1 and d[1] else None}
        if ar_api_fraga(d[0]):
            post['typ'] = 'json'  # licensuppgifter och liknande (#4666): svaret är JSON, inte en fil
        poster.append(post)
    return poster


def ar_api_fraga(url):
    """True för en https-fråga till en Wikimedia-tjänsts api.php med format=json."""
    u = urllib.parse.urlsplit(url)
    return (u.scheme == 'https' and bool(TILLATNA_VARDAR.fullmatch(u.hostname or '')) and u.path == '/w/api.php'
            and urllib.parse.parse_qs(u.query).get('format') == ['json'])


def bildbacklogg(rot=None):
    """Poster ur data/utkast/bildbatch/*-ej-hamtade.txt och godkända rader i *-lista.txt vars händelse saknar images/events/<id>.webp."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    mapp = rot / 'data' / 'utkast' / 'bildbatch'
    poster, sedda = [], set()
    for fil in sorted(mapp.glob('*-ej-hamtade.txt')) + sorted(mapp.glob('*-lista.txt')):
        for p in las_lista(fil):
            if p['id'] is None or p['ref'] in sedda or (rot / 'images' / 'events' / f'{p["id"]}.webp').exists():
                continue
            sedda.add(p['ref'])
            poster.append(p)
    return poster


def allmanbildning(rot=None):
    """Poster för frågorna i data/allmanbildning/*.json vars bildfil (image.file) saknas (#1126); filnamnet blir frågans id."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    poster = []
    for fil in sorted((rot / 'data' / 'allmanbildning').glob('*.json')):
        for q in json.loads(fil.read_text(encoding='utf-8')).get('questions', []):
            bild = q.get('image') or {}
            if bild.get('url') and bild.get('file') and not (rot / bild['file']).is_file():
                poster.append({'ref': bild['url'], 'id': q['id'], 'passa': False, 'filnamn': q['id']})
    return poster


def redan_hamtade(foralder):
    """Referenser som redan finns som 'ok' i något index.json direkt under foralder (inkommande/<namn>/)."""
    ref = set()
    for f in Path(foralder).glob('*/index.json'):
        try:
            d = json.loads(f.read_text(encoding='utf-8'))
        except (OSError, ValueError):
            continue
        ref.update(x['ref'] for x in d.get('filer', []) if x.get('status') == 'ok' and (f.parent / x.get('fil', '')).is_file())
    return ref


def bildkandidater(rot=None, region=None, per_handelse=2, hoppa_over=(), ids=None):
    """Poster ur data/utkast/bildkandidater/*.json för händelser som saknar images/events/<id>.webp.
    Högst per_handelse kandidater per händelse: licens 'trolig' före 'flagga' (aldrig 'avvisad'), bredare bilder före smala,
    i filens ordning i övrigt. Samma fil till flera händelser hämtas en gång. Med ids bara de händelserna."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    poster, sedda = [], set(hoppa_over)
    klara_id = set()
    for fil in sorted((rot / 'data' / 'utkast' / 'bildkandidater').glob('*.json')):
        d = json.loads(fil.read_text(encoding='utf-8'))
        for h in d.get('handelser', []):
            if h['id'] in klara_id or (rot / 'images' / 'events' / f'{h["id"]}.webp').exists():
                continue
            if ids is not None and h['id'] not in ids:
                continue
            if region and h.get('varldsdel', '').lower() != region.lower():
                continue
            ok = [c for c in h.get('kandidater', []) if c.get('licensstatus') in ('trolig', 'flagga')]
            ok.sort(key=lambda c: (c['licensstatus'] != 'trolig', bool(c.get('smal'))))
            valda = [c for c in ok if c['fil'] not in sedda][:per_handelse]
            for c in valda:
                sedda.add(c['fil'])
                poster.append({'ref': c['fil'], 'id': h['id'], 'passa': False, 'filnamn': None})
            if valda:
                klara_id.add(h['id'])
    return poster


# ---------------------------------------------------------------- bilder till händelser med 3D-figur (#5334)
FIGURBILDER_ETIKETT = 'figurer'


def figurhandelser(rot=None):
    """Id:n på händelser som har en 3D-figur (fältet figure) men saknar riktig bild (ingen image, eller en platshållare), i tidsordning.
    Draft-händelser tas inte med, som i tools/bildkandidater.valj."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    bk = bildkandidater_modul()
    kvar = [e for e in bk.las_handelser(rot / 'data' / 'handelser') if e.get('figure')]
    return [e['id'] for e in bk.valj(kvar)]


PERSONBILDER_ETIKETT = 'personer'


def personhandelser(rot=None):
    """Id:n på synliga personhändelser (kind person) som saknar riktig bild (ingen image, eller en platshållare), i tidsordning (#5361).
    Draft-händelser tas inte med, som i tools/bildkandidater.valj."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    bk = bildkandidater_modul()
    kvar = [e for e in bk.las_handelser(rot / 'data' / 'handelser') if e.get('kind') == 'person']
    return [e['id'] for e in bk.valj(kvar)]


def refs_pa_grenar(rot=None, logg=print):
    """Referenserna som redan är hämtade och ligger på grenarna origin/inkommande/* (varningen 2026-12-14: på en ren kopia ser skriptet
    bara mappar på din egen dator). Hämtar bara index.json per gren (fetch utan filinnehåll). Utan nät eller git: tom mängd och en varning."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    try:
        grenar = [r.split('\t')[1][len('refs/heads/'):] for r in git(['ls-remote', '--heads', 'origin', 'inkommande/*'], rot).splitlines()]
        if not grenar:
            return set()
        git(['fetch', '--quiet', '--filter=blob:none', 'origin', '+refs/heads/inkommande/*:refs/remotes/origin/inkommande/*'], rot)
    except (RuntimeError, OSError, IndexError) as e:
        logg(f'VARNING: kunde inte läsa grenarna inkommande/* på GitHub ({e}); redan hämtade filer på dem hoppas inte över.')
        return set()
    ref = set()
    for gren in grenar:
        try:
            d = json.loads(git(['show', f'origin/{gren}:{gren}/index.json'], rot))
        except (RuntimeError, OSError, ValueError):
            continue
        ref.update(x['ref'] for x in d.get('filer', []) if x.get('status') == 'ok')
    return ref


# ---------------------------------------------------------------- bilder ur händelsens Wikipedia-artikel (#5334)
WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php'
ARTIKEL_MAX = 4  # artikelns huvudbild och de första ytterligare bilderna: fler än så är sällan händelsens eget motiv
ARTIKEL_BILDTYPER = ('.jpg', '.jpeg', '.png', '.tif', '.tiff', '.webp')
# Filer som nästan aldrig visar händelsen: flaggor, ikoner, loggor, kartor, vapen, underskrifter
ARTIKEL_BORT = re.compile(r'(?i)\b(flag|icon|logo|symbol|map|locator|location|coat of arms|signature|stub|ambox|commons|wiki|wikidata|'
                          r'question|edit|portal|pictogram|button|blank)\b')


def artikel_filer(klient, titel, max_filer=ARTIKEL_MAX):
    """Commons-filnamn (File:…) för en artikel på engelska Wikipedia: huvudbilden först (pageimages), sedan artikelns övriga
    bilder i ordning, utan SVG, GIF, flaggor, ikoner och kartor. Tom lista om artikeln saknas."""
    bk = bildkandidater_modul()
    svar = klient.hamta(WIKIPEDIA_API, {'action': 'query', 'titles': titel, 'redirects': 1, 'prop': 'pageimages|images',
                                        'piprop': 'name', 'imlimit': 'max'})
    sida = (bk.sidor(svar) or [{}])[0]
    if sida.get('missing'):
        return []
    filer = []
    if sida.get('pageimage'):
        filer.append('File:' + sida['pageimage'].replace('_', ' '))
    for i in sida.get('images') or []:
        t = i.get('title', '')
        if t.lower().endswith(ARTIKEL_BILDTYPER) and not ARTIKEL_BORT.search(t[len('File:'):]):
            filer.append(t)
    return [f for f in dict.fromkeys(filer) if f.lower().endswith(ARTIKEL_BILDTYPER)][:max_filer]


def artikel_titlar(klient, handelser, logg=print):
    """{id: (artikeltitel, hur)} för händelserna. Har händelsen ett Wikidata-id används postens engelska Wikipedia-sida (hur
    'wikidata'); annars sökning på engelska Wikipedia efter titeln, första träffen (hur 'sokning'). En händelse vars anrop stoppades
    ingår inte i svaret och söks om nästa gång; en utan artikel får titeln None."""
    bk = bildkandidater_modul()
    ut = {}
    med_id = [e for e in handelser if e.get('wikidata')]
    for grupp in bk.i_batchar(med_id):
        try:
            svar = klient.hamta(bk.WIKIDATA_API, {'action': 'wbgetentities', 'ids': '|'.join(e['wikidata'] for e in grupp),
                                                   'props': 'sitelinks', 'sitefilter': 'enwiki'})
        except bk.Hamtningsfel as ex:
            logg(f'  Wikidata stoppade artikelsökningen för {len(grupp)} händelser ({ex}); de söks om nästa gång')
            continue
        for e in grupp:
            ent = (svar.get('entities') or {}).get(e['wikidata']) or {}
            titel = ((ent.get('sitelinks') or {}).get('enwiki') or {}).get('title')
            if titel:
                ut[e['id']] = (titel, 'wikidata')
    for e in handelser:
        if e['id'] in ut:
            continue
        text = bk.kort_text(e)
        if not text:
            ut[e['id']] = (None, 'sokning')
            continue
        try:
            svar = klient.hamta(WIKIPEDIA_API, {'action': 'query', 'list': 'search', 'srsearch': text, 'srlimit': 1, 'srnamespace': 0})
        except bk.Hamtningsfel as ex:
            logg(f'  artikelsökning för {e["id"]} gav inget svar ({ex}); söks om nästa gång')
            continue
        traffar = (svar.get('query') or {}).get('search') or []
        ut[e['id']] = (traffar[0]['title'] if traffar else None, 'sokning')
    return ut


def artikelbilder_sok(handelser, rot=None, klient=None, logg=print, om=False, idag=None):
    """Lägger bilderna ur händelsens Wikipedia-artikel till kandidaterna i data/utkast/bildkandidater/ (kalla wikipedia-artikel,
    eller wikipedia-sokt-artikel när artikeln hittades med en sökning på titeln och därför kan vara fel). Samma licensklassning som
    för övriga kandidater; filer som inte finns på Commons (egna uppladdningar på Wikipedia) tas inte med. Händelser som redan har
    artikel_sokt i sin post söks inte om utan om=True. Returnerar {id: antal nya kandidater}. Väljer ingen bild och kontrollerar
    inte motivet: artikeln kan handla om något annat än händelsen, så agenten ser efter (artikeln står i postens artikel_sokt)."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    bk = bildkandidater_modul()
    klient = klient or bk.Klient(cache_dir=bk.cache_katalog(), log=logg)
    idag = idag or date.today().isoformat()
    mapp = rot / 'data' / 'utkast' / 'bildkandidater'
    redan = bk.las_mapp(mapp)
    atgard = [e for e in handelser if om or 'artikel_sokt' not in redan.get(e['id'], {})]
    logg(f'{len(atgard)} av {len(handelser)} händelser söks i sin Wikipedia-artikel.')
    nya = {}
    for bit in bk.i_batchar(atgard, bk.SPARA_VAR):
        poster = {}
        befintliga = bk.las_mapp(mapp)
        titlar = artikel_titlar(klient, bit, logg)
        for e in bit:
            if e['id'] not in titlar:
                continue  # stoppad: söks om
            titel, hur = titlar[e['id']]
            post = befintliga.get(e['id'])
            if post is None:
                varldsdel, period = bk.del_av(e)
                post = {'id': e['id'], 'titel': (e.get('title') or {}).get('sv'), 'plats': (e.get('place') or {}).get('sv'),
                        'start': e['start'], 'varldsdel': varldsdel, 'period': period, 'hamtad': idag, 'review': e.get('review'),
                        'wikidata': e.get('wikidata'), 'kandidater': []}
            kalla = 'wikipedia-artikel' if hur == 'wikidata' else 'wikipedia-sokt-artikel'
            lagt = 0
            try:
                filer = artikel_filer(klient, titel) if titel else []
                kand, _ = bk.commons_info(klient, filer, {f: kalla for f in filer}) if filer else ({}, {})
            except bk.Hamtningsfel as ex:
                logg(f'  artikeln {titel} för {e["id"]} gav inget svar ({ex}); söks om nästa gång')
                continue
            sedda = {k['fil'] for k in post['kandidater']}
            for f in filer:
                if f in kand and kand[f]['fil'] not in sedda:
                    post['kandidater'].append(kand[f])
                    sedda.add(kand[f]['fil'])
                    lagt += 1
            post['artikel_sokt'] = {'datum': idag, 'artikel': titel, 'hur': 'Wikidata-postens engelska Wikipedia-sida' if hur == 'wikidata'
                                    else 'första träffen på engelska Wikipedia vid sökning på titeln (kan vara fel artikel)',
                                    'nya_kandidater': lagt}
            poster[e['id']] = post
            nya[e['id']] = lagt
        if poster:
            bk.skriv(mapp, poster, 'artikelbilder')
    return nya


# ---------------------------------------------------------------- licenskontroll av valda bilder i arbetsflödet (#5334)
LICENSKONTROLL_MAPP = 'data/utkast/hamta-kvar'
LICENSKONTROLL_FIL = 'licens.json'


def licenskontroll_lista(namn, rot=None):
    """Sökvägen till data/utkast/hamta-kvar/<namn>.licens: en rad per bild, `File:Namn.jpg<TAB>händelse-id` (formatet för bild_hamta.py --lista).
    ValueError om namnet är ogiltigt eller filen saknas."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    if not INDATA_NAMN.fullmatch(namn or '') or sakert_filnamn(namn) != namn:
        raise ValueError(f'ogiltigt listnamn {str(namn)[:60]!r}: små bokstäver, siffror, - och _')
    fil = rot / LICENSKONTROLL_MAPP / f'{namn}.licens'
    if not fil.is_file():
        raise ValueError(f'listan {LICENSKONTROLL_MAPP}/{namn}.licens finns inte i repot')
    return fil


def licenskontroll_kor(lista, kor_hamta=None, tidstak=600, max_vanta=300):
    """Kör tools/bild_hamta.py --dry-run --json på listan (bara metadata och licens, ingen bild hämtas, ingen Pillow behövs) och
    returnerar listan av resultat. kor_hamta(argv) -> text är en krok för prov."""
    argv = ['--lista', str(lista), '--dry-run', '--json', '--tidstak', str(tidstak), '--max-vanta', str(max_vanta)]
    if kor_hamta is None:
        def kor_hamta(argv):
            r = subprocess.run([sys.executable, str(Path(__file__).resolve().parent / 'bild_hamta.py'), *argv],
                               capture_output=True, text=True, check=False)
            if not r.stdout.strip():
                raise RuntimeError(f'bild_hamta.py gav inget svar: {r.stderr.strip()[-300:]}')
            return r.stdout
    return json.loads(kor_hamta(argv))


def licenskontroll(lista, mapp, kor_hamta=None, logg=print, idag=None):
    """Skriver mapp/licens.json med resultatet av licenskontrollen och en rapport per status. Returnerar (antal klara, antal ej hämtade).
    Verktyget väljer ingen bild och bedömer inte motivet; en agent läser filen och läser in bilderna."""
    resultat = licenskontroll_kor(lista, kor_hamta)
    mapp = Path(mapp)
    mapp.mkdir(parents=True, exist_ok=True)
    d = {'schema': 'historia-globen/licenskontroll@1', 'datum': idag or date.today().isoformat(), 'lista': Path(lista).name,
         'anmarkning': 'Metadata och licens enligt tools/bild_hamta.py --dry-run. FÖRSLAG: motivet och bildtexten bedöms av en agent. '
                       'Status ej hämtad betyder att kontrollen stoppades (till exempel 429) och kan tas om.',
         'resultat': resultat}
    (mapp / LICENSKONTROLL_FIL).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    antal = {}
    for r in resultat:
        antal[r['status']] = antal.get(r['status'], 0) + 1
    logg(f'Licenskontroll av {len(resultat)} bilder: ' + ', '.join(f'{v} {k}' for k, v in sorted(antal.items())) + f'. Resultatet står i {mapp / LICENSKONTROLL_FIL}.')
    return antal.get('klar', 0), antal.get('ej hämtad', 0)


# ---------------------------------------------------------------- sök och hämta bilder i ett kommando (#2463–#2467)
BILDSOK_MANIFEST = 'bildsok.json'
BILDSOK_ALLA = 'alla'


_BILDKANDIDATER = None


def bildkandidater_modul():
    """tools/bildkandidater.py som modul (sökningen på Wikidata och Commons, licensklassningen och cachen). Samma modulobjekt varje
    gång, så att undantagsklassen Hamtningsfel är densamma för klienten och för den som fångar den."""
    global _BILDKANDIDATER
    if _BILDKANDIDATER is None:
        spec = importlib.util.spec_from_file_location('bildkandidater', Path(__file__).resolve().parent / 'bildkandidater.py')
        _BILDKANDIDATER = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(_BILDKANDIDATER)
    return _BILDKANDIDATER


def bildsok_handelser(val, rot=None, region=None, limit=None):
    """Händelserna som --bildsok gäller: de som saknar bild och inte är draft (tools/bildkandidater.valj), i tidsordning. Anges händelse-id uttryckligen (ID,ID)
    tas även händelser som redan har en bild med, så att en bättre bild kan sökas (#5401); 'alla' och tema ändras inte.
    val är 'alla', ett tema-id i data/teman.json eller händelse-id åtskilda med komma. ValueError för ett okänt tema eller id."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    bk = bildkandidater_modul()
    alla = bk.las_handelser(rot / 'data' / 'handelser')
    val = (val or '').strip()
    if not val:
        raise ValueError('--bildsok behöver ett tema, händelse-id eller alla')
    uttryckliga = False  # händelse-id angivna ett och ett (inte alla, inte ett tema): då tas även händelser med bild med (#5401)
    if val.lower() == BILDSOK_ALLA:
        ids = None
    else:
        teman = {t['id']: t['events'] for t in json.loads((rot / 'data' / 'teman.json').read_text(encoding='utf-8'))['themes']}
        if val in teman:
            ids = list(teman[val])
        else:
            ids = [x.strip() for x in val.split(',') if x.strip()]
            uttryckliga = True
            kanda = {e['id'] for e in alla}
            okanda = [i for i in ids if i not in kanda]
            if okanda:
                raise ValueError(f'okänt tema eller okänd händelse: {", ".join(okanda)} (teman: {", ".join(sorted(teman))})')
    if ids is not None and not ids:
        return []
    return bk.valj(alla, region=region, ids=ids, limit=limit, region_av=bk.region_funktion() if region else None, aven_med_bild=uttryckliga)


def bildsok_att_soka(handelser, rot=None, om=False):
    """Händelserna som ännu inte är sökta: de utan post i data/utkast/bildkandidater/, och de vars sökning stoppades (ej_hamtad).
    En händelse som söktes utan träff söks inte om (cachen gör det billigt, men svaret blir detsamma); --sok-om söker alla."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    bk = bildkandidater_modul()
    redan = bk.las_mapp(rot / 'data' / 'utkast' / 'bildkandidater')
    return [h for h in handelser if om or h['id'] not in redan or 'ej_hamtad' in redan[h['id']]]


def bildsok_sok(handelser, val, rot=None, klient=None, logg=print):
    """Söker kandidater på Wikidata och Commons och sparar dem i data/utkast/bildkandidater/ (bit för bit, så att ett avbrott inte
    tappar det som redan är sökt). Returnerar {id: post}."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    bk = bildkandidater_modul()
    klient = klient or bk.Klient(cache_dir=bk.cache_katalog(), log=logg)
    poster, _ = bk.kor_och_spara(handelser, klient, rot / 'data' / 'utkast' / 'bildkandidater', f'bildsok={val}', log=logg)
    return poster


# Sekunder före varje nytt varv när Commons sökmotor är överbelastad (cirrussearch-too-busy-error) eller stoppar oss
BILDSOK_OMTAG = (60, 180, 300, 600)


def bildsok_sok_alla(handelser, val, om=False, rot=None, klient=None, logg=print, sleep=time.sleep):
    """Söker händelserna och tar sedan om bara dem som stoppades, med längre och längre väntan. Returnerar id:n som ändå stoppades."""
    kvar = bildsok_att_soka(handelser, rot, om=om)
    for vanta in (0, *BILDSOK_OMTAG):
        if not kvar:
            break
        if vanta:
            logg(f'Commons sökning stoppades för {len(kvar)} händelser. Väntar {vanta} s och söker om dem.')
            sleep(vanta)
        bildsok_sok(kvar, val, rot, klient=klient, logg=logg)
        kvar = bildsok_att_soka(kvar, rot)  # bara de som stoppades (ej_hamtad)
    return [h['id'] for h in kvar]


def skriv_bildsok_manifest(mapp, val, handelser, index=None, rot=None, idag=None):
    """bildsok.json: för varje sökt händelse kandidaterna med licensklass, upphovsperson och filsida, och vilka som hämtades."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    bk = bildkandidater_modul()
    kand = bk.las_mapp(rot / 'data' / 'utkast' / 'bildkandidater')
    hamtade = {f['ref']: f.get('fil') for f in (index or {}).get('filer', []) if f.get('status') == 'ok'}
    ut = []
    for h in handelser:
        p = kand.get(h['id'], {})
        post = {'id': h['id'], 'titel': (h.get('title') or {}).get('sv'), 'start': h['start'], 'varldsdel': p.get('varldsdel'),
                'kandidater': [dict(c, hamtad_fil=hamtade.get(c['fil'])) for c in p.get('kandidater', [])]}
        for nyckel in ('ej_hamtad', 'soktext', 'anmarkningar', 'artikel_sokt'):
            if p.get(nyckel):
                post[nyckel] = p[nyckel]
        ut.append(post)
    d = {'schema': 'historia-globen/bildsok-inkommande@1', 'datum': idag or date.today().isoformat(), 'urval': val,
         'anmarkning': 'FÖRSLAG, inte beslut: licens och motiv bedöms av en agent som öppnar filsidan (docs/bilder-riktiga.md). '
                       'Händelser utan kandidater eller med ej_hamtad är inte avgjorda; ingen slutsats om att en fri bild saknas.',
         'handelser': ut}
    (Path(mapp) / BILDSOK_MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return d


# ---------------------------------------------------------------- kandidater till artkortens utseendebilder (#3728, del av #1877)
ARTBILDER_MANIFEST = 'artbilder.json'
# Söktexterna per art. Bara sökord: verktyget väljer ingen bild och påstår inget om arten. Ordningen är träffarnas rangordning.
# Tidig sapiens och LB1 fick bilder i #4580 och söks inte mer. Första omgångarnas texter gav fel motiv för neandertalare (affisch,
# grind, björn) och stoppades för Harbin; därför söks namngivna skallar (fossilfoto) före ansikten.
ARTBILDER_SOK = (
    ('neandertalare', ('La Ferrassie 1 skull Neanderthal', 'La Chapelle-aux-Saints skull Neanderthal', 'Gibraltar 1 Neanderthal skull',
                       'Homo neanderthalensis cranium', 'Neanderthal facial approximation', 'Homo neanderthalensis facial approximation grey')),
    ('harbin', ('Homo longi', 'Harbin cranium', 'Homo longi facial approximation', 'Dragon Man skull Harbin')),
    # De arter som fortfarande saknar bild i data/arter.json (#5361). Fossilfoto och märkta rekonstruktioner, inget annat.
    ('denisovaner', ('Denisovan', 'Denisova Cave', 'Xiahe mandible', 'Denisovan reconstruction')),
    ('homo-erectus', ('Homo erectus skull', 'Turkana Boy skeleton', 'Peking Man skull Homo erectus', 'Homo erectus facial reconstruction')),
    ('homo-luzonensis', ('Homo luzonensis', 'Callao Cave', 'Callao Man')),
    ('homo-naledi', ('Homo naledi skull', 'Homo naledi', 'Rising Star Cave Homo naledi', 'Homo naledi reconstruction')),
    ('arkaisk-manniska', ('Homo heidelbergensis skull Kabwe', 'Broken Hill skull Kabwe', 'Homo heidelbergensis reconstruction', 'Petralona skull')),
)
ARTBILDER_PER_ART = 6


def artbilder_sok(klient=None, logg=print, sok=ARTBILDER_SOK):
    """Söker Commons efter varje arts söktexter. Returnerar {art: [kandidat, …]} utan dubbletter, i träffordning.
    En söktext som stoppas (429, nätfel) hoppas över och noteras i kandidatlistans 'ej_sokt' (tas om vid nästa körning)."""
    bk = bildkandidater_modul()
    klient = klient or bk.Klient(cache_dir=bk.cache_katalog(), log=logg)
    ut = {}
    for art, texter in sok:
        funna, ej = [], []
        for text in texter:
            try:
                for k in bk.commons_sok(klient, {}, text, 'artbilder'):
                    k['soktext'] = text
                    if k['fil'] not in {f['fil'] for f in funna}:
                        funna.append(k)
            except bk.Hamtningsfel as e:
                ej.append(f'{text}: {e}')
                logg(f'  {art}: sökningen "{text}" stoppades ({e})')
        ut[art] = {'kandidater': funna, 'ej_sokt': ej}
    return ut


def artbilder_hoppa_over(foralder, namn, grenrefs=None):
    """Referenser som artbilder inte ska hämta igen: filer i andra mappar under inkommande/ (redan_hamtade_filer är en dict) och
    filer på grenarna inkommande/* (refs_pa_grenar är en mängd). Båda ger en mängd (#5361: dict | set kraschade körningen)."""
    return set(redan_hamtade_filer(foralder, utom=namn)) | set(refs_pa_grenar() if grenrefs is None else grenrefs)


def artbilder_poster(sokning, per_art=ARTBILDER_PER_ART, hoppa_over=()):
    """Poster att hämta: högst per_art per art, inte avvisade licenser, bredare före smala, annars i träffordning."""
    poster, sedda = [], set(hoppa_over)
    for art, d in sokning.items():
        ok = [c for c in d['kandidater'] if c.get('licensstatus') in ('trolig', 'flagga')]
        ok.sort(key=lambda c: (c['licensstatus'] != 'trolig', bool(c.get('smal'))))
        for c in [c for c in ok if c['fil'] not in sedda][:per_art]:
            sedda.add(c['fil'])
            poster.append({'ref': c['fil'], 'id': art, 'passa': False, 'filnamn': None})
    return poster


def skriv_artbilder_manifest(mapp, sokning, index=None, idag=None):
    """artbilder.json: per art kandidaterna med licensklass, upphovsperson, kredit, beskrivning och filsida, och vilka som hämtades."""
    hamtade = {f['ref']: f.get('fil') for f in (index or {}).get('filer', []) if f.get('status') == 'ok'}
    arter = [{'id': art, 'ej_sokt': d['ej_sokt'],
              'kandidater': [dict(c, hamtad_fil=hamtade.get(c['fil'])) for c in d['kandidater']]}
             for art, d in sokning.items()]
    d = {'schema': 'historia-globen/artbilder-inkommande@1', 'datum': idag or date.today().isoformat(),
         'anmarkning': 'FÖRSLAG, inte beslut. En bild kan bara användas om skulptörens eller illustratörens rätt är klarlagd (uppladdad av '
                       'upphovspersonen, VRTS-bekräftelse som namnger och täcker verket, eller fritt av ålder) och om motivet är en öppen, '
                       'grå, omålad approximation; fotografens licens räcker inte. En agent öppnar filsidan och bedömer (docs/bilder-riktiga.md); '
                       '"ej_sokt" betyder att en sökning stoppades, inte att en fri bild saknas.',
         'arter': arter}
    (Path(mapp) / ARTBILDER_MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return d


# ---------------------------------------------------------------- huvudstäder (#3181)
WIKIDATA_SPARQL = 'https://query.wikidata.org/sparql'
WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php'
SPRAK = ('sv', 'en', 'de', 'es', 'fr')
SPARQL_FIL = 'wikidata-huvudstader'
MANIFEST = 'huvudstader.json'
SPARQL_BIT = 40          # så många riken per SPARQL-fråga; fler delas i flera frågor (wikidata-huvudstader-1, -2 …), så att ingen fråga blir för lång
KVAR = 'kvar'            # --huvudstader kvar: alla riken som ännu saknar huvudstad
ID_FIL = 'wikipedia-id'  # #3303: Wikipedias API slår upp Wikidata-id för titlar (riken utan wd-källa)
ID_BIT = 50              # så många titlar tar Wikipedias API i en fråga
KANDIDAT_FIL = 'wikidata-kandidater'
STADER_ID_FIL = 'wikipedia-stader'  # #3384: Wikidata-id för städerna som faktarutornas huvudstadsfält länkar till
STADER_FIL = 'wikidata-stader'      # #3384: städernas läge, namn och artikel
STADER_BIT = 100                    # så många städer per SPARQL-fråga
STADSFALT = ('capital', 'capital_exile', 'seat')
EXTRA_TITLAR = Path('data') / 'utkast' / 'huvudstader' / 'extra-titlar.txt'
UTAN_HUVUDSTAD = Path('data') / 'utkast' / 'huvudstader' / 'utan-huvudstad.txt'
EXTRA_STADER = Path('data') / 'utkast' / 'huvudstader' / 'extra-stader.txt'  # #3433: id<TAB>stadens engelska artikel


def kvar_rikesid(rot=None):
    """Alla riken i data/empires/index.json som ännu saknar huvudstad, i filens ordning: grupper utan capitals, utan capitalPoint
    (stat utan känd gräns, har sin huvudstad där), utan capitalUnknown (flera städer utan år, #3429) och utan areaKind (områden som inte är stater får ingen huvudstad)."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    grupper = json.loads((rot / 'data' / 'empires' / 'index.json').read_text(encoding='utf-8'))['groups']
    utan = utan_huvudstad(rot)  # #3384: riken som inte ska ha någon huvudstad (beslut 2026-12-11)
    return [g['id'] for g in grupper if not g.get('capitals') and not g.get('capitalPoint') and not g.get('areaKind')
            and not g.get('capitalUnknown') and g['id'] not in utan]


def _id_rader(fil):
    """[(id, resten)] ur en fil med id<TAB>värde per rad; # inleder en kommentar. En fil som saknas ger en tom lista."""
    if not fil.is_file():
        return []
    ut = []
    for rad in fil.read_text(encoding='utf-8').splitlines():
        rad = rad.split('#', 1)[0].rstrip()
        if rad.strip():
            i, _, rest = rad.partition('\t')
            ut.append((i.strip(), rest.strip()))
    return ut


def utan_huvudstad(rot=None):
    """Riken som inte får någon huvudstadsmarkering (#3384): ids i data/utkast/huvudstader/utan-huvudstad.txt (id<TAB>skäl)."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    return {i for i, _ in _id_rader(rot / UTAN_HUVUDSTAD)}


def extra_titlar(rot=None):
    """{id: [titlar]}: engelska Wikipedia-artiklar som läggs till rikets källor i hämtningen (#3384), ur
    data/utkast/huvudstader/extra-titlar.txt (id<TAB>titel, en rad per titel). För riken vars källor pekar på fel artikel."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    ut = {}
    for i, t in _id_rader(rot / EXTRA_TITLAR):
        if t and t not in ut.setdefault(i, []):
            ut[i].append(t)
    return ut


def extra_stader(rot=None):
    """{id: [titlar]}: städer som rikets källor nämner utan länk (#3433), ur data/utkast/huvudstader/extra-stader.txt
    (id<TAB>stadens engelska artikel, en rad per stad). Läget hämtas med --stader och hela artikeln med --hela."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    ut = {}
    for i, t in _id_rader(rot / EXTRA_STADER):
        if t and t not in ut.setdefault(i, []):
            ut[i].append(t)
    return ut


def las_rikesid(varden, rot=None):
    """Rikenas id ur --huvudstader: kommaseparerade id eller filer med ett id per rad (# är kommentar), eller ordet kvar för alla
    riken som ännu saknar huvudstad (kvar_rikesid). Ordningen behålls."""
    ids = []
    for v in varden:
        rader = (kvar_rikesid(rot) if v.strip() == KVAR else
                 Path(v).read_text(encoding='utf-8').splitlines() if Path(v).is_file() else v.split(','))
        for r in rader:
            r = r.split('#', 1)[0].strip()
            if r and r not in ids:
                ids.append(r)
    return ids


def rike_kallor(ids, rot=None):
    """[{id, namn, from, to, qid, wikipedia: [titlar]}] ur data/empires/index.json och data/sources.json.
    qid är den första wd-källan i rikets faktaruta (facts.sources), titlarna de engelska Wikipedia-källorna. Kastar ValueError
    för ett id som inte finns."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    grupper = {g['id']: g for g in json.loads((rot / 'data' / 'empires' / 'index.json').read_text(encoding='utf-8'))['groups']}
    kallor = {k['id']: k for k in json.loads((rot / 'data' / 'sources.json').read_text(encoding='utf-8'))['sources']}
    extra, stader = extra_titlar(rot), extra_stader(rot)
    ut = []
    for i in ids:
        g = grupper.get(i)
        if g is None:
            raise ValueError(f'riket {i} finns inte i data/empires/index.json')
        qid, titlar = None, []
        for k in (g.get('facts') or {}).get('sources', []):
            url = kallor.get(k, {}).get('url', '')
            m = re.match(r'https://www\.wikidata\.org/wiki/(Q\d+)$', url)
            if m and k.startswith('wd-') and qid is None:
                qid = m.group(1)
            m = re.match(r'https://en\.wikipedia\.org/wiki/([^#?]+)$', url)
            if m:
                t = urllib.parse.unquote(m.group(1)).replace('_', ' ')
                if t not in titlar:
                    titlar.append(t)
        titlar += [t for t in extra.get(i, []) if t not in titlar]
        namn_en = []
        for n in [g.get('name')] + [p.get('name') for p in g.get('polities') or []]:
            n = (n or {}).get('en') if isinstance(n, dict) else None
            if n and n not in namn_en:
                namn_en.append(n)
        ut.append({'id': i, 'namn': (g.get('name') or {}).get('sv'), 'from': g.get('from'), 'to': g.get('to'), 'qid': qid,
                   'wikipedia': titlar, 'namnEn': namn_en, 'kandidater': [], 'extraStader': list(stader.get(i, []))})
    return ut


def id_titlar(riken):
    """Titlarna att slå upp för riken utan Wikidata-id (#3303): rikets engelska Wikipedia-källor och rikets och delarnas
    engelska namn, i den ordningen och utan dubbletter, för alla sådana riken tillsammans."""
    ut = []
    for r in riken:
        if not r['qid']:
            for t in r['wikipedia'] + r.get('namnEn', []):
                if t not in ut:
                    ut.append(t)
    return ut


def id_url(titlar):
    """Wikipedias API: Wikidata-id (pageprops wikibase_item) för upp till ID_BIT titlar, med omdirigeringar."""
    return (WIKIPEDIA_API + '?action=query&format=json&redirects=1&prop=pageprops&ppprop=wikibase_item&titles='
            + urllib.parse.quote('|'.join(titlar), safe=''))


def id_bitar(riken):
    t = id_titlar(riken)
    bitar = [t[i:i + ID_BIT] for i in range(0, len(t), ID_BIT)]
    return [(f'{ID_FIL}-{n}', b) for n, b in enumerate(bitar, 1)]


def id_poster(riken):
    """Första varvet för riken utan Wikidata-id: en fråga till Wikipedias API per ID_BIT titlar."""
    return [{'ref': id_url(b), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'} for f, b in id_bitar(riken)]


def kandidat_fraga(qids):
    """Vad kandidaten är: engelsk etikett och beskrivning, typ (P31) med engelskt namn, grundad (P571) och upplöst (P576)."""
    varden = ' '.join(f'wd:{q}' for q in qids)
    return ('SELECT ?item ?etikett ?beskrivning ?typ ?typnamn ?start ?slut WHERE { '
            f'VALUES ?item {{ {varden} }} '
            'OPTIONAL { ?item rdfs:label ?etikett FILTER(LANG(?etikett) = "en") } '
            'OPTIONAL { ?item schema:description ?beskrivning FILTER(LANG(?beskrivning) = "en") } '
            'OPTIONAL { ?item wdt:P31 ?typ. OPTIONAL { ?typ rdfs:label ?typnamn FILTER(LANG(?typnamn) = "en") } } '
            'OPTIONAL { ?item wdt:P571 ?start } OPTIONAL { ?item wdt:P576 ?slut } }')


def kandidat_qids(riken):
    ut = []
    for r in riken:
        for k in r.get('kandidater', []):
            if k['qid'] not in ut:
                ut.append(k['qid'])
    return ut


def kandidat_bitar(riken):
    q = kandidat_qids(riken)
    bitar = [q[i:i + SPARQL_BIT] for i in range(0, len(q), SPARQL_BIT)]
    return [(f'{KANDIDAT_FIL}-{n}', b) for n, b in enumerate(bitar, 1)]


def kandidater_fran_id(mapp, riken):
    """Läser svaren från Wikipedias API (id_poster) och ger varje rike utan Wikidata-id sina kandidater
    [{titel, artikel, qid, kalla}] (kalla: 'källa' för rikets Wikipedia-källor, 'namn' för de engelska namnen), en per qid.
    Artiklar som inte redan finns bland rikets källor läggs till i rikets lista, så att faktarutan hämtas. Returnerar nya
    poster: kandidaternas artiklar och en SPARQL-fråga om kandidaterna per SPARQL_BIT id. Verktyget väljer ingen kandidat."""
    karta = {}  # sökt titel -> (artikelns titel, qid)
    for namn, titlar in id_bitar(riken):
        f = Path(mapp) / (namn + '.json')
        if not f.exists():
            continue
        q = json.loads(f.read_text(encoding='utf-8')).get('query', {})
        steg = {}  # normaliserad titel och omdirigering: från -> till
        for n in q.get('normalized', []) + q.get('redirects', []):
            steg[n['from']] = n['to']
        sidor = {s.get('title'): s for s in (q.get('pages') or {}).values()}
        for t in titlar:
            mal, sedda = t, set()
            while mal in steg and mal not in sedda:
                sedda.add(mal)
                mal = steg[mal]
            sida = sidor.get(mal)
            if sida and (sida.get('pageprops') or {}).get('wikibase_item'):
                karta[t] = (mal, sida['pageprops']['wikibase_item'])
    alla = {t for r in riken for t in r['wikipedia']}
    nya = []
    for r in riken:
        if r['qid']:
            continue
        r['kandidater'] = []
        kallor = list(r['wikipedia'])
        for t in kallor + r.get('namnEn', []):
            if t not in karta:
                continue
            artikel, qid = karta[t]
            if any(k['qid'] == qid for k in r['kandidater']):
                continue
            r['kandidater'].append({'titel': t, 'artikel': artikel, 'qid': qid, 'kalla': 'källa' if t in kallor else 'namn'})
            if artikel not in r['wikipedia'] and t not in r['wikipedia']:
                r['wikipedia'].append(artikel)
                if artikel not in alla:
                    alla.add(artikel)
                    nya.append({'ref': wikipedia_url(artikel), 'id': r['id'], 'passa': False, 'filnamn': wikipedia_filnamn(artikel),
                                'typ': 'json'})
    nya += [{'ref': WIKIDATA_SPARQL + '?format=json&query=' + urllib.parse.quote(kandidat_fraga(b)), 'id': None, 'passa': False,
             'filnamn': f, 'typ': 'json'} for f, b in kandidat_bitar(riken)]
    return nya


def sparql_fraga(qids):
    """En fråga: rikets huvudstäder (P36) med rang, start- och slutår, städernas koordinater och namn, rikets engelska artikel."""
    varden = ' '.join(f'wd:{q}' for q in qids)
    namn = ' '.join(f'OPTIONAL {{ ?stad rdfs:label ?{l} FILTER(LANG(?{l}) = "{l}") }}' for l in SPRAK)
    return (f'SELECT ?rike ?stad ?rang ?start ?slut ?koord ?artikel {" ".join("?" + l for l in SPRAK)} WHERE {{ '
            f'VALUES ?rike {{ {varden} }} '
            f'OPTIONAL {{ ?artikel schema:about ?rike; schema:isPartOf <https://en.wikipedia.org/> }} '
            f'OPTIONAL {{ ?rike p:P36 ?st. ?st ps:P36 ?stad; wikibase:rank ?rang. '
            f'OPTIONAL {{ ?st pq:P580 ?start }} OPTIONAL {{ ?st pq:P582 ?slut }} '
            f'OPTIONAL {{ ?stad wdt:P625 ?koord }} {namn} }} }}')


def sparql_url(qids):
    return WIKIDATA_SPARQL + '?format=json&query=' + urllib.parse.quote(sparql_fraga(qids))


def wikipedia_url(titel):
    """Artikelns inledning (avsnitt 0, där faktarutan står) som wikitext, med omdirigeringar."""
    return (WIKIPEDIA_API + '?action=parse&format=json&prop=wikitext&redirects=1&section=0&page='
            + urllib.parse.quote(titel.replace(' ', '_'), safe=''))


def wikipedia_filnamn(titel):
    return 'wikipedia__' + sakert_filnamn(titel.replace('.', '_'))


def sparql_bitar(riken):
    """[(filnamn, qids)]: rikenas Wikidata-id i bitar om SPARQL_BIT. En enda bit heter wikidata-huvudstader som förut, flera
    wikidata-huvudstader-1, -2 …."""
    qids = []
    for r in riken:  # rikets eget id, eller kandidaternas (#3303)
        for q in [r['qid']] if r['qid'] else [k['qid'] for k in r.get('kandidater', [])]:
            if q not in qids:
                qids.append(q)
    bitar = [qids[i:i + SPARQL_BIT] for i in range(0, len(qids), SPARQL_BIT)]
    return [(SPARQL_FIL if len(bitar) == 1 else f'{SPARQL_FIL}-{n}', b) for n, b in enumerate(bitar, 1)]


def huvudstad_poster(riken):
    """Poster för kor(): SPARQL-frågor för rikena (en per SPARQL_BIT riken) och en Wikipedia-inledning per artikel i rikenas källor."""
    poster = [{'ref': sparql_url(b), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'} for f, b in sparql_bitar(riken)]
    sedda = set()
    for r in riken:
        for t in r['wikipedia']:
            if t not in sedda:
                sedda.add(t)
                poster.append({'ref': wikipedia_url(t), 'id': r['id'], 'passa': False, 'filnamn': wikipedia_filnamn(t), 'typ': 'json'})
    return poster


def artiklar_fran_sparql(mapp, riken):
    """Wikidatas engelska artikel för varje rike (ur det hämtade SPARQL-svaret), om den inte redan finns bland rikets källor.
    Lägger titeln i rikets lista och returnerar nya poster."""
    rader = []
    for namn, _ in sparql_bitar(riken):
        f = Path(mapp) / (namn + '.json')
        if f.exists():
            rader += json.loads(f.read_text(encoding='utf-8')).get('results', {}).get('bindings', [])
    per_qid = {}
    for b in rader:
        url = b.get('artikel', {}).get('value', '')
        if url.startswith('https://en.wikipedia.org/wiki/'):
            per_qid[b['rike']['value'].rsplit('/', 1)[-1]] = urllib.parse.unquote(url.rsplit('/wiki/', 1)[1]).replace('_', ' ')
    alla = {t for r in riken for t in r['wikipedia']}
    nya = []
    for r in riken:
        t = per_qid.get(r['qid'])
        if t and t not in r['wikipedia']:
            r['wikipedia'].append(t)
            if t not in alla:
                alla.add(t)
                nya.append({'ref': wikipedia_url(t), 'id': r['id'], 'passa': False, 'filnamn': wikipedia_filnamn(t), 'typ': 'json'})
    return nya


def stadstitlar_ur_faktaruta(wikitext):
    """Länkarna i faktarutans fält capital, capital_exile och seat, i ordning och utan dubbletter (#3384). Titeln skrivs som
    Wikipedia gör (mellanslag, stor första bokstav); filer, kategorier och länkar till ett avsnitt i samma artikel tas inte med."""
    ut = []
    for f in STADSFALT:
        m = re.search(r'\n\s*\|\s*' + f + r'\s*=(.*?)(?=\n\s*\|\s*[\w ]+?\s*=|\n\s*\}\})', '\n' + wikitext, re.S | re.I)
        if not m:
            continue
        varde = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', m.group(1), flags=re.S)
        for lank in re.findall(r'\[\[([^\]|#]+)', varde):
            t = ' '.join(lank.replace('_', ' ').split())
            if not t or re.match(r'(?i)(file|image|category|wikt|wiktionary)\s*:', t):
                continue
            t = t[0].upper() + t[1:]
            if t not in ut:
                ut.append(t)
    return ut


def stadstitlar(mapp, riken):
    """Alla stadslänkar i de hämtade faktarutorna för rikena (stadstitlar_ur_faktaruta), i rikenas ordning."""
    ut = []
    for r in riken:
        for t in r['wikipedia']:
            f = Path(mapp) / (wikipedia_filnamn(t) + '.json')
            if not f.exists():
                continue
            try:
                text = json.loads(f.read_text(encoding='utf-8')).get('parse', {}).get('wikitext', {}).get('*', '')
            except (ValueError, AttributeError):
                continue
            ut += [s for s in stadstitlar_ur_faktaruta(text) if s not in ut]
    for r in riken:  # #3433: städer som källorna nämner utan länk
        ut += [s for s in r.get('extraStader', []) if s not in ut]
    return ut


def stader_id_bitar(mapp, riken):
    t = stadstitlar(mapp, riken)
    bitar = [t[i:i + ID_BIT] for i in range(0, len(t), ID_BIT)]
    return [(f'{STADER_ID_FIL}-{n}', b) for n, b in enumerate(bitar, 1)]


def stader_id_poster(mapp, riken):
    """Tredje varvet (#3384): Wikipedias API ger Wikidata-id för faktarutornas stadslänkar, ID_BIT titlar per fråga."""
    return [{'ref': id_url(b), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'} for f, b in stader_id_bitar(mapp, riken)]


def stader_qids(mapp, riken):
    """Städernas Wikidata-id ur svaren från stader_id_poster, i ordning och utan dubbletter."""
    ut = []
    for f, _ in stader_id_bitar(mapp, riken):
        fil = Path(mapp) / (f + '.json')
        if not fil.exists():
            continue
        sidor = json.loads(fil.read_text(encoding='utf-8')).get('query', {}).get('pages', {})
        for sida in (sidor.values() if isinstance(sidor, dict) else sidor):
            q = (sida.get('pageprops') or {}).get('wikibase_item')
            if q and re.fullmatch(r'Q\d+', q) and q not in ut:
                ut.append(q)
    return ut


def stader_fraga(qids):
    """Läge (P625), engelsk artikel och namn på fem språk för städerna. Väljer ingenting."""
    varden = ' '.join(f'wd:{q}' for q in qids)
    namn = ' '.join(f'OPTIONAL {{ ?stad rdfs:label ?{l} FILTER(LANG(?{l}) = "{l}") }}' for l in SPRAK)
    return (f'SELECT ?stad ?koord ?artikel {" ".join("?" + l for l in SPRAK)} WHERE {{ VALUES ?stad {{ {varden} }} '
            'OPTIONAL { ?stad wdt:P625 ?koord } '
            f'OPTIONAL {{ ?artikel schema:about ?stad; schema:isPartOf <https://en.wikipedia.org/> }} {namn} }}')


def stader_bitar(qids):
    bitar = [qids[i:i + STADER_BIT] for i in range(0, len(qids), STADER_BIT)]
    return [(f'{STADER_FIL}-{n}', b) for n, b in enumerate(bitar, 1)]


def stader_poster(mapp, riken):
    """Fjärde varvet (#3384): en SPARQL-fråga per STADER_BIT städer."""
    return [{'ref': WIKIDATA_SPARQL + '?format=json&query=' + urllib.parse.quote(stader_fraga(b)), 'id': None, 'passa': False,
             'filnamn': f, 'typ': 'json'} for f, b in stader_bitar(stader_qids(mapp, riken))]


def hela_poster(riken):
    """#3433: hela artikeln för varje rikes Wikipedia-källor och för städerna i extra-stader.txt, utan dubbletter."""
    ut, sedda = [], set()
    for r in riken:
        for t in r['wikipedia'] + r.get('extraStader', []):
            if t not in sedda:
                sedda.add(t)
                ut.append({'ref': hel_artikel_url(t), 'id': r['id'], 'passa': False, 'filnamn': hel_artikel_filnamn(t), 'typ': 'json'})
    return ut


def skriv_manifest(mapp, riken, idag=None, stader=False, hela=False):
    """huvudstader.json: vilka riken omgången gäller, med Wikidata-id och artiklar, för tools/huvudstader_lokalt.py."""
    d = {'schema': 'historia-globen/huvudstader-inkommande@1', 'datum': idag or date.today().isoformat(),
         'sparql': SPARQL_FIL + '.json', 'sparqlFiler': [f + '.json' for f, _ in sparql_bitar(riken)],
         'kandidatFiler': [f + '.json' for f, _ in kandidat_bitar(riken)],
         'riken': [dict(r, wikipediaFiler=[wikipedia_filnamn(t) + '.json' for t in r['wikipedia']]) for r in riken]}
    if stader:  # #3384
        d['staderIdFiler'] = [f + '.json' for f, _ in stader_id_bitar(mapp, riken)]
        d['staderFiler'] = [f + '.json' for f, _ in stader_bitar(stader_qids(mapp, riken))]
    if hela:  # #3433
        for r in d['riken']:
            r['helaFiler'] = [hel_artikel_filnamn(t) + '.json' for t in r['wikipedia'] + r.get('extraStader', [])]
    (Path(mapp) / MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


# ---------------------------------------------------------------- huvudstäder: sedan när (#3359)
SEDAN_FIL = 'wikidata-huvudstader-sedan'
SEDAN_MANIFEST = 'huvudstader-sedan.json'
SEDAN_BIT = 20           # så många stater (eller kandidater) per SPARQL-fråga; frågan har fyra delar och blir annars lång
SEDAN_HEL = 'wikipedia-hel__'


def sedan_rikesid(rot=None):
    """--huvudstader-sedan kvar: de moderna stater (modernState) som ännu saknar huvudstad, i filens ordning. Deras källor anger
    bara dagens huvudstad, och perioden på kartan kan börja innan staden blev huvudstad (#3359)."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    grupper = {g['id']: g for g in json.loads((rot / 'data' / 'empires' / 'index.json').read_text(encoding='utf-8'))['groups']}
    return [i for i in kvar_rikesid(rot) if grupper[i].get('modernState')]


def las_sedan_id(varden, rot=None):
    """Statens id ur --huvudstader-sedan: som las_rikesid, men ordet kvar tar de moderna stater som saknar huvudstad."""
    ids = []
    for v in varden:
        for i in (sedan_rikesid(rot) if v.strip() == KVAR else las_rikesid([v], rot)):
            if i not in ids:
                ids.append(i)
    return ids


def sedan_qids(riken):
    """Statens eget Wikidata-id, eller alla kandidaters (#3303) när staten saknar wd-källa."""
    ut = []
    for r in riken:
        for q in [r['qid']] if r['qid'] else [k['qid'] for k in r.get('kandidater', [])]:
            if q not in ut:
                ut.append(q)
    return ut


def sedan_fraga(qids):
    """En fråga om alla städer som har varit statens huvudstad, med år: statens huvudstad (P36, alla ranger), städer som är
    huvudstad i (P1376) staten, och samma två för föregångarna (ersatte P1365, föregås av P155). via säger vilken väg raden kom,
    fore vilken föregångare. Städernas läge, namn på fem språk och engelska artikel följer med."""
    varden = ' '.join(f'wd:{q}' for q in qids)
    namn = ' '.join(f'OPTIONAL {{ ?stad rdfs:label ?{l} FILTER(LANG(?{l}) = "{l}") }}' for l in SPRAK)
    # Rang och år hör till varje gren: står ?st wikibase:rank efter UNION börjar Wikidata med alla uttalanden och frågan
    # avbryts efter 60 sekunder (500/502/tidsgräns, som i första hämtningen 2026-12-11)
    st = '?st wikibase:rank ?rang. OPTIONAL { ?st pq:P580 ?start } OPTIONAL { ?st pq:P582 ?slut }'
    return (f'SELECT ?land ?via ?fore ?stad ?rang ?start ?slut ?koord ?artikel {" ".join("?" + l for l in SPRAK)} WHERE {{ '
            f'VALUES ?land {{ {varden} }} '
            f'{{ ?land p:P36 ?st. ?st ps:P36 ?stad. {st} BIND("P36" AS ?via) }} '
            f'UNION {{ ?stad p:P1376 ?st. ?st ps:P1376 ?land. {st} BIND("P1376" AS ?via) }} '
            f'UNION {{ ?land wdt:P1365|wdt:P155 ?fore. ?fore p:P36 ?st. ?st ps:P36 ?stad. {st} BIND("fore-P36" AS ?via) }} '
            f'UNION {{ ?land wdt:P1365|wdt:P155 ?fore. ?stad p:P1376 ?st. ?st ps:P1376 ?fore. {st} BIND("fore-P1376" AS ?via) }} '
            'OPTIONAL { ?stad wdt:P625 ?koord } '
            f'OPTIONAL {{ ?artikel schema:about ?stad; schema:isPartOf <https://en.wikipedia.org/> }} {namn} }}')


def sedan_bitar(riken):
    q = sedan_qids(riken)
    bitar = [q[i:i + SEDAN_BIT] for i in range(0, len(q), SEDAN_BIT)]
    return [(f'{SEDAN_FIL}-{n}', b) for n, b in enumerate(bitar, 1)]


def sedan_poster(riken):
    """Första varvet med kända Wikidata-id: SPARQL-frågorna och inledningen (faktarutan) för statens Wikipedia-artiklar."""
    poster = [{'ref': WIKIDATA_SPARQL + '?format=json&query=' + urllib.parse.quote(sedan_fraga(b)), 'id': None, 'passa': False,
               'filnamn': f, 'typ': 'json'} for f, b in sedan_bitar(riken)]
    sedda = set()
    for r in riken:
        for t in r['wikipedia']:
            if t not in sedda:
                sedda.add(t)
                poster.append({'ref': wikipedia_url(t), 'id': r['id'], 'passa': False, 'filnamn': wikipedia_filnamn(t), 'typ': 'json'})
    return poster


def hel_artikel_url(titel):
    """Hela artikeln som wikitext (inte bara inledningen): när staden blev huvudstad står oftast i avsnittet om historien."""
    return (WIKIPEDIA_API + '?action=parse&format=json&prop=wikitext&redirects=1&page='
            + urllib.parse.quote(titel.replace(' ', '_'), safe=''))


def hel_artikel_filnamn(titel):
    return SEDAN_HEL + sakert_filnamn(titel.replace('.', '_'))


def sedan_stader(mapp, riken):
    """{stadens qid: engelsk artikeltitel} för städerna i de hämtade SPARQL-svaren, i svarens ordning."""
    ut = {}
    for namn, _ in sedan_bitar(riken):
        f = Path(mapp) / (namn + '.json')
        if not f.exists():
            continue
        for b in json.loads(f.read_text(encoding='utf-8')).get('results', {}).get('bindings', []):
            url, stad = b.get('artikel', {}).get('value', ''), b.get('stad', {}).get('value', '').rsplit('/', 1)[-1]
            if stad and stad not in ut and url.startswith(ENWIKI):
                ut[stad] = urllib.parse.unquote(url[len(ENWIKI):]).replace('_', ' ')
    return ut


def sedan_stadsartiklar(mapp, riken):
    """Andra varvet: hela engelska artikeln för varje stad som har varit huvudstad (kräver SPARQL-svaren)."""
    return [{'ref': hel_artikel_url(t), 'id': q, 'passa': False, 'filnamn': hel_artikel_filnamn(t), 'typ': 'json'}
            for q, t in sedan_stader(mapp, riken).items()]


def skriv_sedan_manifest(mapp, riken, idag=None):
    """huvudstader-sedan.json för tools/huvudstader_lokalt.py: staterna, SPARQL-filerna och städernas artiklar."""
    d = {'schema': 'historia-globen/huvudstader-sedan-inkommande@1', 'datum': idag or date.today().isoformat(),
         'sparqlFiler': [f + '.json' for f, _ in sedan_bitar(riken)],
         'kandidatFiler': [f + '.json' for f, _ in kandidat_bitar(riken)],
         'stader': [{'stad': q, 'titel': t, 'fil': hel_artikel_filnamn(t) + '.json'} for q, t in sedan_stader(mapp, riken).items()],
         'riken': [dict(r, wikipediaFiler=[wikipedia_filnamn(t) + '.json' for t in r['wikipedia']]) for r in riken]}
    (Path(mapp) / SEDAN_MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


# ---------------------------------------------------------------- teman (#2643, #2646, #2648, #2649, #2651, #2655, #2663)
TEMAN = (  # de godkända urvalen (beslut 2026-12-10): (issue, fil)
    (2646, 'docs/utkast/issue-2646/urval-byggnadsverk.md'),
    (2648, 'docs/utkast/issue-2648/urval-utbildning.md'),
    (2663, 'docs/utkast/issue-2663/urval-teknik-medicin.md'),
    (2649, 'docs/utkast/issue-2649/urval-politik.md'),
    (2651, 'docs/utkast/issue-2651/kulturpaketet.md'),
    (2655, 'docs/utkast/issue-2655/urval-krigare.md'),
    (2643, 'docs/utkast/issue-2643/personurval.md'),
    # omgång 2 (godkända av DasKrokodil 2026-12-11, #3263)
    (2641, 'docs/utkast/issue-2641/urval-himlen.md'),
    (2658, 'docs/utkast/issue-2658/urval-miljo.md'),
    (2659, 'docs/utkast/issue-2659/urval-transport.md'),
    (2660, 'docs/utkast/issue-2660/urval-mat.md'),
)
TEMA_OMGANG = {2641: 2, 2658: 2, 2659: 2, 2660: 2}  # övriga teman hör till omgång 1 (inkommande/teman-1)
TEMA_SPARQL_FIL = 'wikidata-teman'
TEMA_MANIFEST = 'teman.json'
TEMA_EGENSKAPER = ('P18', 'P625', 'P571', 'P576', 'P580', 'P582', 'P585', 'P569', 'P570', 'P1619')
TEMA_BILDER = 2          # högst så många P18-bilder per post (bästa rang först)
ENWIKI = 'https://en.wikipedia.org/wiki/'


def las_urval(fil):
    """Ur en urvalsfil: Wikidata-id i tredje kolumnen på numrerade tabellrader (| 1 | namn | Q123 | …) och alla engelska
    Wikipedia-länkar i tabellrader. Reserver och strukna poster står i löptext eller på rader utan nummer och tas inte med."""
    qids, titlar = [], []
    for rad in Path(fil).read_text(encoding='utf-8').splitlines():
        if not rad.startswith('|'):
            continue
        celler = [c.strip() for c in rad.strip().strip('|').split('|')]
        if len(celler) > 2 and re.fullmatch(r'\d+', celler[0]):
            qids += [q for q in re.findall(r'\bQ\d+\b', celler[2]) if q not in qids]
        for t in re.findall(r'https://en\.wikipedia\.org/wiki/([^\s)|>\]#]+)', rad):
            t = urllib.parse.unquote(t).replace('_', ' ')
            if t not in titlar:
                titlar.append(t)
    return qids, titlar


def las_teman(filer=None, rot=None):
    """[{'issue', 'fil', 'qids', 'titlar'}] för de givna urvalsfilerna, eller alla godkända (TEMAN) om inga ges.
    Är enda argumentet ett tal N tas de godkända urvalen i omgång N (TEMA_OMGANG; utan post där: omgång 1)."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    if filer and len(filer) == 1 and re.fullmatch(r'\d+', str(filer[0])):
        n = int(filer[0])
        par = [(i, rot / f) for i, f in TEMAN if TEMA_OMGANG.get(i, 1) == n]
        if not par:
            raise ValueError(f'ingen godkänd temaomgång {n}')
    else:
        par = [(None, f) for f in filer] if filer else [(i, rot / f) for i, f in TEMAN]
    teman = []
    for issue, f in par:
        f = Path(f)
        if not f.exists():
            raise ValueError(f'hittar inte urvalsfilen {f}')
        if issue is None:
            m = re.search(r'issue-(\d+)', str(f))
            issue = int(m.group(1)) if m else None
        qids, titlar = las_urval(f)
        teman.append({'issue': issue, 'fil': f.relative_to(rot).as_posix() if f.is_absolute() and rot in f.parents else str(f),
                      'qids': qids, 'titlar': titlar})
    return teman


def tema_bitar(teman):
    """[(filnamn, poster)] där en post är 'Q123' eller en Wikipedia-titel, i bitar om SPARQL_BIT."""
    alla = []
    for t in teman:
        alla += [p for p in t['qids'] + t['titlar'] if p not in alla]
    bitar = [alla[i:i + SPARQL_BIT] for i in range(0, len(alla), SPARQL_BIT)]
    return [(f'{TEMA_SPARQL_FIL}-{n}', b) for n, b in enumerate(bitar, 1)]


def tema_sparql_fraga(poster):
    """En fråga i långt format (en rad per värde, så att frågan inte växer i kors): för varje post dess Wikidata-id, valda
    egenskaper med rang och tidsprecision, namn på fem språk och den engelska artikeln. Titlar slås upp via artikeln."""
    qids = [p for p in poster if re.fullmatch(r'Q\d+', p)]
    titlar = [p for p in poster if p not in qids]
    val = []
    if qids:
        val.append(f'{{ VALUES ?q {{ {" ".join("wd:" + q for q in qids)} }} BIND(?q AS ?post) }}')
    if titlar:
        urls = ' '.join(f'<{ENWIKI}{urllib.parse.quote(t.replace(" ", "_"), safe="")}>' for t in titlar)
        val.append(f'{{ VALUES ?post {{ {urls} }} ?post schema:about ?q }}')
    egenskaper = ' '.join('wd:' + p for p in TEMA_EGENSKAPER)
    sprak = ', '.join(f'"{l}"' for l in SPRAK)
    return ('SELECT ?post ?q ?egenskap ?varde ?rang ?precision WHERE { '
            + ' UNION '.join(val) + ' '
            f'{{ VALUES ?prop {{ {egenskaper} }} ?prop wikibase:claim ?pp; wikibase:statementProperty ?ps; '
            f'wikibase:statementValue ?psv. ?q ?pp ?st. ?st ?ps ?varde; wikibase:rank ?rang. '
            f'OPTIONAL {{ ?st ?psv ?vn. ?vn wikibase:timePrecision ?precision }} BIND(STRAFTER(STR(?prop), "entity/") AS ?egenskap) }} '
            f'UNION {{ ?q rdfs:label ?varde. FILTER(LANG(?varde) IN ({sprak})) BIND(CONCAT("namn:", LANG(?varde)) AS ?egenskap) }} '
            f'UNION {{ ?varde schema:about ?q; schema:isPartOf <https://en.wikipedia.org/>. BIND("enwiki" AS ?egenskap) }} }}')


def tema_sparql_url(poster):
    return WIKIDATA_SPARQL + '?format=json&query=' + urllib.parse.quote(tema_sparql_fraga(poster))


def tema_poster(teman):
    """Första varvet: SPARQL-frågorna och Wikipedia-inledningen för varje titel i urvalen."""
    poster = [{'ref': tema_sparql_url(b), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'} for f, b in tema_bitar(teman)]
    sedda = set()
    for t in teman:
        for titel in t['titlar']:
            if titel not in sedda:
                sedda.add(titel)
                poster.append({'ref': wikipedia_url(titel), 'id': None, 'passa': False, 'filnamn': wikipedia_filnamn(titel), 'typ': 'json'})
    return poster


def tema_svar(mapp, teman):
    """{qid: {'poster': [urvalspost …], 'enwiki': titel, 'bilder': [File:…], 'rader': n}} ur de hämtade SPARQL-svaren."""
    rang_ordning = {'PreferredRank': 0, 'NormalRank': 1, 'DeprecatedRank': 2}
    per_qid = {}
    for namn, _ in tema_bitar(teman):
        f = Path(mapp) / (namn + '.json')
        if not f.exists():
            continue
        for b in json.loads(f.read_text(encoding='utf-8')).get('results', {}).get('bindings', []):
            qid = b['q']['value'].rsplit('/', 1)[-1]
            post = b['post']['value']
            post = qid if post.endswith('/' + qid) else urllib.parse.unquote(post.split('/wiki/', 1)[-1]).replace('_', ' ')
            d = per_qid.setdefault(qid, {'poster': [], 'enwiki': None, 'bilder': []})
            if post not in d['poster']:
                d['poster'].append(post)
            eg, v = b['egenskap']['value'], b['varde']['value']
            if eg == 'enwiki' and v.startswith(ENWIKI):
                d['enwiki'] = urllib.parse.unquote(v[len(ENWIKI):]).replace('_', ' ')
            elif eg == 'P18':
                rang = rang_ordning.get(b.get('rang', {}).get('value', '').rsplit('#', 1)[-1], 1)
                namn = 'File:' + urllib.parse.unquote(v.rsplit('/', 1)[-1]).replace('_', ' ')
                if rang < 2 and namn not in [n for _, n in d['bilder']]:
                    d['bilder'].append((rang, namn))
    for d in per_qid.values():
        d['bilder'] = [n for _, n in sorted(d['bilder'], key=lambda x: x[0])][:TEMA_BILDER]
    return per_qid


def tema_andra_varvet(mapp, teman):
    """Andra varvet: Wikipedia-inledningen för varje Wikidata-post vars artikel inte redan hämtas, och postens P18-bilder."""
    titlar = {t for tema in teman for t in tema['titlar']}
    nya = []
    for qid, d in tema_svar(mapp, teman).items():
        if d['enwiki'] and d['enwiki'] not in titlar:
            titlar.add(d['enwiki'])
            nya.append({'ref': wikipedia_url(d['enwiki']), 'id': qid, 'passa': False, 'filnamn': wikipedia_filnamn(d['enwiki']), 'typ': 'json'})
        for b in d['bilder']:
            nya.append({'ref': b, 'id': qid, 'passa': False, 'filnamn': None})
    return nya


def skriv_tema_manifest(mapp, teman, index=None, idag=None):
    """teman.json: vilka urval omgången gäller och, per post, Wikidata-id, artikelfil och bildfiler (de som hämtades)."""
    svar = tema_svar(mapp, teman)
    hamtade = {f['ref']: f.get('fil') for f in (index or {}).get('filer', []) if f.get('status') == 'ok'}
    per_post = {}
    for qid, d in svar.items():
        for p in d['poster']:
            per_post[p] = {'qid': qid, 'enwiki': d['enwiki'],
                           'wikipediaFil': wikipedia_filnamn(d['enwiki']) + '.json' if d['enwiki'] else None,
                           'bilder': [{'commons': b, 'fil': hamtade.get(b)} for b in d['bilder']]}
    ut = []
    for t in teman:
        poster = []
        for p in t['qids'] + t['titlar']:
            e = per_post.get(p, {'qid': None, 'enwiki': None, 'wikipediaFil': None, 'bilder': []})
            if p in t['titlar']:
                e = dict(e, enwiki=e['enwiki'] or p, wikipediaFil=wikipedia_filnamn(p) + '.json')
            poster.append(dict({'post': p}, **e))
        ut.append({'issue': t['issue'], 'fil': t['fil'], 'poster': poster})
    d = {'schema': 'historia-globen/teman-inkommande@1', 'datum': idag or date.today().isoformat(),
         'sparqlFiler': [f + '.json' for f, _ in tema_bitar(teman)], 'teman': ut}
    (Path(mapp) / TEMA_MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


# ---------------------------------------------------------------- länder och regioner (#3205)
LANDER_LISTA = 'wikidata-lander-lista'
LANDER_DETALJER = 'wikidata-lander'
LANDER_REGIONER = 'wikidata-regioner'
LANDER_MANIFEST = 'lander.json'
LANDER_BIT = 40          # länder per detaljfråga
REGION_BIT = 15          # länder per regionsfråga (ett land kan ha många regioner)
LANDER_BILDER = 2        # högst så många flaggor och vapen var per land (gällande först)
ALLA = 'alla'            # --lander alla: alla länder, även de som redan finns


def befintliga_landnummer(rot=None):
    """ISO 3166-1 numeriska koder (int) för länderna som redan finns i data/platser.json (boundary.ne)."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    platser = json.loads((rot / 'data' / 'platser.json').read_text(encoding='utf-8'))['places']
    ut = set()
    for p in platser:
        ne = str((p.get('boundary') or {}).get('ne') or '')
        if p.get('type') == 'country' and ne.isdigit():
            ut.add(int(ne))
    return ut


def lander_lista_fraga():
    """Alla självständiga stater (P31 Q3624078) som inte har upphört, med ISO-koder, artikel, historikartikel och namn."""
    namn = ' '.join(f'OPTIONAL {{ ?q rdfs:label ?{l} FILTER(LANG(?{l}) = "{l}") }}' for l in SPRAK)
    return ('SELECT ?q ?num ?iso ?artikel ?historia ' + ' '.join('?' + l for l in SPRAK) + ' WHERE { '
            '?q wdt:P31 wd:Q3624078; wdt:P299 ?num. FILTER NOT EXISTS { ?q wdt:P576 [] } '
            'OPTIONAL { ?q wdt:P297 ?iso } '
            'OPTIONAL { ?artikel schema:about ?q; schema:isPartOf <https://en.wikipedia.org/> } '
            'OPTIONAL { ?q wdt:P2184 ?h. ?historia schema:about ?h; schema:isPartOf <https://en.wikipedia.org/> } '
            f'{namn} }}')


def lander_detaljer_fraga(qids):
    """Långt format: huvudstäder (P36) med rang, årtal, koordinat och namn, flaggor (P41), vapen (P94), grundande (P571)
    och regioner på första nivån (P150)."""
    varden = ' '.join(f'wd:{q}' for q in qids)
    sprak = ', '.join(f'"{l}"' for l in SPRAK)
    def med_tid(prop):
        return (f'{{ ?q p:{prop} ?st. ?st ps:{prop} ?varde; wikibase:rank ?rang. OPTIONAL {{ ?st pq:P580 ?start }} '
                f'OPTIONAL {{ ?st pq:P582 ?slut }} BIND("{prop}" AS ?egenskap) }}')
    return ('SELECT ?q ?egenskap ?varde ?rang ?start ?slut ?extra WHERE { '
            f'VALUES ?q {{ {varden} }} '
            f'{{ ?q p:P36 ?st. ?st ps:P36 ?varde; wikibase:rank ?rang. OPTIONAL {{ ?st pq:P580 ?start }} '
            f'OPTIONAL {{ ?st pq:P582 ?slut }} OPTIONAL {{ ?varde wdt:P625 ?extra }} BIND("P36" AS ?egenskap) }} '
            f'UNION {med_tid("P41")} UNION {med_tid("P94")} '
            f'UNION {{ ?q p:P571 ?st. ?st ps:P571 ?varde; wikibase:rank ?rang; psv:P571 ?vn. ?vn wikibase:timePrecision ?extra. '
            f'BIND("P571" AS ?egenskap) }} '
            f'UNION {{ ?q wdt:P150 ?varde. BIND("P150" AS ?egenskap) }} '
            f'UNION {{ ?q p:P36/ps:P36 ?extra. ?extra rdfs:label ?varde. FILTER(LANG(?varde) IN ({sprak})) '
            f'BIND(CONCAT("huvudstad:", LANG(?varde)) AS ?egenskap) }} }}')


def regioner_fraga(qids):
    """Regionerna på första nivån (P150) för länderna: namn på fem språk, ISO 3166-2, typ, koordinat, grundande, artikel."""
    varden = ' '.join(f'wd:{q}' for q in qids)
    sprak = ', '.join(f'"{l}"' for l in SPRAK)
    return ('SELECT ?land ?q ?egenskap ?varde WHERE { '
            f'VALUES ?land {{ {varden} }} ?land wdt:P150 ?q. '
            f'{{ ?q rdfs:label ?varde. FILTER(LANG(?varde) IN ({sprak})) BIND(CONCAT("namn:", LANG(?varde)) AS ?egenskap) }} '
            'UNION { ?q wdt:P300 ?varde. BIND("P300" AS ?egenskap) } '
            'UNION { ?q wdt:P31 ?varde. BIND("P31" AS ?egenskap) } '
            'UNION { ?q wdt:P625 ?varde. BIND("P625" AS ?egenskap) } '
            'UNION { ?q wdt:P571 ?varde. BIND("P571" AS ?egenskap) } '
            'UNION { ?varde schema:about ?q; schema:isPartOf <https://en.wikipedia.org/>. BIND("enwiki" AS ?egenskap) } }')


def _sparql(fraga):
    return WIKIDATA_SPARQL + '?format=json&query=' + urllib.parse.quote(fraga)


def _bindningar(mapp, namn):
    f = Path(mapp) / (namn + '.json')
    if not f.exists():
        return []
    return json.loads(f.read_text(encoding='utf-8')).get('results', {}).get('bindings', [])


def _qid(b, nyckel='q'):
    return b[nyckel]['value'].rsplit('/', 1)[-1]


def _titel(url):
    return urllib.parse.unquote(url[len(ENWIKI):]).replace('_', ' ') if url.startswith(ENWIKI) else None


def lander_poster():
    """Första varvet: listan över alla länder."""
    return [{'ref': _sparql(lander_lista_fraga()), 'id': None, 'passa': False, 'filnamn': LANDER_LISTA, 'typ': 'json'}]


def lander_ur_listan(mapp):
    """[{qid, num, iso, namn{5}, enwiki, historia}] ur första varvets svar, sorterade efter ISO-kod."""
    per = {}
    for b in _bindningar(mapp, LANDER_LISTA):
        q = _qid(b)
        d = per.setdefault(q, {'qid': q, 'num': None, 'iso': None, 'namn': {}, 'enwiki': None, 'historia': None})
        num = b.get('num', {}).get('value', '')
        if num.isdigit() and d['num'] is None:
            d['num'] = int(num)
        d['iso'] = d['iso'] or b.get('iso', {}).get('value')
        d['enwiki'] = d['enwiki'] or _titel(b.get('artikel', {}).get('value', ''))
        d['historia'] = d['historia'] or _titel(b.get('historia', {}).get('value', ''))
        for l in SPRAK:
            if l in b:
                d['namn'][l] = b[l]['value']
    return sorted(per.values(), key=lambda d: (d['iso'] or '~', d['qid']))


def valj_lander(lander, val, befintliga):
    """Länderna som omgången gäller: kvar (de som saknas i data/platser.json), alla, eller ISO-koder (SE,NO)."""
    if val == KVAR:
        return [d for d in lander if d['num'] not in befintliga]
    if val == ALLA:
        return list(lander)
    koder = {k.strip().upper() for k in val.split(',') if k.strip()}
    okanda = koder - {d['iso'] for d in lander if d['iso']}
    if okanda:
        raise ValueError('okända ISO-koder: ' + ', '.join(sorted(okanda)))
    return [d for d in lander if d['iso'] in koder]


def lander_bitar(valda, bit, namn):
    qids = [d['qid'] for d in valda]
    return [(f'{namn}-{n}', qids[i:i + bit]) for n, i in enumerate(range(0, len(qids), bit), 1)]


def lander_andra_varvet(valda):
    """Andra varvet: detaljer och regioner ur Wikidata, inledningen av landets artikel och av historikartikeln."""
    poster = [{'ref': _sparql(lander_detaljer_fraga(b)), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'}
              for f, b in lander_bitar(valda, LANDER_BIT, LANDER_DETALJER)]
    poster += [{'ref': _sparql(regioner_fraga(b)), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'}
               for f, b in lander_bitar(valda, REGION_BIT, LANDER_REGIONER)]
    for d in valda:
        for t in (d['enwiki'], d['historia']):
            if t:
                poster.append({'ref': wikipedia_url(t), 'id': d['qid'], 'passa': False, 'filnamn': wikipedia_filnamn(t), 'typ': 'json'})
    return poster


def lander_svar(mapp, valda):
    """{qid: {huvudstader, flaggor, vapen, grundat, regioner}} ur andra varvets svar. Flaggor och vapen: gällande (utan slutår)
    och bästa rang först, högst LANDER_BILDER."""
    rang_ordning = {'PreferredRank': 0, 'NormalRank': 1, 'DeprecatedRank': 2}
    per = {d['qid']: {'huvudstader': {}, 'flaggor': [], 'vapen': [], 'grundat': [], 'regioner': {}} for d in valda}
    for f, _ in lander_bitar(valda, LANDER_BIT, LANDER_DETALJER):
        for b in _bindningar(mapp, f):
            q = _qid(b)
            if q not in per:
                continue
            d, eg, v = per[q], b['egenskap']['value'], b['varde']['value']
            rang = b.get('rang', {}).get('value', '').rsplit('#', 1)[-1]
            start, slut = b.get('start', {}).get('value'), b.get('slut', {}).get('value')
            if eg == 'P36':
                s = d['huvudstader'].setdefault(v.rsplit('/', 1)[-1], {'qid': v.rsplit('/', 1)[-1], 'namn': {}, 'perioder': [], 'koord': None})
                per_ = {'rang': rang, 'start': start, 'slut': slut}
                if per_ not in s['perioder']:
                    s['perioder'].append(per_)
                s['koord'] = s['koord'] or b.get('extra', {}).get('value')
            elif eg.startswith('huvudstad:'):
                s = d['huvudstader'].setdefault(b['extra']['value'].rsplit('/', 1)[-1], {'qid': b['extra']['value'].rsplit('/', 1)[-1], 'namn': {}, 'perioder': [], 'koord': None})
                s['namn'][eg.split(':', 1)[1]] = v
            elif eg in ('P41', 'P94'):
                fil = 'File:' + urllib.parse.unquote(v.rsplit('/', 1)[-1]).replace('_', ' ')
                lista = d['flaggor' if eg == 'P41' else 'vapen']
                post = {'commons': fil, 'rang': rang, 'start': start, 'slut': slut}
                if rang != 'DeprecatedRank' and post not in lista:
                    lista.append(post)
            elif eg == 'P571':
                post = {'tid': v, 'precision': b.get('extra', {}).get('value'), 'rang': rang}
                if post not in d['grundat']:
                    d['grundat'].append(post)
            elif eg == 'P150':
                d['regioner'].setdefault(v.rsplit('/', 1)[-1], {'qid': v.rsplit('/', 1)[-1]})
    for f, _ in lander_bitar(valda, REGION_BIT, LANDER_REGIONER):
        for b in _bindningar(mapp, f):
            land = _qid(b, 'land')
            if land not in per:
                continue
            r = per[land]['regioner'].setdefault(_qid(b), {'qid': _qid(b)})
            eg, v = b['egenskap']['value'], b['varde']['value']
            if eg.startswith('namn:'):
                r.setdefault('namn', {})[eg.split(':', 1)[1]] = v
            elif eg == 'enwiki':
                r['enwiki'] = _titel(v)
            elif eg in ('P31', 'P571'):
                r.setdefault(eg, [])
                v = v.rsplit('/', 1)[-1] if eg == 'P31' else v
                if v not in r[eg]:
                    r[eg].append(v)
            else:
                r[eg] = r.get(eg) or v
    for d in per.values():
        for nyckel in ('flaggor', 'vapen'):
            d[nyckel] = sorted(d[nyckel], key=lambda x: (x['slut'] is not None, rang_ordning.get(x['rang'], 1)))[:LANDER_BILDER]
        d['huvudstader'] = list(d['huvudstader'].values())
        d['regioner'] = sorted(d['regioner'].values(), key=lambda r: (r.get('P300') or '~', r['qid']))
    return per


def lander_tredje_varvet(mapp, valda, regioner=False):
    """Tredje varvet: flaggorna och vapnen, och med --regioner inledningen av varje regions artikel."""
    poster = []
    for q, d in lander_svar(mapp, valda).items():
        for b in d['flaggor'] + d['vapen']:
            poster.append({'ref': b['commons'], 'id': q, 'passa': False, 'filnamn': None})
        if regioner:
            for r in d['regioner']:
                if r.get('enwiki'):
                    poster.append({'ref': wikipedia_url(r['enwiki']), 'id': r['qid'], 'passa': False,
                                   'filnamn': wikipedia_filnamn(r['enwiki']), 'typ': 'json'})
    return poster


def skriv_lander_manifest(mapp, valda, befintliga, index=None, idag=None):
    """lander.json: per land Wikidata, artiklar, huvudstäder, flaggor och vapen (med filen som hämtades) och regioner."""
    svar = lander_svar(mapp, valda)
    hamtade = {f['ref']: f.get('fil') for f in (index or {}).get('filer', []) if f.get('status') == 'ok'}
    def fil(titel):
        return wikipedia_filnamn(titel) + '.json' if titel and hamtade.get(wikipedia_url(titel)) else None
    ut = []
    for d in valda:
        s = svar.get(d['qid'], {})
        ut.append(dict(d, finnsRedan=d['num'] in befintliga, wikipediaFil=fil(d['enwiki']), historiaFil=fil(d['historia']),
                       huvudstader=s.get('huvudstader', []), grundat=s.get('grundat', []),
                       flaggor=[dict(b, fil=hamtade.get(b['commons'])) for b in s.get('flaggor', [])],
                       vapen=[dict(b, fil=hamtade.get(b['commons'])) for b in s.get('vapen', [])],
                       regioner=[dict(r, wikipediaFil=fil(r.get('enwiki'))) for r in s.get('regioner', [])]))
    d = {'schema': 'historia-globen/lander-inkommande@1', 'datum': idag or date.today().isoformat(),
         'kalla': 'Wikidata (CC0), engelska Wikipedia (CC BY-SA 4.0, bara som underlag) och Wikimedia Commons (licens per fil)',
         'grans': 'gränserna hämtas inte här: tools/platser_gransar.py tar dem ur Natural Earth (public domain) via boundary.ne',
         'sparqlFiler': [LANDER_LISTA + '.json'] + [f + '.json' for f, _ in lander_bitar(valda, LANDER_BIT, LANDER_DETALJER)]
                        + [f + '.json' for f, _ in lander_bitar(valda, REGION_BIT, LANDER_REGIONER)],
         'lander': ut}
    (Path(mapp) / LANDER_MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


# ---------------------------------------------------------------- regionkort (#579, U9)
REGIONKORT_MANIFEST = 'regionkort.json'
REGIONKORT_SVAR = 'wikidata-regionkort'
REGIONKORT_GRUPPER = 'wikidata-regionkort-grupp'
REGIONKORT_FORALDRAR = 'wikidata-regionkort-foralder'
REGIONKORT_BIT = 40       # regioner per SPARQL-fråga
REGIONKORT_MINST = 3      # med minst så många synliga händelser (regionkort kräver fem, men regioner med tre och fyra är nästa i tur)
REGIONKORT_UTOM = ('SWE',)                      # länder vars regioner redan är byggda (Sveriges 25 landskap)
REGIONKORT_SLAIHOP = ('FRA', 'ITA', 'ESP')  # länder där Natural Earths enheter slås ihop till fältet `region` (förstudien 2026-12-15, punkt 4.1; Riga är redan en enhet)
REGIONKORT_BILDER = 2     # högst så många flaggor och vapen var
WIKIPEDIA_SPRAK = ('en', 'sv', 'de', 'es', 'fr')  # artikelns språk i den ordningen: engelska först, annars första som finns
NE_ADMIN1 = 'ne_10m_admin_1_states_provinces.geojson'


def _tackning():
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import regioner_tackning
    return regioner_tackning


def _norm(text):
    """Jämförelsenyckel för namn: utan accenter, versaler och skiljetecken."""
    t = unicodedata.normalize('NFKD', text or '')
    return re.sub(r'[\W_]+', '', ''.join(c for c in t if not unicodedata.combining(c)).casefold())


def regionkort_bitar(qids, namn):
    """[(filnamn, qids)]: Wikidata-id i bitar om REGIONKORT_BIT; filerna heter <namn>-1, <namn>-2 …"""
    qids = list(qids)
    return [(f'{namn}-{n}', qids[i:i + REGIONKORT_BIT]) for n, i in enumerate(range(0, len(qids), REGIONKORT_BIT), 1)]


def regionkort_urval(ne_vag, events_vag, minst=REGIONKORT_MINST, utom=REGIONKORT_UTOM, slaihop=REGIONKORT_SLAIHOP):
    """Kandidaterna ur data/events.json och Natural Earth admin 1: {'enheter': [...], 'grupper': [...]}. En enhet är en Natural
    Earth-region med minst `minst` synliga händelser (inte landet självt, inte `utom`). Den parar med Wikidata via Natural Earths
    eget fält `wikidataid`, och med artikeln via fältet `wikipedia` när posten saknas. En grupp är enheterna i ett land i `slaihop`
    som hör till samma `region` i Natural Earth (Frankrikes regioner av départements); dess Wikidata-post slås upp efteråt."""
    rt = _tackning()
    features = rt.las_ne(str(ne_vag))
    handelser, _ = rt.las_handelser(str(events_vag))
    regioner, _ = rt.rakna(handelser, features)
    props = {f['properties']['adm1_code']: f['properties'] for f in features}
    utom = {x.strip().upper() for x in utom}

    def ne_namn(p):
        n = {l: p.get('name_' + l) for l in SPRAK if p.get('name_' + l)}
        n['lokalt'] = p.get('name_local') or p.get('name')
        return {k: v for k, v in n.items() if v}

    def enhet(r):
        p = props[r['adm1']]
        qid = p.get('wikidataid')
        wiki = p.get('wikipedia') or ''
        return {'adm1': r['adm1'], 'adm0': r['adm0'], 'iso_3166_2': r['iso_3166_2'], 'land': r['land'], 'typ': r['typ'],
                'handelser': r['handelser'], 'grupp': p.get('region'), 'qid': qid if re.fullmatch(r'Q\d+', qid or '') else None,
                'ne_wikipedia': wiki if 'en.wikipedia.org/wiki/' in wiki else None, 'ne': ne_namn(p)}
    enheter = [enhet(r) for r in regioner if r['handelser'] >= minst and not r['ensam'] and r['adm0'] not in utom]
    grupper = []
    for g in rt.slaa_ihop(regioner, {x.strip().upper() for x in slaihop} - utom):
        medlemmar = [enhet(r) for r in regioner if r['adm0'] == g['adm0'] and props[r['adm1']].get('region') == g['namn']]
        if g['handelser'] >= minst and len(medlemmar) > 1:
            grupper.append({'nyckel': g['adm1'], 'adm0': g['adm0'], 'land': g['land'], 'namn': g['namn'], 'handelser': g['handelser'],
                            'enheter': [m['adm1'] for m in medlemmar], 'medlemmar': [m['qid'] for m in medlemmar if m['qid']], 'qid': None})
    return {'enheter': enheter, 'grupper': grupper}


def regionkort_fraga(qids):
    """Regionens namn på fem språk, officiellt och inhemskt namn, ISO 3166-2, typ, koordinat, grundande, flagga, vapen och
    Wikipedia-artiklarna (en, sv, de, es, fr)."""
    varden = ' '.join(f'wd:{q}' for q in qids)
    sprak = ', '.join(f'"{l}"' for l in SPRAK)

    def med_tid(prop):
        return (f'{{ ?q p:{prop} ?st. ?st ps:{prop} ?varde; wikibase:rank ?rang. OPTIONAL {{ ?st pq:P580 ?start }} '
                f'OPTIONAL {{ ?st pq:P582 ?slut }} BIND("{prop}" AS ?egenskap) }}')
    enkla = ' '.join(f'UNION {{ ?q wdt:{p} ?varde. BIND("{p}" AS ?egenskap) }}' for p in ('P300', 'P31', 'P625', 'P571'))
    wiki = ' '.join(f'UNION {{ ?a schema:about ?q; schema:isPartOf <https://{l}.wikipedia.org/>. BIND(?a AS ?varde) BIND("wiki:{l}" AS ?egenskap) }}'
                    for l in WIKIPEDIA_SPRAK)
    return ('SELECT ?q ?egenskap ?varde ?rang ?start ?slut WHERE { '
            f'VALUES ?q {{ {varden} }} '
            f'{{ ?q rdfs:label ?varde. FILTER(LANG(?varde) IN ({sprak})) BIND(CONCAT("namn:", LANG(?varde)) AS ?egenskap) }} '
            '''UNION { ?q wdt:P1448 ?varde. BIND(CONCAT("officiellt:", LANG(?varde)) AS ?egenskap) } '''
            '''UNION { ?q wdt:P1705 ?varde. BIND(CONCAT("inhemskt:", LANG(?varde)) AS ?egenskap) } '''
            f'{enkla} UNION {med_tid("P41")} UNION {med_tid("P94")} {wiki} }}')


def regionkort_foralder_fraga(qids):
    """Enheternas överordnade områden (P131, högst två steg) med etiketter och inhemskt namn (P1705) på språk som Natural Earths
    gruppnamn kan vara på (en, es, it, fr, ca, de, sv): ur dem hittas gruppens Wikidata-post (Natural Earth skriver Toscana, Wikidata Tuscany)."""
    varden = ' '.join(f'wd:{q}' for q in qids)
    return ('SELECT ?q ?omr ?etikett ?iso WHERE { '
            f'VALUES ?q {{ {varden} }} ?q wdt:P131/wdt:P131? ?omr. '
            '?omr rdfs:label|wdt:P1705 ?etikett. FILTER(LANG(?etikett) IN ("en", "es", "it", "fr", "ca", "de", "sv")) '
            'OPTIONAL { ?omr wdt:P300 ?iso } }')


def regionkort_los_grupper(mapp, rk):
    """Sätter gruppens Wikidata-id: det överordnade område (P131) vars etikett (på ett av språken i frågan) är gruppens namn (utan hänsyn till accenter
    och versaler) och som flest av gruppens enheter hör till. Ingen träff lämnar qid som None; då avgör en människa."""
    stod = {}
    for f, _ in regionkort_bitar(sorted({q for g in rk['grupper'] for q in g['medlemmar']}), REGIONKORT_FORALDRAR):
        for b in _bindningar(mapp, f):
            stod.setdefault((_norm(b['etikett']['value']), _qid(b, 'omr')), set()).add(_qid(b))
    for g in rk['grupper']:
        traffar = [(len(s & set(g['medlemmar'])), q) for (n, q), s in stod.items() if n == _norm(g['namn'])]
        g['qid'] = max(traffar)[1] if traffar and max(traffar)[0] else None
    return rk


def regionkort_alla_qids(rk):
    return sorted({e['qid'] for e in rk['enheter'] if e['qid']}), sorted({g['qid'] for g in rk['grupper'] if g['qid']})


def regionkort_forsta_poster(rk):
    """Första varvet: Wikidata-frågorna för enheterna, och för grupperna deras enheters överordnade områden."""
    enheter, _ = regionkort_alla_qids(rk)
    poster = [{'ref': _sparql(regionkort_fraga(b)), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'}
              for f, b in regionkort_bitar(enheter, REGIONKORT_SVAR)]
    medlemmar = sorted({q for g in rk['grupper'] for q in g['medlemmar']})
    poster += [{'ref': _sparql(regionkort_foralder_fraga(b)), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'}
               for f, b in regionkort_bitar(medlemmar, REGIONKORT_FORALDRAR)]
    return poster


def regionkort_svar(mapp, qids, namn):
    """{qid: {namn, officiellt, inhemskt, P300, P31, koord, P571, flaggor, vapen, wiki}} ur svaren. Flaggor och vapen: gällande
    (utan slutår) och bästa rang först, högst REGIONKORT_BILDER."""
    rang_ordning = {'PreferredRank': 0, 'NormalRank': 1, 'DeprecatedRank': 2}
    per = {q: {'namn': {}, 'officiellt': {}, 'inhemskt': {}, 'P300': [], 'P31': [], 'koord': None, 'P571': [], 'flaggor': [], 'vapen': [], 'wiki': {}}
           for q in qids}
    for f, _ in regionkort_bitar(qids, namn):
        for b in _bindningar(mapp, f):
            q = _qid(b)
            if q not in per:
                continue
            d, eg, v = per[q], b['egenskap']['value'], b['varde']['value']
            if eg.split(':', 1)[0] in ('namn', 'officiellt', 'inhemskt'):
                typ, sprak = eg.split(':', 1)
                d[typ].setdefault(sprak or 'und', v)
            elif eg in ('P300', 'P31', 'P571'):
                v = v.rsplit('/', 1)[-1] if eg == 'P31' else v
                if v not in d[eg]:
                    d[eg].append(v)
            elif eg == 'P625':
                d['koord'] = d['koord'] or v
            elif eg in ('P41', 'P94'):
                rang = b.get('rang', {}).get('value', '').rsplit('#', 1)[-1]
                fil = 'File:' + urllib.parse.unquote(v.rsplit('/', 1)[-1]).replace('_', ' ')
                post = {'commons': fil, 'rang': rang, 'start': b.get('start', {}).get('value'), 'slut': b.get('slut', {}).get('value')}
                lista = d['flaggor' if eg == 'P41' else 'vapen']
                if rang != 'DeprecatedRank' and post not in lista:
                    lista.append(post)
            elif eg.startswith('wiki:'):
                titel = urllib.parse.unquote(v.rsplit('/wiki/', 1)[-1]).replace('_', ' ')
                d['wiki'].setdefault(eg.split(':', 1)[1], titel)
    for d in per.values():
        for nyckel in ('flaggor', 'vapen'):
            d[nyckel] = sorted(d[nyckel], key=lambda x: (x['slut'] is not None, rang_ordning.get(x['rang'], 1)))[:REGIONKORT_BILDER]
    return per


def regionkort_alla_svar(mapp, rk):
    enheter, grupper = regionkort_alla_qids(rk)
    svar = regionkort_svar(mapp, enheter, REGIONKORT_SVAR)
    svar.update(regionkort_svar(mapp, grupper, REGIONKORT_GRUPPER))
    return svar


def wikipedia_url_sprak(sprak, titel):
    if sprak == 'en':
        return wikipedia_url(titel)
    return wikipedia_url(titel).replace(WIKIPEDIA_API, f'https://{sprak}.wikipedia.org/w/api.php')


def wikipedia_filnamn_sprak(sprak, titel):
    return wikipedia_filnamn(titel) if sprak == 'en' else f'wikipedia-{sprak}__' + sakert_filnamn(titel.replace('.', '_'))


def regionkort_artikel(wd, ne_wikipedia=None):
    """(språk, titel) för artikeln som hämtas: engelska om den finns, annars svenska, tyska, spanska eller franska; saknas Wikidata-posten
    används Natural Earths egen länk."""
    for l in WIKIPEDIA_SPRAK:
        if (wd or {}).get('wiki', {}).get(l):
            return l, wd['wiki'][l]
    if ne_wikipedia and not (wd or {}).get('wiki'):
        return 'en', urllib.parse.unquote(ne_wikipedia.rsplit('/wiki/', 1)[-1]).replace('_', ' ')
    return None


def regionkort_mal(rk):
    """Alla poster som får underlag: enheterna och de grupper vars Wikidata-post hittades."""
    mal = [{'nyckel': e['adm1'], 'qid': e['qid'], 'ne_wikipedia': e['ne_wikipedia']} for e in rk['enheter']]
    return mal + [{'nyckel': g['nyckel'], 'qid': g['qid'], 'ne_wikipedia': None} for g in rk['grupper'] if g['qid']]


def regionkort_media_poster(mal, svar, annan=()):
    """Artikelinledningen och högst två flaggor och två vapen per post, utom det som redan finns i en annan inkommande-mapp."""
    poster = []
    for m in mal:
        s = svar.get(m['qid']) if m['qid'] else None
        id_ = m['qid'] or sakert_filnamn(m['nyckel'])
        art = regionkort_artikel(s, m['ne_wikipedia'])
        if art:
            poster.append({'ref': wikipedia_url_sprak(*art), 'id': id_, 'passa': False, 'filnamn': wikipedia_filnamn_sprak(*art), 'typ': 'json'})
        for b in (s['flaggor'] + s['vapen']) if s else []:
            poster.append({'ref': b['commons'], 'id': id_, 'passa': False, 'filnamn': None})
    return [p for p in poster if p['ref'] not in annan]


def regionnamn(ne, wd):
    """Namn på fem språk och varifrån varje kommer. Per språk: Wikidatas etikett på språket, annars Natural Earths namn på språket,
    annars engelska (Wikidata, sedan Natural Earth), annars det lokala namnet (officiellt eller inhemskt namn i Wikidata, sedan
    Natural Earths lokala). Ger (namn, källa, lokalt); källa är wikidata, natural-earth, engelska eller lokalt."""
    wd = wd or {}
    etiketter = wd.get('namn', {})
    lokalt = next(iter(sorted((wd.get('officiellt') or {}).values())), None) or next(iter(sorted((wd.get('inhemskt') or {}).values())), None) or ne.get('lokalt')
    en = etiketter.get('en') or ne.get('en')
    namn, kalla = {}, {}
    for l in SPRAK:
        for text, k in ((etiketter.get(l), 'wikidata'), (ne.get(l), 'natural-earth'), (en, 'engelska'), (lokalt, 'lokalt')):
            if text:
                namn[l], kalla[l] = text, k
                break
    return namn, kalla, lokalt


def redan_hamtade_filer(foralder, utom=None):
    """{referens: 'mapp/fil'} för filer som redan finns som 'ok' i en annan mapp under foralder (inkommande/), till exempel lander-1."""
    ut = {}
    for f in sorted(Path(foralder).glob('*/index.json')):
        if f.parent.name == utom:
            continue
        try:
            d = json.loads(f.read_text(encoding='utf-8'))
        except (OSError, ValueError):
            continue
        for x in d.get('filer', []):
            if x.get('status') == 'ok' and (f.parent / x.get('fil', '')).is_file():
                ut.setdefault(x['ref'], f'{f.parent.name}/{x["fil"]}')
    return ut


def skriv_regionkort_manifest(mapp, rk, index=None, annan=None, idag=None, minst=REGIONKORT_MINST):
    """regionkort.json: per region Natural Earth-fälten, Wikidata, namn på fem språk med källa, artikel, flaggor och vapen (med filen
    som hämtades, eller i vilken annan mapp den redan finns) och en kontrollruta med det som en människa bör se över."""
    svar = regionkort_alla_svar(mapp, rk)
    hamtade = {f['ref']: f.get('fil') for f in (index or {}).get('filer', []) if f.get('status') == 'ok'}
    annan = annan or {}

    def fil(ref):
        return (hamtade.get(ref), None) if hamtade.get(ref) else (annan.get(ref), 'annan mapp') if annan.get(ref) else (None, None)

    def bild(b):
        f, var = fil(b['commons'])
        return dict(b, fil=f, **({'var': var} if var else {}))
    ut, kontroll = [], {'utanWikidata': [], 'utanArtikel': [], 'namnAvviker': [], 'namnReserv': {}, 'gruppUtanWikidata': []}
    poster = [dict(e, grupp_post=False, ne=e['ne']) for e in rk['enheter']] + [
        {'adm1': g['nyckel'], 'adm0': g['adm0'], 'iso_3166_2': None, 'land': g['land'], 'typ': 'region (sammanslagen)', 'handelser': g['handelser'],
         'qid': g['qid'], 'ne_wikipedia': None, 'ne': {'en': g['namn']}, 'enheter': g['enheter'], 'grupp_post': True} for g in rk['grupper'] if g['qid']]
    for g in rk['grupper']:
        if not g['qid']:
            kontroll['gruppUtanWikidata'].append(g['nyckel'])
    for p in poster:
        wd = svar.get(p['qid']) if p['qid'] else None
        namn, kalla, lokalt = regionnamn(p['ne'], wd)
        art = regionkort_artikel(wd, p['ne_wikipedia'])
        artikel = None
        if art:
            f, var = fil(wikipedia_url_sprak(*art))
            artikel = {'sprak': art[0], 'titel': art[1], 'fil': f, **({'var': var} if var else {})}
        post = {k: p[k] for k in ('adm1', 'adm0', 'iso_3166_2', 'land', 'typ', 'handelser', 'qid')}
        post.update({'grupp': p['grupp_post'], 'ne': p['ne'], 'namn': namn, 'namnKalla': kalla, 'lokaltNamn': lokalt, 'artikel': artikel})
        if p['grupp_post']:
            post['enheter'] = p['enheter']
        if wd:
            post.update({'iso_3166_2_wikidata': wd['P300'], 'typer': wd['P31'], 'koord': wd['koord'], 'grundat': wd['P571'],
                         'officielltNamn': wd['officiellt'], 'flaggor': [bild(b) for b in wd['flaggor']], 'vapen': [bild(b) for b in wd['vapen']]})
        ut.append(post)
        if not p['qid']:
            kontroll['utanWikidata'].append(p['adm1'])
        if not artikel or not artikel['fil']:
            kontroll['utanArtikel'].append(p['adm1'])
        if wd and wd['namn'].get('en') and p['ne'].get('en') and _norm(wd['namn']['en']) != _norm(p['ne']['en']):
            kontroll['namnAvviker'].append({'adm1': p['adm1'], 'naturalEarth': p['ne']['en'], 'wikidata': wd['namn']['en']})
        for l, k in kalla.items():
            if k in ('engelska', 'lokalt'):
                kontroll['namnReserv'].setdefault(l, []).append(p['adm1'])
        saknas = [l for l in SPRAK if l not in namn]
        if saknas:
            kontroll.setdefault('namnSaknas', []).append({'adm1': p['adm1'], 'sprak': saknas})
    d = {'schema': 'historia-globen/regionkort-inkommande@1', 'datum': idag or date.today().isoformat(), 'minstHandelser': minst,
         'kalla': 'Wikidata (CC0), Natural Earth (public domain), engelska och andra Wikipedia (CC BY-SA 4.0, bara som underlag) och Wikimedia Commons (licens per fil)',
         'regler': {'namn': 'Wikidata på språket, annars Natural Earth på språket, annars engelska, annars lokalt namn (namnKalla säger vilket)',
                    'artikel': 'engelska Wikipedia om den finns, annars sv, de, es, fr; saknas Wikidata-posten används Natural Earths egen länk',
                    'par': 'Wikidata-posten är Natural Earths eget fält wikidataid; grupperna hittas via överordnat område (P131) med samma engelska namn'},
         'regioner': ut, 'kontroll': kontroll,
         'sparqlFiler': [f + '.json' for n, q in ((REGIONKORT_SVAR, regionkort_alla_qids(rk)[0]), (REGIONKORT_GRUPPER, regionkort_alla_qids(rk)[1]),
                                                   (REGIONKORT_FORALDRAR, sorted({q for g in rk['grupper'] for q in g['medlemmar']})))
                         for f, _ in regionkort_bitar(q, n)]}
    (Path(mapp) / REGIONKORT_MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return d


# ---------------------------------------------------------------- jordens historia (#3206, version 8)
PBDB = 'https://paleobiodb.org/data1.2/'
PBDB_GRUPPER = ('Dinosauria', 'Pterosauria', 'Ichthyosauria', 'Plesiosauria', 'Mosasauridae', 'Trilobita')
JORD_MANIFEST = 'jordens-historia.json'
JORD_TITLAR = (  # händelser i jordens historia: bara pekare till artiklar; årtal och fakta läses ur källorna efteråt
    'Giant-impact hypothesis', 'Great Oxidation Event', 'Snowball Earth', 'Rodinia', 'Ediacaran biota', 'Cambrian explosion',
    'Great Ordovician Biodiversification Event', 'Late Ordovician mass extinction', 'Late Devonian mass extinction',
    'Carboniferous rainforest collapse', 'Pangaea', 'Permian–Triassic extinction event', 'Triassic–Jurassic extinction event',
    'Gondwana', 'Cretaceous–Paleogene extinction event', 'Chicxulub crater', 'Paleocene–Eocene Thermal Maximum',
    'Quaternary glaciation', 'Last Glacial Maximum')


def pbdb_poster():
    """PBDB (CC0, datainfo ger licensen i varje svar): ICS-tidsskalan och, per grupp, alla fynd med dagens och forntida
    koordinater (GPlates) och alla släkten med första och sista förekomst."""
    poster = [{'ref': PBDB + 'intervals/list.json?scale_id=1&datainfo', 'id': None, 'passa': False, 'filnamn': 'pbdb-tidsskala', 'typ': 'json'}]
    for g in PBDB_GRUPPER:
        poster.append({'ref': PBDB + f'occs/list.json?base_name={g}&show=coords,paleoloc,class,loc,strat&limit=all&datainfo',
                       'id': None, 'passa': False, 'filnamn': f'pbdb-fynd-{g.lower()}', 'typ': 'json'})
        poster.append({'ref': PBDB + f'taxa/list.json?base_name={g}&rank=genus&show=app,common,attr&limit=all&datainfo',
                       'id': None, 'passa': False, 'filnamn': f'pbdb-slakten-{g.lower()}', 'typ': 'json'})
    return poster


def jord_teman():
    """Händelserna i jordens historia som ett tema, så att samma två varv som --teman hämtar Wikidata, artiklar och bilder."""
    return [{'issue': 3206, 'fil': 'tools/hamta_lokalt.py (JORD_TITLAR)', 'qids': [], 'titlar': list(JORD_TITLAR)}]


JORD_ARTER_FIL = 'data/utkast/jordens-historia/urval-arter.json'


def jord_arter_teman(rot=None):
    """Släktena i urvalet (#52) som ett tema: bara namnen ur urvalsfilen, som pekare till engelska Wikipedia-artiklar. Allt annat
    (år, plats, bild) läses ur Wikidata och artikeln efteråt; ett namn utan artikel hamnar bland de ej hämtade."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    fil = rot / JORD_ARTER_FIL
    if not fil.exists():
        raise ValueError(f'hittar inte {JORD_ARTER_FIL}: kör git pull så att urvalet av släkten finns')
    namn = []
    for a in json.loads(fil.read_text(encoding='utf-8')).get('arter', []):
        if a.get('namn') and a['namn'] not in namn:
            namn.append(a['namn'])
    if not namn:
        raise ValueError(f'{JORD_ARTER_FIL} har inga släkten')
    return [{'issue': 52, 'fil': JORD_ARTER_FIL, 'qids': [], 'titlar': namn}]


def skriv_jord_manifest(mapp, index=None, idag=None):
    """jordens-historia.json: vilka PBDB-filer som hämtades och licensen som varje svar anger."""
    hamtade = {f['ref']: f.get('fil') for f in (index or {}).get('filer', []) if f.get('status') == 'ok'}
    filer = []
    for p in pbdb_poster():
        f = hamtade.get(p['ref'])
        lic = None
        if f and (Path(mapp) / f).exists():
            try:
                d = json.loads((Path(mapp) / f).read_text(encoding='utf-8'))
                lic = {'licens': d.get('data_license'), 'url': d.get('license_url'), 'poster': len(d.get('records', []))}
            except ValueError:
                pass
        filer.append({'fil': f, 'adress': p['ref'], **(lic or {})})
    d = {'schema': 'historia-globen/jordens-historia-inkommande@1', 'datum': idag or date.today().isoformat(),
         'pbdb': filer, 'handelser': TEMA_MANIFEST + ' (samma format som --teman, issue 3206)'}
    (Path(mapp) / JORD_MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def adresser(post, original, bredd):
    """[(etikett, url)] att prova i ordning, eller kastar EjHamtad om referensen inte går att tolka."""
    titel = commons_titel(post['ref'])
    if titel:
        # En ljudfil i 960 px bredd är Wikimedias filikon (#4666): ljud hämtas alltid som original
        if original or not bredd or LJUDANDELSER.search(titel):
            return titel, [('original', filepath_url(titel))]
        return titel, [(f'{bredd} px', filepath_url(titel, bredd)), ('original', filepath_url(titel))]
    if post['ref'].startswith('https://'):
        host = urllib.parse.urlsplit(post['ref']).hostname or ''
        if host.endswith('loc.gov') and '/item/' in post['ref']:
            raise EjHamtad('Library of Congress-poster stöds inte här: ge bildens direktadress (tile.loc.gov/…) i en --urls-fil')
        return None, [('adress', post['ref'])]
    raise EjHamtad('okänd referens: ge File:Namn.ext, en commons.wikimedia.org/wiki/File:-adress eller (i --urls) en https-adress')


def malnamn(post, titel, typ):
    """Filnamn i mappen: <id>__<Commons-namn>.<riktig ändelse>, eller bara namnet när det inte finns något id."""
    if post['filnamn']:
        bas = Path(post['filnamn']).stem if Path(post['filnamn']).suffix else post['filnamn']
        return sakert_filnamn(bas) + '.' + typ
    if titel:
        bas = Path(titel.split(':', 1)[1]).stem
    else:
        bas = Path(urllib.parse.unquote(urllib.parse.urlsplit(post['ref']).path)).stem or 'fil'
    namn = sakert_filnamn(bas)
    if post['id']:
        namn = sakert_filnamn(post['id']) + '__' + namn
    return namn + '.' + typ


# ---------------------------------------------------------------- körning
def las_index(mapp):
    f = Path(mapp) / 'index.json'
    if f.exists():
        try:
            d = json.loads(f.read_text(encoding='utf-8'))
            if d.get('schema') == SCHEMA:
                return d
        except ValueError:
            pass
    return {'schema': SCHEMA, 'filer': []}


def skriv_index(mapp, index):
    f = Path(mapp) / 'index.json'
    tmp = f.with_suffix('.tmp')
    tmp.write_text(json.dumps(index, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    os.replace(tmp, f)


def kor(poster, mapp, hamtare, original=False, bredd=MINIATYR_BREDD, paus=PAUS, sleep=time.sleep, logg=print, idag=None):
    """Hämtar varje post till mapp. Returnerar index (dict). Skriver index.json efter varje fil, så att ett avbrott inte förlorar något."""
    mapp = Path(mapp)
    mapp.mkdir(parents=True, exist_ok=True)
    index = las_index(mapp)
    idag = idag or date.today().isoformat()
    klara = {f['ref']: f for f in index['filer'] if f.get('status') == 'ok' and (mapp / f['fil']).exists()}
    index['filer'] = [f for f in index['filer'] if f['ref'] in klara]  # ej hämtade tas om i den här körningen
    stoppad = None
    forsta = True
    for i, p in enumerate(poster, 1):
        ref = p['ref']
        if ref in klara:
            logg(f'[{i}/{len(poster)}] hoppar över (redan hämtad): {ref}')
            continue
        if stoppad:
            index['filer'].append({'ref': ref, 'id': p['id'], 'status': 'ej hämtad', 'skal': f'avbröts: {stoppad}'})
            continue
        if not forsta:
            sleep(paus)
        forsta = False
        logg(f'[{i}/{len(poster)}] {p["filnamn"] if p.get("typ") == "json" else ref}')  # en SPARQL-adress är lång
        post = {'ref': ref, 'id': p['id'], 'status': None}
        try:
            titel, kandidater = adresser(p, original, bredd)
            fel = []
            for etikett, url in kandidater:
                try:
                    data = hamtare.hamta(url, accept=ACCEPT_WEBBSIDA) if ar_webbsida(p) else hamtare.hamta(url)
                except EjHamtad as e:
                    fel.append(f'{etikett}: {e}')
                    logg(f'    {etikett}: {e}')
                    if isinstance(e, ForStor) and etikett == 'original' and titel and re.search(r'\.(?:flac|wav)$', titel, re.I):
                        kandidater.append(('mp3-version från Commons', mp3_url(titel)))  # provas i nästa varv
                    continue
                typ = jsontyp(data) if p.get('typ') == 'json' else htmltyp(data) if ar_webbsida(p) else filtyp(data)
                if typ is None:
                    vad = 'inget giltigt JSON-svar' if p.get('typ') == 'json' else 'ingen webbsida' if ar_webbsida(p) else 'ingen bild- eller SVG-fil'
                    fel.append(f'{etikett}: svaret är {vad} (börjar med {data[:40]!r})')
                    logg(f'    {etikett}: {fel[-1].split(": ", 1)[1]}')
                    continue
                if titel and LJUDANDELSER.search(titel) and typ not in LJUDTYPER:
                    fel.append(f'{etikett}: svaret är inte en ljudfil ({typ})')
                    logg(f'    {fel[-1].split(": ", 1)[1]}')
                    continue
                fil = malnamn(p, titel, typ)
                (mapp / fil).write_bytes(data)
                post.update({'status': 'ok', 'fil': fil, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
                             'hamtad_som': etikett, 'url': url, 'datum': idag})
                if p['passa']:
                    post['passa'] = True
                logg(f'    ok: {fil} ({len(data) // 1000} kB, {etikett})')
                break
            if post['status'] != 'ok':
                post.update({'status': 'ej hämtad', 'skal': '; '.join(fel)})
        except EjHamtad as e:
            post.update({'status': 'ej hämtad', 'skal': str(e)})
            logg(f'    {e}')
        except Stopp as e:
            stoppad = str(e)
            post.update({'status': 'ej hämtad', 'skal': stoppad})
            logg(f'    STOPP: {e}')
        index['filer'].append(post)
        skriv_index(mapp, index)
    index['stoppad'] = stoppad
    skriv_index(mapp, index)
    return index


def skriv_ej_hamtade(mapp, poster, index):
    """Rader som går att köra igen: samma format som --lista."""
    ej = {f['ref'] for f in index['filer'] if f.get('status') != 'ok'}
    rader = [f'# Ej hämtade av tools/hamta_lokalt.py {date.today().isoformat()}; kör igen med --lista']
    for p in poster:
        if p['ref'] in ej:
            rader.append('\t'.join([p['ref']] + ([p['id'] or ''] if p['id'] or p['passa'] else []) + (['passa-in'] if p['passa'] else [])))
    f = Path(mapp) / 'ej-hamtade.txt'
    if len(rader) == 1:
        if f.exists():
            f.unlink()  # allt är hämtat nu: en gammal lista ska inte ligga kvar
        return None
    f.write_text('\n'.join(rader) + '\n', encoding='utf-8')
    return f


def rapport(index, mapp, logg=print):
    ok = [f for f in index['filer'] if f.get('status') == 'ok']
    ej = [f for f in index['filer'] if f.get('status') != 'ok']
    mb = sum(f['bytes'] for f in ok) / 1_000_000
    logg('')
    logg(f'Klart: {len(ok)} hämtade ({mb:.1f} MB), {len(ej)} ej hämtade. Mapp: {Path(mapp).resolve()}')
    for f in ej:
        logg(f'  EJ HÄMTAD: {f["ref"]}: {f.get("skal")}')
    if index.get('stoppad'):
        logg('')
        logg('Wikimedia bad oss vänta. Vänta cirka tio minuter och kör exakt samma kommando igen: det som redan är hämtat hoppas över.')


# ---------------------------------------------------------------- upp till repot
def git(args, cwd, check=True):
    r = subprocess.run(['git'] + args, cwd=str(cwd), stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True)
    if check and r.returncode != 0:
        raise RuntimeError(f'git {" ".join(args)} misslyckades: {r.stderr.strip() or r.stdout.strip()}')
    return r.stdout.strip()


def kontrollera_git_identitet(mapp):
    """Kastar RuntimeError med exakta kommandon om git inte vet vem du är (annars faller commit först efter nedladdningen)."""
    try:
        rot = Path(git(['rev-parse', '--show-toplevel'], Path(mapp).resolve() if Path(mapp).exists() else Path.cwd()))
    except (RuntimeError, OSError) as e:
        raise RuntimeError('du står inte i en git-kopia av repot: kör verktyget från historia-globen-mappen') from e
    if not git(['config', 'user.email'], rot, check=False) or not git(['config', 'user.name'], rot, check=False):
        raise RuntimeError('git vet inte vem du är (namn och e-post saknas). Kör detta en gång i projektmappen, med ditt eget namn och din e-post, '
                           'och kör sedan samma kommando igen:\n'
                           '  git config user.name "Ditt Namn"\n'
                           '  git config user.email "din.epost@example.com"')


def push(mapp, namn, logg=print):
    """Egen gren inkommande/<namn>, bara den här mappen committas, grenen pushas, och du hamnar på din gren igen.
    Misslyckas commit eller push städas grenen och indexet bort, så att ett nytt försök börjar rent."""
    mapp = Path(mapp).resolve()
    try:
        rot = Path(git(['rev-parse', '--show-toplevel'], mapp))
    except (RuntimeError, OSError) as e:
        raise RuntimeError('mappen ligger inte i en git-kopia av repot: kör verktyget från historia-globen-mappen') from e
    if rot not in mapp.parents and rot != mapp:
        raise RuntimeError('mappen ligger utanför repot')
    kontrollera_git_identitet(mapp)
    ursprung = git(['rev-parse', '--abbrev-ref', 'HEAD'], rot)
    gren = f'inkommande/{sakert_filnamn(namn)}'
    finns = git(['branch', '--list', gren], rot) or git(['ls-remote', '--heads', 'origin', gren], rot, check=False)
    if finns:
        gren += '-' + datetime.now().strftime('%H%M')
    if gren.split('/')[-1] in ('main', 'production') or gren in ('main', 'production'):
        raise RuntimeError('vägrar använda main eller production')
    rel = str(mapp.relative_to(rot))
    git(['switch', '-c', gren], rot)
    klart = False
    try:
        git(['add', '--', rel], rot)
        git(['commit', '-m', f'Inkommande filer: {namn} (hämtade lokalt med tools/hamta_lokalt.py)', '--', rel], rot)
        git(['push', '-u', 'origin', gren], rot)
        klart = True
    finally:
        if ursprung and ursprung != 'HEAD':
            git(['switch', ursprung], rot, check=False)
            if not klart:
                git(['reset', '-q', '--', rel], rot, check=False)
                if git(['rev-list', '--count', f'{ursprung}..{gren}'], rot, check=False) in ('', '0'):
                    git(['branch', '-D', gren], rot, check=False)  # inget committades: ta bort den tomma grenen
    logg(f'Uppladdat på grenen {gren}. Skriv till Claude Code att grenen {gren} finns, så läggs filerna in.')
    return gren


# ---------------------------------------------------------------- naturdata: skogens historia och klimatzoner (#3667, #55)
# Förstudierna docs/forstudier/2026-12-15-skogens-historia-3667.md och 2026-12-15-klimatzoner-55.md. Alla licenser lästes på
# källornas sidor 2026-12-15. Verktyget hämtar och bantar bara; det väljer inga steg och skriver ingen data i data/.
NATURDATA_MANIFEST = 'naturdata.json'
NATURDATA_GRUPPER = ('skog', 'klimat', 'forr')
NATURDATA_BLOCK = 256 * 1024     # så stora bitar läses ur ett zip-arkiv åt gången (HTTP Range)
BECK_ZIP = 'https://ndownloader.figshare.com/files/61012822'  # koppen_geiger_tif.zip, figshare 21789074 v2 (130 MB)
BECK_PERIODER = ('1901_1930', '1931_1960', '1961_1990', '1991_2020')  # framtidsscenarierna hämtas inte: de är inte historia
LANDCLIM = 'https://download.pangaea.de/dataset/937075/files/'
LANDCLIM_ZIP = LANDCLIM + 'LANDCLIMII.RV.results.JUN2021.zip'
LANDCLIM_KOLUMNER = ('LCGRID_ID', 'lonDD', 'latDD', 'ET', 'ST', 'OL')  # vintergröna träd, sommargröna träd, öppen mark (procent)
REVEALS_NA = 'https://datadryad.org/api/v2/datasets/doi%3A10.5061%2Fdryad.c2fqz61m5/download'  # Dryad svarar 403 från molnet
BIOME6000 = 'https://researchdata.reading.ac.uk/99/1/BIOME%206000%20DB%20classified%20plotfile_v1.csv'
BIOME6000_KOLUMNER = ('Target age (ka)', 'Site Name', 'Latitude', 'Longitude', 'Biome 6000 Consolidated Name', 'MegaBiomes (Scheme 2)')
BIOME6000_AR = ('6', '21')       # 6 000 och 21 000 år sedan; nutiden (0 ka, 9 117 platser) behövs inte

NATURDATA_KALLOR = (
    {'id': 'beck-2023-koppen', 'grupp': 'klimat',
     'titel': 'High-resolution (1 km) Köppen-Geiger maps for 1901–2099 based on constrained CMIP6 projections (Beck m.fl. 2023), version 2',
     'sida': 'https://doi.org/10.6084/m9.figshare.21789074.v2', 'artikel': 'https://doi.org/10.1038/s41597-023-02549-6',
     'licens': 'CC BY 4.0',
     'licensnot': 'figshare-posten (DataCite) och artikeln: CC BY 4.0. gloh2o.org/koppen skriver CC BY 4.0 i texten men länkar till '
                  'CC BY-NC 4.0: källorna skiljer sig (läst 2026-12-15). figshares API visar i dag ingen licens alls.',
     'visar': 'Köppen–Geiger-klasser räknade ur interpolerade mätningar, 30-årsperioder 1901–2020 (0,1° och 0,5°)'},
    {'id': 'landclim2-reveals-europa', 'grupp': 'skog',
     'titel': 'A full Holocene record of transient gridded vegetation cover in Europe (LandClimII, Fyfe, Githumbi m.fl. 2021)',
     'sida': 'https://doi.org/10.1594/PANGAEA.937075', 'artikel': 'https://doi.org/10.5194/essd-14-1581-2022',
     'licens': 'CC BY 4.0', 'licensnot': 'PANGAEA-posten: CC BY 4.0; artikeln (ESSD) CC BY 4.0.',
     'visar': 'pollenbaserad andel vintergröna träd, sommargröna träd och öppen mark i rutor om 1°, Europa, 25 tidsfönster '
              '11 700 år före 1950 till i dag (REVEALS-modellen); medelfel och rutornas kvalitet i egna filer'},
    {'id': 'reveals-nordamerika', 'grupp': 'skog',
     'titel': 'North America Holocene land cover: REVEALS-GMRF (Dawson m.fl. 2025)',
     'sida': 'https://doi.org/10.5061/dryad.c2fqz61m5', 'artikel': None,
     'licens': 'CC0 1.0', 'licensnot': 'Dryad-posten (DataCite): CC0. Den interpolerade versionen på GitHub ingår inte i posten '
                                     '"på grund av en licenskonflikt" och hämtas inte.',
     'visar': 'pollenbaserad andel vintergröna träd och buskar, sommargröna träd och buskar och öppen mark, Nordamerika, samma 25 tidsfönster'},
    {'id': 'biome6000', 'grupp': 'forr',
     'titel': 'BIOME 6000 DB classified plotfile version 1 (Harrison 2017)',
     'sida': 'https://doi.org/10.17864/1947.99', 'artikel': None,
     'licens': 'CC BY 4.0', 'licensnot': 'University of Readings post (DataCite och sidan): CC BY 4.0.',
     'visar': 'vegetationstyp (biom) rekonstruerad ur pollen på enskilda platser för 6 000 och 21 000 år sedan; inte klimat direkt'},
)


def naturdata_poster(grupper=NATURDATA_GRUPPER):
    """Alla filer som läget ska ge, i ordning. 'del' är filens namn i ett zip-arkiv (läses med delhämtning), 'banta' säger hur en
    CSV krymps. ref är unik per fil, så att index.json och en omkörning hoppar över det som redan finns."""
    poster = []

    def lagg(kalla, url, fil, typ, del_=None, banta=None):
        poster.append({'ref': url + ('#' + del_ if del_ else ''), 'id': kalla, 'passa': False, 'filnamn': fil,
                       'url': url, 'del': del_, 'typ': typ, 'banta': banta})
    if 'klimat' in grupper:
        lagg('beck-2023-koppen', BECK_ZIP, 'klimat/beck-2023-legend.txt', 'text', 'legend.txt')
        for p in BECK_PERIODER:
            for upp in ('0p1', '0p5'):
                lagg('beck-2023-koppen', BECK_ZIP, f'klimat/koppen-{p}-{upp}.tif', 'tif', f'{p}/koppen_geiger_{upp}.tif')
    if 'skog' in grupper:
        for tw in range(1, 26):
            lagg('landclim2-reveals-europa', LANDCLIM_ZIP, f'skog/landclim2-tw{tw:02d}-andel.csv', 'csv',
                 f'LANDCLIMII.RV.means.JUN2021/TW{tw}.RV.estimates.jun21.csv', 'landclim')
            lagg('landclim2-reveals-europa', LANDCLIM_ZIP, f'skog/landclim2-tw{tw:02d}-medelfel.csv', 'csv',
                 f'LANDCLIMII.RV.standarderrors.JUN2021/TW{tw}.RV.standarderrors.jun21.csv', 'landclim')
        lagg('landclim2-reveals-europa', LANDCLIM + 'GC_quality_by_TW.xlsx', 'skog/landclim2-kvalitet.xlsx', 'zip')
        lagg('reveals-nordamerika', REVEALS_NA, 'skog/reveals-nordamerika.zip', 'zip')
    if 'forr' in grupper:
        lagg('biome6000', BIOME6000, 'forr/biome6000-6ka-21ka.csv', 'csv', banta='biome6000')
    return poster


class RangeFil(io.RawIOBase):
    """En fil på nätet som zipfile kan läsa: varje läsning blir en HTTP Range-förfrågan, i bitar om NATURDATA_BLOCK som sparas.
    Så hämtas bara innehållsförteckningen och de filer som behövs, inte hela arkivet (Becks arkiv är 130 MB)."""

    def __init__(self, url, hamtare, block=NATURDATA_BLOCK):
        self.url, self.hamtare, self.block, self.pos, self.bitar = url, hamtare, block, 0, {}
        _, huvud = hamtare.hamta(url, intervall=(0, 0), med_huvud=True)
        m = re.search(r'/(\d+)\s*$', huvud.get('content-range', ''))
        if not m:
            raise EjHamtad('servern anger ingen storlek (Content-Range), så filer i arkivet kan inte läsas var för sig')
        self.storlek = int(m.group(1))

    def readable(self):
        return True

    def seekable(self):
        return True

    def tell(self):
        return self.pos

    def seek(self, pos, varifran=0):
        self.pos = {0: pos, 1: self.pos + pos, 2: self.storlek + pos}[varifran]
        return self.pos

    def _bit(self, n):
        if n not in self.bitar:
            start = n * self.block
            self.bitar[n] = self.hamtare.hamta(self.url, intervall=(start, min(start + self.block, self.storlek) - 1))
        return self.bitar[n]

    def read(self, antal=-1):
        slut = self.storlek if antal is None or antal < 0 else min(self.storlek, self.pos + antal)
        ut = bytearray()
        while self.pos < slut:
            n, i = divmod(self.pos, self.block)
            bit = self._bit(n)[i:i + slut - self.pos]
            if not bit:
                break
            ut += bit
            self.pos += len(bit)
        return bytes(ut)

    def readinto(self, b):
        d = self.read(len(b))
        b[:len(d)] = d
        return len(d)


def _text(data, reserv=('cp1252', 'latin-1')):
    for kod in ('utf-8-sig',) + tuple(reserv):
        try:
            return data.decode(kod)
        except UnicodeDecodeError:
            continue
    return data.decode('latin-1', 'replace')


def banta_csv(data, satt):
    """Krymper en CSV till de kolumner som behövs. Kastar EjHamtad om en kolumn saknas (fel fil eller ändrat format)."""
    # BIOME 6000-filen är kodad i Mac Roman (byte 0x81 = Å, 0x9A = ö: "Åkerhultagöl"), inte i UTF-8 eller Windows-1252
    rader = list(csv.reader(io.StringIO(_text(data, ('mac_roman',) if satt == 'biome6000' else ('cp1252', 'latin-1')), newline='')))
    if not rader:
        raise EjHamtad('tom CSV')
    huvud = [h.strip() for h in rader[0]]
    kolumner = LANDCLIM_KOLUMNER if satt == 'landclim' else BIOME6000_KOLUMNER
    saknas = [k for k in kolumner if k not in huvud]
    if saknas:
        raise EjHamtad(f'kolumnerna {", ".join(saknas)} saknas (kolumnerna är {", ".join(huvud[:8])} …)')
    idx = [huvud.index(k) for k in kolumner]
    ut = io.StringIO()
    w = csv.writer(ut, lineterminator='\n')
    w.writerow(kolumner)
    for r in rader[1:]:
        if len(r) < len(huvud):
            continue
        if satt == 'biome6000' and r[huvud.index('Target age (ka)')].strip() not in BIOME6000_AR:
            continue
        w.writerow([r[i].strip() for i in idx])
    return ut.getvalue().encode('utf-8')


def naturdata_kontroll(data, typ):
    """None om filen ser ut som det den ska vara, annars en förklaring (ett felmeddelande från servern sparas aldrig som data)."""
    if typ == 'tif':
        return None if filtyp(data) == 'tif' else f'ingen GeoTIFF (börjar med {data[:20]!r})'
    if typ == 'zip':
        return None if filtyp(data) == 'zip' else f'inget zip-arkiv (börjar med {data[:20]!r})'
    text = _text(data[:4000]).lower()
    if '<html' in text or '<!doctype' in text:
        return 'svaret är en webbsida, inte data'
    if typ == 'text' and 'köppen' not in _text(data).lower():
        return 'teckenförklaringen nämner inte Köppen'
    return None


def naturdata_kor(poster, mapp, hamtare, paus=PAUS, sleep=time.sleep, logg=print, idag=None, oppna_zip=None):
    """Som kor(), men för filer i zip-arkiv och CSV som krymps. Skriver index.json efter varje fil."""
    mapp = Path(mapp)
    mapp.mkdir(parents=True, exist_ok=True)
    index = las_index(mapp)
    idag = idag or date.today().isoformat()
    klara = {f['ref']: f for f in index['filer'] if f.get('status') == 'ok' and (mapp / f['fil']).exists()}
    index['filer'] = [f for f in index['filer'] if f['ref'] in klara]
    oppna_zip = oppna_zip or (lambda url: zipfile.ZipFile(RangeFil(url, hamtare)))
    arkiv, arkivfel, stoppad, forsta = {}, {}, None, True
    for i, p in enumerate(poster, 1):
        if p['ref'] in klara:
            logg(f'[{i}/{len(poster)}] hoppar över (redan hämtad): {p["filnamn"]}')
            continue
        post = {'ref': p['ref'], 'id': p['id'], 'status': None}
        if stoppad:
            post.update({'status': 'ej hämtad', 'skal': f'avbröts: {stoppad}'})
            index['filer'].append(post)
            continue
        if not forsta:
            sleep(paus)
        forsta = False
        logg(f'[{i}/{len(poster)}] {p["filnamn"]}')
        try:
            if p['del']:
                if p['url'] in arkivfel:
                    raise EjHamtad(arkivfel[p['url']])
                if p['url'] not in arkiv:
                    try:
                        arkiv[p['url']] = oppna_zip(p['url'])
                    except (EjHamtad, zipfile.BadZipFile) as e:
                        arkivfel[p['url']] = f'arkivet gick inte att öppna: {e}'
                        raise EjHamtad(arkivfel[p['url']])
                try:
                    data = arkiv[p['url']].read(p['del'])
                except KeyError:
                    raise EjHamtad(f'{p["del"]} finns inte i arkivet (har det fått en ny version?)')
            else:
                data = hamtare.hamta(p['url'])
            fel = naturdata_kontroll(data, p['typ'])
            if fel:
                raise EjHamtad(fel)
            original = len(data)
            if p['banta']:
                data = banta_csv(data, p['banta'])
            (mapp / p['filnamn']).parent.mkdir(parents=True, exist_ok=True)
            (mapp / p['filnamn']).write_bytes(data)
            post.update({'status': 'ok', 'fil': p['filnamn'], 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
                         'hamtad_som': 'del av arkiv' if p['del'] else 'hel fil', 'url': p['url'], 'datum': idag})
            if p['banta']:
                post['bytes_fore_bantning'] = original
            logg(f'    ok: {p["filnamn"]} ({max(1, len(data) // 1000)} kB)')
        except EjHamtad as e:
            post.update({'status': 'ej hämtad', 'skal': str(e)})
            logg(f'    {e}')
        except Stopp as e:
            stoppad = str(e)
            post.update({'status': 'ej hämtad', 'skal': stoppad})
            logg(f'    STOPP: {e}')
        index['filer'].append(post)
        skriv_index(mapp, index)
    index['stoppad'] = stoppad
    skriv_index(mapp, index)
    return index


def skriv_naturdata_manifest(mapp, index, grupper=NATURDATA_GRUPPER, idag=None):
    """naturdata.json: källa, licens (med det som skiljer sig), vad datan visar och vilka filer som hör till varje källa."""
    filer = {}
    for f in index.get('filer', []):
        filer.setdefault(f['id'], []).append({k: f.get(k) for k in ('fil', 'status', 'bytes', 'sha256', 'skal') if f.get(k) is not None})
    d = {'schema': 'historia-globen/naturdata-inkommande@1', 'datum': idag or date.today().isoformat(),
         'anmarkning': 'Modellerad och rekonstruerad naturdata, inte kartor från tiden. Inget av detta ligger i appen; '
                       'agenten bedömer enligt källpolicyn efter DasKrokodils beslut (#3667, #55).',
         'kallor': [dict(k, filer=filer.get(k['id'], [])) for k in NATURDATA_KALLOR if k['grupp'] in grupper]}
    (Path(mapp) / NATURDATA_MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return d


def naturdata_redan_uppladdad(namn, rot=None):
    """Grenens namn om inkommande/<namn> redan finns på GitHub (då behöver inget hämtas igen), annars None."""
    gren = f'inkommande/{sakert_filnamn(namn)}'
    try:
        return gren if git(['ls-remote', '--heads', 'origin', gren], rot or Path.cwd(), check=False) else None
    except OSError:
        return None


def naturdata_main(a, logg=print):
    grupper = NATURDATA_GRUPPER if a.naturdata == 'alla' else (a.naturdata,)
    mapp = Path(a.ut) / a.namn
    gren = naturdata_redan_uppladdad(a.namn)
    if gren and not (mapp / 'index.json').exists():
        logg(f'Grenen {gren} finns redan på GitHub, så allt är hämtat. Skriv till Claude Code att grenen {gren} finns. '
             f'(Vill du hämta om, välj ett annat --namn.)')
        return 0
    poster = naturdata_poster(grupper)
    logg(f'Naturdata ({", ".join(grupper)}): {len(poster)} filer till {mapp}. Stora arkiv läses i delar; Ctrl+C avbryter, '
         f'kör samma kommando igen för att fortsätta.')
    if a.push:
        try:
            kontrollera_git_identitet(Path.cwd())
        except RuntimeError as e:
            logg(f'\nKan inte använda --push än: {e}')
            return 2
    hamtare = Hamtare(max_vanta=a.max_vanta, max_mb=a.max_mb)
    try:
        index = naturdata_kor(poster, mapp, hamtare, paus=a.paus, logg=logg)
    except KeyboardInterrupt:
        logg('\nAvbrutet. Det som redan är hämtat finns kvar; kör samma kommando igen för att fortsätta.')
        return 130
    skriv_naturdata_manifest(mapp, index, grupper)
    rapport(index, mapp, logg=logg)
    ej = [f for f in index['filer'] if f.get('status') != 'ok']
    if ej:
        logg('Kör samma kommando igen om en stund: bara det som saknas hämtas. Går en källa aldrig att nå hemifrån heller, '
             'pusha ändå (--push) och skriv till Claude Code vilken.')
    if a.push and any(f.get('status') == 'ok' for f in index['filer']):
        try:
            push(mapp, a.namn, logg=logg)
        except RuntimeError as e:
            logg(f'\nKunde inte pusha automatiskt: {e}')
            return 2
    return 0 if not ej else 1


ALLT_KVAR_MAPP = 'data/utkast/hamta-kvar'
# (omgångens namn, argument till läget, vad det är). Ta bort en rad när omgången är inläst och inte behövs mer.
ALLT_KVAR = [
    ('artbilder-2', ['--artbilder'], 'artbilder: neandertalare och Harbin, de två arter som saknar bild (#3728, del av #1877)'),
    ('huvudstader-sista', ['--huvudstader', 'kvar', '--stader', '--hela'], 'huvudstäder för de riken som ännu saknar dem (#3074)'),
    ('bilder-kvar-4', ['--bildsok', 'slaget-vid-maling-342-fkr,tionde-kavalleriet-bildas-1866', '--sok-om', '--per-handelse', '14'],
     'fjärde bildsökningen för de två händelser som fortfarande saknar bild (Maling och tionde kavalleriet), med kategorier och handskrivna söktermer ur data/utkast/bildsok-termer.json och fler kandidater per händelse (#2655, #436)'),
    ('ljud', ['--original', '--lista', 'data/utkast/ljud/hamta.txt'], 'ljudklippen till pilotens händelser, originalfiler från Commons (#2628, del av #2407; läses in med tools/ljud_in.py)'),
    ('ljud-2', ['--original', '--lista', 'data/utkast/ljud/hamta-2.txt'], 'meningsklippet till luxemburgskan, originalfil från Commons (#4199, del av #2628; läses in med tools/ljud_in.py)'),
]


BILDSOK_PER_HANDELSE = 8


def las_bildsok_lista(fil):
    """Händelse-id ur en *.bildsok-lista: ett id per rad, # är kommentar (även efter id:t)."""
    rader = (rad.split('#', 1)[0].strip() for rad in Path(fil).read_text(encoding='utf-8').splitlines())
    return list(dict.fromkeys(rad for rad in rader if rad))


def allt_kvar_steg(rot=None):
    """Alla omgångar som ska köras: den fasta listan, en --urls-lista per *.txt och en --bildsok-omgång per *.bildsok i data/utkast/hamta-kvar/."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    steg = [(n, list(arg), text) for n, arg, text in ALLT_KVAR]
    mapp = rot / ALLT_KVAR_MAPP
    if mapp.is_dir():
        for f in sorted(mapp.glob('*.txt')):
            namn = sakert_filnamn(f.stem)
            steg.append((namn, ['--urls', str(f)], f'adresserna i {ALLT_KVAR_MAPP}/{f.name}'))
        for f in sorted(mapp.glob('*.bildsok')):
            ids = las_bildsok_lista(f)
            if ids:
                steg.append((sakert_filnamn(f.stem), ['--bildsok', ','.join(ids), '--per-handelse', str(BILDSOK_PER_HANDELSE)],
                             f'bilder till {len(ids)} händelser i {ALLT_KVAR_MAPP}/{f.name}'))
    return steg


def gren_finns_pa_github(namn, rot=None):
    """True/False, eller None om det inte gick att fråga (ingen git eller inget nät)."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    try:
        return bool(git(['ls-remote', '--heads', 'origin', f'inkommande/{namn}'], rot, check=False))
    except (RuntimeError, OSError):
        return None


def allt_kvar_main(argv, kor_steg=None, frag_gren=None):
    ap = argparse.ArgumentParser(prog='hamta_lokalt.py --allt-kvar',
                                 description='Kör alla omgångar som väntar på nedladdning, en i taget, och hoppar över dem vars gren redan finns på GitHub.')
    ap.add_argument('--allt-kvar', action='store_true', required=True)
    ap.add_argument('--push', action='store_true', help='lägg varje omgång på sin egen gren inkommande/<namn> och pusha den')
    ap.add_argument('--torr', action='store_true', help='visa bara vad som skulle köras')
    ap.add_argument('--ut', default='inkommande')
    ap.add_argument('--max-vanta', type=int, default=MAX_VANTA)
    ap.add_argument('--paus', type=float, default=PAUS)
    ap.add_argument('--max-mb', type=int, default=MAX_MB)
    a = ap.parse_args(argv)
    kor_steg = kor_steg or main
    frag_gren = frag_gren or gren_finns_pa_github
    if a.push and not a.torr:
        try:
            kontrollera_git_identitet(Path.cwd())
        except RuntimeError as e:
            print(f'\nKan inte använda --push än: {e}')
            return 2
    steg = allt_kvar_steg()
    resultat = []
    for namn, arg, text in steg:
        finns = frag_gren(namn)
        if finns:
            resultat.append((namn, 'hoppas över (grenen finns redan på GitHub)'))
            print(f'\n[{namn}] {text}: grenen inkommande/{namn} finns redan, hoppas över.')
            continue
        if finns is None:
            print(f'\n[{namn}] Kunde inte fråga GitHub om grenen finns; kör ändå (en omgång som redan är hämtad hoppas över lokalt).')
        if a.torr:
            resultat.append((namn, 'skulle köras'))
            print(f'\n[{namn}] {text}\n  skulle köra: python3 tools/hamta_lokalt.py --namn {namn} {" ".join(arg)}{" --push" if a.push else ""}')
            continue
        print(f'\n===== [{namn}] {text} =====')
        argv2 = ['--namn', namn, *arg, '--ut', a.ut, '--max-vanta', str(a.max_vanta), '--paus', str(a.paus), '--max-mb', str(a.max_mb)]
        if a.push:
            argv2.append('--push')
        try:
            kod = kor_steg(argv2)
        except SystemExit as e:  # argparse-fel i en omgång stoppar inte de andra
            kod = e.code if isinstance(e.code, int) else 2
        resultat.append((namn, 'klar' if kod == 0 else f'kod {kod}: kör samma kommando igen för att ta det som saknas'))
    print('\nSammanfattning:')
    for namn, status in resultat:
        print(f'  {namn}: {status}')
    return 0 if all(st in ('klar',) or st.startswith(('hoppas', 'skulle')) for _, st in resultat) else 1


# ---------------------------------------------------------------- indata från arbetsflödet "Hämta allt kvar" (#4498)
# Värdena kommer bara som miljövariabler (aldrig inklistrade i skalkod) och kontrolleras strikt innan något körs.
INDATA_LAGEN = ('allt-kvar', 'artbilder', 'huvudstader', 'bildsok', 'bildkandidater', 'figurbilder', 'personbilder', 'artikelbilder', 'licenskontroll', 'urls')
INDATA_NAMN = re.compile(r'[a-z0-9åäö][a-z0-9åäö_\-]{0,59}')
INDATA_IDLISTA = re.compile(r'[a-z0-9åäö][a-z0-9åäö_\-]*(?:,[a-z0-9åäö][a-z0-9åäö_\-]*)*')
INDATA_REGIONER = ('Afrika', 'Amerika', 'Asien', 'Europa', 'Oceanien')
INDATA_MAX_ADRESSER = 200


def tolka_adresser(text):
    """[(adress, filnamn eller None)] ur fältet adresser. GitHubs inmatningsfält har bara en rad, så texten delas vid
    blanksteg (tabb och radbrytning går också): varje adress (https://… eller File:Namn.ext) kan följas av ett filnamn.
    ValueError för allt annat: en annan värd, http, ett konstigt filnamn eller för många adresser."""
    poster = []
    for ord_ in (text or '').split():
        if '://' in ord_ or re.match(r'(?i)(file|fil|bild):', ord_):
            if '://' in ord_:
                if not tillaten_adress(ord_):
                    raise ValueError(f'adressen {ord_[:200]!r} är inte tillåten: bara https-adresser hos Wikimedia Commons '
                                     f'(commons/upload.wikimedia.org), Wikidata och Wikipedia')
            elif not commons_titel(ord_):
                raise ValueError(f'{ord_[:200]!r} går inte att tolka som en Commons-fil')
            poster.append((ord_, None))
        else:
            if not poster or poster[-1][1]:
                raise ValueError(f'{ord_[:200]!r} är ingen adress (varje adress får följas av högst ett filnamn utan blanksteg)')
            if ord_ != sakert_filnamn(ord_) or not ord_.strip('._'):
                raise ValueError(f'filnamnet {ord_[:200]!r} får bara ha bokstäver, siffror och _ . - ( ) + ,')
            poster.append((poster.pop()[0], ord_))
    if len(poster) > INDATA_MAX_ADRESSER:
        raise ValueError(f'högst {INDATA_MAX_ADRESSER} adresser per körning (här: {len(poster)})')
    return poster


def tolka_indata(env, idag=None):
    """Kontrollerar LAGE, NAMN, URVAL, ADRESSER och TORR. Returnerar en dict, eller kastar ValueError."""
    lage = (env.get('LAGE') or '').strip() or 'allt-kvar'
    if lage not in INDATA_LAGEN:
        raise ValueError(f'okänt läge {lage[:60]!r}: välj ett av {", ".join(INDATA_LAGEN)}')
    namn = (env.get('NAMN') or '').strip()
    urval = (env.get('URVAL') or '').strip()
    adresser_text = (env.get('ADRESSER') or '').strip()
    torr = (env.get('TORR') or '').strip().lower() != 'false'  # saknas värdet hämtas ingenting
    if lage == 'allt-kvar' and namn:
        raise ValueError('namn används inte med läget allt-kvar (varje omgång har redan ett namn): lämna fältet tomt')
    if adresser_text and lage != 'urls':
        raise ValueError('adresser används bara med läget urls')
    adresser_lista = tolka_adresser(adresser_text)
    if lage == 'urls' and not adresser_lista:
        raise ValueError('läget urls behöver minst en adress i fältet adresser')
    if lage != 'allt-kvar':
        namn = namn or f'{lage}-{(idag or datetime.now()).strftime("%Y%m%d-%H%M")}'
        if not INDATA_NAMN.fullmatch(namn) or sakert_filnamn(namn) != namn or namn in ('main', 'production'):
            raise ValueError(f'namnet {namn[:80]!r} går inte att använda: små bokstäver, siffror, - och _, högst 60 tecken, '
                             f'och inte main eller production')
    if urval and lage in ('allt-kvar', 'artbilder', 'figurbilder', 'personbilder', 'artikelbilder', 'urls'):
        raise ValueError(f'urval används inte med läget {lage}: lämna fältet tomt')
    if lage == 'licenskontroll' and not INDATA_NAMN.fullmatch(urval):
        raise ValueError('läget licenskontroll behöver urval: namnet på listan i data/utkast/hamta-kvar/<namn>.licens (utan ändelse)')
    if lage == 'bildsok' and not INDATA_IDLISTA.fullmatch(urval):
        raise ValueError('läget bildsok behöver urval: ett tema, händelse-id åtskilda med komma (utan blanksteg) eller alla')
    if lage == 'huvudstader':
        urval = urval or KVAR
        if not INDATA_IDLISTA.fullmatch(urval):
            raise ValueError('urval för huvudstader är kvar eller rikenas id åtskilda med komma (utan blanksteg)')
    if lage == 'bildkandidater' and urval and urval not in INDATA_REGIONER:
        raise ValueError(f'urval för bildkandidater är tomt eller en världsdel: {", ".join(INDATA_REGIONER)}')
    return {'lage': lage, 'namn': namn, 'urval': urval, 'adresser': adresser_lista, 'torr': torr}


def bildsok_uttryckliga_id(urval, rot=None):
    """Sant när urvalet är händelse-id (inte 'alla' och inte ett tema i data/teman.json): då söks också Wikipedia-artikeln (#5401)."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    urval = (urval or '').strip()
    if not urval or urval.lower() == BILDSOK_ALLA:
        return False
    try:
        teman = {t['id'] for t in json.loads((rot / 'data' / 'teman.json').read_text(encoding='utf-8'))['themes']}
    except (OSError, ValueError, KeyError):
        teman = set()
    return urval not in teman


def indata_argv(i, urls_fil=None):
    """Argumenten till main() för ett annat läge än allt-kvar."""
    argv = ['--namn', i['namn']]
    if i['lage'] == 'artbilder':
        argv += ['--artbilder']
    elif i['lage'] == 'huvudstader':
        argv += ['--huvudstader', i['urval'], '--stader', '--hela']
    elif i['lage'] == 'bildsok':
        argv += ['--bildsok', i['urval']]
        if bildsok_uttryckliga_id(i['urval']):
            argv += ['--artikelbilder']  # #5401: sök också i händelsens Wikipedia-artikel när Commons sökmotor är överbelastad
    elif i['lage'] == 'bildkandidater':
        argv += ['--bildkandidater'] + (['--region', i['urval']] if i['urval'] else [])
    elif i['lage'] == 'figurbilder':
        argv += ['--figurbilder']
    elif i['lage'] == 'personbilder':
        argv += ['--personbilder']
    elif i['lage'] == 'artikelbilder':
        argv += ['--figurbilder', '--artikelbilder']
    elif i['lage'] == 'licenskontroll':
        argv += ['--licenskontroll', i['urval']]
    else:
        argv += ['--urls', str(urls_fil), '--original', '--bara-wikimedia']
    return argv


def indata_visa(i, logg=print):
    """Torr körning: vad som skulle hämtas, utan att något hämtas (allt läses ur repot)."""
    if i['lage'] == 'urls':
        for adress, filnamn in i['adresser']:
            logg(f'  {adress}' + (f'  →  {filnamn}' if filnamn else ''))
        logg(f'{len(i["adresser"])} filer skulle hämtas.')
    elif i['lage'] == 'artbilder':
        for art, texter in ARTBILDER_SOK:
            logg(f'  {art}: söker {"; ".join(texter)} (högst {ARTBILDER_PER_ART} bilder)')
    elif i['lage'] == 'huvudstader':
        ids = las_rikesid([i['urval']])
        rike_kallor(ids)  # ValueError för ett rike som inte finns
        logg(f'{len(ids)} riken: {", ".join(ids) or "inga kvar"}')
    elif i['lage'] == 'bildsok':
        handelser = bildsok_handelser(i['urval'])
        logg(f'{len(handelser)} händelser saknar bild och skulle sökas: {", ".join(h["id"] for h in handelser)}')
    elif i['lage'] == 'figurbilder':
        ids = figurhandelser()
        logg(f'{len(ids)} händelser har en 3D-figur men saknar riktig bild och skulle sökas: {", ".join(ids)}')
    elif i['lage'] == 'licenskontroll':
        rader = [r for r in licenskontroll_lista(i['urval']).read_text(encoding='utf-8').splitlines() if r.strip() and not r.startswith('#')]
        logg(f'{len(rader)} bilder skulle licenskontrolleras (bara metadata): {", ".join(r.split(chr(9))[0] for r in rader[:5])}…')
    elif i['lage'] == 'artikelbilder':
        ids = figurhandelser()
        logg(f'{len(ids)} händelser har en 3D-figur men saknar riktig bild; deras Wikipedia-artiklar skulle sökas efter bilder: {", ".join(ids)}')
    elif i['lage'] == 'personbilder':
        ids = personhandelser()
        logg(f'{len(ids)} personhändelser saknar riktig bild och skulle sökas: {", ".join(ids)}')
    else:
        poster = bildkandidater(region=i['urval'] or None)
        for p in poster:
            logg(f'  {p["ref"]} ({p["id"]})')
        logg(f'{len(poster)} filer skulle hämtas.')


def indata_las_in(gren, lage):
    rader = [f'  git fetch origin {gren}', f'  git checkout FETCH_HEAD -- {gren}']
    if lage != 'huvudstader':
        rader.append(f'  python3 tools/bild_hamta.py … --lokal-mapp {gren}   (bilder; licens och motiv bedöms av en agent)')
    return rader


# ---------------------------------------------------------------- körningens sammanfattning (GITHUB_STEP_SUMMARY)
def omgang_index(namn, ut='inkommande', rot=None):
    """index.json för en omgång: ur mappen, eller ur den lokala grenen när --push har flyttat filerna dit. None om det saknas."""
    rot = Path(rot) if rot else Path.cwd()
    if (rot / ut / namn / 'index.json').exists():
        return las_index(rot / ut / namn)
    try:
        return json.loads(git(['show', f'inkommande/{namn}:{ut}/{namn}/index.json'], rot))
    except (RuntimeError, OSError, ValueError):
        return None


def saknas_orsak(skal):
    """Vad som hjälper: 'hemifran' (värden nekar GitHubs server), 'igen' (tillfälligt) eller 'agent' (listan behöver rättas)."""
    if re.search(r'HTTP (?:401|403|451)\b', skal):
        return 'hemifran'
    if re.search(r'HTTP (?:429|5\d\d)\b|nätfel|avbröts', skal):
        return 'igen'
    return 'agent'


def stoppade_sokningar(index, gren):
    """Händelserna vars bildsökning stoppades, som rader i sammanfattningen. Utan gren tas de av samma knapp igen (HTTP 429 ger orsaken
    'igen'); finns en gren hoppas omgången över, och då behövs en ny lista med bara dem."""
    skal = 'sökningen på Commons stoppades, en ny lista behövs' if gren else 'sökningen på Commons avbröts: sökmotorn var upptagen'
    return [{'ref': i, 'status': 'ej sökt', 'skal': skal} for i in (index or {}).get('sokning_stoppad', [])]


def _md(text):
    """Text från nätet i en punktlista: ingen Markdown, HTML eller radbrytning slinker igenom."""
    return re.sub(r'[`<>|\[\]*\s]+', ' ', str(text)).strip()[:300]


def _block(rader):
    return ['```', *rader, '```', '']


def _hemkommando(omgang):
    """Kommandot som hämtar det som saknas på en omgång vars gren redan finns: hela omgången under ett nytt namn."""
    rot = str(Path(__file__).resolve().parent.parent) + os.sep
    arg = [a[len(rot):] if a.startswith(rot) else a for a in omgang['arg']]
    return ' '.join(['python3', 'tools/hamta_lokalt.py', '--namn', omgang['namn'] + '-rest', *(shlex.quote(a) for a in arg), '--push'])


def skriv_sammanfattning(omgangar):
    """Markdown på svenska: grenar, det som saknas och varför, och vad DasKrokodil gör. omgangar är listan ur indata_main."""
    pushade = [o for o in omgangar if o['gren'] and not o['fanns']]
    saknas = [(o, f.get('ref'), f.get('skal') or 'okänt fel') for o in omgangar for f in o['ej']]
    rader = ['## Hämta allt kvar', '']
    if pushade:
        rader += [f'**Nya grenar: {len(pushade)}.** Körningen slutar rött med avsikt: det betyder att det finns grenar att läsa in, inte att något gick sönder.',
                  '', 'Säg till Claude Code att de här grenarna är pushade:', ''] + _block([f'inkommande/{o["namn"]}' for o in pushade])
    else:
        rader += ['**Inga nya grenar.**', '']
    trasiga = [o['namn'] for o in omgangar if o['trasig']]
    if trasiga:
        rader += ['**Gick fel** (säg till Claude Code att läsa loggen för de här omgångarna):', ''] + _block(trasiga)
    if saknas:
        rader += ['### Det här saknas', ''] + [f'- **{o["namn"]}**: {_md(ref)} ({_md(skal)})' for o, ref, skal in saknas] + ['']
    elif not trasiga:
        rader += ['Inget saknas i den här körningen.', '']

    hem = [(o, ref) for o, ref, skal in saknas if saknas_orsak(skal) == 'hemifran']
    igen = [(o, ref) for o, ref, skal in saknas if saknas_orsak(skal) == 'igen']
    agent = [(o, ref) for o, ref, skal in saknas if saknas_orsak(skal) == 'agent']
    if hem:
        vardar = sorted({urllib.parse.urlsplit(ref).hostname or 'commons.wikimedia.org' for _, ref in hem})
        rader += ['### Hämta hemifrån', '', 'De här webbplatserna nekar GitHubs servrar (403), så en ny körning här hjälper inte:', '']
        rader += [f'- {v}' + (' (stoppar alltid datacenter)' if v in STOPPAR_DATACENTER else '') for v in vardar]
        rader += ['', 'Kör på din dator, i projektmappen:', ''] + _block(['git pull'] + _hemrader(hem))
        rader += ['Svarar de 403 hemma också: öppna adresserna i webbläsaren, spara varje sida (Ctrl+S eller Cmd+S, "Webbsida, endast HTML") '
                  'och ladda upp filerna på GitHub enligt docs/hamta-lokalt.md.', ''] + _block([ref for _, ref in hem])
    if igen:
        rader += ['### Tillfälligt stopp', '']
        if any(not o['gren'] for o, _ in igen):
            rader += ['Vänta minst en timme och tryck på **Run workflow** igen. Det som redan ligger på en gren hämtas inte om.', '']
        if any(o['gren'] for o, _ in igen):
            rader += ['De här omgångarna har redan en gren och hoppas över nästa gång. Kör resten på din dator:', '']
            rader += _block(['git pull'] + _hemrader([x for x in igen if x[0]['gren']]))
    if agent:
        rader += ['### Listan behöver rättas', '', 'Att hämta hemifrån hjälper inte (filen är för stor, flyttad eller av fel slag). '
                  'Be Claude Code rätta listan för:', ''] + _block(list(dict.fromkeys(o['namn'] for o, _ in agent)))
    fanns = [o['namn'] for o in omgangar if o['fanns']]
    if fanns:
        rader += ['### Hoppades över', '', 'Grenen fanns redan på GitHub: ' + ', '.join(fanns) + '.', '']
    return '\n'.join(rader)


def _hemrader(par):
    """Ett kommando per rad: --allt-kvar tar alla omgångar utan gren, och en omgång med gren får ett eget kommando."""
    rader = []
    for o, _ in par:
        rader.append(_hemkommando(o) if o['gren'] else 'python3 tools/hamta_lokalt.py --allt-kvar --push')
    return list(dict.fromkeys(rader))


def indata_main(env=None, kor=None, frag_gren=None, idag=None, logg=print, las=None):
    """--fran-indata: kör det läge som arbetsflödets fält anger och skriver en sammanfattning med pushade grenar, i loggen och
    (när GITHUB_STEP_SUMMARY finns) på körningens sida. Kod: 0 = inget nytt och inget att göra om här (det som bara går hemifrån räknas
    inte som fel), 1 = nya grenar att läsa in eller något som saknas, 2 = fel i indata."""
    env = os.environ if env is None else env

    def sida(text):
        if env.get('GITHUB_STEP_SUMMARY'):
            with open(env['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
                f.write(text + '\n')
    logg_ut, visat = logg, []

    def logg(rad):
        visat.append(str(rad))
        logg_ut(rad)
    kod = _indata_kor(env, kor or main, frag_gren or gren_finns_pa_github, idag, logg, las or omgang_index, sida)
    if kod == 2 or (env.get('TORR') or '').strip().lower() != 'false':
        sida('\n'.join(['## Hämta allt kvar', '', 'Ingenting hämtades.', ''] + _block([r.replace('```', '') for r in visat] or ['Se loggen.'])))
    return kod


def _indata_kor(env, kor, frag_gren, idag, logg, las, sida):
    try:
        i = tolka_indata(env, idag=idag)
    except ValueError as e:
        logg(f'Sammanfattning:\n  Fel i indata, ingenting hämtades: {e}')
        return 2
    push_ = [] if i['torr'] else ['--push']
    if i['lage'] == 'allt-kvar':
        steg = [(n, arg, bool(frag_gren(n))) for n, arg, _ in allt_kvar_steg()]
        if i['torr']:
            for n, _, fanns in steg:
                logg(f'{n}: {"hoppas över (grenen finns)" if fanns else "skulle hämtas"}')
        kod = kor(['--allt-kvar'] + (['--torr'] if i['torr'] else push_))
    else:
        if frag_gren(i['namn']):
            logg(f'Sammanfattning:\n  Grenen inkommande/{i["namn"]} finns redan på GitHub: omgången hoppas över. Välj ett annat namn.')
            return 0
        if i['torr']:
            logg(f'Sammanfattning:\n  Torr körning av läget {i["lage"]} (omgång {i["namn"]}); ingenting hämtas eller pushas.')
            try:
                indata_visa(i, logg=logg)
            except ValueError as e:
                logg(f'  Fel: {e}')
                return 2
            return 0
        with tempfile.TemporaryDirectory() as tmp:  # utanför repot: listan ska inte följa med i någon commit
            fil = Path(tmp) / 'adresser.txt'
            fil.write_text(''.join(f'{a}\t{f or ""}\n' for a, f in i['adresser']), encoding='utf-8')
            steg = [(i['namn'], indata_argv(i, fil)[2:], False)]
            try:
                kod = kor(indata_argv(i, fil) + push_)
            except SystemExit as e:
                kod = e.code if isinstance(e.code, int) else 2
    if not i['torr']:
        omgangar = []
        for n, arg, fanns in steg:
            gren = fanns or bool(frag_gren(n))
            index = None if fanns else las(n)
            filer = (index or {}).get('filer', [])
            omgangar.append({'namn': n, 'arg': arg, 'fanns': fanns, 'gren': gren,
                             'ej': [f for f in filer if f.get('status') != 'ok'] + stoppade_sokningar(index, gren),
                             # hämtat men inte pushat, eller ett fel utan register: något annat än en fil som saknas
                             'trasig': not gren and (any(f.get('status') == 'ok' for f in filer) or (index is None and kod != 0))})
        pushade = [f'inkommande/{o["namn"]}' for o in omgangar if o['gren'] and not o['fanns']]
        sida(skriv_sammanfattning(omgangar))
        logg('' if i['lage'] == 'allt-kvar' else 'Sammanfattning:')
        logg(f'Pushade grenar: {", ".join(pushade) or "inga"}')
        for gren in pushade:
            logg(f'Läs in {gren} med:')
            for rad in indata_las_in(gren, i['lage']):
                logg(rad)
        bara_hemifran = all(saknas_orsak(f.get('skal') or '') == 'hemifran' for o in omgangar for f in o['ej'])
        return 1 if pushade or not bara_hemifran or any(o['trasig'] for o in omgangar) else 0
    return kod


def main(argv=None):
    if '--fran-indata' in (sys.argv[1:] if argv is None else argv):
        return indata_main()
    if '--allt-kvar' in (sys.argv[1:] if argv is None else argv):
        return allt_kvar_main(sys.argv[1:] if argv is None else argv)
    ap = argparse.ArgumentParser(description='Hämtar filer lokalt (Commons och andra adresser) och kan lägga upp dem på en gren.')
    ap.add_argument('--namn', required=True, help='namn på omgången: filerna hamnar i inkommande/<namn>/ (bokstäver, siffror, bindestreck)')
    ap.add_argument('--lista', action='append', default=[], metavar='FIL', help='referens<TAB>händelse-id per rad (som tools/bild_hamta.py)')
    ap.add_argument('--fil', action='append', default=[], metavar='File:Namn.ext', help='en Commons-fil (upprepas)')
    ap.add_argument('--urls', action='append', default=[], metavar='FIL', help='adress<TAB>filnamn per rad, för andra källor än Commons')
    ap.add_argument('--bildbacklogg', action='store_true', help='alla bilder i data/utkast/bildbatch/ som ännu saknar images/events/<id>.webp')
    ap.add_argument('--allmanbildning', action='store_true', help='bilderna till allmänbildningsquizet som ännu saknar sin bildfil (#1126)')
    ap.add_argument('--bildkandidater', action='store_true', help='kandidaterna i data/utkast/bildkandidater/ för händelser som saknar bild')
    ap.add_argument('--bildsok', metavar='TEMA|ID,ID|alla',
                    help='söker och hämtar bilder i ett kommando för händelser som saknar bild: ett tema i data/teman.json, händelse-id eller alla (#2463–#2467)')
    ap.add_argument('--figurbilder', action='store_true',
                    help='bilder till alla händelser som har en 3D-figur men saknar riktig bild (#5334): hittar dem själv, tar kandidaterna ur data/utkast/bildkandidater/ '
                         'och söker på Commons för resten, hoppar över filer som redan finns i inkommande/ eller på grenarna inkommande/*; väljer ingen bild och kontrollerar ingen licens')
    ap.add_argument('--personbilder', action='store_true',
                    help='bilder till alla synliga personer (kind person) som saknar riktig bild (#5361): som --figurbilder men för personer; '
                         'hittar dem själv, hoppar över filer som redan finns i inkommande/ eller på grenarna inkommande/*; väljer ingen bild och kontrollerar ingen licens')
    ap.add_argument('--artikelbilder', action='store_true',
                    help='med --figurbilder, --personbilder eller --bildsok: söker dessutom bilderna i händelsens Wikipedia-artikel (#5334) och lägger dem '
                         'till kandidaterna; artikeln hämtas ur Wikidata-postens engelska sida, annars första träffen på titeln. Väljer ingen bild och kontrollerar ingen licens')
    ap.add_argument('--licenskontroll', metavar='LISTA',
                    help='kontrollerar licens och metadata (bild_hamta.py --dry-run) för bilderna i data/utkast/hamta-kvar/<LISTA>.licens och skriver '
                         f'{LICENSKONTROLL_FIL} i omgångens mapp (#5334); hämtar ingen bild. Körs i arbetsflödet när en licenskontroll stoppats av 429')
    ap.add_argument('--artbilder', action='store_true',
                    help='kandidater till artkortens utseendebilder (#3728): söker och hämtar rekonstruktioner och skulpturer, men väljer inget')
    ap.add_argument('--per-art', type=int, default=ARTBILDER_PER_ART, help=f'med --artbilder: högst så många kandidater per art (standard {ARTBILDER_PER_ART})')
    ap.add_argument('--sok-om', action='store_true', help='med --bildsok: sök även händelser som redan har kandidater')
    ap.add_argument('--limit', type=int, help='med --bildsok: högst så många händelser')
    ap.add_argument('--region', help='med --bildkandidater och --bildsok: bara en världsdel (Afrika, Amerika, Asien, Europa, Oceanien)')
    ap.add_argument('--per-handelse', type=int, default=2, help='med --bildkandidater och --bildsok: högst så många kandidater per händelse (standard 2)')
    ap.add_argument('--huvudstader', action='append', default=[], metavar='ID,ID|FIL|kvar',
                    help='källorna för rikenas huvudstäder: rikenas id (kommaseparerade) eller en fil med ett id per rad, eller kvar för alla riken som saknar huvudstad (#3181)')
    ap.add_argument('--stader', action='store_true',
                    help='med --huvudstader: läge, namn och Wikidata-id för städerna som faktarutornas huvudstadsfält länkar till (#3384)')
    ap.add_argument('--hela', action='store_true',
                    help='med --stader: hela artikeln för rikenas källor och städerna i extra-stader.txt (#3433)')
    ap.add_argument('--huvudstader-sedan', action='append', default=[], metavar='ID,ID|FIL|kvar',
                    help='sedan när staden är huvudstad (#3359): alla städer som har varit statens huvudstad, med år, och städernas hela artiklar; kvar = de moderna stater som saknar huvudstad')
    ap.add_argument('--teman', nargs='*', metavar='FIL|N',
                    help='de godkända temaurvalen (omgång 1: #2643, #2646, #2648, #2649, #2651, #2655, #2663; omgång 2: #2641, #2658, #2659, #2660): Wikidata, Wikipedia-inledning och bilder per post; ge urvalsfiler för att bara ta dem, eller ett tal för en omgång')
    ap.add_argument('--lander', metavar='kvar|alla|SE,NO',
                    help='landsinformation (#3205): kvar = länderna som saknas i data/platser.json, alla, eller ISO 3166-1-koder; Wikidata, Wikipedia, flaggor och vapen')
    ap.add_argument('--regioner', action='store_true', help='med --lander: också inledningen av artikeln för varje region på första nivån')
    ap.add_argument('--regionkort', action='store_true',
                    help='underlag för regionkorten (#579, U9): räknar själv ut vilka regioner som har minst --minst synliga händelser och hämtar namn, '
                         'artikelinledning, ISO 3166-2, flagga och vapen för dem')
    ap.add_argument('--minst', type=int, default=REGIONKORT_MINST, metavar='N', help=f'med --regionkort: minst så många händelser (standard {REGIONKORT_MINST})')
    ap.add_argument('--utom', default=','.join(REGIONKORT_UTOM), metavar='SWE,..',
                    help=f'med --regionkort: länder (adm0_a3) som hoppas över (standard {",".join(REGIONKORT_UTOM)}: landskapen är byggda)')
    ap.add_argument('--slaihop', default=','.join(REGIONKORT_SLAIHOP), metavar='FRA,..',
                    help=f'med --regionkort: länder där enheterna slås ihop till Natural Earths `region` (standard {",".join(REGIONKORT_SLAIHOP)}; tom sträng: inga)')
    ap.add_argument('--jordens-historia', action='store_true',
                    help='underlag för version 8 (#3206): PBDB:s tidsskala, fynd och släkten (CC0) och artiklar om händelser i jordens historia')
    ap.add_argument('--jordens-arter', action='store_true',
                    help='underlag för version 8 (#52): Wikidata, Wikipedia och bilder för släktena i data/utkast/jordens-historia/urval-arter.json')
    ap.add_argument('--naturdata', nargs='?', const='alla', choices=('alla',) + NATURDATA_GRUPPER,
                    help='naturdata för skogens historia (#3667) och klimatzoner (#55): skog, klimat, forr eller alla (standard); '
                         'hittar själv vad som återstår, läser stora arkiv i delar och krymper CSV-filerna')
    ap.add_argument('--original', action='store_true', help='originalfilen i stället för en 960 px bred bild (SVG, vapen, flaggor)')
    ap.add_argument('--bredd', type=int, default=MINIATYR_BREDD, help=f'bredd i bildpunkter på bilden som hämtas (standard {MINIATYR_BREDD})')
    ap.add_argument('--ut', default='inkommande', help='föräldermapp (standard inkommande)')
    ap.add_argument('--max-mb', type=int, default=MAX_MB)
    ap.add_argument('--max-vanta', type=int, default=MAX_VANTA, help='längsta väntan på Retry-After i sekunder')
    ap.add_argument('--paus', type=float, default=PAUS, help='sekunder mellan filerna')
    ap.add_argument('--push', action='store_true', help='lägg mappen på grenen inkommande/<namn> och pusha den')
    ap.add_argument('--bara-wikimedia', action='store_true',
                    help='med --urls: bara Wikimedia-, Wikidata- och Wikipedia-adresser, även efter omdirigering (arbetsflödet, #4498)')
    a = ap.parse_args(argv)
    if not re.fullmatch(r'[\w\-]+', a.namn):
        ap.error('--namn får bara ha bokstäver, siffror, understreck och bindestreck')
    if a.licenskontroll:
        try:
            lista = licenskontroll_lista(a.licenskontroll)
        except ValueError as e:
            ap.error(str(e))
        if a.push:
            try:
                kontrollera_git_identitet(Path.cwd())
            except RuntimeError as e:
                print(f'\nKan inte använda --push än: {e}')
                return 2
        mapp = Path(a.ut) / a.namn
        klara, ej = licenskontroll(lista, mapp)
        if a.push:
            try:
                push(mapp, a.namn)
            except RuntimeError as e:
                print(f'\nKunde inte pusha automatiskt: {e}')
                return 2
        return 0 if not ej else 1
    etikett, grenrefs = a.bildsok, set()
    if a.artikelbilder and not (a.figurbilder or a.personbilder or a.bildsok):
        ap.error('--artikelbilder hör ihop med --figurbilder, --personbilder eller --bildsok')
    if a.figurbilder or a.personbilder:
        if a.bildsok or (a.figurbilder and a.personbilder):
            ap.error('--figurbilder, --personbilder och --bildsok körs var för sig')
        if a.personbilder:
            figur_ids, etikett_nu = personhandelser(), PERSONBILDER_ETIKETT
            print(f'{len(figur_ids)} personhändelser saknar riktig bild.')
        else:
            figur_ids, etikett_nu = figurhandelser(), FIGURBILDER_ETIKETT
            print(f'{len(figur_ids)} händelser har en 3D-figur men saknar riktig bild.')
        if not figur_ids:
            print('Inget kvar att hämta.')
            return 0
        a.bildsok, etikett = ','.join(figur_ids), etikett_nu
        grenrefs = refs_pa_grenar()
        print(f'{len(grenrefs)} filer är redan hämtade på grenarna inkommande/*; de hoppas över.')
    if a.naturdata:
        andra = [n for n in ('lista', 'urls', 'fil', 'huvudstader', 'huvudstader_sedan', 'lander', 'bildsok') if getattr(a, n)]
        andra += [n for n in ('bildbacklogg', 'bildkandidater', 'regionkort', 'jordens_historia', 'jordens_arter') if getattr(a, n)]
        if andra or a.teman is not None:
            ap.error('--naturdata körs för sig (det skriver ett eget manifest)')
        return naturdata_main(a)
    poster = []
    for f in a.lista:
        poster += las_lista(f)
    for f in a.urls:
        poster += las_urls(f)
    if a.bara_wikimedia:
        for p in poster:
            if not (commons_titel(p['ref']) if '://' not in p['ref'] else tillaten_adress(p['ref'])):
                ap.error(f'--bara-wikimedia: {p["ref"]!r} är inte en tillåten adress')
    for r in a.fil:
        poster.append({'ref': r, 'id': None, 'passa': False, 'filnamn': None})
    if a.bildbacklogg:
        poster += bildbacklogg()
    if a.allmanbildning:
        kvar = allmanbildning()
        if not kvar and not poster and not a.bildkandidater:
            print('Alla frågor i allmänbildningsquizet har sin bildfil. Inget kvar att hämta.')
            return 0
        poster += kvar
    if a.bildkandidater:
        poster += bildkandidater(region=a.region, per_handelse=a.per_handelse, hoppa_over=redan_hamtade(a.ut))
    sokta, stoppade = [], []
    if a.bildsok:
        if a.push:
            try:
                kontrollera_git_identitet(Path.cwd())  # före sökningen, som kan ta lång tid
            except RuntimeError as e:
                print(f'\nKan inte använda --push än: {e}')
                return 2
        try:
            sokta = bildsok_handelser(a.bildsok, region=a.region, limit=a.limit)
        except ValueError as e:
            ap.error(str(e))
        att_soka = bildsok_att_soka(sokta, om=a.sok_om)
        print(f'{len(sokta)} händelser saknar bild ({etikett}); {len(att_soka)} behöver sökas på Commons.')
        if att_soka:
            try:
                stoppade = bildsok_sok_alla(att_soka, etikett, om=a.sok_om)
            except KeyboardInterrupt:
                print('\nAvbrutet. Det som redan är sökt är sparat; kör samma kommando igen för att fortsätta.')
                return 130
        if a.artikelbilder and sokta:
            try:
                nya = artikelbilder_sok(sokta, om=a.sok_om)
            except KeyboardInterrupt:
                print('\nAvbrutet. Det som redan är sökt är sparat; kör samma kommando igen för att fortsätta.')
                return 130
            print(f'Artikelsökningen gav {sum(nya.values())} nya kandidater för {sum(1 for v in nya.values() if v)} av {len(nya)} händelser.')
        poster += bildkandidater(region=a.region, per_handelse=a.per_handelse, hoppa_over=redan_hamtade(a.ut) | grenrefs,
                                 ids={h['id'] for h in sokta})
    artsok = None
    if a.artbilder:
        if a.push:
            try:
                kontrollera_git_identitet(Path.cwd())
            except RuntimeError as e:
                print(f'\nKan inte använda --push än: {e}')
                return 2
        try:
            artsok = artbilder_sok()
        except KeyboardInterrupt:
            print('\nAvbrutet. Sökningarna som redan gjorts ligger i cachen; kör samma kommando igen för att fortsätta.')
            return 130
        poster += artbilder_poster(artsok, per_art=a.per_art, hoppa_over=artbilder_hoppa_over(a.ut, a.namn))
        print(f'{sum(len(d["kandidater"]) for d in artsok.values())} kandidater hittades för {len(artsok)} arter; {len(poster)} hämtas.')
    riken = []
    if a.huvudstader:
        try:
            riken = rike_kallor(las_rikesid(a.huvudstader))
        except ValueError as e:
            ap.error(str(e))
        utan = [r['id'] for r in riken if not r['qid']]
        if utan:
            # #3303: id:t slås först upp via engelska Wikipedia; SPARQL-frågorna byggs när kandidaterna är kända
            print(f'{len(utan)} riken saknar Wikidata-källa i faktarutan; först slås kandidaternas Wikidata-id upp via engelska Wikipedia.')
            poster += id_poster(riken)
        else:
            poster += huvudstad_poster(riken)
    if a.stader and not a.huvudstader:
        ap.error('--stader hör ihop med --huvudstader')
    if a.hela and not a.stader:
        ap.error('--hela hör ihop med --huvudstader och --stader')
    sedan = []
    if a.huvudstader_sedan:
        if a.huvudstader:
            ap.error('--huvudstader och --huvudstader-sedan körs var för sig (de skriver olika manifest)')
        try:
            sedan = rike_kallor(las_sedan_id(a.huvudstader_sedan))
        except ValueError as e:
            ap.error(str(e))
        if not sedan:
            ap.error('inga stater att hämta: alla moderna stater har redan huvudstad')
        if any(not r['qid'] for r in sedan):
            print(f'{sum(not r["qid"] for r in sedan)} stater saknar Wikidata-källa; först slås deras Wikidata-id upp via engelska Wikipedia.')
            poster += id_poster(sedan)
        else:
            poster += sedan_poster(sedan)
    teman = []
    if a.teman is not None:
        try:
            teman = las_teman(a.teman)
        except ValueError as e:
            ap.error(str(e))
    if a.jordens_historia:
        poster += pbdb_poster()
        teman += jord_teman()
    if a.jordens_arter:
        try:
            teman += jord_arter_teman()
        except ValueError as e:
            ap.error(str(e))
    if teman:
        poster += tema_poster(teman)
    if a.regioner and not a.lander:
        ap.error('--regioner hör ihop med --lander')
    rk, annan = None, {}
    if a.regionkort:
        ne_vag = Path(a.ut) / '_cache' / NE_ADMIN1  # utanför omgångens mapp: --push tar bara den
        ne_vag.parent.mkdir(parents=True, exist_ok=True)
        rk = regionkort_urval(ne_vag, Path(__file__).resolve().parent.parent / 'data' / 'events.json', a.minst,
                              [x for x in a.utom.split(',') if x.strip()], [x for x in a.slaihop.split(',') if x.strip()])
        annan = redan_hamtade_filer(a.ut, utom=a.namn)
        qids = regionkort_alla_qids(rk)[0]
        print(f'{len(rk["enheter"])} regioner med minst {a.minst} händelser ({len(qids)} med Wikidata-post) och {len(rk["grupper"])} sammanslagna grupper.')
        poster += [p for p in regionkort_forsta_poster(rk) if p['ref'] not in annan]
    if a.lander:
        poster += lander_poster()
    if a.regionkort and (a.lander or a.huvudstader or a.teman is not None or a.jordens_historia):
        ap.error('--regionkort körs för sig (det skriver ett eget manifest)')
    if not poster and a.artbilder:
        mapp = Path(a.ut) / a.namn
        mapp.mkdir(parents=True, exist_ok=True)
        skriv_artbilder_manifest(mapp, artsok)
        print(f'Inga kandidater att hämta: sökningen gav inga träffar med fri licens, eller så stoppades den. Läget står i {mapp / ARTBILDER_MANIFEST}.')
        return 0
    if not poster and a.bildsok:
        mapp = Path(a.ut) / a.namn
        mapp.mkdir(parents=True, exist_ok=True)
        skriv_bildsok_manifest(mapp, etikett, sokta)
        print(f'Inga kandidater att hämta för {etikett}: antingen saknar händelserna fria kandidater eller så har sökningen stoppats (ej_hamtad). '
              f'Läget står i {mapp / BILDSOK_MANIFEST}; kör samma kommando igen senare om sökningen stoppades.')
        if stoppade:
            skriv_index(mapp, dict(las_index(mapp), sokning_stoppad=stoppade))
            print(f'Sökningen stoppades för {len(stoppade)} händelser: {", ".join(stoppade)}.')
            return 1
        return 0
    if not poster:
        ap.error('ange vad som ska hämtas: --lista, --fil, --urls, --huvudstader, --huvudstader-sedan, --teman, --lander, --regionkort, --jordens-historia, --jordens-arter, --bildbacklogg, --bildkandidater, --bildsok eller --artbilder (eller så finns inget kvar att hämta)')
    sedda, unika = set(), []
    for p in poster:
        if p['ref'] not in sedda:
            sedda.add(p['ref'])
            unika.append(p)
    mapp = Path(a.ut) / a.namn
    print(f'Hämtar {len(unika)} filer till {mapp} (Ctrl+C avbryter; kör om samma kommando för att fortsätta).')
    if a.push:
        try:
            kontrollera_git_identitet(Path.cwd())  # före nedladdningen, så att ingen väntar i onödan
        except RuntimeError as e:
            print(f'\nKan inte använda --push än: {e}')
            return 2
    hamtare = Hamtare(max_vanta=a.max_vanta, max_mb=a.max_mb,
                      **({'transport': wikimedia_transport} if a.bara_wikimedia else {}))
    try:
        index = kor(unika, mapp, hamtare, original=a.original, bredd=0 if a.original else a.bredd, paus=a.paus)
        if riken and any(not r['qid'] for r in riken) and not index.get('stoppad'):
            # Efter id-varvet (#3303): kandidaterna, deras SPARQL-frågor och artiklar, och resten av första varvet
            nya = [p for p in kandidater_fran_id(mapp, riken) + huvudstad_poster(riken) if p['ref'] not in sedda]
            sedda.update(p['ref'] for p in nya)
            print(f'Hämtar {len(nya)} filer till om rikena och kandidaterna.')
            unika += nya
            index = kor(unika, mapp, hamtare, paus=a.paus)
        if riken:
            # Andra varvet: Wikidatas engelska artikel för riken vars källor saknar den (kräver SPARQL-svaret från första varvet)
            nya = [p for p in artiklar_fran_sparql(mapp, riken) if p['ref'] not in sedda]
            if nya and not index.get('stoppad'):
                print(f'Hämtar {len(nya)} artiklar till som Wikidata länkar till.')
                unika += nya
                index = kor(unika, mapp, hamtare, paus=a.paus)
            if a.stader:
                # #3384: tredje och fjärde varvet kräver faktarutorna och sedan städernas Wikidata-id
                for v in (lambda: stader_id_poster(mapp, riken), lambda: stader_poster(mapp, riken)):
                    if index.get('stoppad'):
                        break
                    nya = [p for p in v() if p['ref'] not in sedda]
                    if nya:
                        sedda.update(p['ref'] for p in nya)
                        print(f'Hämtar {len(nya)} filer till om städerna i faktarutorna.')
                        unika += nya
                        index = kor(unika, mapp, hamtare, paus=a.paus)
            if a.hela and not index.get('stoppad'):
                # #3433: hela artiklarna, sist eftersom Wikidatas engelska artikel kan ha lagts till i rikenas källor
                nya = [p for p in hela_poster(riken) if p['ref'] not in sedda]
                if nya:
                    sedda.update(p['ref'] for p in nya)
                    print(f'Hämtar {len(nya)} hela artiklar om rikena och städerna.')
                    unika += nya
                    index = kor(unika, mapp, hamtare, paus=a.paus)
            skriv_manifest(mapp, riken, stader=a.stader, hela=a.hela)
        if sedan:
            # #3359: efter id-varvet kandidaterna och SPARQL-frågorna, sedan hela artiklarna om städerna i svaren
            varv = [lambda: sedan_stadsartiklar(mapp, sedan)]
            if any(not r['qid'] for r in sedan):
                varv.insert(0, lambda: kandidater_fran_id(mapp, sedan) + sedan_poster(sedan))
            for v in varv:
                if index.get('stoppad'):
                    break
                nya = [p for p in v() if p['ref'] not in sedda]
                if nya:
                    sedda.update(p['ref'] for p in nya)
                    print(f'Hämtar {len(nya)} filer till om staterna och deras huvudstäder.')
                    unika += nya
                    index = kor(unika, mapp, hamtare, paus=a.paus)
            skriv_sedan_manifest(mapp, sedan)
        if teman:
            # Andra varvet: artiklarna och bilderna som Wikidata pekar på (kräver SPARQL-svaren från första varvet)
            nya = [p for p in tema_andra_varvet(mapp, teman) if p['ref'] not in sedda]
            if nya and not index.get('stoppad'):
                print(f'Hämtar {len(nya)} artiklar och bilder till som Wikidata pekar på.')
                sedda.update(p['ref'] for p in nya)
                unika += nya
                index = kor(unika, mapp, hamtare, original=a.original, bredd=0 if a.original else a.bredd, paus=a.paus)
            skriv_tema_manifest(mapp, teman, index)
        if a.jordens_historia:
            skriv_jord_manifest(mapp, index)
        if a.bildsok:
            skriv_bildsok_manifest(mapp, etikett, sokta, index)
            index['sokning_stoppad'] = stoppade
            skriv_index(mapp, index)
        if a.artbilder:
            skriv_artbilder_manifest(mapp, artsok, index)
        if a.lander:
            # Andra och tredje varvet kräver listan över länder från första varvet
            befintliga = befintliga_landnummer()
            try:
                valda = valj_lander(lander_ur_listan(mapp), a.lander.strip().lower() if a.lander.strip().lower() in (KVAR, ALLA) else a.lander, befintliga)
            except ValueError as e:
                print(f'\n{e}')
                return 2
            print(f'{len(valda)} länder i omgången ({a.lander}).')
            for varv in (lambda: lander_andra_varvet(valda), lambda: lander_tredje_varvet(mapp, valda, a.regioner)):
                if index.get('stoppad'):
                    break
                nya = [p for p in varv() if p['ref'] not in sedda]
                if nya:
                    print(f'Hämtar {len(nya)} filer till om länderna.')
                    sedda.update(p['ref'] for p in nya)
                    unika += nya
                    index = kor(unika, mapp, hamtare, original=a.original, bredd=0 if a.original else a.bredd, paus=a.paus)
            skriv_lander_manifest(mapp, valda, befintliga, index)
        if rk:
            # Andra och tredje varvet: grupperna hittas ur de överordnade områdena, sedan artiklar, flaggor och vapen
            def andra():
                regionkort_los_grupper(mapp, rk)
                svar = regionkort_alla_svar(mapp, rk)
                nya = regionkort_media_poster([m for m in regionkort_mal(rk) if m['nyckel'] in {e['adm1'] for e in rk['enheter']}], svar, annan)
                _, grupper = regionkort_alla_qids(rk)
                return [{'ref': _sparql(regionkort_fraga(b)), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'}
                        for f, b in regionkort_bitar(grupper, REGIONKORT_GRUPPER)] + nya

            def tredje():
                svar = regionkort_alla_svar(mapp, rk)
                return regionkort_media_poster([m for m in regionkort_mal(rk) if m['nyckel'] not in {e['adm1'] for e in rk['enheter']}], svar, annan)
            for varv in (andra, tredje):
                if index.get('stoppad'):
                    break
                nya = [p for p in varv() if p['ref'] not in sedda]
                if nya:
                    print(f'Hämtar {len(nya)} filer till om regionerna.')
                    sedda.update(p['ref'] for p in nya)
                    unika += nya
                    index = kor(unika, mapp, hamtare, original=a.original, bredd=0 if a.original else a.bredd, paus=a.paus)
            regionkort_los_grupper(mapp, rk)
            man = skriv_regionkort_manifest(mapp, rk, index, annan, minst=a.minst)
            k = man['kontroll']
            print(f'regionkort.json: {len(man["regioner"])} regioner. Utan Wikidata-post: {len(k["utanWikidata"])}, utan hämtad artikel: {len(k["utanArtikel"])}, '
                  f'namn som fått reservspråk: {sum(len(v) for v in k["namnReserv"].values())}, grupper utan Wikidata-post: {len(k["gruppUtanWikidata"])}.')
    except KeyboardInterrupt:
        print('\nAvbrutet. Det som redan är hämtat finns kvar; kör samma kommando igen för att fortsätta.')
        return 130
    ej = skriv_ej_hamtade(mapp, unika, index)
    rapport(index, mapp)
    if ej:
        print(f'  De som saknas står i {ej} (samma format som --lista).')
    antal_ok = sum(1 for f in index['filer'] if f.get('status') == 'ok')
    if a.push and antal_ok:
        try:
            push(mapp, a.namn)
        except RuntimeError as e:
            print(f'\nKunde inte pusha automatiskt: {e}')
            print(f'Filerna ligger kvar i {mapp.resolve()}. Ladda upp mappen på GitHub (Add file, Upload files, ny gren) enligt docs/hamta-lokalt.md.')
            return 2
    elif a.push:
        print('Inget hämtades, så inget pushades.')
    return 0 if not index.get('sokning_stoppad') and all(f.get('status') == 'ok' for f in index['filer']) else 1


if __name__ == '__main__':
    sys.exit(main())
