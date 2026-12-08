"""One-off, safe to re-run: adds the MailerLite form + privacy page. Works on built files (build-site.py is not re-runnable)."""
import re, glob
UNI = (       "<!-- MailerLite Universal -->\n<script>\n/* the form's script (and the reCAPTCHA it brings) loads only when the form is near the screen or the reader first touches the page */\n(function(w,d,e,u,f){w[f]=w[f]||function(){(w[f].q=w[f].q||[]).push(arguments);};var done=0;\nfunction go(){if(done)return;done=1;var l=d.createElement(e);l.async=1;l.src=u;d.head.appendChild(l);}\nd.addEventListener('DOMContentLoaded',function(){var t=d.querySelector('.ml-embedded');if(!t||!('IntersectionObserver' in w))return go();\nnew IntersectionObserver(function(x,o){if(x[0].isIntersecting){o.disconnect();go();}},{rootMargin:'800px 0px'}).observe(t);\n['pointerdown','keydown'].forEach(function(v){w.addEventListener(v,go,{once:true,passive:true});});});})\n(window,document,'script','https://assets.mailerlite.com/js/universal.js','ml');\nml('account', '2803635');\n</script>\n<!-- End MailerLite Universal -->\n")
FORM = '<div class="ml-embedded" data-form="j1marl"></div>'
def edit(path, fn):
    s = open(path, encoding="utf8").read(); t = fn(s)
    if t != s: open(path, "w", encoding="utf8").write(t); print("patched", path)

def home(s):
    s = re.sub(r'<section class="signup" id="signup">.*?</section>', "", s, count=1, flags=re.S)  # re-placed below on every run
    if "universal.js" not in s: s = s.replace("</head>", UNI + "</head>", 1)
    # drop the earlier in-section form (it stretched the sample section)
    s = re.sub(r'\s*(?:<h3 style="margin:28px 0 8px;font-size:20px">[^<]*</h3>|<div style="height:22px"></div>)\s*<div class="ml-embedded" data-form="j1marl"></div>\s*<p class="small">Email goes through MailerLite\. <a href="privacy/">Privacy note</a>\.</p>', "", s, count=1)
    band = ('<section class="signup" id="signup"><div class="wrap"><div class="sg"><div><p class="eyebrow">By email</p>'
            '<h2 style="margin-top:14px">Get new guides by email</h2>'
            '<p class="lead">A short note when a new guide is published, or when the paperback is out. Nothing else, and you can leave at any time.</p>'
            '</div>' + FORM + '</div></div></section>')
    k = s.index('<footer')  # closing slot: after the offer section, before the footer
    return s[:k] + band + s[k:]
def read(s):
    if "universal.js" not in s: s = s.replace("</head>", UNI + "</head>", 1)
    blk = ('<section class="rd-signup" id="signup"><div><h2>Want more like this?</h2>'
           '<p>A short note when a new guide is published, or when the paperback is out. Nothing else, and you can leave at any time.</p>'
           '</div>' + FORM + '</section>')
    s = re.sub(r'<section style="max-width:680px.*?</section>', "", s, count=1, flags=re.S)
    s = re.sub(r'<section class="rd-signup".*?</section>', "", s, count=1, flags=re.S)
    return s.replace("</main>", blk + "</main>", 1)
edit("index.html", home); edit("read/index.html", read)
for _f in glob.glob("**/index.html", recursive=True):
    edit(_f, lambda s: re.sub(r'<p class="(?:small|rd-small|g-small)"><a href="[^"]*privacy/">Privacy note</a></p>', "", s))
import glob as _g
for _f in _g.glob("**/index.html", recursive=True):
    edit(_f, lambda s: re.sub(r'Email goes through MailerLite\. (<a [^>]*>Privacy note</a>)\.', r'', s))

