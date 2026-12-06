# Adds a link to /tools/switch-off/ on the home page, the /feelings/ pages, the guides and the header menu. Safe to run again.
# Run after patch-footer.py and patch-nav.py (build-site.py and rebuild-guides.py do).
import glob, os
BOX = ('<div class="box tool-link"><b>Free tool</b>Mind busy at night? <a href="https://youremorenormal.com/tools/switch-off/">'
       'Take the two-minute overthinking quiz and empty your head onto a morning list</a>. No sign up.</div>')
HOME = ('<section class="tool-link" style="max-width:720px;margin:64px auto;padding:0 20px;text-align:center"><p class="eyebrow">Free tool</p>'
        '<h2 style="margin-top:10px">Overthinking at night?</h2><p>Take the two-minute quiz to find out what kind of overthinker you are, '
        'then empty your head onto a list for the morning. Free, no sign up, and nothing leaves your browser.</p>'
        '<p style="margin-top:26px"><a class="btn btn--ink" href="https://youremorenormal.com/tools/switch-off/">Try the switch-off tool</a></p></section>')

def patch(path, marker, block):
    s = open(path, encoding='utf8').read()
    if 'tool-link' in s:
        return
    assert marker in s, (path, marker)
    open(path, 'w', encoding='utf8').write(s.replace(marker, block + marker, 1))

for p in glob.glob('feelings/*/index.html'):
    patch(p, '<div class="pn">', BOX)
patch('feelings/index.html', '<div class="btns">', BOX)
patch('index.html', '<section class="signup"', HOME)

# guides: the box goes above Related pages, except where night-time overthinking is off topic
NOT_GUIDES = {'do-thank-you-notes-matter', 'does-sharing-good-news-help', 'text-a-friend-you-havent-spoken-to', 'what-to-say-to-a-friend-when-youre-struggling'}
for p in glob.glob('guides/*/index.html'):
    if os.path.basename(os.path.dirname(p)) not in NOT_GUIDES:
        patch(p, '<h2>Related pages</h2>', BOX)

# header menu on every page that has one
T = '<a href="https://youremorenormal.com/tools/switch-off/">Overthinking at night quiz</a>'
G = '<a href="https://youremorenormal.com/guides/">Guides</a>'
for p in glob.glob('**/index.html', recursive=True):
    s = open(p, encoding='utf8').read()
    i = s.find('<div class="mega-f">')
    if i < 0 or T in s[i:s.find('</div>', i)]:
        continue
    j = s.index(G, i) + len(G)
    open(p, 'w', encoding='utf8').write(s[:j] + T + s[j:])
