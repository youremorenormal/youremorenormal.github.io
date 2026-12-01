(function () {
'use strict';
var F = 'https://youremorenormal.com/feelings/';
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- Part 1: quiz ---------- */
var TYPES = {
  r: { name: 'The Replayer', page: 'do-people-notice-my-mistakes', ch: 12, title: 'No One’s Watching',
    text: 'At night your mind presses play on the day: the thing you said, the look on someone’s face, the email you sent. Each replay makes the moment feel bigger, though most people noticed far less than you think. The line to remember: fewer people are watching than you think.' },
  w: { name: 'The What-If-er', page: 'cant-stop-worrying-at-night', ch: 2, title: 'Your Brain Is Built to Worry',
    text: 'Your mind runs ahead to everything that could go wrong tomorrow. That is not a flaw; it is an alarm doing its job at the wrong hour, sounding the same for burnt toast as for a fire. Worry feels like effort, so it feels like handling it. Giving the worry a size, rather than a fight, is usually what quietens it.' },
  j: { name: 'The Self-Judge', page: 'why-am-i-so-hard-on-myself', ch: 6, title: 'The Voice in Your Head',
    text: 'When the house goes quiet, a voice starts marking your day, and it marks hard. It says things you would never say to a friend. That voice is loud, but it is not the most accurate one you have, and you are allowed to answer it back in a kinder one.' },
  c: { name: 'The Comparer', page: 'everyone-else-seems-to-have-it-figured-out', ch: 1, title: 'Why It’s Normal',
    text: 'Late at night you line your life up against other people’s, usually their best bits against your tired ones. That comparison is never fair. Most of the people you measure yourself against are lying awake wondering the same thing about someone else.' },
  d: { name: 'The Second-Guesser', page: 'how-to-decide-when-you-keep-asking-everyone', ch: 3, title: 'You May Already Know the Answer',
    text: 'Your mind goes back and forth over a choice, then back again, as if one more lap will settle it. Often you already know what you would tell a friend in four minutes flat; it just gets buried under everyone else’s opinions.' },
  l: { name: 'The List-Keeper', page: 'why-cant-i-finish-anything-perfectionism', ch: 11, title: 'Perfectly Unfinished',
    text: 'At night your head becomes a to do list that never ends, full of things not finished and things not quite good enough. Each time you get close, the job grows. Deciding what done looks like, and writing the next step down, gives your mind permission to stop.' }
};
var QS = [
  ['When you switch the light off, what usually comes first?', [['A moment from today that I keep seeing again', 'r'], ['Something that might go wrong tomorrow', 'w'], ['A list of what I didn’t get done', 'l'], ['A choice I still haven’t made', 'd']]],
  ['Which thought sounds most like you at 1am?', [['Why did I say that?', 'r'], ['What if it all goes wrong?', 'w'], ['I’m so useless.', 'j'], ['Everyone else has it sorted.', 'c']]],
  ['You pick up your phone in bed. What are you most likely to do?', [['Reread a message I sent', 'r'], ['Scroll through other people’s lives', 'c'], ['Search for something I’m worried about', 'w'], ['Add things to a to do list or notes', 'l']]],
  ['A friend says, “you’re overthinking it.” What are you overthinking?', [['Which option to choose', 'd'], ['What I did wrong', 'j'], ['How I came across', 'r'], ['How far behind I am', 'c']]],
  ['Which of these keeps you awake most often?', [['A decision I keep going back and forth on', 'd'], ['A task that isn’t good enough yet', 'l'], ['A mistake I’m angry at myself about', 'j'], ['A worry about something that hasn’t happened', 'w']]],
  ['If your night-time mind had a voice, it would sound like:', [['A strict teacher marking my work', 'j'], ['A news reader listing what could go wrong', 'w'], ['A friend who always asks, “but are you sure?”', 'd'], ['A feed of everyone’s best photos', 'c']]],
  ['After a good day, what tends to happen at night?', [['I find the one awkward bit and replay it', 'r'], ['I think of what I should have done better', 'j'], ['I start planning tomorrow’s list', 'l'], ['I wonder whether I made the right call', 'd']]],
  ['What would help you most tonight?', [['Knowing nobody noticed', 'r'], ['Knowing it will be all right', 'w'], ['Feeling I’m doing well enough', 'c'], ['Knowing it is finished for today', 'l']]]
];
var form = $('quiz-form'), html = '';
QS.forEach(function (q, i) {
  html += '<fieldset class="q"><legend>' + (i + 1) + '. ' + esc(q[0]) + '</legend>';
  q[1].forEach(function (a, j) { html += '<label><input type="radio" name="q' + i + '" value="' + a[1] + '" required> ' + esc(a[0]) + '</label>'; });
  html += '</fieldset>';
});
form.innerHTML = html + '<button class="btn btn1" type="submit">See my result</button>';
form.addEventListener('submit', function (e) {
  e.preventDefault();
  var count = {}, best = null;
  for (var i = 0; i < QS.length; i++) { var v = form['q' + i].value; count[v] = (count[v] || 0) + 1; }
  /* ties go to the type picked first in the quiz */
  for (var k = 0; k < QS.length; k++) { var t = form['q' + k].value; if (!best || count[t] > count[best]) best = t; }
  var T = TYPES[best], out = $('quiz-result');
  var others = Object.keys(count).filter(function (x) { return x !== best; }).sort(function (a, b) { return count[b] - count[a]; });
  out.innerHTML = '<p class="step">Your result</p><h3>' + T.name + '</h3><p>' + esc(T.text) + '</p>' +
    (others.length ? '<p class="small">You also have a little of ' + others.slice(0, 2).map(function (x) { return TYPES[x].name; }).join(' and ') + '. Most people are a mix.</p>' : '') +
    '<p>This is the subject of Chapter ' + T.ch + ', &ldquo;' + esc(T.title) + '&rdquo;. <a href="' + F + T.page + '/">Read about this feeling</a>.</p>' +
    '<p><a class="btn btn2" href="#sorter">Next: empty your head</a></p>';
  out.hidden = false; out.focus();
});

/* ---------- Part 2: sorter ---------- */
var KEY = 'ymn-switch-off', items = [];
try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { items = []; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* private mode: list just lives on the page */ } }
function draw() {
  $('items').innerHTML = items.map(function (it, i) {
    return '<li class="' + (it.s === 'l' ? 'let' : '') + '"><span>' + esc(it.t) + '</span><div class="pick" role="group" aria-label="Sort this item">' +
      '<button type="button" data-i="' + i + '" data-s="t" aria-pressed="' + (it.s === 't') + '">Tomorrow</button>' +
      '<button type="button" data-i="' + i + '" data-s="l" aria-pressed="' + (it.s === 'l') + '">Let go</button>' +
      '<button type="button" data-i="' + i + '" data-s="x" aria-label="Remove ' + esc(it.t) + '">&times;</button></div></li>';
  }).join('');
}
$('items').addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return;
  var i = +b.dataset.i;
  if (b.dataset.s === 'x') items.splice(i, 1); else items[i].s = b.dataset.s;
  save(); draw();
});
$('add-form').addEventListener('submit', function (e) {
  e.preventDefault(); var v = $('item').value.trim(); if (!v) return;
  items.push({ t: v, s: '' }); $('item').value = ''; save(); draw(); $('item').focus();
});
var LINES = [
  'It feels like effort, so it feels like you’re handling it. Tonight you can put it down.',
  'Fewer people are watching than you think.',
  'Just make the comparison fair.',
  'You may already know the answer.',
  'Done is a place you are allowed to stop.',
  'Small good things count, even on a grey day.'
];
var line = LINES[Math.floor(Math.random() * LINES.length)];
function listText() {
  var t = items.filter(function (x) { return x.s === 't'; }), l = items.filter(function (x) { return x.s === 'l'; });
  return { t: t, l: l, text: 'My morning list\n' + (t.length ? t.map(function (x, i) { return (i + 1) + '. ' + x.t; }).join('\n') : 'Nothing that needs doing. Lovely.') +
    (l.length ? '\n\nLet go tonight: ' + l.length + (l.length === 1 ? ' thing' : ' things') : '') + '\n\n' + line + '\nyouremorenormal.com/tools/switch-off/' };
}
$('make').addEventListener('click', function () {
  var m = $('morning'), L = listText();
  if (!items.length) { m.innerHTML = '<p>Add a few things first, even small ones. Getting them out of your head is the point.</p>'; m.hidden = false; return; }
  var unsorted = items.filter(function (x) { return !x.s; }).length;
  m.innerHTML = (unsorted ? '<p class="small">' + unsorted + ' still unsorted; they are left off the list.</p>' : '') +
    '<h3>Your morning list</h3>' + (L.t.length ? '<ol>' + L.t.map(function (x) { return '<li>' + esc(x.t) + '</li>'; }).join('') + '</ol>' : '<p>Nothing that needs doing. Lovely.</p>') +
    (L.l.length ? '<p class="small">Let go tonight: ' + L.l.length + (L.l.length === 1 ? ' thing' : ' things') + '. They don&rsquo;t need you before morning.</p>' : '') +
    '<p><em>' + esc(line) + '</em></p><div class="row"><button class="btn btn1" type="button" id="copy">Copy</button><button class="btn btn2" type="button" id="img">Save as image</button><button class="btn btn2" type="button" id="clear">Start again</button></div><p class="small" id="note" aria-live="polite"></p>';
  m.hidden = false; m.focus();
  $('copy').onclick = function () {
    var done = function () { $('note').textContent = 'Copied. It’s safe until morning.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(L.text).then(done, function () { $('note').textContent = 'Copy did not work here. Try Save as image.'; });
  };
  $('img').onclick = function () { saveImage(L); };
  $('clear').onclick = function () { items = []; save(); draw(); m.hidden = true; };
});
function wrap(ctx, text, max) {
  var words = text.split(' '), out = [], cur = '';
  words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; });
  if (cur) out.push(cur); return out;
}
function saveImage(L) {
  var W = 1080, c = document.createElement('canvas'), x = c.getContext('2d'), pad = 90, lines = [];
  x.font = '40px Georgia, serif';
  L.t.forEach(function (it, i) { wrap(x, (i + 1) + '. ' + it.t, W - pad * 2).forEach(function (s) { lines.push(s); }); });
  if (!L.t.length) lines.push('Nothing that needs doing. Lovely.');
  x.font = 'italic 36px Georgia, serif'; var q = wrap(x, line, W - pad * 2);
  var H = Math.max(1080, 330 + lines.length * 60 + q.length * 52 + 160);
  c.width = W; c.height = H; x = c.getContext('2d');
  x.fillStyle = '#f8f4f1'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#b4472a'; x.font = '600 30px sans-serif'; x.fillText('MY MORNING LIST', pad, 150);
  x.fillStyle = '#211a17'; x.font = '40px Georgia, serif';
  var y = 240; lines.forEach(function (s) { x.fillText(s, pad, y); y += 60; });
  y += 40; x.font = 'italic 36px Georgia, serif'; x.fillStyle = '#6b5f58'; q.forEach(function (s) { x.fillText(s, pad, y); y += 52; });
  x.font = '28px sans-serif'; x.fillText('youremorenormal.com/tools/switch-off', pad, H - 80);
  var a = document.createElement('a'); a.download = 'morning-list.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove();
}
draw();

