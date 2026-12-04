# Run after editing tools/switch-off/*.js:
# 1. writes the quiz questions from app.js into the page, so the page does not jump while it loads
# 2. stamps the script tags with a content hash so browsers fetch the new files at once
import hashlib, re, subprocess
d = 'tools/switch-off/'
html = open(d + 'index.html', encoding='utf8').read()

# run app.js's own quiz builder against a stub page and take the markup it makes
js = r"""
const src = require('fs').readFileSync('tools/switch-off/app.js', 'utf8');
const el = () => ({ addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, appendChild() {}, set innerHTML(v) {}, get innerHTML() { return ''; }, hidden: true, classList: { add() {} } });
global.document = { getElementById: el, createElement: el, querySelector: el, documentElement: {} };
global.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
global.TalkEngine = { Conversation: function () {}, TOPICS: {}, isUnsafe() { return false; } };
global.location = {}; global.navigator = {};
const m = src.match(/var QUIZ_HTML = [^;]+;/);
const body = src.slice(0, src.indexOf(m[0]) + m[0].length).replace(/^\(function \(\) \{/, '');
process.stdout.write(new Function(body + '; return QUIZ_HTML;')());
"""
quiz = subprocess.run(['node', '-e', js], capture_output=True, text=True, encoding='utf8', check=True).stdout
assert quiz.count('<fieldset') == 8, quiz[:200]
html = re.sub(r'<form id="quiz-form">.*?</form>', lambda _: '<form id="quiz-form">' + quiz + '</form>', html, count=1, flags=re.S)

for name in ('talk.js', 'app.js'):
    v = hashlib.md5(open(d + name, 'rb').read()).hexdigest()[:8]
    html = re.sub(r'src="' + re.escape(name) + r'(\?v=[0-9a-f]+)?"', 'src="%s?v=%s"' % (name, v), html)
open(d + 'index.html', 'w', encoding='utf8').write(html)
print('quiz questions:', quiz.count('<fieldset'), re.findall(r'src="[a-z]+\.js\?v=[0-9a-f]+"', html))
