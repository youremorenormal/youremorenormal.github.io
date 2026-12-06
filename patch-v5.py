"""v5 content update for home and /read/ (run from Work/site: python -I patch-v5.py). Idempotent: skips edits already applied."""
import re, json, zipfile, shutil
W = "../"
ep = zipfile.ZipFile(W + "releases/v5/gumroad/Free-Sample.epub")
def body(n):
    b = re.search(r"<body>(.*)</body>", ep.read(n).decode(), re.S).group(1)
    return re.sub(r"<figure.*?</figure>", "", b, flags=re.S)
INTRO, CH1 = body("OEBPS/c02.xhtml"), body("OEBPS/c03.xhtml")
shutil.copy(W + "releases/v5/gumroad/Free-Sample.pdf", "sample/Youre-More-Normal-Than-You-Think-free-sample.pdf")
shutil.copy(W + "releases/v5/gumroad/Free-Sample.epub", "sample/Youre-More-Normal-Than-You-Think-free-sample.epub")

def rd(p): return open(p, encoding="utf8").read()
def sub(t, old, new, n=1):
    assert t.count(old) == n, (old[:60], t.count(old))
    return t.replace(old, new)

# Read This When data from the v5 index
idx = rd(W + "rewrite-v5/13-read-this-when.md")
cats = []
for s in re.split(r"\n## ", idx)[1:]:
    head, _, rest = s.partition("\n")
    if head.startswith(("Before the index", "Afterwards")): continue
    ents, sit = [], None
    for para in [p.strip() for p in re.split(r"\n\s*\n", rest) if p.strip()]:
        if para.startswith("**Go to:**"):
            go = re.sub(r'"([^"]+)"', lambda m: "“" + m.group(1) + "”", para.replace("**Go to:**", "").strip()).replace("'", "’")
            ents.append({"s": sit.replace("'", "’"), "g": go}); sit = None
        else: sit = para
    cats.append({"h": head.strip(), "e": ents})
N = sum(len(c["e"]) for c in cats); assert N == 23 and len(cats) == 5, (N, len(cats))

common = [
 ("The author wrote this book for the version of himself who was sure everyone else had it figured out.", "The author wrote this book for the version of himself who was sure everyone else had it worked out."),
]
# ---- home ----
t = rd("index.html")
i = t.index('<div class="reader"'); i = t.index(">", i) + 1; j = t.index("</div>\n  </div>\n</section>", i)
reader = (INTRO + "<hr>" + CH1).replace("<h1", '<h2 class="rh1"').replace("</h1>", "</h2>")
t = t[:i] + reader + t[j:]
a = t.index("var D="); b = t.index("];", a) + 2
t = t[:a] + "var D=" + json.dumps(cats, ensure_ascii=False) + ";" + t[b:]
for o, n in common + [
 ("Four lines to take into the evening.", "Three lines to take into the evening."),
 ('"numberOfPages":164,', '"numberOfPages":107,"bookEdition":"Revised edition",'),
 ("<b>The book,</b> 164 pages, as an EPUB and a PDF.", "<b>The revised edition,</b> as an EPUB and a PDF (107 pages)."),
 ("<b>The workbook,</b> free, printable and fillable.", "<b>The workbook,</b> free, printable and fillable, as a separate download when you buy on Gumroad."),
 ("Instant download. EPUB and PDF, with a free printable workbook.", "Instant download. EPUB and PDF. Gumroad buyers also get a free printable workbook as a separate file."),
 ('<p class="eyebrow">A self-help book by Ahsan Raza</p>', '<p class="eyebrow">A self-help book by Ahsan Raza &middot; Revised edition</p>'),
 ("<h3>A Practice section</h3><p>A longer writing page for each chapter. Write on it, bend the corners, come back on the bad days.</p>", "<h3>Notes and sources</h3><p>Every study in the book, with where to find it.</p>"),
 ("<h3>A free printable workbook</h3><p>It comes with the book, as a fillable PDF.</p>", "<h3>A free printable workbook</h3><p>A separate download for Gumroad buyers, with writing pages for the exercises. It is not part of the ebook file.</p>"),
 ('<a href="feelings/why-am-i-so-hard-on-myself/">The Voice in Your Head</a>', '<a href="feelings/why-am-i-so-hard-on-myself/">The Voice in Your Head</a>'),
 ("<b>The Voice in Your Head</b>", "<b>The Voice in Your Head</b>"),
 ("The book has 23 entries in all.", "The book has %d entries in all." % N),
]:
    if n in t and o not in t: continue
    t = sub(t, o, n, t.count(o))
open("index.html", "w", encoding="utf8").write(t)

# ---- /read/ ----
t = rd("read/index.html")
i = t.index('<article id="article"'); i = t.index(">", i) + 1; j = t.index("</article>", i)
t = t[:i] + INTRO + "<hr>" + CH1.replace("<h1", '<h2 class="rh1"').replace("</h1>", "</h2>") + t[j:]
t = t.replace("<p>Twelve feelings, a Practice section for each chapter, a Read This When index for the bad nights, and a free printable workbook.</p>",
 "<p>Twelve feelings, a Read This When index for the bad nights, and notes and sources for every study. This is the revised edition. Gumroad buyers also get a free printable workbook as a separate download.</p>")
open("read/index.html", "w", encoding="utf8").write(t)

# ---- feelings, guides, press (v5 wording) ----
import glob
R = [
 ("Two minutes: check your Worry log against what happened", "Two minutes: check an old forecast against what happened"),
 ("Ten minutes: phone face down, then write what your hands did. Every", "Ten minutes: phone face down, then notice what your hands did. Every"),
 ("Two minutes: start a comparison tally for today", "Two minutes: start counting your comparisons today"),
 ("Two minutes: write where it stops, then set the timer", "Two minutes: decide where it stops, then set the timer"),
 ("Under a minute: send it before you close the book", "One minute: send it before you close the book"),
 ("and a simple notebook habit.", "and a short evening exercise you can do out loud or in a notebook."),
 ("The back of the book has a Worry log with columns for the worry, the check date and what happened, and a sorting page for deciding which worries need a step and which can be left alone.", "It ends with a two-minute exercise that sorts what you fear from what you know."),
 ("The Practice section at the back has a fuller version of the exercise: a letter from your clearest self.", "It ends with a three-minute exercise: answer your own problem as a friend would."),
 ("and has a one-day comparison tally to go with the exercise above.", "and ends with a two-minute exercise: start counting your comparisons today."),
 ("and there&#8217;s a page for that in the Practice section at the back.", "and it ends with a one-minute exercise: send the message before you close the book."),
 ("and has a Worry log at the back for checking your own.", "and ends with an exercise for checking your own."),
 ("The Practice section has the full letter page, and the Back Pages have a list called What I already know, for keeping the lines worth remembering.", "It ends with a three-minute exercise: answer your own problem as a friend would."),
 ("Ebook (EPUB and PDF), with a free printable workbook. A paperback is planned.", "Ebook (EPUB and PDF), revised edition. Gumroad buyers also get a free printable workbook as a separate download. A paperback is planned."),
 ("A free printable workbook goes with it.", "A free printable workbook is a separate download for Gumroad buyers."),
]
for p in glob.glob("feelings/**/*.html", recursive=True) + glob.glob("guides/**/*.html", recursive=True) + ["press/index.html"]:
    t = rd(p); u = t
    for o, n in R: u = u.replace(o, n)
    if u != t: open(p, "w", encoding="utf8", newline="").write(u)
