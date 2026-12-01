# Adds a link to /tools/switch-off/ on the home page and the /feelings/ pages. Safe to run again.
import glob
BOX = ('<div class="box tool-link"><b>Free tool</b>Mind busy at night? <a href="https://youremorenormal.com/tools/switch-off/">'
       'Take the two-minute overthinking quiz and empty your head onto a morning list</a>. No sign up.</div>')
HOME = ('<section class="tool-link" style="max-width:720px;margin:48px auto;padding:0 20px"><p class="eyebrow">Free tool</p>'
        '<h2 style="margin-top:10px">Overthinking at night?</h2><p>Take the two-minute quiz to find out what kind of overthinker you are, '
        'then empty your head onto a list for the morning. Free, no sign up, and nothing leaves your browser.</p>'
        '<p><a class="btn btn--ink" href="https://youremorenormal.com/tools/switch-off/">Try the switch-off tool</a></p></section>')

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
