/* Talk it through: a keyword engine that runs only in this page. Nothing typed is sent or stored. */
(function (root) {
'use strict';

/* Safety runs first on every message. Matched anywhere in the normalised text. */
var SAFETY = [
  /\bkill(ing)? my ?self\b/, /\bkms\b/, /\bsuicid/, /\bsuicide\b/, /\bend (it all|my life|things|everything)\b/, /\bending (it all|my life|things)\b/,
  /\b(want|wanna|wish i could|going) to die\b/, /\bwanna die\b/, /\bi want to be dead\b/, /\bwish i (was|were) dead\b/, /\bwish i (wasn'?t|weren'?t|was never|had never been) (here|alive|born)\b/,
  /\b(don'?t|dont|do not) want to (be here|be alive|live|exist|wake up)( anymore| any more)?\b/, /\bbetter off (dead|without me)\b/,
  /\bself ?harm/, /\b(cut|cutting|burn|burning|hurt|hurting|harm|harming) my ?self\b/, /\boverdos/, /\btake (all )?(my|the) pills\b/,
  /\b(no|nothing to) (reason )?(to )?live for\b/, /\bno reason to live\b/, /\btake my (own )?life\b/, /\bunalive/, /\bhang(ing)? my ?self\b/,
  /\bjump(ing)? (off|in front)\b/, /\bnot wake up\b/, /\bnever wake up\b/, /\bcan'?t go on\b/, /\bcant go on\b/, /\bdisappear forever\b/,
  /\bno point (in )?(living|being alive|going on)\b/, /\beveryone would be better off\b/, /\bgoodbye forever\b/, /\b(wrote|written|writing) (a|my) (suicide )?note\b/,
  /\b(he|she|they|my (dad|mum|mom|husband|wife|partner|boyfriend|girlfriend)) (hits|beats|hurts|chokes) me\b/, /\b(being|been|getting) (abused|hit|beaten)\b/,
  /\bnot safe (at home|with him|with her|here)\b/, /\bscared for my (life|safety)\b/, /\b(kill|hurt) (him|her|them|someone|somebody)\b/, /\braped?\b/, /\bsexually assaulted\b/
];

var SAFE_REPLY = 'Thank you for telling me. What you just wrote matters more than anything else on this page, and you deserve a real person to talk to right now, not a box on a website. ' +
  'Please call one of these, any time of day or night: in the UK, Samaritans on 116 123 (free). In Pakistan, Umang on 0311 7786264. In the US, call or text 988. Anywhere else, findahelpline.com lists free lines in your country. ' +
  'If you are in danger right now, call 999 in the UK, 1122 in Pakistan or 911 in the US. Could you call one of them now, or tell someone near you?';

/* Topics. Trigger "text" or "text:weight". Matched at the start of a word, so "worr" catches worry, worried, worrying. */
var T = {
comparison: { name: 'comparing yourself', ch: 1, page: 'everyone-else-seems-to-have-it-figured-out',
  w: ['compar:3','everyone else:3','everybody else:3','everyone seems:2','everyone has it:3','figured out:2','got it together:2','their life:2','their lives:2','instagram:2','insta:2','linkedin:2','tiktok:1','social media:2','scroll:1','feeds:1','posts:1','engaged:2','married before me:3','getting married:1','promoted:1','behind in life:3','behind everyone:3','behind my friends:3','falling behind:2','left behind:2','better than me:3','better off than me:3','ahead of me:3','jealous:3','jelly:2','envy:3','envious:3','why not me:3','my age:2','at my age:3','by now:2','same age:2','milestones:2','successful:1','perfect life:3','perfect lives:3','highlight reel:3','show off:2','showing off:2','everyone my age:3','all my friends have:3','friends have houses:3','buying a house:1','own house:1','kids already:2','not where i should be:3','wasted my twenties:3','classmates:1','old school friends:2','peers:2','doing better:2','doing so well:2','glow up:2','everyone is happy:2','everyone looks happy:3','everyone else is happy:3','other people:1','others have:2','other mums:2','other parents:1','other girls:2','other guys:2','prettier:2','richer:2','smarter than me:3','more talented:2','compairing:3','comparision:3','everone else:3'],
  b: 'Comparing that one is fair.',
  r: [
    ['You are holding your inside, the tired and messy version, up against everyone else\'s outside. That comparison is never fair, because you only ever see their best bits.', 'If you put their whole day next to yours, not just the photo, what might it look like?'],
    ['Most people who seem to have it figured out are quietly wondering the same thing about someone else. You just can\'t hear their worrying from where you stand.', 'Who are you mostly measuring yourself against tonight?'],
    ['Feeds are built from the highlight of each person\'s week. Seen together, they make it look as if everyone is winning all at once, which nobody is.', 'Would it help to put the phone in another room for tonight?'],
    ['Being at a different point is not the same as being behind. Lives do not run on one shared timetable, even when it feels that way at night.', 'What is one thing in your own life you would not swap?'],
    ['Comparison often points at something you want, which is useful, but it delivers the message rudely. You can keep the want and drop the verdict.', 'What is the want underneath this one?'],
    ['Just make the comparison fair, as the book puts it: their good day against your good day, their bad week against your bad week.', 'What does your own good day look like, when you remember it?']
  ]},
worry: { name: 'worry', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['worr:3','what if:4','whatif:4','wat if:4','anxious:3','anxiety:3','anxiuos:3','axiety:3','anxeity:3','nervous:2','panic:3','panick:3','dread:3','scared:2','afraid:2','fear:2','terrified:3','freaking out:3','freak out:3','overthink:3','over think:3','over-think:3','overthinking:3','spiral:3','spiralling:3','spiraling:3','racing thoughts:3','racing mind:3','mind racing:3','my mind won\'t stop:3','mind wont stop:3','brain won\'t stop:3','brain wont stop:3','can\'t switch off:3','cant switch off:3','can\'t stop thinking:3','cant stop thinking:3','keep thinking:2','thinking about it:1','worst case:3','worst-case:3','catastroph:3','something bad:2','go wrong:2','goes wrong:2','going to happen:2','gonna happen:2','what happens if:3','on edge:2','tense:1','knot in my stomach:3','stomach in knots:3','heart racing:2','heart pounding:2','can\'t relax:2','cant relax:2','uneasy:2','restless:1','stressed:1','stress:1','stressing:2','overwhelm:2','too much on my mind:3','head is full:3','buzzing head:2','obsess:2','ruminat:3','left on read:2','hasn\'t replied:3','hasnt replied:3','hasn\'t texted:3','no reply:2','not replied:2','ignored my message:2','paranoid:2','keep checking:2','might happen:2','could happen:2','what\'s going to:2','worring:3','woried:3','wory:3','anxios:3','overthiking:3'],
  b: 'And the worry underneath it deserves a size, not a fight.',
  r: [
    ['Your mind is doing its job, just at the wrong hour. It sounds the same alarm for burnt toast as for a real fire, and at night it cannot tell the difference.', 'If you gave this worry a size from one to ten, what would you honestly give it?'],
    ['Worrying feels like effort, so it feels like you\'re handling it. Most of the time it is just going round the same loop again.', 'Is there one small thing you could actually do about it tomorrow?'],
    ['Try saying the fear out loud, and then saying what you actually know. They are often two quite different sentences.', 'What do you know for certain, right now, about this?'],
    ['Night makes every worry bigger. The same thought at ten in the morning is usually a smaller, more ordinary thing.', 'Could you write it down and let tomorrow morning look at it first?'],
    ['A worry that keeps coming back is often asking for a time slot, not an answer. Giving it fifteen minutes tomorrow can quieten it tonight.', 'When tomorrow could you give it fifteen minutes?'],
    ['Most of what we fear never arrives in the shape we pictured. The bits that do arrive tend to be more manageable than the version at midnight.', 'What would you say to a friend lying awake with this exact thought?']
  ]},
indecision: { name: 'deciding', ch: 3, page: 'how-to-decide-when-you-keep-asking-everyone',
  w: ['decide:3','decision:3','decid:3','desicion:3','descision:3','choose:2','choice:2','choosing:2','can\'t make up my mind:3','cant make up my mind:3','make up my mind:3','torn between:3','should i:2','or should:2','or not:1','second guess:3','second-guess:3','second guessing:3','regret choosing:3','right choice:3','wrong choice:3','right decision:3','wrong decision:3','asked everyone:3','asking everyone:3','ask everyone:3','everyone\'s opinion:3','everyones opinion:3','advice from:2','what would you do:2','pros and cons:3','stay or go:3','stay or leave:3','take the job:3','accept the offer:3','job offer:2','which one:2','can\'t decide:3','cant decide:3','indecis:3','undecided:3','unsure what to do:3','don\'t know what to do:2','dont know what to do:2','gut feeling:2','trust my gut:3','trust myself:2','flip a coin:2','options:1','go back and forth:3','back and forth:2','dither:3','overanalys:2','what if i choose:3','sign the contract:2','move out:1','move abroad:2','change course:2','switch jobs:2','quit or stay:3','either way:1','decisoin:3','choise:2'],
  b: 'And you may already know more about the decision than you think.',
  r: [
    ['When you ask everyone, your own view ends up buried under theirs. Yet the answer you would give a friend in four minutes is often the right one for you too.', 'If a friend brought you this exact choice, what would you tell them?'],
    ['Most choices like this are not about right and wrong but about two decent options. Either way you will learn something and adjust.', 'Which option do you feel a small lift about when you imagine it?'],
    ['Going round and round at night rarely adds new information. It just adds tiredness to the same facts.', 'What is the one piece of information you are actually missing?'],
    ['You may already know the answer and be waiting for permission. Nobody else can give you that quite as well as you can.', 'If you had to choose by tomorrow lunchtime, which would it be?'],
    ['A decision does not have to be perfect to be good. It only has to be made with what you know now.', 'What would good enough look like here?']
  ]},
grey: { name: 'a grey day', ch: 4, page: 'why-does-my-day-look-so-grey',
  w: ['grey:3','gray:3','low:2','feeling low:3','flat:2','numb:3','empty:2','down:1','feeling down:3','sad:3','sadness:3','unhappy:3','miserable:3','depress:3','depresed:3','blue:1','gloomy:3','meh:2','blah:2','pointless:2','no motivation:3','unmotivated:3','can\'t be bothered:3','cant be bothered:3','no energy:3','drained:2','exhausted:2','burnt out:2','burned out:2','burnout:2','nothing matters:3','what\'s the point:2','whats the point:2','bad day:3','rubbish day:3','awful day:3','terrible day:3','shit day:3','crap day:3','horrible day:3','everything is wrong:2','nothing went right:3','nothing goes right:3','heavy:2','dull:2','bleak:3','hopeless:2','lifeless:2','joyless:3','lost interest:3','don\'t enjoy:3','dont enjoy:3','don\'t feel anything:3','in a rut:3','rut:2','stuck in a rut:3','the same every day:2','groundhog:3','mood:1','moody:2','down in the dumps:3','fed up:2','sick of everything:3','tired of everything:3','dark cloud:3','under a cloud:3','sadd:3','depresssed:3','misrable:3'],
  b: 'And on a grey day, everything else looks heavier too.',
  r: [
    ['On a grey day the mind picks out the bad bits and leaves the rest in the dark. The day itself was probably more mixed than it feels now.', 'Was there one moment today, however small, that was not grey?'],
    ['Low days happen to everyone, and they tend to colour everything you look at. The same day seen through a different lens can look quite different.', 'If you looked at today as a friend would, what might they notice?'],
    ['Feeling flat is not a verdict on your life. It is often a sign you are tired, have carried a lot, or have not had much that was just for you.', 'What would rest look like for you tomorrow, even for ten minutes?'],
    ['You do not have to fix the whole mood tonight. Getting through to the morning is enough of a job.', 'What is one kind thing you could do for yourself before you sleep?'],
    ['Grey days are part of an ordinary life, even a good one. They pass more often than they feel like they will.', 'Has a day like this passed before for you?'],
    ['When everything feels heavy, the smallest step counts as a real step. A glass of water and a lamp switched off is a perfectly good evening.', 'What is the smallest thing that might help, right now?']
  ]},
setback: { name: 'a setback', ch: 5, page: 'coping-with-rejection-and-setbacks',
  w: ['reject:3','rejection:3','rejeted:3','turned down:3','didn\'t get the job:3','didnt get the job:3','didn\'t get it:3','didnt get it:3','unsuccessful:3','failed:3','fail:2','failure:2','failing:2','lost my job:3','got fired:3','fired:2','laid off:3','made redundant:3','redundan:3','sacked:3','dumped:3','broke up:3','break up:3','breakup:3','broken up:3','split up:3','ghosted:3','left me:3','she left:2','he left:2','heartbreak:3','heartbroken:3','broken heart:3','better as friends:3','not interested in me:3','turned me down:3','said no:2','didn\'t make it:2','didnt get in:3','didn\'t get in:3','got rejected:3','rejected me:3','setback:3','set back:2','went wrong:2','it\'s over:2','its over:2','ruined:2','blew it:3','blown it:3','messed up:2','screwed up:2','lost the:1','lost out:2','declined:2','no offer:3','unfollowed:2','blocked me:3','ex :2','my ex:3','over my ex:3','get over:3','move on:2','moving on:2','still hurts:3','can\'t get over:3','cant get over:3','missed out:2','came second:2','didn\'t pass:2','deal fell through:3','fell through:3','rejeciton:3','rejction:3'],
  b: 'And setbacks always feel more permanent in the first week than they turn out to be.',
  r: [
    ['Right now it may feel as if you will feel like this for months, as though you are reading it off a chart. Feelings after a setback usually fade faster than we predict.', 'How do you think you might feel about this in a month?'],
    ['A no is a no to one thing, on one day, from one place. It is not a verdict on all of you.', 'What part of this is the actual loss, and what part is the story about you?'],
    ['If it happened, write that down, and then write what happened next. Setbacks look different once they have a next line.', 'What is the next line in this story, even a small one?'],
    ['Checking the feeling over and over, the way you\'d press a bruise, keeps it sore. It is fine to leave it alone for tonight.', 'What would leaving it alone until morning look like?'],
    ['This hurts because it mattered. That is not weakness, it is a sign you were really trying.', 'What did you learn about what you want?'],
    ['Almost everyone you admire has a pile of rejections you never got to see. Yours just happens to be the one you are standing next to.', 'Who could you tell about this tomorrow who would be kind about it?']
  ]},
selfcritic: { name: 'being hard on yourself', ch: 6, page: 'why-am-i-so-hard-on-myself',
  w: ['so stupid:4','im stupid:4','i\'m stupid:4','i am stupid:4','i\'m so dumb:4','im so dumb:4','i\'m an idiot:4','im an idiot:4','such an idiot:4','i\'m useless:4','im useless:4','so useless:4','i\'m pathetic:4','im pathetic:4','i\'m a failure:4','im a failure:4','i\'m a mess:3','im a mess:3','i\'m worthless:3','im worthless:3','not good enough:3','never good enough:3','hate myself:4','hate my self:4','i suck:3','i\'m the worst:3','im the worst:3','hard on myself:4','beat myself up:4','beating myself up:4','blame myself:3','my fault:3','all my fault:4','should have:3','shouldn\'t have:3','shouldnt have:3','should\'ve:3','shoulda:3','why did i:3','why do i always:3','i always mess:3','i always ruin:3','i ruin:2','i\'m too much:3','im too much:3','annoying:2','i\'m annoying:3','i\'m a burden:3','burden:2','embarrass myself:2','cringe at myself:3','inner critic:4','voice in my head:3','voice in my head says:4','tell myself:2','disappointed in myself:4','disgusted with myself:4','ashamed:3','shame:3','guilty:2','guilt:2','i can\'t do anything right:4','cant do anything right:4','loser:3','i\'m ugly:3','im ugly:3','not smart enough:3','not clever enough:3','what\'s wrong with me:3','whats wrong with me:3','so dumb:3','stupid mistake:3','idiot:2','stupid:2','dumb:2','useless:2','self critic:4','self-critic:4','selfcritic:4','stupd:3','stupidd:3'],
  b: 'And notice how harshly you are talking to yourself about it.',
  r: [
    ['You would never speak to a friend the way you are speaking to yourself right now. That voice is loud, but it is not the most accurate one in the room.', 'What would you say to a friend who told you this about themselves?'],
    ['Try saying it again using your own name instead of I. People who do that tend to step back and see the situation more fairly.', 'How does it sound when you say it about yourself by name?'],
    ['Should have is a sentence written with tonight\'s knowledge about yesterday\'s choice. You did not have this view back then.', 'What did you actually know at the time?'],
    ['A mistake is something you did, not something you are. The two get tangled at night.', 'If you separate the mistake from the person, what is left of the mistake?'],
    ['Being kind to yourself does not make you lazy. People who go easier on themselves after a slip are usually quicker to try again.', 'What is one gentler sentence you could say to yourself tonight?'],
    ['The voice in your head borrowed most of its lines from somewhere. You are allowed to question it.', 'Whose voice does that harsh line sound like?']
  ]},
crying: { name: 'crying', ch: 7, page: 'why-does-a-small-thing-make-me-cry',
  w: ['cry:3','crying:3','cried:3','cries:3','tears:3','tearful:3','teary:3','sob:3','sobbing:3','weep:3','weeping:3','bawl:3','in tears:3','burst into tears:4','broke down:3','break down:2','breakdown:2','meltdown:2','well up:3','welled up:3','choked up:3','lump in my throat:3','over nothing:3','over something small:3','over something so small:4','small thing:2','tiny thing:2','silly thing:2','little thing:2','over a song:3','over an advert:3','cry easily:4','emotional:2','too sensitive:3','so sensitive:3','oversensitive:3','sensitive:2','can\'t stop crying:4','cant stop crying:4','crying at night:4','cry myself to sleep:4','ugly cry:3','waterworks:3','tearing up:3','crybaby:3','cry baby:3','criying:3','cyring:3','cryed:3'],
  b: 'And if you need to cry about it, that is allowed.',
  r: [
    ['Crying over something small is often the body letting out something big. The small thing is just the last drop in a full cup.', 'What has been filling the cup lately?'],
    ['Tears are not a failure to cope. They are one of the ways people cope.', 'Is there somewhere quiet you could let yourself cry without hurrying?'],
    ['A lot of people feel calmer after a cry, especially when someone is kind to them about it. Being kind to yourself counts.', 'Who would you feel safe crying in front of?'],
    ['Being moved easily is not a flaw. It usually means you notice things that other people walk past.', 'What did the small thing remind you of?'],
    ['You do not have to explain the tears to anyone, including yourself, tonight. They can just be tears.', 'What would help you feel looked after right now?']
  ]},
imposter: { name: 'feeling like a fraud', ch: 8, page: 'why-do-i-feel-like-a-fraud-at-work',
  w: ['fraud:4','imposter:4','impostor:4','imposter syndrome:4','fake:2','faking it:4','faking:3','found out:4','get found out:4','be found out:4','they\'ll realise:4','theyll realise:4','they\'ll realize:4','they\'ll find out:4','theyll find out:4','don\'t deserve:3','dont deserve:3','don\'t belong:3','dont belong:3','not qualified:3','underqualified:3','under qualified:3','out of my depth:4','in over my head:3','luck:2','got lucky:4','just lucky:4','fluke:3','not as good as they think:4','not as smart as they think:4','hired by mistake:4','by mistake:2','everyone will see:3','winging it:3','wing it:2','no idea what i\'m doing:4','no idea what im doing:4','don\'t know what i\'m doing:4','dont know what im doing:4','pretending:3','impersonat:2','new role:2','new job:2','promotion:2','got promoted:3','first job:2','phd:2','deserve to be here:3','impostor syndrome:4','imposer:3','imposster:3','fraudulent:2'],
  b: 'And the feeling of being found out is far more common than people admit.',
  r: [
    ['Feeling like a fraud is very common among people who are actually doing fine. Real frauds rarely lose sleep over it.', 'What evidence do you have that you can actually do this?'],
    ['Luck might get you in the door once. It does not keep you there, week after week.', 'What have you done in the last month that was not luck?'],
    ['Almost everyone in a new role is quietly working it out as they go. You are simply seeing your own learning from the inside.', 'Who could you ask one honest question tomorrow?'],
    ['The fear of being found out tends to assume people are watching you closely and waiting. Mostly they are busy with their own day.', 'What do you think would really happen if someone saw you did not know something?'],
    ['Not knowing everything is part of the job, not proof you should not have it. Nobody started out knowing it all.', 'What is one thing you know now that you did not a year ago?']
  ]},
goodthings: { name: 'the good bits slipping away', ch: 9, page: 'why-do-good-days-disappear',
  w: ['nothing good:3','nothing good ever:4','nothing good happens:4','never anything good:3','good things:2','good day:2','good days disappear:4','forget the good:4','only remember the bad:4','only see the bad:4','focus on the bad:4','focus on the negative:4','negative:2','always negative:3','grateful:2','gratitude:3','ungrateful:3','can\'t enjoy:3','cant enjoy:3','enjoy anything:2','no joy:3','joy:1','happy moments:3','small things:2','little things:1','appreciate:2','for granted:3','take for granted:3','bad stuff sticks:4','bad sticks:3','bad outweighs:3','one bad thing:3','one comment:2','ruined the whole day:4','ruins the whole day:4','ruined my whole day:4','whole day ruined:4','good news:2','celebrate:2','savour:3','savor:3','blessings:2','silver lining:2','glass half:3','pessimis:3','gratefull:3','postive:2'],
  b: 'And the good bits of the day were probably there too, just quieter.',
  r: [
    ['Bad moments stick harder than good ones; that is how minds are built. The good bits are still there, they just need a little help to be remembered.', 'What were three small good things today, however tiny?'],
    ['One unkind comment can drown out ten kind ones by bedtime. That says more about how memory works than about how your day really went.', 'What was one kind thing someone said or did today?'],
    ['Good things tend to be quiet: a warm drink, a joke, a bus that came on time. They are easy to miss and worth writing down.', 'What quiet good thing happened today?'],
    ['Sharing a good moment with someone helps it last longer. Even a small text about it counts.', 'Who could you tell about something good tomorrow?'],
    ['You do not have to feel grateful on demand. Simply noticing what went fine is enough.', 'What went fine today, even if it was not special?']
  ]},
lonely: { name: 'feeling alone', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['lonely:4','loneliness:4','lonley:4','lonly:4','alone:3','on my own:2','by myself:2','isolated:3','no friends:4','no one to talk to:4','nobody to talk to:4','noone to talk to:4','no one cares:3','nobody cares:3','noone cares:3','no one checks:3','nobody checks:3','no one texts:3','nobody texts:3','no one calls:3','left out:3','excluded:3','not invited:3','wasn\'t invited:3','wasnt invited:3','drifted apart:3','drifting apart:3','lost touch:4','lose touch:3','reach out:3','reaching out:3','text them:2','message them:2','haven\'t spoken:3','havent spoken:3','not spoken in:3','old friend:3','friendship:2','friendships:2','friends:1','miss my friends:4','miss them:2','miss having:2','disconnected:3','invisible:2','forgotten:2','nobody understands:3','no one understands:3','no support:3','no one to turn to:4','new city:2','moved away:2','homesick:3','awkward to text:4','feel awkward:2','too late to text:3','ask for help:2','asking for help:2','need someone:3','want someone to talk to:4','by my self:2','lonelyness:4'],
  b: 'And you do not have to carry this on your own.',
  r: [
    ['Reaching out feels awkward, but people usually welcome a message far more than we expect. The awkwardness is mostly on the sender\'s side.', 'Who is one person you could send a short message to tomorrow?'],
    ['Feeling alone at night is very common, and it often feels bigger than it is. Daylight tends to bring people back into view.', 'Who would be glad to hear from you, even if it has been a while?'],
    ['A message does not have to explain the gap. Something like "Saw this and thought of you" is plenty.', 'What could your first line say?'],
    ['Asking for help is not a burden on people who care about you. Many of them would like the chance.', 'Who has helped you before, even in a small way?'],
    ['Connection often starts small: a chat with a neighbour, a reply to a group message, a call while you walk. It does not need to be a big moment.', 'What is one small way you could be around people this week?']
  ]},
perfectionism: { name: 'needing it to be perfect', ch: 11, page: 'why-cant-i-finish-anything-perfectionism',
  w: ['perfect:3','perfection:4','perfectionis:4','perfectionist:4','not perfect:3','has to be perfect:4','needs to be perfect:4','procrastinat:4','procastinat:4','procrastinate:4','putting it off:4','put it off:3','keep putting off:4','avoid:1','avoiding it:3','can\'t finish:4','cant finish:4','never finish:4','unfinished:4','half finished:3','half done:3','not done:2','to do list:3','to-do list:3','todo list:3','todo:2','too many tasks:3','so much to do:3','list of things:2','behind on:2','deadline:3','deadlines:3','due tomorrow:3','due date:2','not ready:2','start over:3','starting over:3','redo:2','redoing:3','rewrite:2','tweaking:3','polish:2','good enough:2','high standards:3','standards:2','details:1','every detail:3','every little detail:3','overprepare:3','over prepare:3','not started:3','haven\'t started:3','havent started:3','can\'t start:3','cant start:3','stuck on:2','blank page:3','project:1','essay:2','assignment:2','dissertation:2','report:1','presentation:1','portfolio:2','side project:3','perfecionist:4','procrastinaton:4','procrasinating:4'],
  b: 'And the job may be growing every time you get close to finishing it.',
  r: [
    ['Each time you get close, the job grows. Deciding in advance what done looks like is often the thing that lets you finish.', 'What would done, not perfect, look like for this?'],
    ['Putting something off is usually about the feeling around the task, not laziness. Making the first step tiny takes the sting out of it.', 'What is a first step so small it is almost silly?'],
    ['An unfinished thing takes up room in your head at night. Writing down the next single step can quieten it.', 'What is the very next step, written as one line?'],
    ['Good enough and finished beats perfect and still in your head. Most people never notice the details you are worried about.', 'Which part could you let be good enough?'],
    ['High standards are not the problem; the problem is when nothing ever meets them. You are allowed to let a thing be done.', 'What would you need to see to call it finished?']
  ]},
spotlight: { name: 'feeling watched', ch: 12, page: 'do-people-notice-my-mistakes',
  w: ['embarrass:3','embarass:3','embarras:3','humiliat:3','cringe:3','cringey:3','cringy:3','mortified:4','awkward:2','everyone saw:4','everyone noticed:4','everyone was looking:4','everyone was staring:4','staring at me:3','people noticed:3','people saw:3','what people think:4','what they think of me:4','what others think:4','what will people think:4','judge me:3','judging me:4','judged:3','laughing at me:4','laugh at me:3','talking about me:4','made a fool:4','fool of myself:4','said something stupid:4','said something weird:4','said the wrong thing:4','replay:3','replaying:4','keep replaying:4','play it back:3','going over it:3','going over and over:4','conversation:1','in the meeting:2','at the party:2','at dinner:2','tripped:2','stammer:2','stuttered:2','voice cracked:3','my face went red:3','blushed:2','went red:2','sent the wrong:3','typo:2','reply all:3','spelled:1','mispronounc:3','noticed my mistake:4','people remember:3','will remember:2','they hate me:3','everyone hates me:4','think i\'m weird:4','think im weird:4','think i\'m stupid:4','think im stupid:4','self conscious:4','self-conscious:4','selfconscious:4','spotlight:4','being watched:3','what i said:2','why did i say:4','shouldn\'t have said:4','shouldnt have said:4','overshared:3','overshare:3','embarrasing:3','embarassed:3'],
  b: 'And far fewer people noticed than it feels like.',
  r: [
    ['The line to remember: fewer people are watching than you think. Most of them were busy worrying about what they said.', 'Do you remember the small mistakes other people made at that time?'],
    ['Replaying it again will not change how it went. It only makes it feel bigger each time.', 'If someone else had done exactly this, how much would you think about it tomorrow?'],
    ['People tend to judge us more kindly than we judge ourselves. A moment that felt huge to you was probably a blink to them.', 'What is the kindest likely thing someone thought?'],
    ['Feeling as if everyone is watching is very common, especially at night when the scene loops. In daylight it shrinks to its real size.', 'Could you let this one wait until the morning?'],
    ['A little awkwardness makes people seem more human, not less. Most people like someone more after a small slip.', 'What would you say if a friend told you they did this?'],
    ['If there is something to put right, a short message tomorrow will do it. If not, there is nothing to fix.', 'Is there anything that actually needs doing, or is it just the replay?']
  ]},
work: { name: 'work', ch: 8, page: 'why-do-i-feel-like-a-fraud-at-work',
  w: ['work:2','job:2','boss:3','manager:3','my manager:3','line manager:3','colleague:3','coworker:3','co-worker:3','co worker:3','team:1','office:2','meeting:2','meetings:2','email:1','emails:2','inbox:2','client:2','clients:2','shift:2','shifts:2','workload:3','overtime:3','appraisal:3','performance review:3','review at work:3','probation:3','pip:2','hr:2','redundancies:2','career:2','promotion:2','raise:1','pay rise:2','salary:1','deadline at work:3','project at work:2','presentation at work:3','monday:2','sunday night:2','sunday scaries:3','back to work:3','hate my job:4','quit my job:3','quit:2','resign:3','interview:2','job interview:3','job hunt:3','job search:3','applications:2','cv:2','workplace:3','toxic job:3','micromanag:3','zoom:1','teams call:2','slack:1','shop floor:2','customers:2','nhs shift:2','night shift:3','at work:3','work tomorrow:3','wrok:2','wokr:2'],
  b: 'And work has a way of following us home at night.',
  r: [
    ['Work worries love the hours when you can\'t do anything about them. Writing the task down for the morning often lets the mind put it down.', 'What is the one work thing you would most like off your mind tonight?'],
    ['Most work problems that feel urgent at night look smaller from a desk at nine. Tomorrow you will have more information and more energy.', 'What is the first thing you could do about it in the morning?'],
    ['One awkward moment at work is rarely the thing people remember about you. They remember how you usually are.', 'How do you usually come across, on an ordinary day?'],
    ['Your job is a part of your life, not the whole of it. It is allowed to wait until tomorrow.', 'What could you do tonight that has nothing to do with work?'],
    ['If someone at work is the problem, it helps to separate what they did from what you are telling yourself it means.', 'What actually happened, in one plain sentence?']
  ]},
money: { name: 'money', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['money:3','cash:2','skint:3','broke:2','bills:3','bill:2','rent:3','mortgage:3','debt:3','debts:3','in debt:3','overdraft:3','overdrawn:3','loan:3','loans:3','credit card:3','credit score:3','payday:3','pay day:2','paycheck:3','salary:2','wages:2','afford:3','can\'t afford:4','cant afford:4','expensive:2','cost of living:3','prices:1','savings:3','no savings:3','budget:3','spending:2','spent too much:3','overspent:3','bank:2','bank account:3','balance:1','energy bill:3','council tax:3','student loan:3','finances:3','financial:3','financially:3','money worries:4','pay back:2','owe:3','owing:3','repay:2','bailiff:3','klarna:3','buy now pay later:3','bnpl:3','pension:2','tax return:3','hmrc:3','struggling to pay:4','behind on rent:4','behind on bills:4','tight this month:3','money is tight:4','moeny:3','mony:3'],
  b: 'And money worries are louder at night than they are in daylight.',
  r: [
    ['Money worries feel endless at night because the numbers just go round. On paper, in daylight, they usually have edges you can work with.', 'Could you write the actual numbers down tomorrow, just to see them?'],
    ['Money is one of the most common things people lie awake over, and one of the least talked about. You are far from alone in this.', 'Is there one bill or payment that is worrying you most?'],
    ['You do not have to sort the whole picture tonight. One small step tomorrow, like a single phone call or one look at your balance, is a real start.', 'What would that first small step be?'],
    ['Money trouble says something about a situation, not about your worth. Situations can change.', 'Who could you talk this through with, even just to say it out loud?'],
    ['Free money advice services exist for exactly this, and calling one is a sensible step, not a failure.', 'Would it help to put looking one up on tomorrow\'s list?']
  ]},
health: { name: 'health', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['health :3','healthy:1','ill:2','illness:3','sick:2','poorly:2','pain:2','ache:2','aching:2','headache:3','chest pain:3','heart:1','lump:3','symptom:3','symptoms:3','googled my symptoms:4','googling symptoms:4','dr google:4','cancer:3','tumour:3','tumor:3','disease:3','diagnos:3','test results:4','blood test:3','scan:2','biopsy:3','gp:3','doctor:3','doctors:3','hospital:3','appointment:2','a&e:3','nhs:2','surgery:2','operation:3','medication:2','meds:2','pills:1','health anxiety:4','hypochondri:4','dying:2','something wrong with me:3','something is wrong with my body:4','my body:2','weight:2','sick note:2','covid:3','flu:2','infection:3','rash:3','mole:4','dizzy:3','palpitation:3','breathless:3','short of breath:3','tingling:3','numbness:3','pregnan:2','miscarri:2','my mum is ill:3','my dad is ill:3','sick relative:3','helth:3','docter:3'],
  b: 'And worries about your body always feel sharper in the dark.',
  r: [
    ['Health worries grow fast at night, especially after searching symptoms online. Searches tend to show the rarest and worst answers first.', 'Could the search wait, and a call to your doctor go on tomorrow\'s list?'],
    ['Not knowing is often harder than the news itself. Waiting for results is one of the most draining kinds of waiting there is.', 'What would help you get through the waiting tomorrow?'],
    ['Your body is worth taking seriously, and the right place for that is a doctor in the daytime, not your mind at midnight.', 'Is booking an appointment something you could do in the morning?'],
    ['Worrying about someone else\'s health is its own heavy load. Caring this much shows how much they matter to you.', 'Who is looking after you while you look after them?'],
    ['You can take a symptom seriously and still let tonight be for sleep. The two are not in conflict.', 'What one thing would let you rest tonight, knowing it is on tomorrow\'s list?']
  ]},
relationships: { name: 'relationships', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['boyfriend:3','girlfriend:3','bf:2','gf:2','partner:3','husband:3','wife:3','spouse:3','fiance:3','fiancé:3','relationship:3','relationships:3','dating:3','date:1','first date:3','tinder:3','hinge:3','bumble:3','dating app:3','crush:3','situationship:4','talking stage:3','texting me:2','texted me:2','argument:3','argue:3','arguing:3','row with:3','had a row:3','fight with:3','fighting:2','fell out:3','falling out:3','trust issues:3','jealousy:2','cheat:3','cheating:3','cheated:3','affair:3','love me:3','loves me:3','in love:3','fall out of love:4','does he like me:4','does she like me:4','he doesn\'t care:3','she doesn\'t care:3','mixed signals:3','attachment:3','clingy:3','needy:3','commitment:3','marriage:3','divorce:3','separated:2','my other half:3','soulmate:2','long distance:3','text back:3','texts back:3','replied late:3','seen my story:3','he said:1','she said:1','relationshp:3','realtionship:3','boyfreind:3','girlfreind:3'],
  b: 'And the people closest to us can keep us awake the longest.',
  r: [
    ['Relationship worries at night tend to fill the silence with the worst reading. In daylight, a plain conversation usually tells you far more.', 'What would you most like to ask them, if you could ask it simply?'],
    ['You can\'t know what is going on in someone else\'s head from a late reply or a short message. Your mind is guessing, and night makes it guess darkly.', 'What do you actually know, apart from the guesses?'],
    ['Arguments feel final at night and fixable in the morning. Most couples have the same few rows many times and still love each other.', 'What is one thing you would like them to understand?'],
    ['How someone treats you over time says more than one evening does. It is worth looking at the whole picture.', 'Overall, do you feel safe and cared for with them?'],
    ['Wanting to be loved and chosen is one of the most ordinary feelings there is. It is not needy to want it.', 'What do you need from them that you have not said out loud yet?']
  ]},
exams: { name: 'exams', ch: 11, page: 'why-cant-i-finish-anything-perfectionism',
  w: ['exam:4','exams:4','test:2','tests:2','test tomorrow:4','gcse:4','gcses:4','a level:4','a-level:4','a levels:4','alevel:4','mock:3','mocks:3','finals:4','final exam:4','revision:4','revise:4','revising:4','studying:3','study:2','grades:4','grade:3','results day:4','results:2','marks:3','mark scheme:3','coursework:4','uni:2','university:2','college:2','school:2','sixth form:3','lecture:2','lectures:2','teacher:2','tutor:2','professor:2','sat:2','sats:3','ucas:4','offer from:2','matric:3','fsc:3','mdcat:4','ecat:4','css exam:4','board exam:4','entry test:4','driving test:4','theory test:4','resit:4','retake:4','fail my exam:4','failing my exams:4','going to fail:3','gonna fail:3','didn\'t revise:4','not revised:4','haven\'t revised:4','blank in the exam:4','mind went blank:4','exma:4','examz:4','revison:4','reveision:4'],
  b: 'And exams can make one test feel like your whole future.',
  r: [
    ['An exam measures how one paper went on one day. It does not measure you, your future or what you are worth.', 'What is one thing you do know well for this?'],
    ['Revising at midnight in a panic rarely sticks. Sleep is when your brain files away what you learned today.', 'Could you stop now and pick one topic to look at first in the morning?'],
    ['Almost everyone feels underprepared the night before. That feeling is not a reliable guide to how it will go.', 'How have you done before when you felt like this?'],
    ['If it does not go to plan, there are almost always other routes: resits, other courses, other ways in. One paper rarely closes every door.', 'What would your plan B look like, just so it exists?'],
    ['Breaking revision into small pieces makes it feel possible again. One page is a real step.', 'What is the smallest piece you could do tomorrow?']
  ]},
family: { name: 'family', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['family:3','my mum:3','my mom:3','my mother:3','my dad:3','my father:3','mum:2','mom:2','dad:2','parents:3','my parents:3','in-laws:3','in laws:3','mother in law:3','sister:3','brother:3','siblings:3','sibling:3','my kids:3','my children:3','my son:3','my daughter:3','my child:3','my baby:3','toddler:3','teenager:2','grandma:3','grandmother:3','grandad:3','grandfather:3','nan:2','nani:3','dadi:3','ammi:3','abbu:3','auntie:2','aunty:2','uncle:2','cousin:2','cousins:2','relatives:3','rishta:3','arranged marriage:3','expectations:2','disappoint my parents:4','let my parents down:4','proud of me:3','home:1','at home:2','household:2','family drama:4','family argument:4','family pressure:4','pressure from family:4','strict parents:4','overbearing:3','caring for:3','carer:3','parenting:3','mum guilt:4','mom guilt:4','bad mum:4','bad mom:4','bad parent:4','famly:3','parnets:3','faimly:3'],
  b: 'And family can press on the oldest buttons we have.',
  r: [
    ['Family worries reach the oldest parts of us, which is why they can feel so big at night. You are allowed to love people and still find them hard.', 'What is the part of this that hurts most?'],
    ['Living up to family expectations can feel like carrying a weight nobody else can see. Your own life still gets a say.', 'What do you want, apart from what they want?'],
    ['Most parents worry they are getting it wrong. That worry usually comes from caring a great deal.', 'What did you get right today, even something small?'],
    ['You can\'t fix every family problem by thinking about it at midnight. Some of it is not yours to fix at all.', 'Which part is actually yours to do something about?'],
    ['A calm word in the daytime often lands better than anything said in the heat of it. Tonight can just be for rest.', 'Is there something you would like to say to them when things are calmer?']
  ]},
sleep: { name: 'sleep', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['sleep:3','can\'t sleep:4','cant sleep:4','cannot sleep:4','not sleeping:4','not slept:4','haven\'t slept:4','havent slept:4','no sleep:4','insomnia:4','insomniac:4','awake:3','wide awake:4','lying awake:4','laying awake:4','up all night:4','still up:3','3am:4','3 am:4','2am:4','2 am:4','4am:4','4 am:4','midnight:3','middle of the night:4','wake up at night:4','keep waking:4','waking up:3','tired:2','so tired:3','exhausted:2','knackered:3','bed:2','bedtime:3','in bed:3','before bed:3','fall asleep:4','falling asleep:4','stay asleep:4','nightmare:3','nightmares:3','bad dreams:3','dream:2','toss and turn:4','tossing and turning:4','melatonin:3','sleeping pills:2','late night:3','night time:3','nighttime:3','at night:3','tonight:1','alarm:2','early start:3','slepe:3','sleeep:3','insomina:4','cnt sleep:4'],
  b: 'And being awake at this hour makes everything feel heavier.',
  r: [
    ['Being awake at this hour makes every thought feel larger and more urgent than it is. That is the hour talking, not the facts.', 'What is the main thought that keeps coming back?'],
    ['Trying hard to sleep tends to push it away. Resting quietly with your eyes closed still does your body good.', 'Could you let rest be enough for now, even without sleep?'],
    ['Writing the busy thoughts down can tell your mind they are safe until morning. The sorter above is made for exactly that.', 'Would you like to empty your head into the list for a minute?'],
    ['A screen in your hand keeps your brain in daytime mode. Putting it face down for a while may help more than it seems.', 'Is there something calm and dull you could read or listen to instead?'],
    ['One poor night is unpleasant but you will get through tomorrow. People manage more on less sleep than they fear.', 'What could make tomorrow a little gentler if you are tired?']
  ]},
future: { name: 'the future', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['future:3','my future:4','the future:3','what will happen:3','what\'s going to happen:3','whats going to happen:3','where my life is going:4','where is my life going:4','direction:2','no direction:3','purpose:2','what to do with my life:4','what am i doing with my life:4','life plan:3','plans:1','five years:3','5 years:3','ten years:3','10 years:3','end up alone:4','die alone:3','never find:3','never get married:3','never have kids:3','too old:3','getting older:3','ageing:3','aging:3','turning 30:4','turning 40:4','30th birthday:3','quarter life:4','midlife:3','mid-life:3','uncertain:3','uncertainty:3','unknown:2','don\'t know where:2','graduat:2','after uni:3','after graduation:3','career path:3','climate:2','the world:2','the news:2','war:2','economy:2','recession:3','ai taking:2','jobs taken:2','retire:2','retirement:2','settle down:3','moving abroad:2','visa:2','immigration:2','futre:3','furture:3'],
  b: 'And the future is far less fixed than it looks from here.',
  r: [
    ['The future is the one place nobody has been yet, so your mind fills it with guesses. At night those guesses come out darker.', 'What is one thing about next week, not next decade, you could plan?'],
    ['Lives rarely go to plan, and most people end up somewhere they did not predict and are glad of. There is still plenty of room for surprise in yours.', 'What has gone better than you expected in the past?'],
    ['Big questions about life are worth asking, but not all at once at midnight. They answer better in small pieces, in daylight.', 'What is the smallest piece of this question you could look at tomorrow?'],
    ['You do not need the whole route to take the next step. Most people only ever see a little way ahead.', 'What is the next step that is in front of you?'],
    ['Worry about the world is a sign you care about it. You can care and still put it down for the night.', 'What is one thing in your own small corner that you can look after?']
  ]},
social: { name: 'other people', ch: 12, page: 'do-people-notice-my-mistakes',
  w: ['party:2','parties:2','social:2','socialis:3','socializ:3','social anxiety:4','socially awkward:4','small talk:4','group chat:3','groupchat:3','the group:2','friends group:3','friend group:3','friendship group:3','hang out:2','hanging out:2','meet up:2','meetup:2','go out:2','going out:2','night out:3','pub:2','event:2','wedding:2','gathering:3','gatherings:3','introvert:3','shy:3','new people:3','meeting people:3','make friends:3','making friends:3','fit in:4','don\'t fit in:4','dont fit in:4','people don\'t like me:4','people dont like me:4','nobody likes me:4','no one likes me:4','noone likes me:4','do they like me:4','like me:2','people think:2','said hello:2','talk to people:3','talking to people:3','strangers:2','crowd:2','crowds:2','phone call:2','calling people:3','answering the phone:3','left out of:3','third wheel:3','popular:2','unpopular:3','cool kids:2','sociable:2','unsociable:2','scoial:2','socail:2'],
  b: 'And other people are usually thinking about you far less than you fear.',
  r: [
    ['Most people at a gathering are busy wondering how they came across. Very few are studying you.', 'Who did you actually have a decent moment with?'],
    ['Feeling awkward around people is extremely common, even among people who look relaxed. You only see their outside.', 'What would you like to be a little easier next time?'],
    ['You do not have to be the funniest person in the room to be liked. Being warm and listening goes a very long way.', 'Who is one person you feel at ease with?'],
    ['Fitting in is less about being the same and more about finding the few people who get you. That can take time.', 'Where have you felt most like yourself with other people?'],
    ['A quiet evening in is not failing at being social. It is allowed to be what you need.', 'What kind of company do you actually enjoy?']
  ]}
};

/* Language-pattern cues: small notes added when a pattern shows up. */
var CUES = [
  [/\b(always|never)\b/, 'I noticed the word "always" or "never" in there. Night loves those words, and they are rarely quite true.'],
  [/\b(everyone|everybody) else\b/, 'And "everyone else" is a big crowd. Usually it is a few people we happen to be watching.']
];

var NEG = /(?:^|\s)(not|isn't|isnt|wasn't|wasnt|no longer|don't feel|dont feel|never felt|not really|not that)\s+$/;

var FALLBACK = [
  ['I am not sure I have understood that properly, and I would rather be honest than guess.', 'Could you tell me a little more about what is on your mind?'],
  ['I may be missing what you mean. This box only works from the words you type, so a few more of them helps.', 'What is the main thing keeping you awake?'],
  ['Thank you for writing that. I don\'t want to give you the wrong reply.', 'Is it more of a worry, a feeling about yourself, or something with other people?'],
  ['I could not quite place that one. Sometimes just naming the feeling helps.', 'If you had to choose one word for how you feel right now, what would it be?']
];

function norm(s) {
  return (' ' + String(s || '').toLowerCase().replace(/[‘’`]/g, "'").replace(/[^a-z0-9'&\- ]+/g, ' ').replace(/\s+/g, ' ') + ' ');
}

/* Pre-compile triggers. */
var COMPILED = {};
Object.keys(T).forEach(function (k) {
  COMPILED[k] = T[k].w.map(function (x) {
    var i = x.lastIndexOf(':'), w = 1, p = x;
    if (i > 0 && /^\d+$/.test(x.slice(i + 1))) { w = +x.slice(i + 1); p = x.slice(0, i); }
    return { p: p, w: w, re: new RegExp('(^|[^a-z0-9\'])' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g') };
  });
});

function isUnsafe(text) {
  var n = norm(text).replace(/-/g, ' ');
  for (var i = 0; i < SAFETY.length; i++) if (SAFETY[i].test(n)) return true;
  return false;
}

function score(text) {
  var n = norm(text), out = {};
  Object.keys(COMPILED).forEach(function (k) {
    var s = 0, seen = {};
    COMPILED[k].forEach(function (t) {
      t.re.lastIndex = 0; var m;
      while ((m = t.re.exec(n))) {
        var before = n.slice(0, m.index + m[1].length);
        if (!NEG.test(before) && !seen[t.p]) { s += t.w; seen[t.p] = 1; }
        if (t.re.lastIndex === m.index) t.re.lastIndex++;
      }
    });
    if (s) out[k] = s;
  });
  return out;
}

function rank(text) {
  var s = score(text);
  return Object.keys(s).sort(function (a, b) { return s[b] - s[a]; }).map(function (k) { return { topic: k, score: s[k] }; });
}

/* A conversation keeps its own memory so replies never repeat. */
function Conversation() { this.used = {}; this.history = []; this.fb = 0; this.cued = {}; }

Conversation.prototype.pick = function (k, list) {
  var used = this.used[k] = this.used[k] || [];
  var free = [];
  for (var i = 0; i < list.length; i++) if (used.indexOf(i) < 0) free.push(i);
  if (!free.length) return null;
  var i2 = free[Math.floor(Math.random() * free.length)];
  used.push(i2);
  return list[i2];
};

Conversation.prototype.reply = function (text) {
  if (isUnsafe(text)) { this.history.push({ text: text, safety: true }); return { safety: true, text: SAFE_REPLY, topics: [] }; }
  var r = rank(text), self = this;
  var top = r[0] && r[0].score >= 2 ? r[0] : null;
  /* A short answer with no topic carries on the last topic. */
  if (!top && this.history.length && norm(text).split(' ').length < 9) {
    for (var h = this.history.length - 1; h >= 0; h--) if (this.history[h].topic) { top = { topic: this.history[h].topic, score: 1 }; break; }
  }
  var rep = top && this.pick(top.topic, T[top.topic].r);
  if (!rep && top && r[1]) { top = r[1]; rep = this.pick(top.topic, T[top.topic].r); }
  if (!rep) {
    var f = FALLBACK[this.fb++ % FALLBACK.length];
    if (this.fb > FALLBACK.length) f = ['We have covered a lot tonight. It might be a good moment to write the main thing in the list above and let the morning have it.', 'What is one word you would put on that list?'];
    this.history.push({ text: text });
    return { safety: false, text: f[0] + ' ' + f[1], topics: [] };
  }
  var parts = [rep[0]];
  var second = r.filter(function (x) { return x.topic !== top.topic; })[0];
  if (second && second.score >= 2 && second.score >= top.score * 0.6) parts.push(T[second.topic].b);
  var n = norm(text);
  CUES.forEach(function (c, i) { if (!self.cued[i] && c[0].test(n)) { self.cued[i] = 1; parts.push(c[1]); } });
  parts.push(rep[1]);
  this.history.push({ text: text, topic: top.topic });
  return { safety: false, text: parts.join(' '), topics: r.map(function (x) { return x.topic; }), topic: top.topic, page: T[top.topic].page, ch: T[top.topic].ch, name: T[top.topic].name };
};

var api = { isUnsafe: isUnsafe, rank: rank, score: score, Conversation: Conversation, TOPICS: T, SAFE_REPLY: SAFE_REPLY };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TalkEngine = api;
})(this);
