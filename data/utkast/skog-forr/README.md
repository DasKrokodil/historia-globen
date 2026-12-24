# Skog förr: pollenbaserad landtäcke för Europa och Nordamerika (#3667, #3799)

Hämtade 2026-12-15 från PANGAEA (doi:10.1594/PANGAEA.937075) med `tools/hamta_lokalt.py --naturdata` (gren `inkommande/naturdata-1`), kontrollerade mot `naturdata.json` 2026-12-17. `landclim2-twNN-andel.csv` är andelen per ruta och `-medelfel.csv` medelfelet för tidsfönster NN (01 = nyast, 25 = äldst, 11 700 år före 1950); `landclim2-kvalitet.xlsx` är rutornas kvalitet per tidsfönster. Licens CC BY 4.0. 

Nordamerika (`legacyvegetation-nordamerika.csv`, 2026-12-23) är ett sammandrag av LegacyVegetation (PANGAEA, doi:10.1594/PANGAEA.963612, CC BY 4.0; originalet på 182 MB ligger inte i repot). Gör om det så här: ladda ner https://doi.pangaea.de/10.1594/PANGAEA.963612?format=textfile och kör `python3 tools/skog_forr.py --na-ur <filen>`. Den tidigare tänkta källan (Dryad, doi:10.5061/dryad.c2fqz61m5) går inte att hämta och används inte.

Läses inte av appen (data/utkast/ följer inte med i bygget). Underlag för pull requests som bygger lagret; källposterna finns i `data/sources.json`.

