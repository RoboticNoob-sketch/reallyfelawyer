#!/usr/bin/env python3
"""Build content/site.json and content/redirects.json from the approved content workbook.

Usage: python3 scripts/build_site_content.py [path/to/RLL-Website-Content-and-Framework.xlsx]

Source of truth is the 13-tab workbook (Site Map, SEO and AEO, Content, FAQ Bank, Internal Links,
Redirects). Rendering rules follow the workbook's Dev Notes tab:
  * [BLANK ...] copy renders nothing; reviewer tags ([VERIFY], [CONFIRM], [HOLD], [PLACEHOLDER], notes) are stripped;
  * copy tied to still-open high-risk facts (settlement totals, awards, unverified media items) is withheld;
  * reviewer bylines and 'last reviewed' lines stay hidden until real sign-off exists.
"""
import json, re, sys, collections
import openpyxl

SRC = sys.argv[1] if len(sys.argv) > 1 else 'content/source/RLL-Website-Content-and-Framework.xlsx'
wb = openpyxl.load_workbook(SRC, data_only=True)

# Open verify items whose copy must not be published yet.
HIDE_REFS = {'V-003', 'V-045', 'V-058', 'V-010', 'V-043', 'V-054', 'V-055', 'V-057'}
ARROW = '→'

def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')

def strip_notes(t):
    t = re.sub(r"\s*\(doc:[^)]*\)", '', t)
    t = re.sub(r'\s*\[[^\]]*\]', '', t)
    t = re.sub(r'[ \t]{2,}', ' ', t)
    return t.strip()

def split_link(t):
    """'Text  →  /path' -> (text, href|None)"""
    parts = [p.strip() for p in t.split(ARROW)]
    if len(parts) >= 2 and re.match(r'^(/|tel:|https?://|mailto:)', parts[-1]):
        return ' '.join(parts[:-1]).strip(), parts[-1]
    return t.strip(), None

def is_hidden(copy, refs):
    c = (copy or '').lstrip()
    if c.startswith('[BLANK') or c.startswith('[HOLD') or c.startswith('[CARRY OVER') or c.startswith('[OPTIONAL'):
        return True
    rs = set(re.findall(r'V-\d{3}', refs or ''))
    return bool(rs & HIDE_REFS)

# ---------------------------------------------------------------- Site Map
pages = collections.OrderedDict()
sm = wb['Site Map']
for r in sm.iter_rows(min_row=5, values_only=True):
    if not (r[0] and r[2]): continue
    pid = r[0]
    pages[pid] = dict(id=pid, name=r[2], path=r[3], parent=r[4], kind=r[5], nav=r[7], indexing=r[15] or 'index,follow',
                      noindex=str(r[15] or '').lower().startswith('noindex'), blocks=[], faqs=[], related=[], cards=[])

# ---------------------------------------------------------------- SEO
for r in wb['SEO and AEO'].iter_rows(min_row=5, values_only=True):
    pid = r[0]
    if pid in pages:
        pages[pid]['seo'] = dict(title=r[2], description=r[5], h1=r[8], keyword=r[9], keywords=r[10], breadcrumb=r[20], target_question=r[12])

# ---------------------------------------------------------------- Content
rows_by_page = collections.defaultdict(list)
for r in wb['Content'].iter_rows(min_row=5, values_only=True):
    if r[0] in pages and r[2] is not None:
        rows_by_page[r[0]].append(dict(section=r[3], el=r[4], copy=str(r[5] or ''), refs=str(r[7] or '')))

def list_items(copy):
    raw = [l for l in copy.split('\n') if l.strip()] if '\n' in copy else [x for x in copy.split(' • ') if x.strip()]
    out = []
    for it in raw:
        it = it.strip().lstrip('•').strip()
        if it.startswith('[HOLD') or it.startswith('[BLANK'): continue
        if '[HOLD' in it and it.strip().startswith('['): continue
        txt, href = split_link(it)
        txt = strip_notes(txt)
        if href and ',' in href:   # one entry that points at several pages -> one entry per page
            for part in [x.strip() for x in href.split(',')]:
                tgt = next((v for v in pages.values() if v['path'] == part), None)
                if tgt: out.append(dict(text=tgt['name'], href=tgt['path']))
            continue
        if txt: out.append(dict(text=txt, href=href) if href else dict(text=txt))
    return out

def table_rows(copy):
    lines = [l for l in copy.split('\n') if l.strip()]
    rows = [[strip_notes(c) for c in l.split(' | ')] for l in lines]
    return rows

