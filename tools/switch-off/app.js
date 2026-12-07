(function () {
'use strict';
var F = 'https://youremorenormal.com/feelings/';
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- saved on this device only ---------- */
var KEY = 'ymn-switch-off', STATE = 'ymn-switch-off-state';
function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); $('fresh').hidden = false; } catch (e) { /* private mode: things just live on the page */ } }
var state = load(STATE, {});
if (!state || typeof state !== 'object' || Array.isArray(state)) state = {};
function keep() { put(STATE, state); }

/* ---------- Part 1: quiz ---------- */
var TYPES = {
  r: { name: 'The Replayer', page: 'do-people-notice-my-mistakes', ch: 12, title: 'No One’s Watching',
    feels: 'You get into bed and your mind presses play. The thing you said at lunch, the pause after your joke, the way someone glanced at their phone while you were talking. Each time it runs, the moment gets a little bigger and you get a little smaller in it.',
    why: 'Psychologists call this the spotlight effect: the feeling that a light follows you around, showing every slip to the whole room. In studies by Thomas Gilovich and colleagues, people wearing an embarrassing T‑shirt guessed that far more people would remember it than actually did. Everyone else is busy under their own spotlight. Replaying feels like making sense of it, but mostly it just turns the volume up.',
    tonight: ['Say the moment once, in one plain sentence, out loud or on paper. Then stop there.', 'Ask yourself: if a friend had done exactly this, how long would I think about it? Give yourself the same.', 'If something genuinely needs putting right, write the one-line message you’ll send tomorrow, and leave it there.', 'Put your phone face down for ten minutes and do nothing for anyone. Notice that nobody is watching.'],
    week: ['Next time you hold back because people might see, write down who you expected to notice, and whether they did.', 'Notice one small slip someone else makes this week, and notice how quickly you forget it.'],
    line: 'Fewer people are watching than you think.',
    lean: 'Part of you also replays moments afterwards. Far fewer people noticed than it feels like at night.' },
  w: { name: 'The What-If-er', page: 'cant-stop-worrying-at-night', ch: 2, title: 'Your Brain Is Built to Worry',
    feels: 'A message lands late, or something is planned for tomorrow, and within ten minutes you’ve been through every way it could go wrong. Your chest tightens as if it’s already happening. It feels like preparing. Mostly it’s going round the same loop.',
    why: 'Your brain has an alarm built for danger, and like a good smoke alarm it goes off for burnt toast, because an alarm that waits until it’s sure is no use to anybody. Bad also weighs more than good in the mind; one long review of the research was simply called “Bad Is Stronger Than Good”. And when Lucas LaFreniere and Michelle Newman had people write their worries down and check them later, about nine in ten never came true.',
    tonight: ['Set a timer for two minutes. Say the fear out loud, then say what you actually know. They’re often two different sentences.', 'Breathe out slowly, longer than the breath in, and say: “My alarm is doing its job.”', 'Ask: is there anything I can act on today? If not, it goes on tomorrow’s list in the sorter below.', 'Give the worry a size from one to ten. Night nearly always guesses high.'],
    week: ['Write one worry down each day and check it a week later. Count how many came true.', 'Give worry a fifteen-minute slot in the daytime, so it has somewhere to go that isn’t bedtime.'],
    line: 'Your alarm went off today, and you’re still here.',
    lean: 'Part of you also runs ahead to what might go wrong. Most of those worries never arrive.' },
  j: { name: 'The Self-Judge', page: 'why-am-i-so-hard-on-myself', ch: 6, title: 'Voice in Your Head',
    feels: 'The house goes quiet and a voice starts marking your day. You forgot to reply, you sounded stupid, you should have done more. It speaks in your own voice, so it sounds like the truth. You’d never say any of it to a friend.',
    why: 'Everyone talks to themselves, and plenty of it is useful. The trouble is the lines that arrive as verdicts. Across seven studies, Ethan Kross and colleagues found that people who talked to themselves using “you” or their own name, instead of “I”, stepped back from the situation and handled it more calmly. Distance doesn’t mean pretending it’s fine. It means hearing yourself the way a friend would.',
    tonight: ['Catch the harshest line from today and write it down exactly as the voice said it.', 'Underneath, answer it the way a friend would, using your name. Keep the true part, drop the verdict.', 'Say your next thought about today in the third person: “Sam is tired and had a hard day.” Notice the difference.', 'Ask yourself whose voice that harsh line really sounds like.'],
    week: ['For one day, keep a tally of the harsh lines. A number on a page is easier to argue with than a hum in your head.', 'Pick three of them and answer each one as a friend would, by name.'],
    line: 'Keep the true part. Drop the verdict.',
    lean: 'Part of you also marks your day harshly. Try answering that voice the way a friend would.' },
  c: { name: 'The Comparer', page: 'everyone-else-seems-to-have-it-figured-out', ch: 1, title: 'Why It’s Normal to Feel Not Normal',
    feels: 'Late at night you scroll, or you just think, and everyone seems further ahead: the house, the partner, the job, the calm. You hold your tired, messy inside up against their best outside, and you lose every time.',
    why: 'In 2011 a team led by Alexander Jordan at Stanford found that people underestimate how often others feel bad, and see their own low feelings as more private than their good ones. So you see everyone else’s highlights and your own whole story. Researchers have also linked heavy social media use with more comparisons to people who seem to be doing better, and with lower self-esteem.',
    tonight: ['Put your phone in another room for the last half hour before sleep.', 'Take the person you compared yourself to and imagine their whole day, not the photo: the bus, the bills, the 3am.', 'Write down one role you play and what it makes you hide. Other people are doing the same.', 'Make the comparison fair: your good day against their good day.'],
    week: ['Next time someone asks how you are, try a true answer instead of “fine”. You may find you’re not the only one.', 'Notice what a comparison points at. If it’s something you want, write one small step towards it.'],
    line: 'Just make the comparison fair.',
    lean: 'Part of you also measures yourself against other people. Remember you’re seeing their outside, not their inside.' },
  d: { name: 'The Second-Guesser', page: 'how-to-decide-when-you-keep-asking-everyone', ch: 3, title: 'You May Already Know the Answer',
    feels: 'You lie there weighing it again: stay or go, send it or don’t, this one or that one. You’ve asked everyone. Each new opinion pulls you a different way, and your own view ends up buried somewhere underneath.',
    why: 'Igor Grossmann and Ethan Kross called it Solomon’s Paradox: people reason more wisely about a friend’s problem than about their own. When they asked people to think about their own problem from the outside, in the third person, those people reasoned about it as wisely as others did about a friend’s. You may already know the answer; it’s just too close to see.',
    tonight: ['Imagine a friend brought you this exact choice. Set a timer for three minutes and write what you’d tell them.', 'Read it back once. Notice which way you lean.', 'Write down the one piece of information you’re genuinely missing, if there is one.', 'Stop asking for tonight. No new opinion is coming at 1am.'],
    week: ['Write a short letter from your clear-headed self, starting “Dear me”, with one step for this week.', 'Make one small decision quickly on purpose, and notice that nothing terrible happens.'],
    line: 'You may already know the answer.',
    lean: 'Part of you also goes back and forth on choices. Try answering as if a friend had asked you.' },
  l: { name: 'The List-Keeper', page: 'why-cant-i-finish-anything-perfectionism', ch: 11, title: 'Perfectly Unfinished',
    feels: 'Your head turns into a to do list that won’t end: the email you’ve rewritten four times, the project that’s nearly ready, the thing that isn’t good enough yet. Each time you get close, the job seems to grow.',
    why: 'High standards aren’t the problem. Researchers describe a kind of perfectionism where your sense of worth rides on meeting the standard, so missing it turns into self-criticism and stopping feels unsafe. Large reviews that pool many studies have linked that pattern with stress and low mood. The answer isn’t lower standards; it’s deciding what done means before you start.',
    tonight: ['Pick one unfinished thing and write what done means for it, in one line.', 'Write its very next step on tomorrow’s list in the sorter below, so your head can put it down.', 'Notice the thought “just five more minutes”, and stop anyway.', 'Name one thing you finished today, however small.'],
    week: ['Leave three things at good enough on purpose. Before each, write what done means; after, write what actually happened.', 'Set a timer for one task and stop when it rings, even if part of you wants more.'],
    line: 'Fix the finish line before you start, not while you work.',
    lean: 'Part of you also keeps an endless list. Deciding what done means can let you stop.' }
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
/* the page ships these pre-rendered (stamp-tool.py) so nothing jumps on load; built here only if missing */
var QUIZ_HTML = html + '<button class="btn btn1" type="submit">See my result</button>';
if (!form.querySelector('fieldset')) form.innerHTML = QUIZ_HTML;
function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
function showResult(answers) {
  var count = {}, best = null;
  answers.forEach(function (v) { count[v] = (count[v] || 0) + 1; });
  /* ties go to the type picked first in the quiz */
  answers.forEach(function (v) { if (!best || count[v] > count[best]) best = v; });
  var T = TYPES[best], out = $('quiz-result');
  /* split answers: a second type picked at least twice */
  var second = Object.keys(count).filter(function (x) { return x !== best && count[x] >= 2; }).sort(function (a, b) { return count[b] - count[a]; })[0];
  out.innerHTML = '<p class="step">Your result</p><h3>' + T.name + '</h3><p>' + esc(T.feels) + '</p>' +
    '<h4>Why it happens</h4><p>' + esc(T.why) + '</p>' +
    '<h4>Try tonight</h4>' + list(T.tonight) + '<h4>Try this week</h4>' + list(T.week) +
    '<blockquote><p>' + esc(T.line) + '</p><p class="small">A line to keep</p></blockquote>' +
    '<p>This is the subject of Chapter ' + T.ch + ', &ldquo;' + esc(T.title) + '&rdquo;. <a href="' + F + T.page + '/">Read about this feeling</a>.</p>' +
    (second ? '<h4>You also lean towards ' + TYPES[second].name + '</h4><p>' + esc(TYPES[second].lean) + ' <a href="' + F + TYPES[second].page + '/">Chapter ' + TYPES[second].ch + '</a></p>' : '') +
    '<p><a class="btn btn2" href="#sorter">Next: empty your head</a></p>';
  out.hidden = false;
  return T.name;
}
form.addEventListener('submit', function (e) {
  e.preventDefault();
  var answers = QS.map(function (q, i) { return form['q' + i].value; });
  state.quiz = answers; keep();
  /* a tall result focused on its own lands mid-way on phones; show its heading first */
  showResult(answers); $('quiz-result').scrollIntoView({ block: 'start' }); $('quiz-result').focus({ preventScroll: true });
});

/* ---------- Part 2: sorter ---------- */
var items = load(KEY, []);
items = (Array.isArray(items) ? items : []).filter(function (x) { return x && typeof x.t === 'string'; }).map(function (x) { return { t: x.t.slice(0, 200), s: x.s === 't' || x.s === 'l' ? x.s : '' }; });
function save() { put(KEY, items); }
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
var line = typeof state.morning === 'string' && state.morning || LINES[Math.floor(Math.random() * LINES.length)];
function listText() {
  var t = items.filter(function (x) { return x.s === 't'; }), l = items.filter(function (x) { return x.s === 'l'; });
  return { t: t, l: l, text: 'My morning list\n' + (t.length ? t.map(function (x, i) { return (i + 1) + '. ' + x.t; }).join('\n') : 'Nothing that needs doing. Lovely.') +
    (l.length ? '\n\nLet go tonight: ' + l.length + (l.length === 1 ? ' thing' : ' things') : '') + '\n\n' + line + '\nyouremorenormal.com/tools/switch-off/' };
}
function makeList() {
  var m = $('morning'), L = listText();
  if (!items.length) { m.innerHTML = '<p>Add a few things first, even small ones. Getting them out of your head is the point.</p>'; m.hidden = false; return; }
  var unsorted = items.filter(function (x) { return !x.s; }).length;
  m.innerHTML = (unsorted ? '<p class="small">' + unsorted + (unsorted === 1 ? ' thing is still unsorted, so it is' : ' things are still unsorted, so they are') + ' left off the list.</p>' : '') +
    '<h3>Your morning list</h3>' + (L.t.length ? '<ol>' + L.t.map(function (x) { return '<li>' + esc(x.t) + '</li>'; }).join('') + '</ol>' : '<p>Nothing that needs doing. Lovely.</p>') +
    (L.l.length ? '<p class="small">Let go tonight: ' + L.l.length + (L.l.length === 1 ? ' thing' : ' things') + '. They don&rsquo;t need you before morning.</p>' : '') +
    '<p><em>' + esc(line) + '</em></p><div class="row"><button class="btn btn1" type="button" id="copy">Copy</button><button class="btn btn2" type="button" id="img">Save as image</button><button class="btn btn2" type="button" id="clear">Start again</button></div><p class="small" id="note" aria-live="polite"></p><p><a class="btn btn2" href="#talk">Next: talk it through</a></p>';
  m.hidden = false;
  state.morning = line; keep();
  $('copy').onclick = function () {
    var done = function () { $('note').textContent = 'Copied. It’s safe until morning.'; };
    var fail = function () { $('note').textContent = 'Copy did not work here. Try Save as image.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(L.text).then(done, fail); else fail();
  };
  $('img').onclick = function () { saveImage(L); };
  $('clear').onclick = function () { items = []; save(); draw(); m.hidden = true; delete state.morning; keep(); };
}
$('make').addEventListener('click', function () { makeList(); $('morning').focus(); });
function wrap(ctx, text, max) {
  var words = text.split(' '), out = [], cur = '';
  words.forEach(function (w) {
    while (ctx.measureText(w).width > max) {
      var k = w.length; while (k > 1 && ctx.measureText(w.slice(0, k)).width > max) k--;
      if (cur) { out.push(cur); cur = ''; }
      out.push(w.slice(0, k)); w = w.slice(k);
    }
    var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t;
  });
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
var conv = new TalkEngine.Conversation(), chat = $('chat'), busy = false;
function add(cls, h) { var d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = h; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; }
/* helpline numbers in any reply become tap-to-call links */
function links(h) {
  return h.replace('findahelpline.com', '<a href="https://findahelpline.com/" rel="noopener" target="_blank">findahelpline.com</a>').replace('116 123', '<a href="tel:116123">116 123</a>')
    .replace('0311 7786264', '<a href="tel:+923117786264">0311 7786264</a>').replace('text 988', 'text <a href="tel:988">988</a>')
    .replace('0800 1111', '<a href="tel:08001111">0800 1111</a>').replace('0808 500 2222', '<a href="tel:08085002222">0808 500 2222</a>').replace('on 1121', 'on <a href="tel:1121">1121</a>').replace('0304 1111741', '<a href="tel:+923041111741">0304 1111741</a>').replace('800 656 4673', '<a href="tel:+18006564673">800 656 4673</a>').replace('childline.org.uk', '<a href="https://www.childline.org.uk/" rel="noopener" target="_blank">childline.org.uk</a>');
}
function show(m) {
  if (m.me) return add('me', esc(m.t));
  if (m.safe) return add('bot safe', links(esc(m.t)));
  add('bot', links(esc(m.t)) + (m.page ?'<br><span class="small">More on ' + esc(m.name) + ': <a href="' + F + esc(m.page) + '/">Chapter ' + esc(m.ch) + '</a></span>' : ''));
}
add('bot', 'Hello. What\u2019s still going round your head tonight? Write it however it comes out.');
var chipBox = $('chips');
function chips(list) {
  list = Array.isArray(list) ? list.filter(function (c) { return typeof c === 'string'; }).slice(0, 5) : [];
  chipBox.innerHTML = list.map(function (c) { return '<button type="button" class="chip">' + esc(c) + '</button>'; }).join('');
  chipBox.hidden = !list.length;
}
chipBox.addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b || busy) return;
  $('say').value = b.textContent; $('talk-form').requestSubmit();
});
var log = (Array.isArray(state.chat) ? state.chat : []).filter(function (m) { return m && typeof m.t === 'string'; }),
  sent = typeof state.sent === 'number' ? state.sent : 0, c0 = state.conv;