| fil | byte | sha256 |
|---|---|---|
| landclim2-tw01-andel.csv | 22109 | `38edd917ea8a45a842d9451cd230f71a2a10dd56c04a31aad431fd1468025c65` |
| landclim2-tw01-medelfel.csv | 22196 | `cfa863b2dea882e09aa40124cbe726d756d43999e9f03460bfa514118a977767` |
| landclim2-tw02-andel.csv | 22948 | `3ec8519a1564a55113212848f5fc04b7c908b810edb015f11d56fce5708611d9` |
| landclim2-tw02-medelfel.csv | 23024 | `ba178781215f4dc1352b7e3b7924450b9ec9a2ec6f3e43f7b4d0ec60bc17fd56` |
| landclim2-tw03-andel.csv | 24642 | `43ec3b45ae411f36cced8cf9b740c4aa0bbc3c3b06c47cefe2719887099a8a29` |
| landclim2-tw03-medelfel.csv | 24725 | `b18dbad1c8d9f52adbab1f33c0516b5d1bdb671a7af7da41a060b845df9c69db` |
| landclim2-tw04-andel.csv | 24872 | `3071188e89d8e9eae56250954800322735a33b68b937a2c66675b40edc69928f` |
| landclim2-tw04-medelfel.csv | 24953 | `f44101d4917f4bb850f0a90bb274cdd556fad114fedb1b5f47d5827df99c8f42` |
| landclim2-tw05-andel.csv | 25304 | `acc4275140b71965402194ea8a3957a72f74b4167cf11d2148c5b64c7c07d337` |
| landclim2-tw05-medelfel.csv | 25409 | `a33a9f00338c19a5f2112b10fddd434d6c0190a264ce4b38a44c60e1100a01f9` |
| landclim2-tw06-andel.csv | 25245 | `51796c59d28ffa2bec5b37c9546e838a1ef1651596e6c3bbe7f9419fbabfd463` |
| landclim2-tw06-medelfel.csv | 25364 | `46a7e0bd88e4c08f1115cc6f6518fed82252a506636c7baf5575925596255c2f` |
| landclim2-tw07-andel.csv | 24971 | `f676cf443a19bf787e51aa5d5cc9dc6681e3de0e54fad038747b684539698550` |
| landclim2-tw07-medelfel.csv | 25059 | `be78fe64ec45499c398a3114f550c9aeab90e79374df882fbd8812f66463f502` |
| landclim2-tw08-andel.csv | 25013 | `e1c5354d3f8bef1424e4c25fba1ec024e0a25a4860563616ac102f015c681546` |
| landclim2-tw08-medelfel.csv | 25113 | `0cd6294c6478d5fc15305563f7343ce6423ba0785b6546cd0e5ba93f35779258` |
| landclim2-tw09-andel.csv | 24983 | `4011ab6d2fa90e6ff74b76ef68a4263442bf09636e621cceb4061ad42405951c` |
| landclim2-tw09-medelfel.csv | 25061 | `972b98e77a1ac56e8e44ab2bc2129e26b9f3dd8cb9e8c3ab917ef4967902d629` |
| landclim2-tw10-andel.csv | 24586 | `6e2ef4990884fe35cd1698ce82f310cf0dfee4ad7b2563779bd34c84423d9161` |
| landclim2-tw10-medelfel.csv | 24627 | `daeb0fc039d19d68fa2254e5a5e23eaa2226dc2d8f027143111e44ef968ee60c` |
| landclim2-tw11-andel.csv | 24310 | `f520b4e1b8cae5c7f3d1e9598312b24afeb2180ab77619df9b868f9f57d1c83b` |
| landclim2-tw11-medelfel.csv | 24383 | `45116ced15d046854956cfdab887a1c751159d12d1aa3b90a7c67fc635a2027a` |
| landclim2-tw12-andel.csv | 24183 | `67faf91d1bb0a5c644289a05b8c2df158d3c8104fd8d3534062606d3629c64f0` |
| landclim2-tw12-medelfel.csv | 24268 | `e444fee7fe72d1236582a2b7459b763db4cca7613132eda7227411c6ddb3d53f` |
| landclim2-tw13-andel.csv | 24270 | `902be973d3ec6f63872bb8b051bafc1e31b2b1a6a5936e0d6ad3dfe3691b66db` |
| landclim2-tw13-medelfel.csv | 24365 | `d5bda75fa4bc0f73d1469f0a7e2d0dee68a3eb125366bf74353d3783e992a466` |
| landclim2-tw14-andel.csv | 23692 | `00a67df228fc7f6b1226b9c69df40cc6cb0d85c40aab4f3ad0043eb6b24e965e` |
| landclim2-tw14-medelfel.csv | 23763 | `19e492386e26f647a7b70d0086769d6ac1c44a6e5be8cb40588333e7cb3cad2f` |
| landclim2-tw15-andel.csv | 22994 | `19ca7c636be622dd16df6e262b02ba6b90e9b9b8db121cda5cf42d99861a482a` |
| landclim2-tw15-medelfel.csv | 23054 | `af5639f2140c76a0c50467bac3ad558618014b01ba7ded12563753ac99486252` |
| landclim2-tw16-andel.csv | 22564 | `0b4f3f2a699fea2e46a11828493be7b400a2027124af68b60ac3361cff50899a` |
| landclim2-tw16-medelfel.csv | 22664 | `4c772b4559f57c6e2145abc8286188ea9a9aecf5e615dd1889782346b2e7272c` |
| landclim2-tw17-andel.csv | 22175 | `33383bc6eff7d3ec873e7b90def97a32ebb0705ccc56a3eec32af87f51d21bf9` |
| landclim2-tw17-medelfel.csv | 22258 | `fc86c314adff4d918e870e9a977c4626649e26558b6ac03c7fbe49c13330aee7` |
| landclim2-tw18-andel.csv | 21983 | `4b19efc5aaa1834e46a5b7123f2c7103e0c4921f42141cdf1eddd48abc2f403a` |
| landclim2-tw18-medelfel.csv | 22067 | `d20d9ea051a7a63ae4e5b384b2eef9d1cf8f45f86ea6abba4b2b50e850c4f5b3` |
| landclim2-tw19-andel.csv | 21572 | `38b62e5607c84bd9408aa973bd5ec59b5a8b6ad66009d6226c4a1bbaa3de0f4f` |
| landclim2-tw19-medelfel.csv | 21640 | `0d7e90eac2bcf88835297412af1bb7db8dc3567c64594df416d33f25e12f0b35` |
| landclim2-tw20-andel.csv | 21098 | `1cb7752dec8b79f28b98f2382523a5b12442d010e4a7647e11a778cac0026251` |
| landclim2-tw20-medelfel.csv | 21193 | `795f476e27228340e2467746de4ad143ae4a76fa0f3d5a0f16ca1ebc20cee90b` |
| landclim2-tw21-andel.csv | 20738 | `bb26bd5843f5b9c5ee29f9abfe680f293c68150925a16e70b379d97f7b9574d4` |
| landclim2-tw21-medelfel.csv | 20789 | `4f82d7db769e5b0177b0d25ac648e7b33f5f0f0090c6389c9e919f7fd77e8c76` |
| landclim2-tw22-andel.csv | 20144 | `79624bcbdd28eff8e7b31fb25140ea09b12c56d1a55b6f9c6f0c9d2906ceb94b` |
| landclim2-tw22-medelfel.csv | 20219 | `093ef4a492c966c4b8bbc9fbf97e7b4e5be50942adf746f84b60f4a3d61ba173` |
| landclim2-tw23-andel.csv | 19436 | `17a6f868115d608a8d2ed2cb27200094e6ea51184c509d4d5629ae7c97875c6e` |
| landclim2-tw23-medelfel.csv | 19495 | `ab25593dca4b06e82acd40643586e5e32ea52fbf6576848cd9034fcbef96caac` |
| landclim2-tw24-andel.csv | 18591 | `f950e451c957f849af84d0e1c2ba5488dacde411d4ff054e33fe11fe912f8053` |
| landclim2-tw24-medelfel.csv | 18645 | `39b492a4ecc26aae96db8aa7f221f23a8e9f9f7ba710313103142aa7bc5bd82b` |
| landclim2-tw25-andel.csv | 17764 | `599127d1842fda040211515fa42066c3a7005b8d6fda7b91d14124e72453b94e` |
| landclim2-tw25-medelfel.csv | 17819 | `2a5d4b7e1a6471dddd3d9537ae572d7d6fa65ce0af42be8f2500e02f69ccf798` |
| legacyvegetation-nordamerika.csv | 297242 | `10dc9fb050568ba17e6335b6ad0b71e1b252f48645da6a6aa2e88380f63edeaf` |
| landclim2-kvalitet.xlsx | 49189 | `6b805ee27f07d3d047bb785ae5315388b1d3a4b123d510a27f77a86915bc7488` |