def steps_from(copy):
    s = strip_notes(copy)
    parts = re.split(r'(?:(?<=\s)|^)(\d)[\.\s]\s*(?=[A-Z])', s)
    out = []
    i = 1
    while i < len(parts) - 1:
        out.append(dict(n=parts[i], text=parts[i + 1].strip()))
        i += 2
    return out

home = {}
for pid, rows in rows_by_page.items():
    pg = pages[pid]
    for row in rows:
        el, copy, refs = row['el'], row['copy'], row['refs']
        if pid == 'HOME':
            continue
        if el == 'H1':
            pg['h1'] = strip_notes(copy); continue
        if el == 'Direct answer (AEO)':
            pg['answer'] = strip_notes(copy); continue
        if el == 'Tagline (H2)':
            pg['tagline'] = strip_notes(copy); continue
        if el == 'Status line':
            t = strip_notes(copy).replace('Status:', '').strip()
            pg['status'] = dict(state='closed' if 'CLOSED' in t else 'active', text=re.sub(r'^(ACTIVE|CLOSED)\s*[—-]\s*', '', t)); continue
        if el in ('Byline', 'Image', 'Paragraph (optional)', 'Fields', 'Button', 'Block', 'Related'):
            if el == 'Related':
                t, h = split_link(copy); pg['blocks'].append(dict(type='link', text=strip_notes(t), href=h))
            continue
        if el == 'Footer text':
            pg['disclaimer'] = strip_notes(copy); continue
        if el == 'Microcopy':
            pg['microcopy'] = strip_notes(copy); continue
        if el == 'H2 + button':
            heading = split_link(copy.split(ARROW)[0])[0]
            pg['cta_heading'] = strip_notes(heading); continue
        if el == 'Map':
            pg['map'] = True; continue
        if is_hidden(copy, refs): continue
        if el == 'H2':
            t = strip_notes(copy)
            hid = slug(t)
            if pid == 'PA' and t == 'A national practice': hid = 'locations'
            if pid == 'ABOUT' and t.startswith('Community leadership'): hid = 'community'
            if t: pg['blocks'].append(dict(type='h2', text=t, id=hid))
        elif el in ('Paragraph', 'Intro', 'Note', 'Text', 'Content'):
            tail_links = []
            if ARROW in copy:
                copy, tail = copy.rsplit(ARROW, 1)
                for part in [x.strip() for x in tail.split(',')]:
                    tgt = next((v for v in pages.values() if v['path'] == part), None)
                    if tgt: tail_links.append(dict(text=tgt['name'], href=tgt['path']))
            t = strip_notes(copy)
            # the TaylorMade Law clause is on hold; close the sentence cleanly once it is removed
            t = t.replace('a trial attorney, Managing Partner of The Cochran Firm Texas, and.', 'a trial attorney and Managing Partner of The Cochran Firm Texas.')
            if t: pg['blocks'].append(dict(type='p', text=t))
            if tail_links: pg['blocks'].append(dict(type='links', items=tail_links))
        elif el == 'List':
            items = list_items(copy)
            if items: pg['blocks'].append(dict(type='list', items=items))
        elif el == 'Table':
            rows_ = table_rows(copy)
            if len(rows_) > 1: pg['blocks'].append(dict(type='table', head=rows_[0], rows=rows_[1:]))
        elif el == 'Citations':
            t = strip_notes(copy)
            if t: pg['sources'] = t
        elif el in ('H2 + card', 'Tile'):
            title_desc, href = split_link(copy)
            m = re.match(r'^(.*?)\s+—\s+(.*)$', strip_notes(title_desc))
            if m: pg['cards'].append(dict(title=m.group(1), text=m.group(2), href=href))
        elif el == 'Strip':
            t, h = split_link(copy); pg['blocks'].append(dict(type='strip', text=strip_notes(t), href=h or '/contact'))
        elif el in ('Quote', 'Pull quote', 'Statement'):
            t = strip_notes(copy)
            if t: pg['blocks'].append(dict(type='quote', text=t))
        elif el == 'Steps':
            st = steps_from(copy)
            if st: pg['blocks'].append(dict(type='steps', items=st))
        elif el in ('Text link', 'Link block', 'Links'):
            t, h = split_link(copy)
            if h: pg['blocks'].append(dict(type='link', text=strip_notes(t), href=h))
        elif el == 'Cards':
            cards = []
            for part in copy.split(' | '):
                t, h = split_link(part)
                if h: cards.append(dict(title=strip_notes(t), href=h))
            pg['cards'] = cards
        elif el in ('Card', 'Post', 'H2 groups', 'Section', 'Stat', 'Sign-off line (persona)'):
            pass

# ---------------------------------------------------------------- Home (custom layout; read from the same rows)
H = rows_by_page['HOME']
def home_rows(el=None, section=None):
    return [r for r in H if (el is None or r['el'] == el) and (section is None or r['section'] == section)]