/* ---------- Part 3: talk it through ---------- */
var conv = new TalkEngine.Conversation(), chat = $('chat'), sent = 0, busy = false;
function add(cls, h) { var d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = h; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; }
add('bot', 'Hello. What’s still going round your head tonight? Write it however it comes out.');
$('talk-form').addEventListener('submit', function (e) {
  e.preventDefault(); var v = $('say').value.trim(); if (!v || busy && !TalkEngine.isUnsafe(v)) return; /* a crisis message is never held back */
  add('me', esc(v)); $('say').value = '';
  var r = conv.reply(v);
  if (r.safety) {
    add('bot safe', esc(r.text).replace('findahelpline.com', '<a href="https://findahelpline.com/" rel="noopener" target="_blank">findahelpline.com</a>').replace('116 123', '<a href="tel:116123">116 123</a>').replace('0311 7786264', '<a href="tel:+923117786264">0311 7786264</a>').replace('text 988', 'text <a href="tel:988">988</a>'));
    return;
  }
  sent++;
  /* the chapter link only when the topic changes, or every third reply */
  var more = r.page && (r.changed || sent % 3 === 0) ? '<br><span class="small">More on ' + esc(r.name) + ': <a href="' + F + r.page + '/">Chapter ' + r.ch + '</a></span>' : '';
  busy = true;
  var dots = add('bot typing', '<span aria-label="Typing">&hellip;</span>');
  setTimeout(function () { dots.remove(); add('bot', esc(r.text) + more); busy = false; }, Math.min(900 + 25 * r.text.length, 3500));
});
$('say').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('talk-form').requestSubmit(); } });
})();
