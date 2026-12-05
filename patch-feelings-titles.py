"""Retitles the /feelings/ pages around their book chapters, so the question itself is left to the matching guide in search.
Title, h1, description, breadcrumbs, prev/next links and the hub list change; the question stays in the page text. Safe to run again.
feelings-build.py and guides-build.py make the same output (CHAPTER_TOPIC, chapter_title, chapter_desc live in feelings-build.py)."""
import html, re
E = html.escape
_src = open("feelings-build.py", encoding="utf8").read()
exec(_src[:_src.index('os.makedirs("feelings"')])  # shared helpers only, as rebuild-guides.py does
hub_title = re.search(r'^hub_title = "(.*)"$', _src, re.M).group(1)

new_h1 = {i: f"Chapter {i}: {ch}" for i, (s, ch, *_r) in enumerate(P, 1)}
for i, (slug, ch, h1, *_r) in enumerate(P, 1):
    p = f"feelings/{slug}/index.html"
    s = open(p, encoding="utf8").read()
    if f"<h1>{E(new_h1[i])}</h1>" in s:
        continue
    s = s.replace(E(f"{h1} | You're More Normal Than You Think"), E(chapter_title(i)))
    s = re.sub(r'(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"',
               lambda m: m.group(1) + E(chapter_desc(i)) + '"', s)
    for j, (_s, _c, q, *_x) in enumerate(P, 1):
        s = s.replace(E(q), E(new_h1[j])).replace(q.replace('"', "'"), new_h1[j].replace('"', "'"))
    s = s.replace("<p>This is one of the twelve feelings",
                  f"<p>If you have ever asked yourself &ldquo;{E(h1)}&rdquo;, you are in good company. This is one of the twelve feelings", 1)
    open(p, "w", encoding="utf8").write(s)

p = "feelings/index.html"
s = open(p, encoding="utf8").read()
for i, (slug, ch, h1, *_r) in enumerate(P, 1):
    s = s.replace(f'<a href="{slug}/">{E(h1)}</a><span>Chapter {i}: {E(ch)}</span>',
                  f'<a href="{slug}/">{E(new_h1[i])}</a><span>{E(h1)}</span>')
s = s.replace(E("Twelve feelings almost everyone has | You're More Normal Than You Think"), E(hub_title))
if "CollectionPage" not in s:
    s = s.replace("</head>", hub_ld(hub_title, BASE + "feelings/", [(chapter_h1(i), f"{BASE}feelings/{x[0]}/") for i, x in enumerate(P, 1)]) + "</head>", 1)
open(p, "w", encoding="utf8").write(s)
print("feelings retitled")