def first(el, section=None):
    rs = home_rows(el, section); return rs[0] if rs else None
home['tagline'] = strip_notes(first('Sign-off line (persona)')['copy'])
q = strip_notes(first('Quote')['copy'])
qm = re.match(r'^(.*?)\s+—\s+(.*)$', q)
home['quote'] = dict(text=qm.group(1), by=qm.group(2)) if qm else dict(text=q, by='Larry F. Taylor, Jr.')
home['stats'] = []
for r in home_rows('Stat'):
    if is_hidden(r['copy'], r['refs']): continue
    t = strip_notes(r['copy']); m = re.match(r'^(.*?)\s+—\s+(.*)$', t)
    if m: home['stats'].append(dict(value=m.group(1), label=m.group(2)))
home['meet'] = dict(h2=strip_notes(first('H2', 'Meet Larry')['copy']), bio=strip_notes(first('Short bio / direct answer (AEO)')['copy']))
home['practice'] = dict(h2=strip_notes(first('H2', 'Practice areas')['copy']), intro=strip_notes(first('Intro', 'Practice areas')['copy']))
home['tiles'] = []
for r in home_rows('Tile'):
    t, href = split_link(r['copy']); m = re.match(r'^(.*?)\s+—\s+(.*)$', strip_notes(t))
    if m: home['tiles'].append(dict(title=m.group(1), text=m.group(2), href=href))
home['strip'] = strip_notes(split_link(first('Strip')['copy'])[0])
home['howitworks'] = dict(h2=strip_notes(first('H2', 'How it works')['copy']), steps=steps_from(first('Steps')['copy']))
home['who'] = dict(h2=strip_notes(first('H2', 'Who is the RealLyfe Lawyer')['copy']), answer=strip_notes(first('Direct answer (AEO)', 'Who is the RealLyfe Lawyer')['copy']))
home['map'] = dict(h2=strip_notes(first('H2', 'Map / Globe')['copy']), text=re.sub(r'\s*\(Interactive.*$', '', strip_notes(first('Paragraph', 'Map / Globe')['copy'])))
home['form'] = dict(h2=strip_notes(first('H2', 'Form')['copy']))
home['disclaimer'] = strip_notes(first('Footer text')['copy'])
home['seo'] = pages['HOME']['seo']
# Media preview is withheld until each item is documented (all are BLANK/VERIFY today).
home['media_preview'] = []

# ---------------------------------------------------------------- FAQ Bank
for r in wb['FAQ Bank'].iter_rows(min_row=5, values_only=True):
    if r[0] in pages and r[3] and r[4]:
        pages[r[0]]['faqs'].append(dict(q=strip_notes(str(r[3])), a=strip_notes(str(r[4]))))

# ---------------------------------------------------------------- Internal links -> related pages
by_id = {k: v for k, v in pages.items()}
RELATED_PLACEMENTS = {'Related pages', 'Related', 'Related topic', 'Specific cases list'}
for r in wb['Internal Links'].iter_rows(min_row=5, values_only=True):
    frm, to, anchor, place = r[0], r[2], r[4], r[5]
    if frm in pages and to in pages and place in RELATED_PLACEMENTS:
        if not any(x['id'] == to for x in pages[frm]['related']):
            pages[frm]['related'].append(dict(id=to, text=anchor, href=pages[to]['path']))

# children (hub pages)
for pid, pg in pages.items():
    pg['children'] = [dict(id=c['id'], title=c['name'], href=c['path']) for c in pages.values() if c['parent'] == pid]

# drop headings whose body was withheld (BLANK / unverified)
for pid, pg in pages.items():
    b = pg['blocks']; out = []
    for i, blk in enumerate(b):
        if blk['type'] == 'h2' and (i + 1 >= len(b) or b[i + 1]['type'] == 'h2'):
            continue
        out.append(blk)
    pg['blocks'] = out

# defaults
for pid, pg in pages.items():
    pg.setdefault('h1', pg['name'])
    pg.pop('blocks_raw', None)

# ---------------------------------------------------------------- redirects
redirects = []
for r in wb['Redirects'].iter_rows(min_row=5, values_only=True):
    if r[0] and r[1] and str(r[0]).startswith('/'):
        redirects.append(dict(source=r[0], destination=r[1], permanent=str(r[2]) == '301'))

site = dict(pages=list(pages.values()), home=home)
json.dump(site, open('content/site.json', 'w'), indent=1, ensure_ascii=False)
json.dump(redirects, open('content/redirects.json', 'w'), indent=1)
print('pages', len(pages), 'redirects', len(redirects), 'faqs', sum(len(p['faqs']) for p in pages.values()))