# Replace the old Gumroad "Follow" form (home, about, feelings, guides) with the MailerLite card, so there is one list.
import glob
GBLOCK = ('<section class="g-signup"><h2>Get new guides by email</h2>'
          '<p>A short note when a new guide is published, or when the paperback is out. Nothing else, and you can leave at any time.</p>' + FORM +
          '</section>')
def follow(s, is_home=False):
    m = re.search(r'<style>\.sub\{.*?</style><form class="sub".*?</form>', s, re.S)
    if not m: return s
    s = s.replace(m.group(0), "" if is_home else GBLOCK, 1)
    if not is_home and "universal.js" not in s: s = s.replace("</head>", UNI + "</head>", 1)
    return s
for _p in glob.glob("**/index.html", recursive=True):
    if _p.startswith("read/"): continue
    edit(_p, lambda s, _h=(_p == "index.html"): follow(s, _h))

# footer link to /privacy/ on top-level pages
for p, pre in (("index.html", ""), ("read/index.html", "../"), ("about/index.html", "../"), ("press/index.html", "../")):
    def f(s, pre=pre):
        if "privacy/" in s.split("<footer")[-1]: return s
        return re.sub(r'(For reviewers and podcast hosts</a>)(</footer>)', r'\1 &middot; <a href="%sprivacy/">Privacy</a>\2' % pre, s, 1)
    edit(p, f)

# privacy page, cloned from /press/ so head, nav, footer and theme script match
s = open("press/index.html", encoding="utf8").read()
i = s.index('<div class="press">'); j = s.index("</div></main>") + len("</div>")
T = "Privacy note | Ahsan Raza"; D = "What this site and the email list collect, who handles it, and how to be removed. Short and plain."
head = s[:i].replace("/press/", "/privacy/").replace("For reviewers and podcast hosts | Ahsan Raza", T)
head = re.sub(r'(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*', lambda m: m.group(1) + D, head)
head = re.sub(r'<script type="application/ld\+json">.*?</script>', "", head, flags=re.S)
head = re.sub(r"<style>\.pbook.*?</style>", "", head, flags=re.S)
body = ('<div class="press"><p class="crumb"><a href="https://youremorenormal.com/">The book</a> / Privacy note</p><h1>Privacy note</h1>'
 '<p class="lede">Short version: this site does not follow you around. It counts visits without cookies, and the only personal thing it ever collects is an email address, and only if you type one into the form.</p>'
 '<h2>The website</h2><p>The pages are plain static files. To count visits I use Cloudflare Web Analytics, which sets no cookies and does not identify you. There are no advertising scripts. Your browser may remember your light or dark choice on your own device. Nothing about that is sent to me. The switch off tool also saves your quiz answers, your lists and your talk it through conversation on your own device, so they are there if you come back. None of it is sent anywhere, and the Start fresh button on that page deletes it.</p>'
 '<h2>The email list</h2><p>If you use the form, I receive your email address (and your first name if you give it). It is used to send you a short note when a new guide is published or the paperback is out. You confirm by email first, and every email has an unsubscribe link. The form and the emails are handled by MailerLite, an email service provider. When you scroll near the form, its script loads, and with it Google reCAPTCHA, which checks that a person is signing up. I do not sell or share the list.</p>'
 '<h2>Buying the book</h2><p>Purchases are handled by Gumroad or the store you buy from. I do not see your card details.</p>'
 '<h2>Removing your details</h2><p>Use the unsubscribe link in any email, or write to <a href="mailto:hello@youremorenormal.com">hello@youremorenormal.com</a> and I will delete your address.</p></div>')
page = head + body + s[j:]
import os; os.makedirs("privacy", exist_ok=True)
open("privacy/index.html", "w", encoding="utf8").write(page)
sm = open("sitemap.xml", encoding="utf8").read(); u = "https://youremorenormal.com/privacy/"
if u not in sm: open("sitemap.xml", "w", encoding="utf8").write(sm.replace("</urlset>", f"<url><loc>{u}</loc><lastmod>2026-11-18</lastmod></url></urlset>"))
print("ok")