/* copy only known fields, so stored data can't reach the engine's prototype */
if (c0 && typeof c0 === 'object') {
  ['said', 'answered', 'cued'].forEach(function (k) { if (c0[k] && typeof c0[k] === 'object' && !Array.isArray(c0[k])) conv[k] = c0[k]; });
  ['name', 'who', 'context', 'last', 'lastPrefix', 'expect', 'rel', 'lastQ'].forEach(function (k) { if (typeof c0[k] === 'string') conv[k] = c0[k]; });
  ['turns', 'fb', 'checkTurn'].forEach(function (k) { if (typeof c0[k] === 'number') conv[k] = c0[k]; });
  ['checked', 'answeredCheck', 'abuse', 'told'].forEach(function (k) { if (c0[k] === true) conv[k] = true; });
  if (c0.asked && typeof c0.asked === 'object' && !Array.isArray(c0.asked)) conv.asked = c0.asked;
  if (Object.prototype.hasOwnProperty.call(TalkEngine.TOPICS, c0.topic)) conv.topic = c0.topic;
  if (Array.isArray(c0.pro) && c0.pro.length === 2) conv.pro = [String(c0.pro[0]), String(c0.pro[1])];
  conv.far = c0.far === true;
}
$('talk-form').addEventListener('submit', function (e) {
  e.preventDefault(); var v = $('say').value.trim(); if (!v || busy && !TalkEngine.isUnsafe(v)) return; /* a crisis message is never held back */
  var mine = { me: 1, t: v }; show(mine); $('say').value = ''; chips(null);
  var r = conv.reply(v), m = { t: r.text, safe: r.safety, chips: r.chips || null };
  if (!r.safety) {
    sent++;
    /* the chapter link only when the topic changes, or every third reply */
    if (r.page && (r.changed || sent % 3 === 0)) { m.page = r.page; m.ch = r.ch; m.name = r.name; }
  }
  /* saved before the typing delay, so a reload cannot lose the reply */
  log.push(mine, m); state.chat = log; state.conv = conv; state.sent = sent; keep();
  if (r.safety) { show(m); chips(m.chips); return; }
  busy = true;
  var dots = add('bot typing', '<span aria-label="Typing">&hellip;</span>');
  /* keep the newest reply on screen above a phone keyboard */
  setTimeout(function () { dots.remove(); show(m); chips(m.chips); chat.lastChild.scrollIntoView({ block: 'nearest' }); busy = false; }, Math.min(900 + 25 * r.text.length, 3500));
});
$('say').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('talk-form').requestSubmit(); } });

