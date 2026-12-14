"""Det som tools/riken.py ska bevara när data/empires/ byggs om (#1220). Utan beroenden, så att det går att testa i CI.

Fält som skrivs för hand i index.json (KEEP) förs över oförändrade. Översättningar (de, es, fr …) av namn som verktyget
själv skriver på svenska och engelska (gruppens och rikenas namn, inflytandenamnen, moderlandets namn) förs över så
länge det svenska namnet är detsamma; annars är översättningen inaktuell och tas bort. Varje grupp får samma ordning
på fälten som i den befintliga filen, så att en ombyggnad utan andra ändringar ger en tom diff.
"""

# Fält i index.json som skrivs för hand och behålls, i den här ordningen när gruppen är ny
KEEP = ('areaKind', 'facts', 'lineage', 'symbol', 'polityFacts', 'capitals', 'labelAt', 'flags', 'modernState',
        'capitalPoint')  # areaKind: #1300, lineage: #1116, capitalPoint: stat utan känd gräns (#2930)


def keep_langs(name, old):
    """Namnet som verktyget skriver ({sv, en}) med de andra språken ur det gamla namnet, om svenskan är densamma."""
    if not isinstance(old, dict) or old.get('sv') != name.get('sv'):
        return name
    return {**name, **{lang: v for lang, v in old.items() if lang not in name}}


def kept_fields(old_group):
    """De handskrivna fälten (KEEP) ur en grupp i den befintliga index.json."""
    return {f: old_group[f] for f in KEEP if f in old_group}


def point_group(gid, sv, en, color, old_group):
    """Posten i index.json för en grupp utan delar i GROUPS: ett försvunnet land utan gräns (#72, vanished.point) eller en stat
    utan känd gräns (#2930, capitalPoint.point). Årtalen (from/to) är källornas, och de handskrivna fälten (KEEP) förs över.
    None när den befintliga gruppen inte har någon punkt (då hoppar tools/riken.py över den)."""
    old_group = old_group or {}
    v, cp = old_group.get('vanished'), old_group.get('capitalPoint')
    src = v if isinstance(v, dict) and 'point' in v else cp if isinstance(cp, dict) and 'point' in cp else None
    if src is None:
        return None
    # Namnets övriga språk (de, es, fr) behålls som för grupperna med gräns (#2983: de försvann vid ombyggnad)
    g = {'id': gid, 'name': keep_langs({'sv': sv, 'en': en}, old_group.get('name')), 'color': color, 'from': src['founded'], 'to': src['dissolved'], 'polities': []}
    if v is not None:
        g['vanished'] = v
    g.update(kept_fields(old_group))
    return order_like(g, old_group or None)


def old_influence_names(old_groups, old_polity_docs):
    """Inflytandenamnen i den befintliga datan, efter engelskt namn: ur index.json och ur rikesfilernas perioder."""
    names = {}
    for g in old_groups:
        for a in g.get('influence', []):
            names.setdefault(a.get('name', {}).get('en'), a.get('name', {}))
    for doc in old_polity_docs:
        for p in doc.get('polities', []):
            for q in p.get('influence', []):
                names.setdefault(q.get('name', {}).get('en'), q.get('name', {}))
    names.pop(None, None)
    return names


def order_like(new, old):
    """new med fälten i samma ordning som i old; fält som bara finns i new läggs sist i sin egen ordning."""
    if not isinstance(old, dict):
        return new
    out = {k: new[k] for k in old if k in new}
    out.update({k: v for k, v in new.items() if k not in out})
    return out
