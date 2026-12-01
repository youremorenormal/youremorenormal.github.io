# Run after editing tools/switch-off/*.js: stamps the script tags with a content hash so browsers fetch the new files at once.
import hashlib, re
d = 'tools/switch-off/'
html = open(d + 'index.html', encoding='utf8').read()
for name in ('talk.js', 'app.js'):
    v = hashlib.md5(open(d + name, 'rb').read()).hexdigest()[:8]
    html = re.sub(r'src="' + re.escape(name) + r'(\?v=[0-9a-f]+)?"', 'src="%s?v=%s"' % (name, v), html)
open(d + 'index.html', 'w', encoding='utf8').write(html)
print(re.findall(r'src="[a-z]+\.js\?v=[0-9a-f]+"', html))