/* ---------- welcome back ---------- */
var back = [];
if (Array.isArray(state.quiz) && state.quiz.length === QS.length && state.quiz.every(function (v) { return Object.prototype.hasOwnProperty.call(TYPES, v); })) {
  state.quiz.forEach(function (v, i) { var el = form.querySelector('[name="q' + i + '"][value="' + v + '"]'); if (el) el.checked = true; });
  back.push('<a href="#quiz">your result, ' + showResult(state.quiz) + '</a>');
}
if (items.length) back.push('<a href="#sorter">your list of ' + items.length + (items.length === 1 ? ' thing' : ' things') + '</a>');
if (state.morning && items.length) makeList();
if (log.length) { log.forEach(show); back.push('<a href="#talk">our conversation</a>'); if (!log[log.length - 1].me) chips(log[log.length - 1].chips); }
else chips(TalkEngine.CHIPS.start);
if (back.length) { $('welcome').innerHTML = '<b>Welcome back.</b> Still here: ' + back.join(', ') + '.'; $('fresh').hidden = false; }
$('fresh').addEventListener('click', function () {
  if (!confirm('Clear your quiz result, your list and the conversation from this device?')) return;
  try { localStorage.removeItem(KEY); localStorage.removeItem(STATE); } catch (e) { /* nothing was saved */ }
  form.reset(); location.reload();
});
})();
