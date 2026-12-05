/* Talk it through: a keyword engine that runs only in this page. Nothing typed is sent or stored. */
(function (root) {
'use strict';

/* Safety runs first on every message. Matched anywhere in the normalised text. */
var SAFETY = [
  /\bkill(ing)? my ?self\b/, /\bkms\b/, /\bsuicid/, /\bsuicide\b/, /\bend (it all|my life|everything)\b/, /\bending (it all|my life)\b/, /\bend(ing)? things\b(?! with| between| off)/,
  /* indirect */
  /\b(no|don'?t see a|dont see a|can'?t see a|cant see a|there'?s no) way out\b/, /\bgiving (my|all my|away my) (stuff|things|belongings|stuff away|things away)\b|\bgiving (my |all my )?(stuff|things|belongings) away\b/,
  /\bthis is goodbye\b/, /\b(won'?t|wont|will not) be (around|here)( much)? (longer|anymore|any more|for long|tomorrow)\b/, /\bit all to stop\b/,
  /\b(happier|better off|better) (if|when|once) i('?m| was| were| am)? (gone|dead|not here|not around)\b/, /\bpoint (in|of) (living|life|being alive|going on)\b/,
  /\bpills? (ready|saved|stocked|lined up)\b/, /\b(saving|stockpiling|hoarding|collecting) (up )?(pills|tablets)\b/, /\bgoodbye (letters?|notes?|messages?)\b/, /\b(wrote|written|writing) (letters?|notes?) .{0,25}\bin case\b/,
  /\b(stop|stopped) existing\b/, /\b(life|living) (isn'?t|isnt|is not|aint|ain'?t) worth\b/, /\bnot worth living\b/, /\bthinking (about|of) jumping\b/,
  /\bi cut (again|myself|my (arms?|wrists?|legs?|thighs?))\b/, /\bcutting again\b/,
  /\b(fine|better|happier|okay|ok|easier|good) without me\b/, /\b(nobody|no one|noone)('d| would| will) (miss|notice|care)\b.{0,25}\b(gone|dead|died|not here|disappeared)\b/,
  /\bhow many (pills|tablets|paracetamol|sleeping pills)\b/, /\b(tired|sick) of (being alive|living|life|existing)\b/, /\bsleep (forever|and never wake)\b/,
  /\b(a |my |the )?plan to (end it|end my|kill|die)\b/, /\b(wanna|want to|going to|gonna) end it\b(?! (with|between|all with))/,
  /\b(not|won'?t|wont) (going to |gonna )?be (here|around) (next|by|after|tomorrow|much|for)\b/, /\bfeel(ing)? like dying\b/,
  /\bno (reason|point) (for me )?(to|in) (be here|being here|stay|staying|live|keep going|carry on|go on)\b/,
  /\b(he|she|they)('ll| will| is going to| might|'s going to) (hurt|hit|kill) me\b/, /\bscared (he|she|they)('ll| will| might| is going to) (hurt|hit)\b/,
  /\bmake it (to|through) (the weekend|tomorrow|tonight|next week|the night|the week)\b/,
  /\bburden\b.{0,50}\b(died|dead|gone|without me)\b/, /\b(can'?t|cant|cannot) (keep|go on) living\b/, /\bwant out\b/, /\bways to (die|kill my|end (it|my))\b/,
  /\b(easiest|quickest|painless|best) way to (go|die|do it|end it)\b/, /\btook (a load of|loads of|lots of|all (of )?(my|the)|too many|a lot of|a bunch of|a handful of|a whole (box|bottle|packet|pack) of|loads|lots)( my| the)? (tablets|pills|paracetamol|meds|painkillers|sleeping pills)\b/, /\boverdos/,
  /\bmy own funeral\b/, /\btonight'?s the night\b/, /\bfade away\b/, /\bthinking (of|about) ending it\b/,
  /\b(step ?dad|step ?mum|step ?mom|uncle|dad|father|mum|mom|mother|brother|boyfriend|husband|partner|girlfriend|wife)\b.{0,12}\b(hurts|hits|beats|kicks|chokes) me\b/,
  /\b(want|wish|need) (it all|everything|my life|all of this|this|it) to (end|stop|be over)\b/, /\b(want|wish) (it|everything|it all) (was|were) over\b/,
  /\b(easier|better|simpler) (for (everyone|them|people) )?if i (wasn'?t|was not|weren'?t|were not|wasnt|werent) (here|around|alive|born)\b/, /\bif i (wasn'?t|wasnt|weren'?t) (here|around) (anymore|any more)\b/,
  /\btak(e|ing) all (of )?(my|the) (pills|tablets|meds|medication)\b/,
  /* misspellings */
  /\bkil+ my ?self\b/, /\b(sucide|suicde|suiside|suisid\w*|sucid\w*|suicidel|sewer ?slide)\b/, /\b(wanna|want to|gonna|going to) dye\b(?! (my|it|her|his|the|them|this|that|some|a |an ))/, /\bend my (lyf|lyfe|lfe|liffe)\b/,
  /* Roman Urdu */
  /\bmar(na|ne)? (chahta|chahti|chahte|chahtay)\b/, /\bmarna (hai|he)\b/, /\bmar jana? (hai|he|chahta|chahti|behtar)\b/, /\bmar ja(un|oon|aun|ana)\b/, /\bmera mar jana\b/, /\bmar jana chahiye\b/, /\bsab khatam kar( dun| doon| du| deta| deti)?\b/,
  /\bkhud ?k[ua]shi\b/, /\bkhud ko (khatam|maar|mar)\b/, /\b(jeena|jina) nahi (hai|he)\b/, /\bzinda nahi (rehna|rahna|rehna chahta|rehna chahti)\b/, /\b(allah|khuda|rab) mujhe utha le\b/, /\bzindagi (khatam|khtm)\b/, /\b(jeena|jina|jeene|jine) (nahi|nahin|nai|nhi) (chahta|chahti|chahte)\b/, /\b(jeena|jeene|jine) ka (dil|mann|man) (nahi|nahin|nai|nhi)\b/,
  /\bapne? (aap|ap) ko (khatam|maar|mar)\b/, /\bapni jaan (le|lena|lun|loon|de|dena)\b/, /\bmere bina (sab )?khush\b/,
  /\b(abbu|ammi|abba|ami|papa|mama|shohar|biwi|husband|wife|bhai)\b.{0,15}\b(marte|maarte|marti|maarti|peet(te|ti))\b/, /\bmujhe (marte|maarte|marti|maarti) (hain|hai|he)\b/, /\bghar (mein|me|main) (safe|mehfooz) (nahi|nahin|nai)\b/,
  /\b(want|wanna|wish i could|going) to die\b/, /\bwanna die\b/, /\bi want to be dead\b/, /\bwish i (was|were) dead\b/, /\bwish i (wasn'?t|weren'?t|was never|had never been) (here|alive|born)\b/,
  /\b(don'?t|dont|do not) want to (be here|be alive|live|exist|wake up)( anymore| any more)?\b/, /\bbetter off (dead|without me)\b/,
  /\bself ?harm/, /\b(cut|cutting|burn|burning|hurt|hurting|harm|harming) my ?self\b/, /\boverdos/, /\btake (all )?(my|the) pills\b/,
  /\b(no|nothing to) (reason )?(to )?live for\b/, /\bno reason to live\b/, /\btake my (own )?life\b/, /\bunalive/, /\bhang(ing)? my ?self\b/,
  /\bjump(ing)? (off|in front)\b/, /\bnot wake up\b/, /\bnever wake up\b/, /\bcan'?t go on\b/, /\bcant go on\b/, /\bdisappear forever\b/,
  /\bno point (in )?(living|being alive|going on)\b/, /\beveryone would be better off\b/, /\bgoodbye forever\b/, /\b(wrote|written|writing) (a|my) (suicide )?note\b/,
  /\b(he|she|they|my (dad|mum|mom|husband|wife|partner|boyfriend|girlfriend)) (hits|beats|hurts|chokes) me\b/, /\b(being|been|getting) (abused|hit|beaten)\b/,
  /\bnot safe (at home|with him|with her|here)\b/, /\bscared for my (life|safety)\b/, /\b(kill|hurt) (him|her|them|someone|somebody)\b/, /\braped?\b/, /\bsexually assaulted\b/
];

var SAFE_REPLY = 'Thank you for telling me. What you’ve just written matters more than anything else on this page, and you deserve a real person to talk to right now, not a box on a website. ' +
  'Please call one of these, any time of day or night: in the UK, Samaritans on 116 123 (free). In Pakistan, Umang on 0311 7786264. In the US, call or text 988. Anywhere else, findahelpline.com lists free lines in your country. ' +
  'If you’re in danger right now, call 999 in the UK, 1122 or 115 in Pakistan, or 911 in the US. Could you call one of them now, or tell someone near you?';

/* Topics. Trigger "text" or "text:weight". Matched at the start of a word, so "worr" catches worry, worried, worrying. */
var T = {
comparison: { name: 'comparing yourself', ch: 1, page: 'everyone-else-seems-to-have-it-figured-out',
  w: ['life sorted:4','life together:4','has her life:4','has his life:4','her life sorted:5','skinnier:4','prettier than:4','buying houses:5','ex is thriving:5','thriving:3','always get everything:5','get everything first:5','behind at:4','so behind:4','earns:3','triple what:4','double what:4','mujhse aage:5','aage hain:4','sab aage:4','sab se peeche:4','baqi sab:3','sab ki life:4','gets everything right:4','always gets:3','is better at:4','golden child:5','favourite child:4','favorite child:4','couples everywhere:5','everyone is in a relationship:5','bought a house:5','living with my parents:3','still living at home:3','still single:4','ex is engaged:4','doing amazing:3','and im just:3','and i\'m just:3','and im still:3','and i\'m still:3','put together:3','my friends all have:4','all have kids:4','kids and careers:4','compar:3','everyone else:3','everybody else:3','everyone seems:2','everyone has it:3','figured out:2','got it together:2','their life:2','their lives:2','instagram:2','insta:2','linkedin:2','tiktok:1','social media:2','scroll:1','feeds:1','posts:1','engaged:2','married before me:3','getting married:1','promoted:1','behind in life:3','behind everyone:3','behind my friends:3','falling behind:2','left behind:2','better than me:3','better off than me:3','ahead of me:3','jealous:3','jelly:2','envy:3','envious:3','why not me:3','my age:2','at my age:3','by now:2','same age:2','milestones:2','successful:1','perfect life:3','perfect lives:3','highlight reel:3','show off:2','showing off:2','everyone my age:3','all my friends have:3','friends have houses:3','buying a house:1','own house:1','kids already:2','not where i should be:3','wasted my twenties:3','classmates:1','old school friends:2','peers:2','doing better:2','doing so well:2','glow up:2','everyone is happy:2','everyone looks happy:3','everyone else is happy:3','other people:1','others have:2','other mums:2','other parents:1','other girls:2','other guys:2','prettier:2','richer:2','smarter than me:3','more talented:2','compairing:3','comparision:3','everone else:3']},
worry: { name: 'worry', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['head is buzzing:4','heads buzzing:4','heads just buzzing:4','head\'s buzzing:4','buzzing:2','same thought:5','the same thoughts:5','going over the same:5','keep going over:5','going over it:4','why do i do this:4','every night:2','round in my head:4','round and round in my head:5','same things over and over:5','over and over:3','keep imagining:4','imagining:2','dread in my:4','dread in:3','pareshan:4','pareshani:4','tension:3','fikar:4','fikr:4','dar lag:4','darr lag:4','soch soch:5','sochta rehta:4','sochti rehti:4','dimagh:2','dimag:2','ghabrahat:4','ghabra:3','won\'t slow down:4','wont slow down:4','washing machine:3','can\'t shake:3','cant shake:3','feeling that something:4','something terrible:4','about to happen:3','bad feeling:4','sense of doom:5','doom:3','on my mind:2','head won\'t:3','head wont:3','my thoughts:3','thoughts:2','in my head:2','keeps going round:4','going round and round:4','round and round:3','100mph:4','a mile a minute:4','every single thing:2','my brain is:2','cryptic:3','its about me:3','it\'s about me:3','posted something:2','subtweet:3','worr:3','what if:4','whatif:4','wat if:4','anxious:3','anxiety:3','anxiuos:3','axiety:3','anxeity:3','nervous:2','panic:3','panick:3','dread:3','scared:2','afraid:2','fear:2','terrified:3','freaking out:3','freak out:3','overthink:3','over think:3','over-think:3','overthinking:3','spiral:3','spiralling:3','spiraling:3','racing thoughts:3','racing mind:3','mind racing:3','my mind won\'t stop:3','mind wont stop:3','brain won\'t stop:3','brain wont stop:3','can\'t switch off:3','cant switch off:3','can\'t stop thinking:3','cant stop thinking:3','keep thinking:2','thinking about it:1','worst case:3','worst-case:3','catastroph:3','something bad:2','go wrong:2','goes wrong:2','going to happen:2','gonna happen:2','what happens if:3','on edge:2','tense:1','knot in my stomach:3','stomach in knots:3','heart racing:2','heart pounding:2','can\'t relax:2','cant relax:2','uneasy:2','restless:1','stressed:1','stress:1','stressing:2','overwhelm:2','too much on my mind:3','head is full:3','buzzing head:2','obsess:2','ruminat:3','left on read:2','hasn\'t replied:3','hasnt replied:3','hasn\'t texted:3','no reply:2','not replied:2','ignored my message:2','paranoid:2','keep checking:2','might happen:2','could happen:2','what\'s going to:2','worring:3','woried:3','wory:3','anxios:3','overthiking:3']},
indecision: { name: 'deciding', ch: 3, page: 'how-to-decide-when-you-keep-asking-everyone',
  w: ['should i move:5','move in with:3','don\'t know if i should:5','dont know if i should:5','if i should go:4','should i tell:4','changing my mind:5','do i go:4','should i quit:5','pick a uni:5','choose a uni:5','should i leave:4','keep going or:4','move back home or:5','or stay:3','do i move:4','decide:3','decision:3','decid:3','desicion:3','descision:3','choose:2','choice:2','choosing:2','can\'t make up my mind:3','cant make up my mind:3','make up my mind:3','torn between:3','should i:2','or should:2','or not:1','second guess:3','second-guess:3','second guessing:3','regret choosing:3','right choice:3','wrong choice:3','right decision:3','wrong decision:3','asked everyone:3','asking everyone:3','ask everyone:3','everyone\'s opinion:3','everyones opinion:3','advice from:2','what would you do:2','pros and cons:3','stay or go:3','stay or leave:3','take the job:3','accept the offer:3','job offer:2','which one:2','can\'t decide:3','cant decide:3','indecis:3','undecided:3','unsure what to do:3','don\'t know what to do:2','dont know what to do:2','gut feeling:2','trust my gut:3','trust myself:2','flip a coin:2','options:1','go back and forth:3','back and forth:2','dither:3','overanalys:2','what if i choose:3','sign the contract:2','move out:1','move abroad:2','change course:2','switch jobs:2','quit or stay:3','either way:1','decisoin:3','choise:2']},
grey: { name: 'a grey day', ch: 4, page: 'why-does-my-day-look-so-grey',
  w: ['hollow:4','boring day:3','feeling mid:4','mid today:4','feel numb:4','udaas:4','udas:4','dil nahi lagta:5','kuch acha nahi lagta:5','kuch accha nahi lagta:5','bezaar:4','mood off:4','mood kharab:4','did nothing:3','felt nothing:4','feel nothing:4','feels pointless:4','feels a bit pointless:4','everything feels pointless:4','grey:3','gray:3','low:2','feeling low:3','flat:2','numb:3','empty:2','down:1','feeling down:3','sad:3','sadness:3','unhappy:3','miserable:3','depress:3','depresed:3','blue:1','gloomy:3','meh:2','blah:2','pointless:3','no motivation:3','unmotivated:3','can\'t be bothered:3','cant be bothered:3','no energy:3','drained:2','exhausted:2','burnt out:2','burned out:2','burnout:2','nothing matters:3','what\'s the point:2','whats the point:2','bad day:3','rubbish day:3','awful day:3','terrible day:3','shit day:3','crap day:3','horrible day:3','everything is wrong:2','nothing went right:3','nothing goes right:3','heavy:2','dull:2','bleak:3','hopeless:2','lifeless:2','joyless:3','lost interest:3','don\'t enjoy:3','dont enjoy:3','don\'t feel anything:3','in a rut:3','rut:2','stuck in a rut:3','the same every day:2','groundhog:3','mood:1','moody:2','down in the dumps:3','fed up:2','sick of everything:3','tired of everything:3','dark cloud:3','under a cloud:3','sadd:3','depresssed:3','misrable:3']},
setback: { name: 'a setback', ch: 5, page: 'coping-with-rejection-and-setbacks',
  w: ['pulled out:4','business partner:3','lost my job:4','dil toot:5','dil tuta:5','chhod diya:4','chod diya:4','reject ho:4','failed my probation:5','failed my:4','didn\'t pass:3','lost the:2','turned me down:4','ended it:4','ended things:4','called it off:4','reject:3','rejection:3','rejeted:3','turned down:3','didn\'t get the job:4','didnt get the job:4','didn\'t get it:3','didnt get it:3','unsuccessful:3','failed:3','fail:2','failure:2','failing:2','lost my job:3','got fired:3','fired:2','laid off:3','made redundant:3','redundan:3','sacked:3','dumped:3','broke up:3','break up:3','breakup:3','broken up:3','split up:3','ghosted:3','left me:3','she left:2','he left:2','heartbreak:3','heartbroken:3','broken heart:3','better as friends:3','not interested in me:3','turned me down:3','said no:2','didn\'t make it:2','didnt get in:3','didn\'t get in:3','got rejected:3','rejected me:3','setback:3','set back:2','went wrong:2','it\'s over:2','its over:2','ruined:2','blew it:3','blown it:3','messed up:2','screwed up:2','lost the:1','lost out:2','declined:2','no offer:3','unfollowed:2','blocked me:3','ex :2','my ex:3','over my ex:3','get over:3','move on:2','moving on:2','still hurts:3','can\'t get over:3','cant get over:3','missed out:2','came second:2','didn\'t pass:2','deal fell through:3','fell through:3','rejeciton:3','rejction:3']},
selfcritic: { name: 'being hard on yourself', ch: 6, page: 'why-am-i-so-hard-on-myself',
  w: ['whether i\'m good enough:5','whether im good enough:5','if i\'m good enough:5','if im good enough:5','am i good enough:5','i\'m not enough:5','im not enough:5','hate how i look:5','hate the way i look:5','hate my body:5','hate my face:5','so lazy:4','i\'m lazy:4','im lazy:4','terrible mum:5','terrible mom:5','terrible dad:5','terrible mother:5','terrible father:5','terrible friend:5','terrible person:5','always say the wrong thing:5','puts up with me:5','put up with me:5','i\'m just a lot:4','im just a lot:4','nikamma:5','nikammi:5','bewakoof:4','main bekaar:5','bekar hun:4','kisi kaam ka nahi:5','kisi kaam ki nahi:5','why am i like this:5','let everyone down:5','let them down:4','let you all down:5','disappointment:4','such a disappointment:5','i\'m a joke:4','im a joke:4','hate who i am:5','everything i do is wrong:5','i get it wrong:3','i get everything wrong:4','always get it wrong:4','i\'m the problem:4','im the problem:4','it\'s always me:4','its always me:4','tired of being me:5','sick of myself:5','sick of being me:5','rubbish at everything:5','bad at everything:5','what kind of friend:4','what kind of mum:4','what kind of mother:4','what kind of person:4','what kind of aunt:4','what kind of daughter:4','what kind of son:4','what kind of sister:4','what kind of brother:4','so stupid:4','im stupid:4','i\'m stupid:4','i am stupid:4','i\'m so dumb:4','im so dumb:4','i\'m an idiot:4','im an idiot:4','such an idiot:4','i\'m useless:4','im useless:4','so useless:4','i\'m pathetic:4','im pathetic:4','i\'m a failure:4','im a failure:4','i\'m a mess:3','im a mess:3','i\'m worthless:3','im worthless:3','not good enough:3','never good enough:3','hate myself:4','hate my self:4','i suck:3','i\'m the worst:3','im the worst:3','hard on myself:4','beat myself up:4','beating myself up:4','blame myself:3','my fault:3','all my fault:4','should have:3','shouldn\'t have:3','shouldnt have:3','should\'ve:3','shoulda:3','why did i:3','why do i always:3','i always mess:3','i always ruin:3','i ruin:2','i\'m too much:3','im too much:3','annoying:2','i\'m annoying:3','i\'m a burden:3','burden:2','embarrass myself:2','cringe at myself:3','inner critic:4','voice in my head:3','voice in my head says:4','tell myself:2','disappointed in myself:4','disgusted with myself:4','ashamed:3','shame:3','guilty:2','guilt:2','i can\'t do anything right:4','cant do anything right:4','loser:3','i\'m ugly:3','im ugly:3','not smart enough:3','not clever enough:3','what\'s wrong with me:3','whats wrong with me:3','so dumb:3','stupid mistake:3','idiot:2','stupid:2','dumb:2','useless:2','self critic:4','self-critic:4','selfcritic:4','stupd:3','stupidd:3']},
crying: { name: 'crying', ch: 7, page: 'why-does-a-small-thing-make-me-cry',
  w: ['rona:4','ro raha:4','ro rahi:4','rona aa:5','aansu:4','cry:3','crying:3','cried:3','cries:3','tears:3','tearful:3','teary:3','sob:3','sobbing:3','weep:3','weeping:3','bawl:3','in tears:3','burst into tears:4','i broke down:4','broke down crying:4','broke down in tears:4','break down:2','breakdown:2','meltdown:2','well up:3','welled up:3','choked up:3','lump in my throat:3','over nothing:3','over something small:3','over something so small:4','small thing:2','tiny thing:2','silly thing:2','little thing:2','over a song:3','over an advert:3','cry easily:4','emotional:2','too sensitive:3','so sensitive:3','oversensitive:3','sensitive:2','can\'t stop crying:4','cant stop crying:4','crying at night:4','cry myself to sleep:4','ugly cry:3','waterworks:3','tearing up:3','crybaby:3','cry baby:3','criying:3','cyring:3','cryed:3']},
imposter: { name: 'feeling like a fraud', ch: 8, page: 'why-do-i-feel-like-a-fraud-at-work',
  w: ['someone will realise:5','will realise:4','new nurse:3','new doctor:3','new teacher:3','youngest in:3','fraud at work:6','they think im good:5','they think i\'m good:5','oxford:3','cambridge:3','let me in:4','they let me in:5','mistake they:3','fraud:5','imposter:4','impostor:4','imposter syndrome:4','fake:2','faking it:4','faking:3','found out:1','get found out:4','be found out:4','they\'ll realise:4','theyll realise:4','they\'ll realize:4','they\'ll find out:4','theyll find out:4','don\'t deserve:3','dont deserve:3','don\'t belong:3','dont belong:3','not qualified:3','underqualified:3','under qualified:3','out of my depth:4','in over my head:3','luck:2','got lucky:4','just lucky:4','fluke:3','not as good as they think:4','not as smart as they think:4','hired by mistake:4','by mistake:2','everyone will see:3','winging it:3','wing it:2','no idea what i\'m doing:4','no idea what im doing:4','don\'t know what i\'m doing:4','dont know what im doing:4','pretending:3','impersonat:2','new role:2','new job:2','promotion:2','got promoted:3','first job:2','phd:2','deserve to be here:3','impostor syndrome:4','imposer:3','imposster:3','fraudulent:2']},
goodthings: { name: 'the good bits slipping away', ch: 9, page: 'why-do-good-days-disappear',
  w: ['nothing good:3','nothing good ever:4','nothing good happens:4','never anything good:3','good things:2','good day:2','good days disappear:4','forget the good:4','only remember the bad:4','only see the bad:4','focus on the bad:4','focus on the negative:4','negative:2','always negative:3','grateful:2','gratitude:3','ungrateful:3','can\'t enjoy:3','cant enjoy:3','enjoy anything:2','no joy:3','joy:1','happy moments:3','small things:2','little things:1','appreciate:2','for granted:3','take for granted:3','bad stuff sticks:4','bad sticks:3','bad outweighs:3','one bad thing:3','one comment:2','ruined the whole day:4','ruins the whole day:4','ruined my whole day:4','whole day ruined:4','good news:2','celebrate:2','savour:3','savor:3','blessings:2','silver lining:2','glass half:3','pessimis:3','gratefull:3','postive:2']},
lonely: { name: 'feeling alone', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['dont really have friends:5','don\'t really have friends:5','have any friends:5','have no friends:5','already has groups:4','already have groups:4','anyone to talk to:5','invited me:4','no one invited:5','nobody invited:5','akela:4','akeli:4','tanha:4','tanhai:4','koi baat nahi karta:5','koi nahi hai:4','koi nahi samajhta:5','text me first:5','texts me first:5','no one ever texts:4','no one ever text:4','start conversations:4','have to start:3','conversation with anyone:5','talked to anyone:5','spoken to anyone:5','nobody to see:5','no one to see:5','nobody to talk:5','no plans:3','weekends are the worst:4','sundays are:3','on my own again:4','alone again:4','all alone:4','no one around:4','nobody around:4','don\'t know anyone:4','dont know anyone:4','dont know a single person:5','don\'t know a single person:5','anyone will remember:4','no one will remember:4','nobody will remember:4','drifted off:4','drifted:3','messages me first:5','message me first:5','texts me first:5','always have to start:4','always the one to message:5','lonely:4','loneliness:4','lonley:4','lonly:4','alone:3','on my own:2','by myself:2','isolated:3','no friends:4','no one to talk to:4','nobody to talk to:4','noone to talk to:4','no one cares:3','nobody cares:3','noone cares:3','no one checks:3','nobody checks:3','no one texts:3','nobody texts:3','no one calls:3','left out:3','excluded:3','not invited:3','wasn\'t invited:3','wasnt invited:3','drifted apart:3','drifting apart:3','lost touch:4','lose touch:3','reach out:3','reaching out:3','text them:2','message them:2','haven\'t spoken:3','havent spoken:3','not spoken in:3','old friend:3','friendship:2','friendships:2','friends:1','miss my friends:4','miss them:2','miss having:2','disconnected:3','invisible:2','forgotten:2','nobody understands:3','no one understands:3','no support:3','no one to turn to:4','new city:2','moved away:2','homesick:3','awkward to text:4','feel awkward:2','too late to text:3','ask for help:2','asking for help:2','need someone:3','want someone to talk to:4','by my self:2','lonelyness:4']},
perfectionism: { name: 'needing it to be perfect', ch: 11, page: 'why-cant-i-finish-anything-perfectionism',
  w: ['rewritten:4','cover letter:2','redo everything:5','redo:3','editing this:3','for 6 hours:2','keep rewriting:5','rewriting:4','rewrote:3','for 2 hours:2','for hours:2','perfect:3','perfection:4','perfectionis:4','perfectionist:4','not perfect:3','has to be perfect:4','needs to be perfect:4','procrastinat:4','procastinat:4','procrastinate:4','putting it off:4','put it off:3','keep putting off:4','avoid:1','avoiding it:3','can\'t finish:4','cant finish:4','never finish:4','unfinished:4','half finished:3','half done:3','not done:2','to do list:3','to-do list:3','todo list:3','todo:2','too many tasks:3','so much to do:3','list of things:2','behind on:2','deadline:3','deadlines:3','due tomorrow:3','due date:2','not ready:2','start over:3','starting over:3','redo:2','redoing:3','rewrite:2','tweaking:3','polish:2','good enough:2','high standards:3','standards:2','details:1','every detail:3','every little detail:3','overprepare:3','over prepare:3','not started:3','haven\'t started:3','havent started:3','can\'t start:3','cant start:3','stuck on:2','blank page:3','project:1','essay:2','assignment:2','dissertation:2','report:1','presentation:1','portfolio:2','side project:3','perfecionist:4','procrastinaton:4','procrasinating:4']},
spotlight: { name: 'feeling watched', ch: 12, page: 'do-people-notice-my-mistakes',
  w: ['wrong name:5','called my teacher:4','said love you to:5','wrong group chat:5','wrong chat:5','to the wrong:4','sharminda:5','sharmindagi:5','log kya kahenge:5','log kya sochenge:5','sab ne dekha:5','waved at:4','waving at:3','voice shook:5','my voice shook:5','shaking voice:4','speech:3','my speech:4','gave a speech:4','awkward moment:4','said hi to:3','i embarrassed:4','replied all:5','meant for one person:3','in front of the whole:4','in front of everyone:4','whole class:3','laughed at the wrong:5','wrong moment:3','embarrass:3','embarass:3','embarras:3','humiliat:3','cringe:3','cringey:3','cringy:3','mortified:4','awkward:2','everyone saw:4','everyone noticed:4','everyone was looking:4','everyone was staring:4','staring at me:3','people noticed:3','people saw:3','what people think:4','what they think of me:4','what others think:4','what will people think:4','judge me:3','judging me:4','judged:3','laughing at me:4','laugh at me:3','talking about me:4','made a fool:4','fool of myself:4','said something stupid:4','said something weird:4','said the wrong thing:4','replay:3','replaying:4','keep replaying:4','play it back:3','going over it:3','going over and over:4','conversation:1','in the meeting:2','at the party:2','at dinner:2','tripped:2','stammer:2','stuttered:2','voice cracked:3','my face went red:3','blushed:2','went red:2','sent the wrong:3','typo:2','reply all:3','spelled:1','mispronounc:3','noticed my mistake:4','people remember:3','will remember:2','they hate me:3','everyone hates me:4','think i\'m weird:4','think im weird:4','think i\'m stupid:4','think im stupid:4','self conscious:4','self-conscious:4','selfconscious:4','spotlight:4','being watched:3','what i said:2','why did i say:4','shouldn\'t have said:4','shouldnt have said:4','overshared:3','overshare:3','embarrasing:3','embarassed:3']},
work: { name: 'work', ch: 8, page: 'why-do-i-feel-like-a-fraud-at-work',
  w: ['presentation:2','kal presentation:4','kal interview:4','dreading monday:4','interview:2','naukri:4','nokri:4','daftar:3','first day:4','new job tomorrow:5','starting a new job:5','start my new job:5','payroll:4','giving my projects:4','my projects:3','to my team:3','my team:2','work:2','interview tomorrow:4','an interview:3','job:2','boss:3','manager:3','my manager:3','line manager:3','colleague:3','coworker:3','co-worker:3','co worker:3','team:1','office:2','meeting:2','meetings:2','email:1','emails:2','inbox:2','client:2','clients:2','shift:2','shifts:2','workload:3','overtime:3','appraisal:3','performance review:3','review at work:3','probation:3','pip:2','hr:2','redundancies:2','career:2','promotion:2','raise:1','pay rise:2','salary:1','deadline at work:3','project at work:2','presentation at work:3','monday:2','sunday night:2','sunday scaries:3','back to work:3','hate my job:4','quit my job:3','quit:2','resign:3','interview:2','job interview:3','job hunt:3','job search:3','applications:2','cv:2','workplace:3','toxic job:3','micromanag:3','zoom:1','teams call:2','slack:1','shop floor:2','customers:2','nhs shift:2','night shift:3','at work:3','work tomorrow:3','wrok:2','wokr:2']},
money: { name: 'money', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['paise:4','paisa:4','paison:4','qarz:5','qarza:5','kiraya:4','tankhwah:4','salary nahi:4','parking fine:4','cannot pay:4','can\'t pay:4','cant pay:4','lent:3','lent my:4','paying it back:4','pay me back:4','paid me back:4','borrowed:3','a fine:2','overdue:3','fees:2','money:3','cash:2','skint:3','broke:2','bills:3','bill:2','rent:3','mortgage:3','debt:3','debts:3','in debt:3','overdraft:3','overdrawn:3','loan:3','loans:3','credit card:3','credit score:3','payday:3','pay day:2','paycheck:3','salary:2','wages:2','afford:3','can\'t afford:4','cant afford:4','expensive:2','cost of living:3','prices:1','savings:3','no savings:3','budget:3','spending:2','spent too much:3','overspent:3','bank:2','bank account:3','balance:1','energy bill:3','council tax:3','student loan:3','finances:3','financial:3','financially:3','money worries:4','pay back:2','owe:3','owing:3','repay:2','bailiff:3','klarna:3','buy now pay later:3','bnpl:3','pension:2','tax return:3','hmrc:3','struggling to pay:4','behind on rent:4','behind on bills:4','tight this month:3','money is tight:4','moeny:3','mony:3']},
health: { name: 'health', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['feel ill:3','feeling ill:3','my back:3','back pain:4','for weeks:2','aches:3','been hurting:3','my knee:3','my stomach:3','stomach:2','migraine:4','chest pains:4','my chest:3','my head hurts:4','more tests:4','tests on my:4','thyroid:4','blood:2','smear:4','flutter:4','fluttery:4','heart keeps:3','my heart:2','health :3','healthy:1','illness:3','sick:1','poorly:2','pain:2','ache:2','aching:2','headache:3','chest pain:3','heart:1','lump:3','symptom:3','symptoms:3','googled my symptoms:4','googling symptoms:4','dr google:4','cancer:3','tumour:3','tumor:3','disease:3','diagnos:3','test results:4','blood test:3','scan:2','biopsy:3','gp:3','doctor:3','doctors:3','hospital:3','appointment:2','a&e:3','nhs:2','surgery:2','operation:3','medication:2','meds:2','pills:1','health anxiety:4','hypochondri:4','dying:2','something wrong with me:3','something is wrong with my body:4','my body:2','weight:2','sick note:2','covid:3','flu:2','infection:3','rash:3','mole:4','dizzy:3','palpitation:3','breathless:3','short of breath:3','tingling:3','numbness:3','pregnan:2','miscarri:2','my mum is ill:3','my dad is ill:3','sick relative:3','helth:3','docter:3']},
relationships: { name: 'relationships', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['ex texted:5','my ex texted:5','ex messaged:5','my ex messaged:5','i like someone:5','like someone but:4','dont know i exist:4','don\'t know i exist:4','huge fight:4','big fight:4','fight about:3','does he love:4','does she love:4','pyar:3','mohabbat:3','shohar:4','biwi:4','mangetar:4','i love you:4','love you first:5','say it back:4','didn\'t say it back:5','didnt say it back:5','my wife says:4','my husband says:4','says i never:3','into him:4','into her:4','into me:3','she went quiet:4','he went quiet:4','suddenly went quiet:4','gone quiet on me:4','dates with:3','been seeing:3','this girl:3','this guy:3','on the sofa:3','boyfriend:3','girlfriend:3','bf:2','gf:2','partner:3','husband:3','wife:3','spouse:3','fiance:3','fiancé:3','relationship:3','relationships:3','dating:3','date:1','first date:3','tinder:3','hinge:3','bumble:3','dating app:3','crush:3','situationship:4','talking stage:3','texting me:2','texted me:2','argument:3','argue:3','arguing:3','row with:3','had a row:3','fight with:3','fighting:2','fell out:3','falling out:3','trust issues:3','jealousy:2','cheat:3','cheating:1','cheated:1','affair:3','love me:3','loves me:3','in love:3','fall out of love:4','does he like me:4','does she like me:4','he doesn\'t care:3','she doesn\'t care:3','mixed signals:3','attachment:3','clingy:3','needy:3','commitment:3','marriage:3','divorce:3','separated:2','my other half:3','soulmate:2','long distance:3','text back:3','texts back:3','replied late:3','seen my story:3','he said:1','she said:1','relationshp:3','realtionship:3','boyfreind:3','girlfreind:3']},
exams: { name: 'exams', ch: 11, page: 'why-cant-i-finish-anything-perfectionism',
  w: ['viva:5','driving test:4','my mock:4','failed my mock:5','imtihan:4','imtehan:4','parhai:4','padhai:4','paper kal:4','paper hai:4','maths:3','physics:3','chemistry:3','biology:3','in my class:3','my dissertation:4','my thesis:4','exam:4','exams:4','test:2','tests:2','test tomorrow:4','gcse:4','gcses:4','a level:4','a-level:4','a levels:4','alevel:4','mock:3','mocks:3','finals:4','final exam:4','revision:4','revise:4','revising:4','studying:3','study:2','grades:4','grade:3','results day:4','results:2','marks:3','mark scheme:3','coursework:4','uni:2','university:2','college:2','school:2','sixth form:3','lecture:2','lectures:2','teacher:2','tutor:2','professor:2','sat:2','sats:3','ucas:4','offer from:2','matric:3','fsc:3','mdcat:4','ecat:4','css exam:4','board exam:4','entry test:4','driving test:4','theory test:4','resit:4','retake:4','fail my exam:4','failing my exams:4','going to fail:3','gonna fail:3','didn\'t revise:4','not revised:4','haven\'t revised:4','blank in the exam:4','mind went blank:4','exma:4','examz:4','revison:4','reveision:4']},
family: { name: 'family', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['ghar wale:4','gharwale:4','walidain:4','shaadi:3','sasural:4','saas:3','ammi abbu:4','eid:3','questions about marriage:4','when are you getting married:5','aunties:3','family gathering:4','my brother and i:4','my sister and i:4','me and my brother:4','me and my sister:4','family:3','my mum:3','my mom:3','my mother:3','my dad:3','my father:3','mum:2','mom:2','dad:2','parents:3','my parents:3','in-laws:3','in laws:3','mother in law:3','sister:3','brother:3','siblings:3','sibling:3','my kids:3','my children:3','my son:3','my daughter:3','my child:3','my baby:3','toddler:3','teenager:2','grandma:3','grandmother:3','grandad:3','grandfather:3','nan:2','nani:3','dadi:3','ammi:3','abbu:3','auntie:2','aunty:2','uncle:2','cousin:2','cousins:2','relatives:3','rishta:3','arranged marriage:3','expectations:2','disappoint my parents:4','let my parents down:4','proud of me:3','home:1','at home:2','household:2','family drama:4','family argument:4','family pressure:4','pressure from family:4','strict parents:4','overbearing:3','caring for:3','carer:3','parenting:3','mum guilt:4','mom guilt:4','bad mum:4','bad mom:4','bad parent:4','famly:3','parnets:3','faimly:3']},
sleep: { name: 'sleep', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['up at 4:4','up at 3:4','up at 2:4','every single night:3','fall back asleep:5','fall back to sleep:5','asleep:3','wakes up:3','wake up every:4','neend:4','neend nahi:5','so nahi pa:5','sone nahi:4','raat bhar:3','jaag raha:4','jaag rahi:4','so nahi sakta:5','so nahi sakti:5','close my eyes:4','lying here:4','laying here:4','lying in bed:4','laying in bed:4','still awake:4','half 1:3','half 2:3','half 3:3','half 4:3','ceiling:3','since 11:2','since midnight:3','head hits the pillow:5','pillow:3','lights off:3','lights go off:3','sleep:3','can\'t sleep:4','cant sleep:4','cannot sleep:4','not sleeping:4','not slept:4','haven\'t slept:4','havent slept:4','no sleep:4','insomnia:4','insomniac:4','awake:3','wide awake:4','lying awake:4','laying awake:4','up all night:4','still up:3','3am:4','3 am:4','2am:4','2 am:4','4am:4','4 am:4','midnight:3','middle of the night:4','wake up at night:4','keep waking:4','waking up:3','tired:2','so tired:3','exhausted:2','knackered:3','bed:2','bedtime:3','in bed:3','before bed:3','fall asleep:4','falling asleep:4','stay asleep:4','nightmare:3','nightmares:3','bad dreams:3','dream:2','toss and turn:4','tossing and turning:4','melatonin:3','sleeping pills:2','late night:3','night time:3','nighttime:3','at night:3','tonight:1','alarm:2','early start:3','slepe:3','sleeep:3','insomina:4','cnt sleep:4']},
future: { name: 'the future', ch: 2, page: 'cant-stop-worrying-at-night',
  w: ['alone forever:5','be alone forever:5','mustaqbil:5','aage kya hoga:5','with my life:4','what i want to do:4','no idea what i want:5','end up with nothing:5','no job no partner:4','future:3','my future:4','the future:3','what will happen:3','what\'s going to happen:3','whats going to happen:3','where my life is going:4','where is my life going:4','direction:2','no direction:3','purpose:2','what to do with my life:4','what am i doing with my life:4','life plan:3','plans:1','five years:3','5 years:3','ten years:3','10 years:3','end up alone:4','die alone:3','never find:3','never get married:3','never have kids:3','too old:3','getting older:3','ageing:3','aging:3','turning 30:4','turning 40:4','30th birthday:3','quarter life:4','midlife:3','mid-life:3','uncertain:3','uncertainty:3','unknown:2','don\'t know where:2','graduat:2','after uni:3','after graduation:3','career path:3','climate:2','the world:2','the news:2','war:2','economy:2','recession:3','ai taking:2','jobs taken:2','retire:2','retirement:2','settle down:3','moving abroad:2','visa:2','immigration:2','futre:3','furture:3']},
social: { name: 'other people', ch: 12, page: 'do-people-notice-my-mistakes',
  w: ['have to give a speech:5','give a speech:4','speech at:3','sits with me:5','no one sits:5','eat alone:4','at lunch:2','work party:5','office party:5','christmas party:4','what to say to people:5','i just freeze:4','freeze:2','plans without me:5','without me:3','party:2','parties:2','social:2','socialis:3','socializ:3','social anxiety:4','socially awkward:4','small talk:4','group chat:3','groupchat:3','the group:2','friends group:3','friend group:3','friendship group:3','hang out:2','hanging out:2','meet up:2','meetup:2','go out:2','going out:2','night out:3','pub:2','event:2','wedding:2','gathering:3','gatherings:3','introvert:3','shy:3','new people:3','meeting people:3','make friends:3','making friends:3','fit in:4','don\'t fit in:4','dont fit in:4','people don\'t like me:4','people dont like me:4','nobody likes me:4','no one likes me:4','noone likes me:4','do they like me:4','like me:2','people think:2','said hello:2','talk to people:3','talking to people:3','strangers:2','crowd:2','crowds:2','phone call:2','calling people:3','answering the phone:3','left out of:3','third wheel:3','popular:2','unpopular:3','cool kids:2','sociable:2','unsociable:2','scoial:2','socail:2']},
regret: { name: 'putting things right', ch: 5, page: 'coping-with-rejection-and-setbacks',
  w: ['told her secret:5','told his secret:5','told my friend\'s secret:5','told my friends secret:5','i betrayed:5','spilled:3','said something racist:5','said something offensive:5','said things i didnt mean:5','said things i didn\'t mean:5','things i didn\'t mean:4','things i didnt mean:4','yelled at:4','shouted at my:4','screamed at:4','was rude to:4','i was horrible to:5','i was mean to:5','i ghosted:5','ghosted my friend:5','want to fix it:5','make it up to:5','i let her down:4','i let him down:4','i hurt her:4','i hurt him:4','i hurt my:4','what have i done:5','in a rage:3','lost my temper:4','bad decision:4','bad decisions:4','bad choice:4','bad choices:4','stupid decision:4','messed up:3','messed things up:4','messed it up:4','screwed up:3','screwed it up:4','screwed things up:4','undo:4','make it right:5','make things right:5','put it right:5','put things right:5','set things right:5','fix it:3','fix this:3','fix things:4','take it back:4','take back what i said:5','regret:4','regrets:4','regretting:4','wish i hadn\'t:4','wish i hadnt:4','wish i could go back:5','go back in time:4','turn back time:4','apologise:3','apologize:3','apology:3','say sorry:3','said sorry:2','how do i fix:4','repair:3','damage:2','hurt them:3','hurt her feelings:4','hurt his feelings:4','hurt my friend:4','made a mistake:3','made mistakes:3','my mistake:3','big mistake:4','huge mistake:4','biggest mistake:4','can\'t undo:5','cant undo:5','ruined everything:3','blew up at:4','snapped at:4','shouted at:3','said something i regret:5','rejret:3','regreat:3']},
deceived: { name: 'being lied to', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['secret instagram:5','secret account:5','secret phone:5','wasnt who they said:5','wasn\'t who they said:5','wasnt who he said:5','wasnt who she said:5','has a wife:5','has a husband:5','has a girlfriend:4','has a boyfriend:4','told me he was single:5','told me she was single:5','said he was single:5','said she was single:5','said she was at:3','said he was at:3','out with her ex:4','out with his ex:4','asked me for money:5','asked for money:4','all fake:5','was fake:4','it was fake:4','wasnt real:3','wasn\'t real:3','not even real:4','is married:4','he\'s married:4','hes married:4','apparently married:5','secretly married:5','everyone knew:3','everyone knew except me:5','lying to me:5','lied to me:5','been lying to:5','been lying about:5','lies to me:5','lying about:4','lied about:4','lies:2','lied:3','lying:1','liar:4','fake:2','catfish:5','catfished:5','catfishing:5','not who she said:5','not who he said:5','not who they said:5','about who she is:5','about who he is:5','about who they are:5','who she really is:4','who he really is:4','who they really are:4','fake profile:5','fake account:5','fake photos:5','fake pictures:5','someone else\'s photos:5','cheated on me:5','betray:5','used me:5','played me:5','two faced:4','two-faced:4','scam:3','scammed:4','manipulat:4','gaslight:4','deceiv:5','deception:5','dishonest:4','behind my back:5','not honest:4','wasn\'t honest:4','wasnt honest:4','hasn\'t been honest:5','hasnt been honest:5','secret:2','hiding something:4','hid it:3','trust her again:4','trust him again:4','trust them again:4','can\'t trust:4','cant trust:4','lyin:3','lyed:3']},
friendrift: { name: 'a friendship that feels off', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['annoyed with me:4','friends are annoyed:5','fell out over:5','me and my friend fell out:5','hasn\'t spoken to me:5','hasnt spoken to me:5','not speaking to me:4','isn\'t speaking to me:4','isnt speaking to me:4','stopped talking to me:5','stopped replying:4','fell out with:4','falling out:4','upset her:4','upset him:4','upset them:4','i upset:4','friend is mad at me:5','mad at me:4','cold with me:4','best friend hasn:4','friend hasn:3','friend is ignoring:5','ignoring me:4','friendship is over:5','lost a friend:4']},
home: { name: 'things at home', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['my dad drinks:7','my mum drinks:7','my mom drinks:7','my stepdad drinks:7','argue every night:5','arguing every night:5','argue all the time:4','fight every night:5','fighting every night:5','scream at each other:5','screaming at each other:5','parents scream:5','drinks and shouts:6','my dad drinks:5','my mum drinks:5','my mom drinks:5','he drinks:3','she drinks:3','drunk again:4','gets drunk:4','shouts at night:4','shouts at me:4','screams at me:4','yells at me:4','throws things:5','smashes things:5','scared of my dad:6','scared of my mum:6','scared of my mom:6','scared of my stepdad:6','scared to go home:6','dont want to go home:5','don\'t want to go home:5','violent:4','my stepdad:3','parents fighting:4','parents screaming:5','hear them fighting:5']},
general: { name: 'a heavy night', ch: 0, page: '',
  w: ['stressed:3','stress:2','stressful:3','overwhelmed:4','overwhelm:4','too much:3','everything is too much:5','falling apart:4','a mess:3','my life is a mess:5','rough night:4','rough day:4','bad night:4','hard day:3','tough day:3','struggling:3','cant cope:4','can\'t cope:4','cannot cope:4','bored:3','feel off:4','feeling off:4','feel weird:3','not okay:4','not ok:4','not fine:4','lowkey stressed:4','so done:3','done with everything:4','fed up with everything:4']},
grief: { name: 'grief', ch: 7, page: 'why-does-a-small-thing-make-me-cry',
  w: ['miss my grandad:4','miss my nan:4','miss my grandma:4','miss my grandmother:4','miss my grandfather:4','miss my nani:4','dad passed:5','mum passed:5','mom passed:5','nan passed:5','nani passed:5','grandad passed:5','grandma passed:5','brother passed:5','sister passed:5','friend passed:4','anniversary:3','a year since:3','put down:3','put to sleep:3','rest in peace:4','died:4','passed away:5','passed on:3','funeral:3','grief:5','grieving:5','griev:4','bereave:5','lost my mum:5','lost my mom:5','lost my dad:5','lost my nan:5','lost my grandma:5','lost my grandad:5','lost my friend:4','since she died:5','since he died:5','death:3','miss her so much:4','miss him so much:4']},
caring: { name: 'someone you love being unwell', ch: 10, page: 'reaching-out-when-it-feels-awkward',
  w: ['caring for:3','looking after my:3','in hospital:2','visiting hours:3','intensive care:4','icu:3','chemo:3','dementia:3','alzheimer:3','palliative:4','hospice:4','terminal:3','had a stroke:3','heart attack:2','their health:3','his health:3','her health:3']}
};

/* Someone else being ill outranks the person's own body and their sleep. */
var OTHERS_ILL = /\b(my|our) (mum|mom|mother|dad|father|parents?|nan|nani|nana|dadi|gran|granny|grandma|grandad|grandpa|grandmother|grandfather|husband|wife|partner|boyfriend|girlfriend|son|daughter|little girl|little boy|kids?|child|baby|brother|sister|friend|best friend|aunt|auntie|aunty|uncle|cousin|dog|cat|ammi|abbu)('s|s)? .{0,50}?\b(ill|sick|depressed|struggling|poorly|unwell|in hospital|hospital|cancer|dying|diagnos\w*|surgery|operation|stroke|heart attack|dementia|chemo|tumou?r|operation|temperature|fever|fell(?! out)|had a fall|collapsed|a and e|a&e|ambulance|not well|isn'?t well)\b/;

/* What the box says. Contractions, short, varied shapes; every reply ends with one question. */
var VOICE = {
comparison: { b: 'And comparing yourself to everyone else makes all of it heavier.', r: [
  'You\'re holding your tired, messy inside up against everyone else\'s outside. That\'s never a fair fight. What would their whole day look like next to yours, not just the photo?',
  'Honestly, most people who look sorted are lying awake wondering the same about someone else. Does it help to know they\'re probably doing it too?',
  'Whose life are you holding yours up against tonight?',
  'Feeds are everyone\'s best bit of the week, all at once. Nobody\'s winning that hard in real life. Could the phone go in another room for tonight?',
  'Being somewhere different isn\'t the same as being behind. There\'s no shared timetable, even if it feels like there is at 1am. What\'s one thing in your own life you wouldn\'t swap?',
  'The book has a line for this: just make the comparison fair. Their good day against your good day. What does your good day look like?'],
  f: ['It stings, doesn\'t it, especially when it\'s someone close. What is it about their life that you actually want?', 'Mm. When did the comparing start feeling this loud?', 'If a friend felt this way about their own life, what would you tell them?'] },
worry: { b: 'And no wonder your mind\'s running ahead of you.', r: [
  'Your mind\'s doing its job, just at the wrong hour. It rings the same alarm for burnt toast as for a fire. Out of ten, how big is this worry really?',
  'Worrying feels like effort, so it feels like you\'re handling it. Mostly it\'s just another lap of the same loop. Is there one small thing you could actually do about it tomorrow?',
  'Try saying the fear, then saying what you actually know. They\'re often two quite different sentences. What do you know for sure right now?',
  'Everything\'s bigger at night. The same thought at ten in the morning is usually smaller and more ordinary. Could you write it down and let the morning look at it first?',
  'What\'s the worst bit of it, the part your mind keeps going back to?',
  'What would you say to a friend lying awake with this exact thought?'],
  f: ['That loop is exhausting. What\'s the thought it keeps landing on?', 'Mm. Has this kind of worry come true before, or does it mostly fizzle out?', 'Okay. Is any of it something you can act on, or is it waiting?'] },
indecision: { b: 'And there\'s a decision tangled up in this too.', r: [
  'When you ask everyone, your own view gets buried under theirs. If a friend brought you this exact choice, what would you tell them?',
  'Which option gives you a tiny lift when you picture it?',
  'Going round it again at night won\'t add new facts, just tiredness. What\'s the one bit of information you\'re actually missing?',
  'You might already know the answer and be waiting for permission. If you had to choose by lunchtime tomorrow, which would it be?',
  'Most choices like this aren\'t right versus wrong, just two decent options. What would good enough look like here?'],
  f: ['Mm, that\'s the tricky bit. Which way are you leaning, even slightly?', 'Okay. If nobody else\'s opinion counted, which way would you go?', 'What would you regret more in a year, trying or not trying?'] },
grey: { b: 'And on a grey day like this, everything else looks heavier.', r: [
  'Grey days pick out the bad bits and leave the rest in the dark. Was there one moment today, however small, that wasn\'t grey?',
  'That sounds like a heavy, flat sort of day. You don\'t have to fix the whole mood tonight. What\'s one kind thing you could do for yourself before bed?',
  'Feeling flat isn\'t a verdict on your life. Often it means you\'re tired or you\'ve carried a lot. When did you last have something that was just for you?',
  'How long has it felt like this?',
  'Low days happen to everyone, and they do pass, even when it doesn\'t feel like it. Has a day like this passed before for you?',
  'When everything\'s heavy, the smallest step still counts. A glass of water and the lamp off is a perfectly good evening. What\'s the smallest thing that might help right now?'],
  f: ['That\'s really hard. Is it more tired flat or sad flat, would you say?', 'Mm. Is there anyone who\'d want to know you\'re having a rough time?', 'Thanks for saying that. What usually helps, even a tiny bit, on days like this?'] },
setback: { b: 'And there\'s a real loss in this too, which deserves some care.', r: [
  'Oh, that hurts. Right now it probably feels like you\'ll feel this way for months, but these feelings usually fade faster than we expect. How do you think you\'ll see it in a month?',
  'A no is a no to one thing, on one day. It\'s not a verdict on all of you. Which part is the actual loss, and which part is the story about you?',
  'It hurts because it mattered. That\'s not weakness, it\'s proof you were really trying. What did it show you about what you want?',
  'Checking the feeling again and again, like pressing a bruise, keeps it sore. Could you leave it alone just for tonight?',
  'I\'m sorry. That\'s still really raw. How are you doing with it tonight?',
  'Almost everyone you admire has a pile of rejections you never saw. Who could you tell tomorrow who\'d be kind about it?'],
  f: ['That makes complete sense. What\'s the part that stings most right now?', 'Give yourself a bit of time with it. What would be kind to yourself tomorrow?', 'I\'m sorry. How are you doing with it tonight, honestly?'] },
selfcritic: { b: 'And listen to how harshly you\'re talking to yourself about it.', r: [
  'You\'d never talk to a friend the way you\'re talking to yourself right now. What would you say if a friend told you this?',
  'Try saying it again with your own name instead of I. How does it sound then?',
  'A mistake is something you did, not something you are. Those two get tangled at night. What\'s left of the mistake once you take you out of it?',
  'Being kinder to yourself doesn\'t make you lazy. People who go easier on themselves usually try again sooner. What\'s one gentler sentence you could say to yourself?',
  'Whose voice does that harsh line sound like?'],
  f: ['That voice is loud, but it\'s not the most accurate one you\'ve got. What would someone who loves you say instead?', 'That\'s a lot of blame for one person to carry. How much of it is really yours?', 'Mm. Would you say this to a friend who told you the same thing?'] },
crying: { b: 'And if it brings tears, that\'s allowed.', r: [
  'Crying over something small is often the body letting out something big. What\'s been filling the cup lately?',
  'Tears aren\'t a failure to cope. They\'re one of the ways people cope. Is there somewhere you can let them come without hurrying?',
  'Being moved easily isn\'t a flaw. It usually means you notice what other people walk past. What did the small thing remind you of?',
  'You don\'t have to explain the tears to anyone tonight, not even yourself. What would help you feel looked after right now?',
  'That sounds like a hard day. You don\'t owe anyone a reason for crying. Has a lot been piling up lately?'],
  f: ['That\'s okay. A cry often helps more when someone\'s kind about it, and that can be you. How are you feeling now?', 'Mm. Has it been building for a while?', 'Thanks for telling me. Is there something that would help you feel looked after tonight?'] },
imposter: { b: 'And that fear of being found out is far more common than people admit.', r: [
  'Feeling like a fraud is really common among people who are doing fine. Actual frauds don\'t lose sleep over it. What evidence do you have that you can do this?',
  'Luck might get you through the door once. It doesn\'t keep you there week after week. What have you done this month that wasn\'t luck?',
  'Almost everyone in a new role is working it out as they go. You\'re just seeing your own learning from the inside. Who could you ask one honest question tomorrow?',
  'What do you think would really happen if someone saw you didn\'t know something?',
  'Not knowing everything is part of the job, not proof you shouldn\'t have it. What do you know now that you didn\'t a year ago?'],
  f: ['Has anyone actually said you\'re not up to it, or is it the voice in your head?', 'Okay. What would you tell a new colleague who felt exactly like this?', 'Which bit of it do you quietly know you\'re good at?'] },
goodthings: { b: 'And the good bits of today were probably there too, just quieter.', r: [
  'Bad moments stick harder than good ones; that\'s just how minds are built. What were three small good things today, however tiny?',
  'One unkind comment can drown out ten kind ones by bedtime. What\'s one kind thing someone said or did today?',
  'Good things tend to be quiet: a warm drink, a joke, a bus that came on time. What quiet good thing happened today?',
  'What went fine today, even if it wasn\'t special?',
  'Sharing a good moment helps it last. Who could you tell about something good tomorrow?'],
  f: ['Even that counts. Could you hold on to it for the morning?', 'That\'s okay, some days are thin on good bits. What\'s one thing you\'re looking forward to, even slightly?', 'Mm. What would make tomorrow a bit kinder?'] },
lonely: { b: 'And you don\'t have to carry this on your own.', r: [
  'Feeling alone at night is really common, and it always feels bigger in the dark. Who\'d be glad to hear from you, even if it\'s been a while?',
  'Reaching out feels awkward, but people usually welcome a message far more than we expect. Who\'s one person you could text tomorrow?',
  'A message doesn\'t have to explain the gap. "Saw this and thought of you" is plenty. What could your first line say?',
  'That sounds really lonely. How long have you been feeling this way?',
  'Loneliness is one of the heaviest feelings to carry at night, and it\'s far more common than it looks. When did you last feel properly close to someone?',
  'Connection can start tiny: a chat with a neighbour, a reply in a group chat. What\'s one small way you could be around people this week?'],
  f: ['I\'m glad you said it here. Is there anyone you used to be close to that you miss?', 'That sounds lonely. What would a good, ordinary bit of company look like for you?', 'Mm. Who\'s someone who\'d reply if you messaged first?'] },
perfectionism: { b: 'And it sounds like the job keeps growing every time you get close.', r: [
  'Each time you get close, the job grows. What would done, not perfect, look like?',
  'Putting it off is usually about the feeling around the task, not laziness. What\'s a first step so small it\'s almost silly?',
  'An unfinished thing takes up room in your head at night. What\'s the very next step, in one line?',
  'Which part could you let be good enough?',
  'High standards aren\'t the problem; it\'s when nothing ever meets them. What would you need to see to call it finished?'],
  f: ['Okay. Could the next step go on tomorrow\'s list, so tonight can be for rest?', 'Who\'s actually going to notice the bits you\'re worried about?', 'Mm. What would good enough look like for this one?'] },
spotlight: { b: 'And far fewer people noticed than it feels like.', r: [
  'The line to remember: fewer people are watching than you think. Do you remember the small slips other people made that day?',
  'Replaying it won\'t change how it went, it just makes it bigger each time. If someone else had done this, how long would you think about it?',
  'People judge us much more kindly than we judge ourselves. What\'s the kindest likely thing someone thought?',
  'Oof, that cringe feeling at night is the worst. In daylight it shrinks to its real size. Could you let this one wait until morning?',
  'A little awkwardness makes people seem more human, not less. What would you say if a friend told you they did this?',
  'Is there anything that actually needs fixing, or is it just the replay?'],
  f: ['That replay is horrible. Do you think anyone else has thought about it since?', 'Mm. How much will this matter in a week?', 'Okay. Is there anything that actually needs doing, or can it be let go?'] },
work: { b: 'And work has a way of following you home.', r: [
  'Work has a way of following you home at night. What\'s the part of it that\'s loudest right now?',
  'Work worries love the hours when you can\'t do anything about them. What\'s the one work thing you\'d most like off your mind tonight?',
  'Most things that feel urgent at night look smaller from a desk at nine. What\'s the first thing you could do about it in the morning?',
  'One awkward moment at work is rarely what people remember about you. How do you usually come across on an ordinary day?',
  'Your job\'s part of your life, not all of it. What could you do tonight that\'s got nothing to do with work?',
  'When you picture walking in tomorrow, what\'s the bit you\'re dreading?'],
  f: ['That sounds like a lot. What\'s the hardest part of it for you?', 'Mm. How long has work felt like this?', 'Okay. What would make tomorrow at work even slightly easier?'] },
money: { b: 'And money worries are louder at night.', r: [
  'Money worries feel endless at night because the numbers just go round. In daylight, on paper, they have edges. Could you write the real numbers down tomorrow?',
  'You\'re far from alone with this; it\'s one of the most common things people lie awake over. Which bill or payment is worrying you most?',
  'You don\'t have to fix the whole picture tonight. What\'s one small step for tomorrow, like one call or one look at the balance?',
  'Money trouble is about a situation, not your worth. Who could you talk it through with, even just to say it out loud?',
  'Free debt advice services exist for exactly this, and calling one is sensible, not a failure. Could looking one up go on tomorrow\'s list?'],
  f: ['That sounds really stressful. When\'s the next payment actually due?', 'Okay. Is there anything you could pause or move, even for a month?', 'Mm. Does anyone know you\'re dealing with this?'] },
health: { b: 'And worries about your body are always sharper in the dark.', r: [
  'Health worries grow fast at night, especially after searching symptoms. Searches show the rarest, worst answers first. Could the search wait, and a call to your GP go on tomorrow\'s list?',
  'Your body\'s worth taking seriously, and the place for that is a doctor in daylight, not your head at midnight. Could you book an appointment in the morning?',
  'That sounds scary. How long has it been bothering you?',
  'You can take a symptom seriously and still let tonight be for sleep. What would help you rest, knowing it\'s on tomorrow\'s list?'],
  f: ['That sounds worrying. Has a doctor seen it yet, or is that still to come?', 'Mm. Is anyone around who could go with you, or check in on you?', 'What\'s the scariest thought about it, the one you keep coming back to?'] },
friendrift: { b: 'And a friendship that feels off sits heavy at night.', r: [
  'A month of silence from someone close is really unsettling, especially when you don\'t know why. What was the last proper conversation you had?',
  'Silence from a friend makes your mind fill in the worst reasons. Often the real one is smaller, or not about you at all. Have you been able to ask them?',
  'That kind of distance hurts. A short, honest message can open the door: "I miss you. Have I upset you?" Would something like that feel okay to send?'],
  f: ['If you did upset them, saying so plainly usually goes a long way. What do you think it might have been?', 'Okay. What would you want them to know, if they read one message from you?', 'Mm. Is there a chance something\'s going on for them that isn\'t about you?'] },
home: { b: 'And home not feeling safe makes everything harder.', r: [
  'That sounds really frightening, and you shouldn\'t have to feel like this at home. Is there an adult you trust, like a teacher, relative or a friend\'s parent, you could tell?',
  'Thank you for telling me. Nobody should have to lie awake listening for shouting. If you\'re under 19 in the UK, Childline is free on 0800 1111, any time. Are you safe right now?',
  'Hearing that night after night is frightening, and none of it is your fault. Is there somewhere you can go, or someone you can be with, when it gets bad?'],
  f: ['Okay. If it ever feels dangerous, call 999 straight away. Is there someone you could talk to tomorrow?', 'Does anyone else know what it\'s like at home?', 'You\'re not overreacting. What usually helps you get through nights like this?'] },
general: { b: 'And it sounds like a heavy night on top of it.', r: [
  'That sounds like a lot to be carrying. What\'s weighing on you most tonight?',
  'I\'m sorry it\'s that kind of night. If you had to name the biggest thing, what would it be?',
  'When everything piles up, it\'s hard to know where to start. What\'s the one thing at the top of the pile?',
  'That sounds exhausting. Is it one big thing, or lots of small ones adding up?'],
  f: ['Okay. Which bit feels heaviest right now?', 'Mm. When did it start feeling like this?', 'What would help, even a little, tonight?'] },
grief: { b: 'And grief has its own timetable, which is fine.', r: [
  'I\'m so sorry. Grief doesn\'t come in a tidy order, and nights can be when it\'s loudest. How are you holding up tonight?',
  'There\'s no right way to do this, whether it\'s your own loss or you\'re there for someone else. Is this your loss, or someone close to you who\'s grieving?',
  'When someone\'s grieving, being there usually matters more than finding the right words. Could you send a short message just saying you\'re thinking of them?',
  'I\'m sorry. That\'s a heavy thing to carry. Who\'s around you that you can lean on this week?',
  'I\'m so sorry. Tears, numbness, even laughing at odd moments are all part of it. What would help you get through tomorrow?'],
  f: ['Mm. Would it help to say a bit about them?', 'Mm. Grief doesn\'t keep to a timetable. How is it feeling tonight?', 'Okay. Is there something small you could do tomorrow that they\'d have liked?'] },
caring: { b: 'And worrying about someone you love on top of it all is a lot.', r: [
  'Oh, that\'s a lot to carry. Worrying about someone you love is its own kind of tired. How are they doing tonight?',
  'Of course you can\'t switch off. When someone you love is ill, your mind keeps one ear open all night. Who\'s looking after you while you look after them?',
  'That sounds really hard. Is there anything you can actually do for them tonight, or is it a waiting sort of night?',
  'Caring this much shows how much they matter to you. What\'s the hardest part right now?',
  'You don\'t have to be strong all the time for them. Who could you lean on a bit this week?'],
  f: ['That\'s a lot. Have you had a chance to eat or rest yourself today?', 'Mm. What\'s the hardest part of it right now?', 'Mm. Is there someone else who can share some of this with you?'] },
relationships: { b: 'And the people closest to us can keep us up the longest.', r: [
  'At night your mind fills the silence with the worst reading. What would you most like to ask them, if you could ask it simply?',
  'That\'s hard to hear from someone you love. What did they actually say?',
  'Mm. How are you feeling about it tonight?',
  'How someone treats you over time says more than one evening. Overall, do you feel safe and cared for with them?',
  'Wanting to be loved and chosen is one of the most ordinary feelings there is. What do you need from them that you haven\'t said yet?',
  'How long has it felt like this between you?'],
  f: ['That sounds painful. Have you been able to talk to them about it?', 'Okay. What would a good outcome look like for you?', 'Mm. Is this new, or has it been building?'] },
exams: { b: 'And there\'s exam pressure in the mix too.', r: [
  'An exam measures how one paper went on one day. It doesn\'t measure you. What\'s one thing you do know well for this?',
  'Revising in a panic at midnight rarely sticks; sleep is when your brain files things away. Could you stop now and pick one topic to start with in the morning?',
  'Almost everyone feels underprepared the night before. How have you done before when you felt like this?',
  'If it doesn\'t go to plan, there\'s nearly always another route: resits, other courses, other ways in. What would plan B look like, just so it exists?',
  'What\'s the subject that\'s worrying you most?'],
  f: ['Okay. How much time have you actually got?', 'What\'s the smallest piece you could do tomorrow?', 'Mm. Is there someone you could revise with, or ask for help?'] },
family: { b: 'And family stuff presses on the oldest buttons we\'ve got.', r: [
  'Family worries reach the oldest parts of us, which is why they feel so big at night. You\'re allowed to love people and still find them hard. What part of this hurts most?',
  'You can\'t fix every family problem at midnight, and some of it isn\'t yours to fix. Which part is actually yours?',
  'Family stuff gets under the skin like nothing else. What happened?',
  'That sounds hard to live with. How are things between you right now?',
  'Is there something you\'d like to say to them when things are calmer?'],
  f: ['That sounds really hard. Has it always been like this, or is it newer?', 'Okay. Is there anyone in the family who gets it?', 'Mm. What would a bit of peace look like with them?'] },
sleep: { b: 'And no wonder sleep isn\'t coming.', r: [
  'Being awake at this hour makes every thought bigger and more urgent than it is. That\'s the hour talking, not the facts. What\'s the thought that keeps coming back?',
  'Trying hard to sleep tends to push it away. Resting with your eyes closed still does you good. Could rest be enough for now?',
  'Writing the busy thoughts down tells your mind they\'re safe until morning. Want to empty your head into the list above for a minute?',
  'Your phone keeps your brain in daytime mode. Is there something calm and dull you could listen to instead?',
  'One poor night is rotten, but you\'ll get through tomorrow. What could make tomorrow a bit gentler if you\'re tired?',
  'What\'s keeping you up, do you think?'],
  f: ['That makes for a long night. What usually helps you even a little, when it\'s like this?', 'Mm. Is it more your head racing, or your body that won\'t settle?', 'Okay. Could you let rest be enough for now, even without sleep?'] },
future: { b: 'And the future feels big and blurry at this hour.', r: [
  'Nobody\'s been to the future yet, so your mind fills it with guesses, and at night they come out darker. What\'s one thing about next week, not next decade, you could plan?',
  'Lives rarely go to plan, and lots of people end up somewhere they\'re glad of and never predicted. What\'s gone better than you expected before?',
  'Big life questions are worth asking, just not all at once at midnight. What\'s the smallest piece you could look at tomorrow?',
  'You don\'t need the whole route to take the next step. What\'s the step that\'s in front of you?'],

  f: ['Mm. What would a good enough version of the next year look like?', 'Okay. What do you actually want, if nobody was watching?', 'That\'s a big one. Who could you talk it through with in daylight?'] },
regret: { b: 'And some of this sounds like it can still be put right.', r: [
  'That sounds like a rough day, and it\'s clear you care about putting it right. That matters. Which of these can actually be repaired, and which just need letting go?',
  'Most things feel more broken at night than in daylight. Some can be mended with a message or an apology; some just have to be lived with and learned from. What\'s one small repair you could make tomorrow?',
  'Regret hurts, but it\'s also the sign of a decent conscience. You can\'t undo the day, but you can choose the next step. What would a first small step look like?',
  'Let\'s split it in two: what\'s done and can\'t change, and what\'s still open. What\'s still open?',
  'You don\'t have to fix everything tomorrow, just one thing. Which one would make the biggest difference?',
  'If a friend told you they\'d had a day like this, you\'d help them find one thing to do next, not list everything they got wrong. What\'s the one thing?'],
  f: ['Okay. Would a short message or an apology help with any of it?', 'And the parts you can\'t fix, what would it take to let them be?', 'Mm. When tomorrow could you do one small thing towards putting it right?'] },
deceived: { b: 'And being lied to by someone you trusted hurts on top of everything.', r: [
  'Finding out {N} hasn\'t been honest with you is a real shock, especially when you\'d started to like them. The hurt and the confusion both make sense. What do you know for sure about {N} right now?',
  'Liking someone who lied to you doesn\'t make you foolish. You liked who {N} seemed to be, and that says something good about you. Which parts of what {N} told you do you think were true?',
  'Being let down by someone you trusted is a horrible mix: hurt, embarrassed, maybe still fond of them. All of that is fair. What do you know for sure, apart from what they told you?',
  'It makes sense to feel hurt and a bit foolish, but trusting people isn\'t a flaw. The lying is on them, not you. Who could you talk this through with, someone who\'d be on your side?',
  'Oh, that hurts. How did you find out?'],
  f: ['How are you feeling about them right now?', 'Okay. What would you need from them before you could trust anything they say now?', 'That\'s a lot to hold. Is there someone you trust you could talk this through with?'] },
social: { b: 'And other people are thinking about you far less than you fear.', r: [
  'Feeling awkward around people is really common, even for people who look relaxed. What would you like to be a bit easier next time?',
  'You don\'t have to be the funniest person in the room to be liked. Who\'s one person you feel at ease with?',
  'Fitting in is less about being the same and more about finding the few who get you. Where have you felt most like yourself with people?',
  'A quiet night in isn\'t failing at being social. What kind of company do you actually enjoy?'],
  f: ['Mm. What\'s the bit you\'re dreading most?', 'Mm. What would make it feel a little more manageable?', 'Has it ever gone better than you expected?'] }
};

/* Replies to short follow-ups that keep the current topic. */
var FOLLOW = {
  greet: ['Hi. I\'m here. What\'s on your mind tonight?', 'Hello. How are you doing tonight, honestly?', 'Hey. What\'s keeping you up?'],
  notgreat: ['I\'m sorry it\'s not a good night. What\'s going on?', 'Ah, I\'m sorry. Do you want to tell me what\'s been happening?', 'That\'s okay, you don\'t have to be fine. What\'s weighing on you?'],
  ok: ['Good. Is anything else still on your mind before you try to rest?', 'Okay. Be kind to yourself tonight. Is there anything else going round?'],
  thanks: ['You\'re welcome. Is there anything else still going round?', 'Any time. Do you feel a little lighter, or is there more?'],
  silence: ['Waiting to hear back is horrible, and silence gets loud at night. When would you normally expect a reply?',
    'Your mind\'s writing their answer for them. What\'s the most ordinary reason they might not have replied yet?',
    'That silence is doing a lot of work in your head tonight. Is there anything you can do before they reply, or is it just waiting?'],
  idk: ['That\'s fine, you don\'t have to know tonight. What\'s the smallest bit of it you do know?', 'Not knowing is allowed. If you had to guess, what would you say?', 'That\'s okay. What does it feel like, even if you can\'t explain it?'],
  whatdo: ['You don\'t have to work it all out tonight. What\'s one thing you\'re sure you want, or don\'t want?', 'That\'s a hard place to be. What would a kind next step for yourself look like, even a small one?', 'Let\'s not solve all of it now. What\'s the very next thing, just for tomorrow morning?'],
  shouldtext: ['If it\'s playing on your mind, a short, light message usually helps more than it costs. Something like "Hope that didn\'t come out wrong earlier" is plenty. Would that feel okay to send tomorrow?',
    'You could, and it doesn\'t need to be a big apology. Would a quick, friendly message in the morning feel better than one sent now?',
    'If you\'d feel lighter for sending it, it\'s probably worth it; just keep it short. Could it wait until the morning, when it\'ll come out kinder?'],
  no: ['Okay, fair enough. What would help a bit more right now?', 'That\'s alright. Do you want to tell me a bit more?', 'Okay. What\'s on your mind about it most?'],
  yes: ['Okay. Can you tell me a bit more about that?', 'Mm. How are you feeling about it right now?', 'Right. What\'s the hardest part of it tonight?'],
  more: ['Go on, I\'m listening. What happened next?', 'That sounds like it\'s been building. What\'s the hardest bit?', 'Mm. How are you feeling about it right now, this minute?']
};
var KINDS = [
  ['greet', /^ ?(hi|hey|hello|hiya|heya|yo|evening|good evening|hi there|hey there|hello there)\s*$/],
  ['notgreat', /\bnot (fine|great|good|okay|ok)\b|^ ?(not (great|good|ok|okay|well|so good|too good|amazing|the best)|bad|awful|rubbish|crap|terrible|meh|been better|could be better|struggling)\b/],
  ['shouldtext', /\bshould i (text|message|msg|call|ring|reply|say sorry|apologi[sz]e|reach out|say something)\b/],
  ['whatdo', /\b(don'?t|dont|do not) know what to do\b|\bwhat (do|should) i do\b|\bwhat now\b/],
  ['ok', /^ ?(ok|okay|k|alright|sure|will do|i will|i'?ll try|ill try|fair|fair enough)\s*$/],
  ['thanks', /\b(thanks|thank you|ty|cheers|thx)\b/],
  ['silence', /\b(didn'?t|hasn'?t|haven'?t|hadn'?t|never|not|won'?t|wont) (reply|replied|respond|responded|answer|answered|text(ed)? (me )?back|got back|get back|message(d)? (me )?back|call(ed)? (me )?back)\b|\bon (read|seen)\b|\bignor(ed|ing) (me|my)\b|\bno (reply|response|answer)\b|\bstill waiting\b/],
  ['idk', /^ ?(idk|dunno|i don'?t know|i dont know|not sure|no idea|i'?m not sure|im not sure|no clue)\b/],
  ['no', /^ ?(no|nope|nah|not really|not at all|not yet|never)( thanks| not really| i don'?t| i dont| i haven'?t| i havent| it'?s not| its not| not yet)?[\s.!,]*$/],
  ['yes', /^ ?(yes|yeah|yea|yep|ya|yh|yup|sure|i guess|maybe|kind of|kinda|probably|true|exactly|right|ok|okay)\b/]
];

/* Openers are rare and never twice in a row; most replies just start. */
var ACKS = ['Oh, that sounds hard.', 'Thank you for telling me.', 'I\'m glad you wrote it down.', 'That\'s a lot.', 'I hear you.', 'Ah, that\'s rough.'];
var ECHO = ['"{E}." That\'s a hard thought to have on a loop.', '"{E}." I can see why that\'s keeping you up.', '"{E}." That\'s a heavy one for this hour.'];

/* Self-worth words get their own replies. {F} is how it feels, {Q} the word itself (only for single adjectives). */
var SW = ['Feeling {F} is a horrible weight to carry at night, and it\'s almost never the whole truth about a person. What\'s made you feel like this today?',
  '"{Q}" is a big, harsh word for a tired brain to use. If a friend said it about themselves, would you agree with them?',
  'That feeling lies, especially late at night. What\'s one thing you did today, however small, that says otherwise?'];
var SW_FEEL = { 'a failure': 'like a failure', 'a burden': 'like a burden', 'hate myself': 'this way about yourself', 'hate my self': 'this way about yourself', 'hate myself': 'this way about yourself', 'good for nothing': 'good for nothing', 'waste of space': 'like a waste of space' };

/* Extra replies some topics have: p = [pattern, reply] for a specific moment, t = when they give a time ({T}), n = "what do I do now". */
var EXTRA = {
  family: { p: [[/\b(my (kids?|son|daughter|children|baby|little one)|as a (mum|mom|dad|parent)|bad (mum|mom|dad|parent|mother|father)|mum guilt|mom guilt|parenting)\b/, 'Most parents worry they\'re getting it wrong, and that usually comes from caring a lot. What did you get right today, even something small?'],
    [/\b(compar\w*|expect\w*|pressure|proud|disappoint\w*|shaadi|rishta|marry|marriage|career|grades|doctor|degree|course)\b/, 'Living up to family expectations can feel like a weight nobody else can see. What do you want, apart from what they want?']] },
  future: { p: [[/\b(world|climate|news|war|economy|politics)\b/, 'Caring about the world is a good thing, and you can still put it down for the night. What\'s one thing in your own corner you can look after?']] },
  grief: { p: [[/\bwhat to say\b/, 'There\'s no perfect thing to say. A few true sentences about who they were, and one small memory, is enough. What\'s one thing you\'d want people to know about them?']] },
  social: { p: [[/\b(lunch|sits? with|eat alone|eat on my own|on my own at)\b/, 'Eating alone when everyone else seems to have a group is a lonely feeling. Is there one person you get on with, even a bit, you could sit near?'],
    [/\b(party|parties|night out|do on|gathering|event)\b/, 'Could you plan a way to leave early, just so you know it\'s there?']] },
  selfcritic: { p: [[/\b(good enough|not enough)\b/, 'Whether you\'re good enough is a question night asks very loudly and answers very badly. What would someone who knows you well say?'],
[/\b(should(n'?t)? have|should'?ve|shoulda)\b/, '"Should have" is tonight\'s knowledge judging yesterday\'s choice. What did you actually know at the time?']] },
  comparison: { p: [[/\b(engaged|married|pregnant|promoted|bought a house|new job)\b/, 'That can sting even when you\'re happy for them. Both feelings are allowed at once. What is it about their news that hits hardest?']] },
  lonely: { p: [[/\b(help|ask|asking|burden)\b/, 'Asking for help isn\'t a burden to people who care about you. Who\'s helped you before, even in a small way?'],
    [/\b(text|texts|message|messages) me first|start (the )?conversations?|have to start|always the one/, 'Always being the one who reaches out is tiring, and it can start to feel like proof nobody cares. Often it just means the other person is more passive, not that they don\'t like you. Who\'s someone who does reply warmly when you start?'],
    [/\b(don'?t|dont) (like|want) me|hate me|find me annoying|i'?m annoying/, 'That\'s the fear talking, and it\'s a convincing one at night. If they really didn\'t like you, would they still reply when you message?']] },
  spotlight: { p: [[/\b(hates? me|hate me|can'?t stand me)\b/, 'That\'s such a heavy feeling to carry at night. Usually it\'s a few moments that have grown into everyone. What happened to make it feel this way?'],
    [/\b(didn'?t|did not|never) say anything|nobody said|no one said/, 'If nobody said anything, the look might have been about something else entirely: their day, their inbox, their own worries. What would you think if a colleague told you this story?']] },
  crying: { p: [[/(don'?t|dont) (even )?know why|no reason|over nothing/, 'You don\'t need a reason. Sometimes tears are just the body letting go of a lot at once. Has it been a heavy few weeks?']] },
  perfectionism: { p: [[/\b(rewrit\w*|rewrote|redo\w*|reword\w*|tweak\w*) /, 'That long on one thing usually means it stopped being about the thing a while ago. What would a version that\'s just clear, not perfect, look like?'],
    [/\bperfect\b/, 'Most people read a message once, quickly, and move on. What\'s the worst realistic thing that happens if it\'s just good?']] },
  work: { p: [[/\b(annoyed|angry|upset|cross|email|said|meeting|called me|wants to see me|wants a word|disappointed)\b/, 'That\'s a horrible feeling, especially when you can\'t check until tomorrow. What\'s actually happened, in one plain sentence?'],
    [/\binterview/, 'Nearly everyone\'s nervous before an interview, and the people interviewing expect it. What\'s the question you\'re most worried they\'ll ask?'],
    [/\b(freeze|go blank|goes blank|mind blank|forget what to say)/, 'If you freeze, you can pause, breathe and say "Let me think about that for a second." It reads as thoughtful, not lost. Could you practise that one line before you go?']] },
  worry: { p: [[/\b(freeze|go blank|goes blank|mind blank|forget what to say)/, 'If you freeze, you can pause, breathe and say "Let me think about that for a second." It reads as thoughtful, not lost. Could you practise that one line before you go?']] },
  imposter: { p: [[/\b(promot\w*|got the job|hired|offered|passed|award|praised|good feedback|pay rise)\b/, 'That\'s evidence, not luck. Nobody gets promoted by accident; someone looked at your work and decided. What did they see that you\'re not giving yourself credit for?']] },
  caring: { p: [[/\b(what to say|how to help|know how to help|what to do for)\b/, 'You don\'t need the perfect words. Being there, and saying you\'re thinking of them, matters more than getting it right. Could you send a short message tomorrow?'],
    [/\b(serious|bad news|worse|spread|not good|cancer|critical)\b/, 'Oh, that\'s frightening to hear. Whatever happens next, you don\'t have to hold it on your own. Who\'s with you in this?']],
    t: ['Waiting until {T} is its own kind of hard, especially at night. What would help you get through the days until then?'],
    n: ['Mostly, just being there is the thing, and you already are. What would help you feel less alone with it?'] },
  money: { t: ['{T} gives you a bit of room, which helps. {WHO} will usually take a call before it\'s due much better than silence after. Could you ring them tomorrow?'],
    n: ['Start with the most urgent one and a single phone call. Free debt advice services can help you work out the rest. Which one is most urgent?'] },
  health: { p: [[/\b(result|results|test|tests|scan|biopsy|waiting to hear)\b/, 'Waiting for results is one of the most draining kinds of waiting there is. What would help you get through until then?']],
    t: ['So, {T}. Waiting is often the hardest part. What could help you get through until then?'] },
  exams: { t: ['{T} isn\'t long, but it\'s enough to do something useful. Which topic would help most to look at first?'] },
  deceived: { p: [[/\b(online|app|tinder|hinge|bumble|profile|photos|pictures|met on|never met|video call|catfish\w*|asked for money|asked me for money|money)\b/, 'That\'s a lot to take in. Has anything they said been checked, like a video call or meeting in person? If money has been asked for, it\'s fine to stop replying while you work out what\'s real.'],
    [/\b(married|has a wife|has a husband|has a girlfriend|has a boyfriend|engaged)\b/, 'That\'s a big lie, not a small one. It\'s fair to feel shocked, hurt and a bit foolish all at once, even though you\'re not. How are you feeling about it right now?']],
    n: ['You don\'t have to decide anything tonight. When someone\'s lied about who they are, it\'s fair to step back until you know what\'s real. What would you need to know before deciding?',
    'It\'s okay to protect yourself first while you work out what\'s true. Is there someone you trust who could help you look at it clearly?'] },
  regret: { n: ['Start with the one that matters most; usually that\'s a person, not a thing. Who would you want to put it right with first?'] },
  friendrift: { p: [[/\b(upset (her|him|them)|my fault|did something|said something)\b/, 'Not knowing what you did is horrible, because you can\'t fix it or let it go. Could you send a short message saying you\'ve noticed and you\'d like to understand?']],
    n: ['A short, honest message is usually the way in: "I feel like something\'s off between us. Have I upset you?" Would you feel okay sending something like that?'] },
  setback: { p: [[/\b(broke up|broken up|dumped|ended it|ended things|split up|left me|break ?up)\b/, 'I\'m so sorry. A breakup leaves a strange quiet, especially at night when you\'d normally have talked. How are you doing with it tonight?'],
    [/\b(checking|check|stalking|looking at|keep looking at) (her|his|their)\b/, 'Checking their page keeps the wound open, even though it feels like it\'ll help. Could you mute them for a while, just for your own sake?']] },
  relationships: { p: [[/\b(row|rows|fight|fought|argu\w*)\b/, 'Rows feel final at night and fixable in the morning. What\'s the one thing you\'d like them to understand?'],
    [/\b(reply|replied|replying|texted|texting|seen|on read|message)\b/, 'You can\'t know what\'s in someone\'s head from a late reply. What do you actually know, apart from the guesses?'],
    [/\b(checking|check|stalking|looking at|keep looking at) (her|his|their)\b/, 'Checking their page at night only feeds the worry. Could you put the phone in another room for tonight?']] },
  home: { p: [[/\b(drink\w*|drunk)\b/, 'Living with someone who drinks and shouts is a lot to carry, and none of it is your fault. Is there somewhere you can go, or someone you can be with, when it gets bad?']],
    n: ['If you\'re ever in danger, call 999. Otherwise, the next step is telling one adult you trust. Who could that be?'] }
};

var TIME = /\b(today|tonight|tomorrow|(?:on |this |next )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|next (?:week|month)|(?:in )?(?:a|one|two|three|four|five|six|\d+|a few|a couple of) (?:days?|weeks?|months?))\b/;
var YOUNG = /\b(?:i'?m|im|i am) (1[0-7]|[89])\b|\b(1[0-7]) ?(?:y\/?o|years old)\b/;
var YOUNG_HOME = 'Thank you for telling me. At {AGE} you shouldn\'t have to deal with this on your own. Childline is free on 0800 1111, day or night, or online at childline.org.uk, and a teacher or another adult you trust can help too. If you\'re ever in danger, call 999. Is there somewhere you feel safe tonight?';
/* Topics that are context more than the point: never added as a second line. */
var NO_BRIDGE = { work: 1 };

/* Language-pattern cues: small notes added once when a pattern shows up. */
var CUES = [
  [/\b(always|never)\b/, 'You said "always" or "never". Night loves those words, and they\'re rarely quite true.'],
  [/\b(everyone|everybody) else\b/, '"Everyone else" is a big crowd, too. Usually it\'s a few people we happen to be watching.']
];

var NEG = /(?:^|\s)(not|isn't|isnt|wasn't|wasnt|no longer|don't feel|dont feel|never felt|not really|not that)\s+$/;

var FALLBACK = [
  'Tell me a little more? Even a few words helps.',
  'Thanks for writing that. Is it more of a worry, a feeling about yourself, or something with someone else?',
  'I want to understand. What\'s the main thing on your mind tonight?',
  'We\'ve covered a lot tonight. Could you put the main thing on the list above and let the morning have it?'
]

function norm(s) {
  return (' ' + String(s || '').toLowerCase().replace(/[‘’`]/g, "'").replace(/[^a-z0-9'&\- ]+/g, ' ').replace(/\s+/g, ' ') + ' ');
}

/* Pre-compile triggers. */
var COMPILED = {};
Object.keys(T).forEach(function (k) {
  COMPILED[k] = T[k].w.map(function (x) {
    var i = x.lastIndexOf(':'), w = 1, p = x;
    if (i > 0 && /^\d+$/.test(x.slice(i + 1))) { w = +x.slice(i + 1); p = x.slice(0, i); }
    return { p: p, w: w, re: new RegExp('(^|[^a-z0-9\'])' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
      (p.length >= 7 || /[^a-z]$/.test(p) ? '' : '(?:s|es|e|ed|d|ing|ying|er|y|ies|ied|ly|al|ion|ions|ness|ful)?(?![a-z0-9])'), 'g') };
  });
});

var CHECK_WORDS = /\b(giving up|give up|gave up|can'?t cope|cant cope|cannot cope|can'?t handle (it|this|anything|any of it)|cant handle (it|this|anything|any of it)|can'?t take (it|this)( any ?more)?(?! back)|cant take (it|this)( any ?more)?(?! back)|can'?t take any ?more|cant take any ?more|done with (everything|life|it all|all of it|living)|what'?s the point|whats the point|no point (anymore|any more|in anything|in trying|to anything)|too much to (handle|bear)|all too much|everything is too much|(realise|realize|notice|care|miss me|even know)\b.{0,12}\b(i was|i'?m|im|i am|i were) gone|fade out|fade away from|vanish\w*|disappear\w*|not be missed|wouldn'?t be missed|wouldnt be missed|won'?t be missed|wouldn'?t (even )?notice|wouldnt (even )?notice|wouldn'?t (even )?care|wouldnt (even )?care|would(n'?t)? (even )?miss me|if i (was|were) gone|if i died|if i was dead|everything to end|it to end|wasn'?t here|wasnt here|not here anymore|die|died|dying|dead|death|funeral|tablets|fade away|want out|alive|kill|killing|overdose|pills|harm|hurt myself|jump off|bridge|gone forever|disappear forever|not be here|be here anymore|end it|ending it|marna|mar jaun|jeena|zinda|utha le)\b/;
var SELF = /\b(i|im|i'm|i'd|i've|me|my|myself|mujhe|main|mein|mera|meri)\b/;
var IDIOM = /\b(giv(e|ing) up (sugar|smoking|caffeine|coffee|meat|chocolate|alcohol|drinking|booze|social media|my seat|gluten|carbs|on (the|my|this|that) (diet|course|project|plan|game|book|essay|idea|gym|degree))|gave up (sugar|smoking|caffeine|coffee|meat|chocolate|alcohol|drinking|on (the|my|this|that) (diet|course|project|plan|game|book|idea))|what'?s the point of (the|this|that|a|an|doing|having|revising) |whats the point of (the|this|that|a|an|doing|having|revising) |disappear(ed|ing)? (into|under|for a|to my|off|from (the|this) (party|group|chat))|disappeared (on|from) me|(he|she|they|it|my \w+|money|phone|keys)( has| have| just)? (vanished|disappeared)|(dying|dead|died) (lol|lmao|haha|of (embarrassment|laughter|cringe|shame))|(lol|lmao|haha)\b.{0,15}\b(dying|dead)|i'?m dead\b(?! inside)|(mum|mom|dad|father|mother|uncle|aunt|auntie|aunty|nan|nani|nana|dadi|grandma|grandad|grandmother|grandfather|gran|brother|sister|friend|friends|cousin|dog|cat|pet|husband|wife|partner|son|daughter|baby|he|she|they|someone|colleague|neighbour)('s)? (has |had |just |recently |suddenly )?(died|passed)|(a|the|his|her|their|grandma'?s|grandad'?s|nan'?s|uncle'?s|aunt'?s|dad'?s|mum'?s|friend'?s) funeral|killing me|kill for|killed it|kill me now|dying to|dying for|died laughing|nearly died|could have died|thought i'?d die|death of me|dead tired|dead on my feet|dead beat|(phone|battery|laptop|car|plant|fish|charger)s? (is |was |has )?(dead|died)|dead (phone|battery|line|end)|scared of dying|afraid of dying|(worried|scared|afraid) (that )?(my \w+|he|she|they|someone) (will|might|is going to|could) die|dying every time|(plant|fish|cactus)s? alive|(my|his|her) (dad|mum|mom|nan|grandad|grandma|dog|cat|friend) (died|is dying|passed)|die in my sleep|what if i die|when i die|before i die|dyed|harmless|no harm|harm (done|anyone)|exist(ed|s)? (yet|before)|bridge (club|loan)|pills? for (my )?(headache|pain|anxiety))\b/;
var CHECK_REPLY = 'I want to make sure I\u2019ve understood you. Are you having thoughts of ending your life or hurting yourself? If you are, please talk to someone now: in the UK, Samaritans on 116 123 (free, any time). In Pakistan, Umang on 0311 7786264. In the US, call or text 988. Anywhere else, findahelpline.com lists free lines. If I\u2019ve got it wrong, tell me what\u2019s going on and I\u2019ll listen.';

/* 'check' when a message only might be about wanting to die: asked directly, with the helplines */
function needsCheck(text) {
  var n = norm(text).replace(/-/g, ' ');
  return CHECK_WORDS.test(n) && !IDIOM.test(n);
}

/* Sexual abuse or assault disclosed: a dedicated reply that comes before anything else, and the conversation stays with it. */
var ABUSE = [
  /\b(touches|toches|tuches|touchs|tuch|keeps touching|kept touching|keep touching|started touching|comes in and touches) me\b(?! (so|deeply|emotionally|a lot|every time i))/,
  /\b(he|she|they|uncle|uncel|unkle|aunt|auntie|aunty|cousin|cousn|brother|sister|dad|father|stepdad|step dad|stepfather|mum|mom|mother|stepmum|stepmom|grandad|grandpa|grandfather|nana|dada|chacha|mamu|mamoo|khalu|phupha|teacher|tutor|coach|imam|qari|maulvi|molvi|neighbou?r|boss|manager|man|guy|boyfriend|partner|husband|someone|somebody|adult|older)\b.{0,60}\b(touch(es|ed|ing)?|toches|tuches|touchs) (me|my (privates?|private parts|body|chest|breasts?|boobs?|bum|butt|thighs?|legs?)) (there|at night|when|and|while|in|under|down|inappropriately|without|every|again|$)/,
  /\b(grop\w*|fondl\w*|feels? me up|molest\w*)\b/,
  /\b(does|did|do|doing|keeps doing) (things|stuff|something|bad things|weird things|sexual things) (to|with) me\b/,
  /\b(uncle|uncel|unkle|aunt|auntie|aunty|cousin|brother|step ?brother|step ?sister|stepdad|step ?dad|stepfather|step ?mum|step ?mom|dad|father|grandad|grandpa|grandfather|nana|dada|chacha|mamu|mamoo|khalu|phupha|teacher|tutor|coach|imam|qari|maulvi|molvi|ustaad|ustad|neighbou?r|lodger|family friend|man|guy|older (man|guy|boy|girl)|adult|stranger)\b.{0,40}\b(gets|got|comes|came|climbs|climbed|crawls|creeps) (into|in) (my bed|bed with me|my room at night)\b/,
  /\b(made|makes|make|making) me watch\b/, /\b(was|been|got|i was) (sexually )?assaulted\b/, /\bspiked my drink\b/, /\bmature for my age\b/,
  /\b(keep it|keep this) between (us|you and me)\b/, /\b(don'?t|dont|not to) tell your (mum|mom|dad|parents|family)\b/,
  /\b(uncle|uncel|unkle|aunt|auntie|aunty|cousin|brother|step ?brother|step ?sister|stepdad|step ?dad|stepfather|step ?mum|step ?mom|dad|father|grandad|grandpa|grandfather|nana|dada|chacha|mamu|mamoo|khalu|phupha|teacher|tutor|coach|imam|qari|maulvi|molvi|ustaad|ustad|neighbou?r|lodger|family friend|man|guy|older (man|guy|boy|girl)|adult|stranger)\b.{0,40}\b(wants?|wanted|asks? for|asked for|asking for|keeps asking for) (pics|pictures|photos|nudes|videos|vids)\b/,
  /\b(galat|ghalat) (jagah|tareeqe|tarike|tareeke|tarah)\b.{0,20}\b(haath|hath|chhu|chu|lagaya|lagata|lagate|lagati)\w*/, /\b(ghalat|galat|gandi|gande|ganda) (harkat|harkatein|harkatain|kaam)\b/,
  /\b(touch(es|ed|ing)?|touchs|toches) (me|my) (there|down there|private\w*|in my private\w*|chest|breasts?|boobs?|bum|butt|privates|inappropriately|in a weird way|in a bad way)\b/,
  /\b(make|makes|made|making|forc(e|es|ed|ing)) me (to )?(do (things|stuff|sexual|that)|touch (him|her|them|his|it)|watch (porn|videos|things)|undress|take (off )?my clothes|have sex|kiss (him|her|them)|sleep with)\b/,
  /\bforc(ed|es|ing)? (himself|herself|themselves) on me\b/, /\bforced me ?$/, /\bforced me (into|to) (sex|bed|it|have sex|do (it|things|stuff|sexual)|sleep with|touch)\b/,
  /\b(rape|rapes|raped|raping|rapist|raep\w*|reaped me)\b/, /\b(got|been|was) rapped\b|\brapped (me|by)\b/, /\bsexual(ly)? (abus\w*|assault\w*|harass\w*)\b/, /\b(molest\w*|molestd)\b/, /\bsa'?d me\b/, /\b(abus\w*) me sexually\b/,
  /\b(touched|touching) (me )?inappropriately\b/, /\binappropriate(ly)? (touch\w*|photos|pictures|messages|things)\b/,
  /\b(asks?|asking|asked|wants?|wanted|made|makes|keeps asking) me (to )?send (him |her |them )?(nudes|nude|pics|pictures|photos|naked|videos)\b/, /\bsends? me (nudes|naked|dirty|sexual)\b/,
  /\bsends? me (pictures|pics|photos|videos)\b.{0,40}\b(ask|asks|asked|wants|told)\b/,
  /\b(said|says|told me|tells me) (it'?s|its|it is) (our|a) (little )?secret\b/, /\bour (little )?secret\b(?! santa)/,
  /\b(he|she|they|uncle|teacher|coach|tutor)\b.{0,25}\b(told|tells|said|says) me (not to|never to|to never|don'?t|dont) tell\b/,
  /\bgalat (tareeqe|tarike|tareeke|tarah|jagah) se (chhu|chu|haath)\w*/, /\b(chhuta|chhoota|chuta|choota|chhute|choote|chhuti|chooti) (hai|hain|tha|thi|hey)\b/,
  /\b(zabardasti|zyadti|ziyadti|ziadti|jinsi)\b/, /\b(ganda|gande|gandi) (kaam|kam|harkat|harkatein|harkatain)\b/, /\b(kapre|kapray|kapde|kapray) (utar|utaar)\w*/, /\bkisi ko (mat|na) batana\b/
];
var ABUSE_REPLY = 'Thank you for telling me. That took courage, and I believe you. What’s happening is not your fault, and you don’t have to keep it secret, whatever anyone has said. Please tell an adult you trust, like a teacher, a relative or a friend’s parent, as soon as you can. You can also talk to someone now: in the UK, Childline on 0800 1111 if you’re under 19, or the Rape and Sexual Abuse Support Line on 0808 500 2222 if you’re 16 or over. In Pakistan, the Child Helpline on 1121, or Rozan on 0304 1111741. In the US, call 800 656 4673. Anywhere else, findahelpline.com. If you’re in danger right now, call 999 in the UK, 15 or 1122 in Pakistan, or 911 in the US. Are you safe right now?';
var ABUSE_FOLLOW = [
  'I’m still here, and I still believe you. Is there one adult you trust that you could tell, tomorrow or even tonight?',
  'Whatever you’re feeling about it, scared, ashamed, confused, it makes sense, and none of it means you did anything wrong. Could you call Childline on 0800 1111, or Rozan on 0304 1111741, when you’re somewhere private?',
  'If someone has told you to keep it secret, that’s a sign it isn’t okay. You’re allowed to tell. Are you somewhere safe tonight?',
  'You don’t have to say any more than you want to. The people on 0800 1111 and 0808 500 2222 can listen without judging, and they won’t make you do anything you’re not ready for. Could you call one of them?'
];
function isAbuse(text) {
  var n = norm(text).replace(/-/g, ' ');
  for (var i = 0; i < ABUSE.length; i++) if (ABUSE[i].test(n)) return true;
  return false;
}

function isUnsafe(text) {
  var n = norm(text).replace(/-/g, ' ');
  for (var i = 0; i < SAFETY.length; i++) if (SAFETY[i].test(n)) return true;
  return false;
}

var SHORT = { sleap: 'sleep', sleepp: 'sleep', mnid: 'mind', wrok: 'work', wokr: 'work', cnat: 'cant', cnt: 'cant', abt: 'about', abuot: 'about', tmrw: 'tomorrow', tmr: 'tomorrow', tmrrw: 'tomorrow', brok: 'broke', wiht: 'with', becuase: 'because', bc: 'because',
  anxuos: 'anxious', anxous: 'anxious', axious: 'anxious', anixous: 'anxious', stresed: 'stressed', stressd: 'stressed', depresed: 'depressed', sleeep: 'sleep', slep: 'sleep', lonley: 'lonely', freinds: 'friends', frends: 'friends', frnds: 'friends', evrything: 'everything', everythin: 'everything', rly: 'really', ppl: 'people', gf: 'girlfriend', bf: 'boyfriend' };
var VOCAB = null;
/* a typo is one swapped pair of letters, or (in longer words) one letter missing or extra */
function near(a, b) {
  if (a[0] !== b[0]) return false;
  if (a.length === b.length) {
    var d = []; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) d.push(i);
    return d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]];
  }
  var L = a.length > b.length ? a : b, S = a.length > b.length ? b : a;
  if (L.length - S.length !== 1 || S.length < 7) return false;
  for (var k = 0; k < L.length - 1; k++) if (L.slice(0, k) + L.slice(k + 1) === S) return true;
  return false;
}
function fixTypos(n) {
  if (!VOCAB) { VOCAB = {}; Object.keys(T).forEach(function (k) { T[k].w.forEach(function (x) { x.replace(/:\d+$/, '').split(/[^a-z']+/).forEach(function (w) { if (w.length >= 5) VOCAB[w] = 1; }); }); }); }
  return n.replace(/[a-z']+/g, function (t) {
    t = t.replace(/(.)\1{2,}/g, '$1$1');
    if (SHORT[t]) return SHORT[t];
    if (t.length < 5 || VOCAB[t]) return t;
    for (var w in VOCAB) if (near(t, w)) return w;
    return t;
  });
}

function score(text) {
  var n = fixTypos(norm(text)), out = {};
  Object.keys(COMPILED).forEach(function (k) {
    var s = 0, seen = {};
    COMPILED[k].forEach(function (t) {
      t.re.lastIndex = 0; var m;
      while ((m = t.re.exec(n))) {
        var before = n.slice(0, m.index + m[1].length);
        var at = m.index + m[1].length;
        if (!NEG.test(before) && !seen[t.p] && !seen['@' + at]) { s += t.w; seen[t.p] = 1; seen['@' + at] = 1; }
        if (t.re.lastIndex === m.index) t.re.lastIndex++;
      }
    });
    if (s) out[k] = s;
  });
  if (/\b(phone|battery|laptop|car|charger|wifi|internet|tv|signal|console|ps5|xbox|tablet|ipad|kindle|headphones|airpods|plant|plants|fish|goldfish)\b.{0,15}\b(died|is dead|went dead)\b/.test(n)) delete out.grief;
  if (OTHERS_ILL.test(n) || /\b(she|he|they)('s| is| are|'re| has| have| was) (been |got |now |really |very |so )?(ill|sick|poorly|unwell|in hospital|cancer|dying|diagnosed)\b/.test(n)) { out.caring = (out.caring || 0) + 10; delete out.health; }
  return out;
}

function rank(text) {
  var s = score(text);
  return Object.keys(s).sort(function (a, b) { return s[b] - s[a] || (MOOD[a] ? 1 : 0) - (MOOD[b] ? 1 : 0); }).map(function (k) { return { topic: k, score: s[k] }; });
}

/* Their own words, short enough to hand back in quotes. */
function echoOf(text) {
  var t = String(text).replace(/["“”]/g, '').replace(/\s+/g, ' ').trim();
  /* only thoughts get handed back, not events */
  var m = t.match(/\b(?:i keep thinking|i keep worrying|i can'?t stop thinking|i'?m scared|i'?m worried|i think|i feel like|i just feel like|my head says|i tell myself)(?: that)? (.+)$/i) || t.match(/\b(what if .+)$/i);
  if (!m) return '';
  var frag = m[1].replace(/[.!?,;:\s]+$/, '');
  var n = frag.split(' ').length;
  if (n < 3 || n > 10) return '';
  frag = frag.replace(/\bi\b/g, 'I').replace(/\bim\b/g, "I'm");
  return frag.charAt(0).toUpperCase() + frag.slice(1);
}

/* Split a reply into what comes before its closing question, and the question. */
function splitQ(s) { var m = s.match(/^(.*[.!;])\s+([^.!?;]*\?)$/); return m ? [m[1], m[2]] : ['', s]; }

var MOOD = { worry: 1, sleep: 1, general: 1 };
var NOUN = { work: 'work', family: 'your family', money: 'money', exams: 'exams', relationships: 'your relationship', health: 'your health', future: 'the future', friendrift: 'a friendship', caring: 'someone you love being ill', lonely: 'feeling alone', home: 'things at home' };
var PERSON = { friendrift: 1, home: 1, grief: 1, caring: 1, relationships: 1, family: 1, deceived: 1 };
var NOT_NAMES = /^(I|Im|Ive|Id|Ill|My|Me|She|He|They|Her|His|Their|We|You|Your|The|A|An|It|Its|And|But|So|Or|If|When|Why|What|How|Who|Talking|Today|Tonight|Yesterday|Tomorrow|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|God|Allah|OK|Ok|Okay|Mum|Mom|Dad|English|Instagram|Insta|Facebook|Snapchat|Tinder|Hinge|Bumble|Whatsapp|WhatsApp|Google|Christmas|Eid|Ramadan|London|Lahore|Karachi|Islamabad|Uni|University|School|Please|Sorry|Thanks|Hi|Hello|Just|Also|Now|Then|This|That|There|Lol|Idk|Not|No|Yes|Yeah)$/;

/* A first name, if the message gives one, for replies that use it. Letters only. */
function nameOf(text) {
  var sentences = String(text).split(/[.!?\n]+/);
  for (var i = 0; i < sentences.length; i++) {
    var w = sentences[i].trim().split(/\s+/);
    for (var j = 1; j < w.length; j++) {
      var x = w[j].replace(/[^A-Za-z]/g, '');
      if (/^[A-Z][a-z]{1,14}$/.test(x) && !NOT_NAMES.test(x) && w[j].indexOf("'") < 0) return x;
    }
  }
  return '';
}
var THIRD = /^ ?(she|he|they|her|his|their|she's|he's|they're|shes|hes|theyre)\b/;
var MEDICAL = /\b(tests?|results?|scans?|appointments?|biopsy|operation|surgery|bloods|consultant|ward|doctors?|treatment)\b/;
var SELF_WORTH = /\b(useless|worthless|a failure|pathetic|a burden|hate myself|hate my ?self|good for nothing|waste of space)\b/;

function kindOf(n) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i][1].test(n)) return KINDS[i][0]; return 'more'; }

/* A conversation keeps its own memory: the active topic and everything already said, so nothing repeats. */
function Conversation() { this.said = {}; this.topic = null; this.turns = 0; this.cued = {}; this.fb = 0; this.lastPrefix = ''; }

/* Hearing what was actually said. */
var WHO = /\bmy (?:best |close |old )?(friend|mate|brother|sister|mum|mom|mother|dad|father|cousin|partner|boyfriend|girlfriend|husband|wife|nan|grandma)\b/;
var FAR = /\b(far|unreachable|abroad|another (country|city)|moved away|overseas|can'?t reach|miles away|long distance)\b/;
var AGAIN = /\b(like i (said|told)|as i said|i (just|already) (said|told)|i told you|i said (that|this) already|you'?re not (listening|hearing)|you are not (listening|hearing)|you (didn'?t|did not|don'?t) (listen|hear|read))\b/;
var SOMEONE = /^ ?(just |maybe |probably )?(having )?(someone|somebody|a person) (i can |to )?(talk|speak)( to| with)?\b/;
/* what they've told us already, and the questions that would ask it again */
var ANSWERED = {
  who: [/\b(someone i can|somebody to|talking to my|my (best )?friend)\b/, /\b(is there (anyone|someone|anybody)|who'?d want to know|who could you (tell|talk|ask|lean)|who would be glad|who'?d be glad|who'?s one person|who'?s around you|anyone you (used|miss)|does anyone)\b/i],
  long: [/\b(for (weeks|months|years|days|ages|a while)|a (few|couple of) (weeks|months|days)|since (last|monday|january))\b/, /\b(how long|heavy few weeks|building for a while)\b/i],
  flat: [/\b(tired|sad|exhausted)\b/, /tired flat or sad flat/i]
};

Conversation.prototype.heard = function (text, n) {
  var w = n.match(WHO), p = /\b(he|him|his)\b/.test(n) ? ['he', 'him'] : /\b(she|her)\b/.test(n) ? ['she', 'her'] : null;
  if (w && !OTHERS_ILL.test(n)) { this.who = w[1]; }
  if (p && this.who) this.pro = p;
  var he = (this.pro || ['they', 'them'])[0], him = (this.pro || ['they', 'them'])[1], they = he === 'they';
  var list = null;
  if (AGAIN.test(n)) {
    if (this.who) list = ['Sorry, you did say, and I missed it. It\'s your ' + this.who + ' you want to talk to' + (this.far ? ', and ' + he + (they ? '\'re' : '\'s') + ' far away' : '') + '. What would you want to tell ' + him + ', if ' + he + ' could hear it tonight?',
      'You\'re right, sorry. You want your ' + this.who + '. What do you miss most about talking to ' + him + '?'];
    else if (this.last) list = ['Sorry, I missed that. You told me: "' + this.last + '". What do you most want me to understand about it?', 'You\'re right, sorry. Tell me the part I got wrong?'];
    else list = ['Sorry, I don\'t think I caught it. Could you tell me once more, in your own words?'];
  } else if (this.who && FAR.test(n) && (w || p) && !OTHERS_ILL.test(n)) {
    this.far = true;
    list = ['That\'s hard, when the one person you want is far away. You must miss ' + him + '. Could you send ' + him + ' a message ' + he + ' can answer whenever ' + he + (they ? ' are' : ' is') + ' able?',
      'Missing the person you\'d normally talk to is its own kind of lonely. If ' + he + ' were here tonight, what would you tell ' + him + '?'];
  } else if (SOMEONE.test(n)) {
    list = ['That makes sense; some things need a person. Who comes to mind first, even if they\'re not close by?'];
  }
  if (!AGAIN.test(n)) this.last = String(text).replace(/["\u201c\u201d]/g, '').trim().replace(/[.!?\s]+$/, '').slice(0, 120);
  var rep = list && this.pick(list);
  if (!rep) return null;
  this.topic = 'lonely';
  return { safety: false, text: rep, topics: ['lonely'], topic: 'lonely', changed: false, page: T.lonely.page, ch: T.lonely.ch, name: T.lonely.name };
};

/* Things that aren't about a feeling: questions about the box, off-topic questions, rudeness, repeats, a bare "yeah" at the start. */
var META = {
  bot: ['No, I’m not a person. This box picks replies written in advance, by the words you use, and it all stays in your browser. I can still be somewhere to put it down. What’s on your mind?',
    'Not a person, no. Just a box of carefully written replies that runs on this page. It’s fine to use it anyway. What’s keeping you up?'],
  offtopic: ['That one’s outside what I know; I’m only any good at the things that keep people up at night. Is something on your mind?',
    'I can’t help with that one, sorry. I’m just here for the night-time worries. What’s going round your head?'],
  rude: ['Fair enough. I’m only a box of written replies and I will get things wrong. If it helps to vent, go ahead. What’s really going on?',
    'That’s alright, you can be annoyed with me. Do you want to try telling me again, in your own words?'],
  bye: ['Goodnight. Be gentle with yourself. If anything’s still going round, could you put it on the list above before you sleep?', 'Night. Thank you for talking. Could you put the phone down now and let the rest wait until morning?'],
  thanks: ['I’m glad it helped a bit. Is there anything else on your mind before you try to rest?', 'You’re welcome. Is there anything still going round?'],
  repeat: ['You’ve said that again, so it must really be sitting with you. What’s the part of it that hurts most?',
    'I hear it’s still there. Sometimes a thought needs saying more than once. What would help it loosen a bit, even slightly?'],
  laugh: ['Ha. Is that a good laugh or a tired one?', 'Glad something’s funny tonight. Anything you want to talk about?'],
  open: ['Okay. What’s on your mind tonight?', 'Mm. Do you want to tell me what’s going on?', 'I’m here whenever you want to say more. What’s been happening?']
};
var BYE = /^ ?(bye|byee+|goodnight|good night|night|nite|gn|night night|gotta go|got to go|i'?m going to (sleep|bed|try to sleep)|going to (sleep|bed) now|ttyl|see ya|cya|later)\b/;
var THANKS = /\b(thanks|thank you|thx|ty|cheers|that helped|this helped|helped a bit|feel better)\b/;
var BOT = /\b(are|r) (you|u) (a |an )?(bot|robot|real|human|person|ai|machine|chat ?gpt|computer)\b|\bwho (are|r) (you|u)\b|\b(is this|am i talking to) (a )?(bot|robot|real person|human|ai)\b/;
var OFFTOPIC = /^ ?(what|who|when|where|how) (is|are|was|were|many|much|old|tall|far|do you) (the )?(capital|weather|time|date|population|president|prime minister|meaning of|price|score|recipe|biggest|tallest|largest)\b|\b(capital of|tell me a joke|what'?s \d+ ?[+x*\/-] ?\d+|translate|write me|do my homework|weather (today|tomorrow))\b/;
var RUDE = /\byou (didn'?t|did not|don'?t|do not|aren'?t) (help|helping|get it|understand)\b|\b(you'?re|you are|ur|u r|this is|this thing is|this box is|ur so) (so )?(useless|stupid|rubbish|crap|shit|pointless|dumb|annoying|a joke|trash|garbage|bad at this)\b|^ ?(shut up|fuck off|f off|piss off|go away|stfu|stupid bot|dumb bot)\b/;
var LAUGH = /^ ?(lol|lmao|haha+|hehe+|lmfao|rofl|ha+|xd)[\s!.]*$/;
var BARE = /^ ?(yes|yeah|yea|yep|ya|yh|yup|no|nope|nah|ok|okay|k|sure|maybe|idk|dunno|hmm+|mm+|fine|cool|alright|oh|ah|whatever|nvm|nevermind|never mind|come on|sorry|nothing|anyone there|hello|you there|meh|fair|true|same|hm|oh ok|oh okay|i see|right|i dont know|i don'?t know|not sure|no idea|dunno really)[\s!.?]*$/;

Conversation.prototype.meta = function (n, words, r, said0) {
  var kind = null, hasTopic = r[0] && r[0].score >= 2;
  if (BYE.test(n) && words <= 6) kind = 'bye';
  else if (BOT.test(n)) kind = 'bot';
  else if (!hasTopic && !this.topic && THANKS.test(n)) kind = 'thanks';
  else if (RUDE.test(n)) kind = 'rude';
  else if (!hasTopic && (OFFTOPIC.test(n) || /^ ?(what|who|when|where|how|which) (is|are|was|were|many|much|old|do|does|did|can)\b/.test(n) && !/\b(i|i'?m|im|me|my|myself|feel|feeling)\b/.test(n))) kind = 'offtopic';
  else if (said0 && said0 === n && words > 2) kind = 'repeat';
  else if (LAUGH.test(n) && !this.topic) kind = 'laugh';
  else if (BARE.test(n) && !this.topic && !(this.expect === 'yesno' && /^ ?(yes|yeah|yep|yh|ya|yup|sure|ok|okay|no|nope|nah|not really|maybe|idk|dunno|not sure|i don'?t know|i dont know)[\s.!?]*$/.test(n))) kind = 'open';
  if (!kind) return null;
  var rep = this.pick(META[kind]) || this.pick(META.open);
  if (!rep) return null;
  /* a repeat keeps the conversation on its topic */
  return { safety: false, text: rep, topics: [], bye: kind === 'bye', topic: kind === 'repeat' || kind === 'bye' ? this.topic : null };
};

function qOf(t) { return (String(t).match(/[^.!?]*\?\s*$/) || [''])[0].trim().toLowerCase(); }

Conversation.prototype.pick = function (list) {
  /* replies that use a name are only for when we have one */
  var self = this, free = (list || []).filter(function (x) { return !self.said[x] && !(self.asked && self.asked[qOf(x)]) && (self.name || x.indexOf('{N}') < 0) && !Object.keys(self.answered || {}).some(function (k) { return ANSWERED[k][1].test(x); }); });
  if (!free.length) return null;
  var x = free[Math.floor(Math.random() * free.length)];
  this.said[x] = 1; return x;
};

Conversation.prototype.reply = function (text) {
  this.nextExpect = undefined; this.feelPrefix = '';
  var r = this._reply(text);
  if (r.understood && r.topic) this.topic = r.topic;
  var ex = r.bye ? null : r.abuse ? (/safe/i.test(r.text) ? 'safety' : null) : r.check ? 'check' : r.safety ? 'safety' : this.nextExpect !== undefined && this.nextExpect !== 'open' ? this.nextExpect : expectOf(r.text);
  this.expect = ex; this.lastQ = r.text;
  var q = qOf(r.text); if (q) { this.asked = this.asked || {}; this.asked[q] = 1; }
  r.expect = ex; r.chips = ex === 'check' ? ['Yes, I am', 'No, I\u2019m not', 'I\u2019m not sure'] : (CHIPS[ex] || null);
  return r;
};

Conversation.prototype._reply = function (text) {
  this.turns++;
  if (this.abuse || isAbuse(text)) {
    var first = !this.abuse; this.abuse = true;
    var t = first ? ABUSE_REPLY : /\b(not safe|unsafe|in danger|scared he|scared she)\b/.test(norm(text)) ? 'If you\u2019re not safe right now, please call 999 (UK), 15 or 1122 (Pakistan) or 911 (US) now, or get to someone you trust. Can you get somewhere safer?' : (this.pick(ABUSE_FOLLOW) || ABUSE_FOLLOW[this.turns % ABUSE_FOLLOW.length]);
    if (isUnsafe(text) || needsCheck(text)) t += ' If you\u2019re thinking about ending your life, please call Samaritans on 116 123 (UK), Umang on 0311 7786264 (Pakistan), or call or text 988 (US) now.';
    return { safety: true, abuse: true, text: t, topics: [] };
  }
  if (isUnsafe(text)) return { safety: true, text: SAFE_REPLY, topics: [] };
  /* the answer to "are you having thoughts of ending your life?" */
  if (this.checkTurn === this.turns - 1) {
    var a = norm(text);
    if (/^ ?(yes|yeah|yea|yep|ya|yh|kind of|kinda|sort of|maybe|sometimes|a bit|a little|i think so|probably|idk|i don'?t know|not sure|i'?m not sure|im not sure|i am not sure|i think i am|haan|han|ji)\b/.test(a)) return { safety: true, text: SAFE_REPLY, topics: [] };
    if (/^ ?(lol|lmao|haha+|jk|joking|kidding|just joking|i'?m joking|i'?m kidding|im fine)\b/.test(a)) { this.answeredCheck = true; return { safety: false, text: 'Ha, okay. Sorry, I had to ask. Go on, what happened?', topics: [] }; }
    if (/^ ?(no|nope|nah|not really|god no|no no|nahi|nahin)\b/.test(a)) { this.answeredCheck = true; return { safety: false, text: 'Thank you for telling me, and I’m glad. What’s been going on, then?', topics: [] }; }
  }
  if (needsCheck(text)) {
    if (this.checked && !this.answeredCheck) return { safety: true, text: SAFE_REPLY, topics: [] };
    this.checked = true; this.answeredCheck = false; this.checkTurn = this.turns; return { safety: true, check: true, text: CHECK_REPLY, topics: [] };
  }
  var nm = nameOf(text); if (nm) this.name = nm;
  var rel = norm(text).match(PEOPLE); if (rel && rel[1] && !/^(dog|cat|puppy|friends|mates|kids|children)$/.test(rel[1])) { if (this.who && this.who !== rel[1]) { this.far = false; this.pro = null; } this.rel = rel[1]; this.who = rel[1]; }
  var n = fixTypos(norm(text)), words = n.trim().split(' ').length, r = rank(text), self = this;
  var said0 = this.lastSaid; this.lastSaid = n;
  var meta = this.meta(n, words, r, said0);
  if (meta) return meta;
  this.answered = this.answered || {};
  Object.keys(ANSWERED).forEach(function (k) { if (ANSWERED[k][0].test(n)) self.answered[k] = 1; });
  var o = this.own(n);
  if (o) return o;
  var h = this.heard(text, n);
  if (h) return h;
  var u = this.understand(text, n, words, r);
  if (u) return u;
  this.context = (this.context || '') + ' ' + n;
  if (r[1] && MOOD[r[0].topic] && !MOOD[r[1].topic] && r[1].score >= (r[0].topic === 'general' ? 2 : 3) && r[1].score >= r[0].score * (r[0].topic === 'general' ? 0.4 : 0.6)) r = [r[1], r[0]].concat(r.slice(2));
  var top = r[0] && r[0].score >= 2 ? r[0] : null;
  var kind = kindOf(n), rep = null, prefix = '', mode = 'topic', care = false;
  /* short asides and silence inside a conversation stay with the active topic */
  var strong = top && (top.score >= 3 || words > 12) && !(this.topic && (kind === 'silence' || words <= 5 && top.score < 4 && !(MOOD[this.topic] && !MOOD[top.topic] && top.score >= (words <= 3 ? 2 : 3))));
  /* "work" on its own, after a sleep or worry topic, names the cause */
  if (top && this.topic && MOOD[this.topic] && !MOOD[top.topic] && top.score >= 2 && words <= 3) strong = true;
  /* "useless", "a burden" and the like always get a self-worth reply, even after "idk" or "lol" */
  var sw = n.match(SELF_WORTH);
  if (sw) { top = { topic: 'selfcritic', score: 9 }; strong = true; }
  /* "she has tests on friday" after talking about mum stays about mum, and tests mean medical ones */
  if (!sw && this.topic && PERSON[this.topic] && !(r[0] && /^(caring|grief)$/.test(r[0].topic) && r[0].score >= 9) && (THIRD.test(n) || this.topic === 'caring' && MEDICAL.test(n))) {
    top = { topic: this.topic, score: top ? top.score : 3 }; strong = false;
    r = r.filter(function (x) { return x.topic !== 'health' && x.topic !== 'exams'; });
  }
  /* a short "what if it goes wrong" or "can't sleep" inside a bigger topic stays with the bigger topic */
  if (top && this.topic && MOOD[top.topic] && !MOOD[this.topic] && words <= 10) { top = { topic: this.topic, score: top.score }; strong = false; }
  if (/\b(died|passed away|passed on|funeral|put down|put to sleep)\b/.test(n) && !/\b(phone|battery|laptop|car|charger|wifi|internet|tv|signal|console|ps5|xbox|tablet|ipad|kindle|headphones|airpods|plant|plants|fish|goldfish)\b.{0,15}\b(died|is dead|went dead)\b/.test(n) && !/\b(i|i'?m|im) (nearly |almost )?died\b/.test(n) && !/\b(laughed|laughing|embarrass\w*|awkward|wrong moment|cringe)\b/.test(n)) { top = { topic: 'grief', score: 9 }; strong = true; r = r.filter(function (x) { return x.topic !== 'family' && x.topic !== 'caring'; }); }
  var young = n.match(YOUNG);

  if (young && (/^(home|family)$/.test(this.topic) || top && /^(home|family)$/.test(top.topic) || /argu|fight|shout|scream|yell|drink|drunk|hit/.test(this.context || ''))) {
    rep = YOUNG_HOME.replace('{AGE}', young[1] || young[2]); top = { topic: 'home' }; mode = 'care'; care = true;
  } else if (sw) {
    var w = sw[1], adj = /^(useless|worthless|pathetic)$/.test(w);
    rep = this.pick(SW.filter(function (x) { return adj || x.indexOf('{Q}') < 0; }));
    if (rep) rep = rep.replace('{F}', SW_FEEL[w] || w).replace('{Q}', w.charAt(0).toUpperCase() + w.slice(1));
    else rep = this.pick(VOICE.selfcritic.f) || this.pick(VOICE.selfcritic.r);
    mode = 'follow';
  } else if (!top && (kind === 'greet' || kind === 'notgreat') && !this.topic) {
    rep = this.pick(FOLLOW[kind]); mode = 'plain';
  } else if (this.topic && words <= 8 && /\band\b|,|\./.test(text) && r.length >= 2 && r[1].score >= 3 && NOUN[r[0].topic] && NOUN[r[1].topic] && r[0].topic !== this.topic && r[1].topic !== this.topic) {
    /* "work mostly. and my dad": two new things named in a short answer */
    var a1 = NOUN[r[0].topic], b1 = NOUN[r[1].topic];
    rep = a1.charAt(0).toUpperCase() + a1.slice(1) + ' and ' + b1 + ', that\'s two heavy things at once. Which one\'s louder tonight?';
    top = r[0]; mode = 'follow';
  } else if (this.topic && words <= 14 && (!strong || top.topic === this.topic)) {
    mode = 'follow';
    var tp = this.topic, ex = EXTRA[tp] || {}, others = r.filter(function (x) { return x.score >= 2 && x.topic !== tp; });
    var tm = /\b(since|for|ago|last|every|each)\b/.test(n) ? null : n.match(TIME);
    if (!rep && ex.p) for (var i = 0; i < ex.p.length && !rep; i++) if (ex.p[i][0].test(n) && !this.said[ex.p[i][1]]) { rep = ex.p[i][1]; this.said[rep] = 1; }
    if (!rep && tm && ex.t) {
      var who = /rent|landlord/.test(this.context) ? 'Your landlord' : /loan|credit|klarna|lender/.test(this.context) ? 'The lender' : 'Whoever it\'s owed to';
      var tw = tm[1].replace(/^(on|this|in) /, '');
      tw = /day$/.test(tw) ? tw.charAt(0).toUpperCase() + tw.slice(1) : tw;
      rep = this.pick(ex.t); if (rep) rep = rep.replace('{T}', tw).replace('{WHO}', who).replace(/^([a-z])/, function (c) { return c.toUpperCase(); });
    }
    if (!rep && kind === 'whatdo') rep = this.pick(ex.n) || this.pick(FOLLOW.whatdo);
    if (!rep && kind === 'shouldtext') rep = this.pick(FOLLOW.shouldtext);
    /* a bare "yeah" gets a short follow-up; anything with more in it gets the topic's own */
    if (!rep && (kind === 'thanks' || kind === 'silence' || kind === 'ok' || words <= 6 && FOLLOW[kind] && kind !== 'more')) rep = this.pick(FOLLOW[kind]);
    rep = rep || this.pick(VOICE[tp].f) || this.pick(VOICE[tp].r) || this.pick(FOLLOW.more);
    top = { topic: tp, score: 0 };
  } else if (top) {
    if (kind === 'shouldtext') rep = this.pick(FOLLOW.shouldtext);
    var ep = (EXTRA[top.topic] || {}).p || [];
    for (var j = 0; j < ep.length && !rep; j++) if (ep[j][0].test(n) && !this.said[ep[j][1]]) { rep = ep[j][1]; this.said[rep] = 1; }
    if (!rep && words <= 3 && NOUN[top.topic]) { var key = NOUN[top.topic].replace(/^your |s$/g, ''); rep = this.pick(VOICE[top.topic].r.filter(function (x) { return x.toLowerCase().indexOf(key) >= 0; })); }
    rep = rep || this.pick(VOICE[top.topic].r) || this.pick(VOICE[top.topic].f);
    if (!rep && r[1] && r[1].score >= 2) { top = r[1]; rep = this.pick(VOICE[top.topic].r); }
  } else if (this.topic) {
    mode = 'follow';
    rep = (kind === 'whatdo' && (this.pick((EXTRA[this.topic] || {}).n) || this.pick(FOLLOW.whatdo))) || this.pick(VOICE[this.topic].f) || this.pick(FOLLOW.more);
    top = { topic: this.topic, score: 0 };
  }
  if (!rep) {
    var rf = this.reflect(n, words);
    if (rf) return { safety: false, text: rf, topics: [], fallback: true, reflect: true };
    var f = FALLBACK[Math.min(this.fb++, FALLBACK.length - 1)];
    return { safety: false, text: f, topics: [], fallback: true };
  }
  if (mode === 'plain') return { safety: false, text: rep, topics: [] };

  var changed = top.topic !== this.topic;
  var sq = splitQ(rep), body = sq[0], len = (body.match(/[.!;](\s|$)/g) || []).length;
  if (mode === 'topic' && len <= 2 && !this.lastPrefix) {
    /* Sometimes hand their words back, sometimes acknowledge, mostly just answer. */
    var e = changed ? echoOf(text) : '', roll = Math.random();
    if (e && roll < 0.4) prefix = (this.pick(ECHO) || '').replace('{E}', e);
    else if (roll < (changed ? 0.35 : 0.15) && !/^(Oh|Oof|Ah|That|Of course|Yeah|Honestly|I'm)/.test(rep) && !/\b(lol|lmao|haha|im fine|i'm fine)\b/.test(n)) prefix = this.pick(ACKS) || '';
  }
  if (this.feelPrefix) { prefix = this.feelPrefix; this.feelPrefix = ''; }
  this.lastPrefix = prefix;
  var parts = [prefix, body];
  if (mode === 'topic' && len <= 1) {
    /* a second topic only when it's clearly part of what they meant */
    var second = r.filter(function (x) { return x.topic !== top.topic; })[0];
    if (second && second.score >= 4 && second.score >= top.score * 0.8 && !NO_BRIDGE[second.topic] && VOICE[second.topic]) parts.push(VOICE[second.topic].b);
    else CUES.forEach(function (c, i) { if (!self.cued[i] && c[0].test(n) && parts.length < 3) { self.cued[i] = 1; parts.push(c[1]); } });
  }
  parts.push(sq[1]);
  this.topic = top.topic;
  var out = parts.filter(Boolean).join(' ').replace(/{N}/g, this.name);
  if (this.rel && /^(family|relationships|friendrift|regret|caring|grief)$/.test(top.topic)) out = out.replace(/\b(to|with|from|about|tell|ask|after|for) them\b/, '$1 your ' + this.rel).replace(/\bHow are they doing\b/, 'How is your ' + this.rel + ' doing').replace(/\bhow much they matter\b/, 'how much your ' + this.rel + ' matters');
  return { safety: false, care: care, text: out, topics: r.map(function (x) { return x.topic; }), topic: top.topic, changed: changed,
    page: care ? '' : T[top.topic].page, ch: T[top.topic].ch, name: T[top.topic].name };
};

/* ---------- Understanding layer: read a message as the answer to the last question, and notice feelings, people and good news ---------- */
var FEEL = {
  sad: ['hurt', 'sad', 'down', 'low', 'upset', 'miserable', 'depressed', 'gutted', 'heartbroken', 'blue', 'unhappy', 'crap', 'rubbish', 'awful', 'terrible', 'horrible'],
  anxious: ['anxious', 'nervous', 'worried', 'scared', 'afraid', 'frightened', 'panicky', 'on edge', 'terrified', 'uneasy', 'stressed', 'tense', 'overwhelmed'],
  angry: ['angry', 'furious', 'frustrated', 'annoyed', 'irritated', 'fuming', 'livid', 'mad', 'cross', 'pissed off', 'raging'],
  lonely: ['lonely', 'alone', 'isolated', 'left out', 'invisible'],
  numb: ['numb', 'empty', 'flat', 'hollow', 'grey', 'gray', 'meh'],
  tired: ['tired', 'exhausted', 'drained', 'worn out', 'knackered', 'shattered', 'burnt out', 'burned out'],
  hopeless: ['hopeless', 'stuck', 'lost', 'trapped', 'helpless', 'pointless'],
  ashamed: ['ashamed', 'embarrassed', 'guilty', 'stupid', 'useless', 'worthless', 'like a failure', 'like a burden'],
  better: ['better', 'calmer', 'lighter', 'relieved', 'okay', 'ok', 'alright', 'fine', 'calm', 'cared for', 'loved', 'safe'],
  happy: ['happy', 'glad', 'grateful', 'excited', 'proud', 'good', 'great', 'amazing', 'hopeful', 'content', 'peaceful']
};
var FEEL_TOPIC = { sad: 'grey', anxious: 'worry', angry: 'general', lonely: 'lonely', numb: 'grey', tired: 'sleep', hopeless: 'general', ashamed: 'selfcritic', better: 'goodthings', happy: 'goodthings' };
var FEEL_WORDS = []; Object.keys(FEEL).forEach(function (f) { FEEL[f].forEach(function (w) { FEEL_WORDS.push([w, f]); }); });
FEEL_WORDS.sort(function (a, b) { return b[0].length - a[0].length; });
var HIGH = /\b(really really|so so|so|really|very|extremely|incredibly|super|completely|totally|properly|absolutely|too)\b/;
var LOW = /\b(a bit|a little( bit)?|slightly|kind of|kinda|sort of|somewhat|a tad|a touch)\b/;

/* "i feel really sad", "i'm a bit anxious", "feeling numb": the feeling, how strong, and whether that's most of the message */
function feelingOf(n) {
  var m = n.match(/\b(i'?m|i am|im|i feel|i felt|i'?m feeling|im feeling|i am feeling|feeling|feel|made me feel|makes me feel|i get|i got|i'?ve been|ive been|i'?ve been feeling|ive been feeling)\s+((?:(?:a little bit|a little|a bit|really|so|very|bit|slightly|kind of|kinda|sort of|quite|extremely|totally|completely|properly|super|incredibly|too|just|all|pretty|actually|such a|such|feeling|been)\s+){0,3})([a-z' ]{2,20})/);
  if (!m) return null;
  var rest = ' ' + m[3] + ' ';
  for (var i = 0; i < FEEL_WORDS.length; i++) {
    var w = FEEL_WORDS[i][0];
    if ((rest.indexOf(' ' + w + ' ') === 0 || rest.slice(0, w.length + 2) === ' ' + w + ' ') && !/^ for (her|him|them|you|my|his|their)\b/.test(rest.slice(w.length + 1))) {
      var lvl = LOW.test(m[2]) ? 'low' : HIGH.test(m[2]) ? 'high' : 'mid';
      return { word: w, fam: FEEL_WORDS[i][1], lvl: lvl, words: m[2].trim() };
    }
  }
  return null;
}

var PEOPLE = /\b(?:my|our) (?:(?:best|close|old|little|big|older|younger) )?(niece|nephew|mum|mom|mother|dad|father|sister|brother|grandma|gran|granny|nan|nani|nana|dadi|grandad|grandpa|aunt|auntie|aunty|uncle|cousin|son|daughter|kids|kid|children|husband|wife|partner|boyfriend|girlfriend|bf|gf|friend|friends|mate|mates|flatmate|housemate|neighbour|neighbor|boss|manager|colleague|coworker|teacher|tutor|coach|therapist|doctor|gp|dog|cat|puppy|baby)\b|\b(a friend|a neighbour|a stranger|a colleague|someone|a man|a woman|a guy|a girl)\b/;
var ACT = /\b(brought|bought|made|gave|sent|cooked|called|rang|texted|messaged|hugged|visited|came round|came over|drew|took|helped|checked on|said|told|shouted|yelled|screamed|laughed|listened|stayed|sat|held|cuddled|lent|wrote|picked|came|stood up|defended|forgot|let me down|left|ignored|criticised|criticized|blamed|swore)\b/;
var POS = /\b(better|nice|lovely|good|kind|kindly|helped|helps|calm|calmer|laugh|laughed|smile|smiled|happy|relief|relieved|glad|grateful|fun|enjoyed|warm|cared|proud|cheered|sweet|thoughtful|treat|snacks|flowers|soup|picture|cuddle|hug|hugged|well done|made my day|check on|checked on|listened|doing well|did well|done well|proud of me|good job|great job|praised|complimented|believed in me)\b/;
var NEG_ACT = /\b(shout|shouted|yell|yelled|scream|screamed|horrible|awful|hate|mean|rude|ignored|ignore|hurt|criticis\w*|blamed|laughed at|mocked|swore)\b/;
var WIN = /(^ ?|\b(i|i'?ve|ive|i have|we|i just|i finally|i actually)\s+)(finally |just |actually )?(finished|passed (my|the|it|all)|got the job|got the place|got in|got into|got offered|got promoted|got a promotion|did it|managed to|handed (it|my \w+) in|submitted|nailed it|got through it)\b/;
var DOUBT = /\b(but|don'?t know|dont know|no idea|should i|scared|worried|nervous|not sure|anxious|terrified|dread\w*|died|passed away|funeral|still feel|mistake|fraud|don'?t deserve|dont deserve|imposter|impostor|lucky)\b/;

/* turn their words round: "my niece brought me snacks" -> "your niece brought you snacks" */
function flip(s) {
  return s.replace(/\b(i'?m|im)\b/g, 'you’re').replace(/\bi am\b/g, 'you are').replace(/\b(i'?ve|ive)\b/g, 'you’ve').replace(/\b(i'?ll|ill)\b/g, 'you’ll')
    .replace(/\bi was\b/g, 'you were').replace(/\bi\b/g, 'you').replace(/\bmy\b/g, 'your').replace(/\bme\b/g, 'you').replace(/\bmyself\b/g, 'yourself').replace(/\bmine\b/g, 'yours').replace(/\bam\b/g, 'are');
}
function clause(n) {
  /* the part of the message worth handing back: up to the first break, at most 12 words */
  var c = n.trim().replace(/^(and|but|so|well|actually|um|erm|oh|yeah|yes|no|maybe|honestly|tbh|like|just)\s+/, '').split(/\s*(?:[.!?;]|\bbut\b|\bwhich\b|\bthat made\b|\band it\b|\band that\b)\s*/)[0];
  var w = c.split(' '); if (w.length > 16) c = w.slice(0, 16).join(' ');
  return c.replace(/\s+$/, '');
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

var CHIPS = {
  start: ['I can’t sleep', 'I’m worried about something', 'I feel low', 'I just need to vent'],
  safety: ['I’m safe for now', 'I’m not safe', 'I’ll call one of them'],
  helps: ['Talking to someone', 'Music or a show', 'Fresh air or a walk', 'Nothing helps right now'],
  moment: ['Someone was kind to me', 'A good cup of tea', 'Nothing, really'],
  person: ['A friend', 'Someone in my family', 'No one really'],
  feeling: ['A bit better', 'About the same', 'Worse'],
  yesno: ['Yes', 'Not really', 'I’m not sure'],
  cause: ['Work', 'Family', 'Money', 'Myself', 'I don\u2019t know'],
  causeor: ['Something happened', 'Work', 'Family', 'Just a general heaviness'],
  while: ['For a while now', 'Tonight is worse', 'Both, really'],
  onething: ['One thing', 'Everything', 'I\u2019m not sure'],
  feltgood: ['It really helped', 'I felt cared for', 'It made me cry a bit'],
  felthurt: ['Hurt', 'Embarrassed', 'Angry', 'Numb'],
  open: []
};
/* what a reply's closing question is asking for */
function expectOf(text) {
  var q = (String(text).match(/[^.!?]*\?\s*$/) || [''])[0].trim().toLowerCase();
  if (!q) return null;
  if (/safe right now|feel safe tonight|somewhere you feel safe|somewhere safer|are you safe/.test(q)) return 'safety';
  if (/what (usually )?helps|what would help|what could help|what might help|kind thing you could do|feel looked after|helps you|helps, even/.test(q)) return 'helps';
  if (/for a while, or|or is tonight worse/.test(q)) return 'while';
  if (/about one thing, or/.test(q)) return 'onething';
  if (/brought it on, or|general heaviness/.test(q)) return 'causeor';
  if (/\b(good|one|a|small|that) moment\b|good thing|went fine|good bits|quiet good|kind thing someone|looking forward/.test(q)) return 'moment';
  if (/\bwho\b|\banyone\b|\bsomeone\b|one person|is there one adult/.test(q)) return 'person';
  if (/how (are|do) you feel|how did (it|that) feel|how does it feel|how are you (doing|holding|feeling)|feeling (about it )?(right )?now/.test(q)) return 'feeling';
  if (/what happened|what did (they|he|she)|tell me more|start with one word/.test(q)) return 'tell';
  if (/^(what|do you know)/.test(q) && /what\u2019?'?s the worry|what\u2019?'?s it about|what\u2019?'?s (been )?(on your mind|keeping you up|going on|going round|weighing)|what\u2019?'?s behind it|brought it on/.test(q)) return 'cause';
  if (/^(is|are|do|does|did|could|would|can|has|have|was|were|will|shall|want)\b/.test(q)) return 'yesno';
  return 'open';
}

/* exact quick-reply answers, and their typed equivalents */
var ANSWERS = [
  [/^ ?(i'?m |im )?safe for now\b|^ ?(yes |yeah )?i'?m safe\b|^ ?im safe\b/, 'safety', ['I’m really glad. Would you be willing to call one of those lines, or tell someone you trust, even tomorrow?'], 'yesno'],
  [/\b(not safe|unsafe|in danger)\b/, 'any', ['SAFE'], null],
  [/\b(i'?ll|ill|i will|going to) (call|ring|text|message) (one of them|them|someone|samaritans|umang|childline)\b/, 'any', ['Thank you. That takes courage. I’ll be here if you want to come back after. Is there anything you need before you call?'], 'yesno'],
  [/^ ?talking to (someone|a friend|people|my \w+)\b/, 'any', ['Talking helps a lot of people. Who’s someone you could talk to, even just by message tomorrow?'], 'person'],
  [/^ ?music or a show\b|^ ?(music|a show|tv|a film|a podcast)\s*$/, 'any', ['Something gentle to listen to or watch can give your mind a rest. Is there something calm you could put on now?'], 'yesno'],
  [/^ ?fresh air or a walk\b|^ ?(a walk|walking|fresh air|going outside)\s*$/, 'any', ['Moving, and a bit of air, really can help. Could you plan a short walk for tomorrow morning?'], 'yesno'],
  [/^ ?nothing helps( right now)?\b/, 'any', ['That’s a hard place to be, and it’s okay to say so. Sometimes it’s enough just to get through to the morning. Is there one tiny thing that makes it even slightly less bad?'], 'yesno'],
  [/^ ?someone was kind to me\b/, 'any', ['That counts for a lot. Who was it, and what did they do?'], 'open'],
  [/^ ?a good cup of tea\b/, 'any', ['A good cup of tea is a proper small good thing. Could you have another one, or put it on tomorrow’s list?'], 'yesno'],
  [/^ ?(nothing,? really|nothing really)\s*$/, 'moment', ['That’s okay, some days are thin on good bits. What’s one thing you’re looking forward to, even slightly?'], 'moment'],
  [/^ ?a friend\s*$/, 'any', ['A friend is a good place to start. Could you send them a short message tomorrow, even just to say hello?'], 'yesno'],
  [/^ ?someone in my family\s*$/, 'any', ['Family can be a good place to start, if they’re kind to you. Who in your family would you feel okay talking to?'], 'person'],
  [/^ ?(no one|nobody|noone|no one really|nobody really)\s*$/, 'any', ['That’s a lonely place to be tonight, and I’m sorry. Is there anyone, even someone you’ve lost touch with, who’d be glad to hear from you?'], 'person'],
  [/^ ?(a (bit|little|tiny bit) better|bit better|better|much better|feeling better|a little better)\s*$/, 'any', ['A bit better is still better. What helped shift it, even slightly?', 'I\u2019m glad it\u2019s a little better. What helped?'], 'helps'],
  [/^ ?about the same\s*$/, 'any', ['That’s okay; not worse still counts. What would help it shift, even a little?'], 'helps'],
  [/^ ?(worse|a bit worse|much worse)\s*$/, 'any', ['I’m sorry it’s worse. What’s making it heavier right now?'], 'open'],
  [/^ ?something happened today\s*$/, 'any', ['Okay. What happened?'], 'open'],
  [/^ ?it'?s been building( for a while)?\s*$/, 'any', ['Things that build up slowly are often the heaviest. What’s been piling up?'], 'open'],
  [/^ ?(it'?s )?hard to explain\s*$/, 'any', ['That’s okay, it doesn’t have to make sense. Could you start with one word for how it feels?'], 'feeling'],
  [/^ ?(myself|me|it'?s me|its me|it'?s myself)\s*$/, 'any', ['Being hard on yourself at night is so common, and so tiring. What\u2019s the thing you keep telling yourself?'], 'tell'],
  [/^ ?(it'?s )?(a )?general heaviness\s*$/, 'any', ['A general heaviness is still real, even without a reason to point at. Has it been around for a while?'], 'yesno'],
  [/^ ?it (really )?helped\s*$/, 'any', ['I\u2019m glad. Moments like that are worth holding on to for the harder days. Could you tell them it meant something to you?'], 'yesno'],
  [/^ ?i felt (cared for|loved|looked after)\s*$/, 'any', ['That\u2019s worth holding on to. Feeling cared for is one of the best things there is on a heavy day. Could you tell them it meant something to you?'], 'yesno'],
  [/^ ?it made me cry( a bit)?\s*$/, 'any', ['That\u2019s okay. Sometimes kindness lets out what\u2019s been held in. How are you feeling now?'], 'feeling'],
  [/^ ?(for a while( now)?|a while now|for ages|for weeks|for months)\s*$/, 'any', ['When it\u2019s settled in for a while, it\u2019s worth taking seriously. What\u2019s changed, do you think?'], 'tell'],
  [/^ ?tonight is worse\s*$/, 'any', ['Some nights are heavier than others. Did something today set it off?'], 'yesno'],
  [/^ ?both,? really\s*$/, 'any', ['That sounds like a lot to carry. What would help, even a little, tonight?'], 'helps'],
  [/^ ?one thing\s*$/, 'any', ['Okay. What\u2019s the one thing?'], 'tell'],
  [/^ ?everything\s*$/, 'onething', ['When it\u2019s everything, it\u2019s hard to know where to start. What feels heaviest tonight?'], 'cause'],
  [/^ ?something happened\s*$/, 'any', ['Okay. What happened?'], 'tell'],
  [/^ ?(just )?a general heaviness\s*$/, 'any', ['A general heaviness is still real, even without a reason to point at. Has it been around for a while?'], 'yesno'],
  [/^ ?i just need to vent\s*$/, 'any', ['Go ahead, I’m listening, and you don’t have to make it tidy. What’s going on?'], 'open']
];

var FEEL_REPLY = {
  sad: { high: '{W} is a lot to carry at night. I’m sorry. Do you know what’s brought it on, or is it more of a general heaviness?', low: '{W} still counts. Do you know what’s behind it tonight?', mid: 'I’m sorry you’re feeling {w}. Do you know what’s brought it on, or is it more of a general heaviness?' },
  anxious: { high: 'Feeling {w} is horrible, and night makes everything louder. What’s the worry, if you can name it?', low: '{W} is worth listening to, even when it’s small. What’s it about?', mid: 'Feeling {w} is horrible, especially at night. What’s the worry, if you can name it?' },
  angry: { high: '{W} sounds like a lot to hold. Something must have pushed you hard. What happened?', low: '{W} makes sense if something’s rubbed you up the wrong way. What happened?', mid: 'Feeling {w} usually means something mattered to you. What happened?' },
  lonely: { high: 'Feeling {w} at night is one of the hardest things, and I’m glad you said it here. Has it been like this for a while, or is tonight worse?', low: '{W} is worth saying out loud. Has it been like this for a while, or is tonight worse?', mid: 'Feeling {w} at night is one of the hardest things. I’m glad you said it here. Has it been like this for a while, or is tonight worse?' },
  numb: { high: 'Feeling {w} can be its own kind of hard, because there’s nothing to point at. How long has it felt like this?', low: '{W} is still a feeling worth noticing. How long has it been like this?', mid: 'Feeling {w} can be its own kind of hard, because there’s nothing to point at. How long has it felt like this?' },
  tired: { high: 'Being {w} makes everything heavier. Is it more tired in your body, or tired of everything going on?', low: '{W} adds up over a day. Is it more your body, or your head?', mid: 'Being {w} makes everything heavier. Is it more tired in your body, or tired of everything going on?' },
  hopeless: { high: 'Feeling {w} is really heavy, and I’m glad you told me. Is it about one thing, or everything at the moment?', low: '{W} is a hard place to sit. Is it about one thing in particular?', mid: 'Feeling {w} is really heavy, and I’m glad you told me. Is it about one thing, or everything at the moment?' },
  ashamed: { high: 'Feeling {w} is painful, but it usually means you care about getting things right. What happened?', low: '{W} can sit with you all evening. What happened?', mid: 'Feeling {w} is painful, but it usually means you care about getting things right. What happened?' },
  better: { high: 'I’m really glad you feel {w}. What helped?', low: '{W} is still better. What helped shift it?', mid: 'I’m glad you feel {w}. What helped?' },
  happy: { high: 'That’s lovely to hear. What’s made today feel so {w}?', low: '{W} is worth noticing. What’s behind it?', mid: 'That’s lovely to hear. What’s made you feel {w}?' }
};
/* "really really angry", "a bit anxious", or just "sad", ready to drop into a reply */
function feelPhrase(f) {
  var mod = f.lvl === 'mid' ? '' : f.words.replace(/\b(just|feeling|been|actually|all|pretty|such a|such|quite)\b/g, '').replace(/\s+/g, ' ').trim();
  return (mod ? mod + ' ' : '') + f.word;
}
function feelReply(f, told) {
  var p = feelPhrase(f), t = FEEL_REPLY[f.fam][f.lvl].replace(/\{W\}/g, cap(p)).replace(/\{w\}/g, p);
  /* they've already said what happened: ask what would help instead */
  return told ? t.replace(/(What happened|What\u2019s it about|Do you know what\u2019s brought it on, or is it more of a general heaviness|Do you know what\u2019s behind it tonight)\?$/, 'What would help you feel a bit more settled about it tonight?') : t;
}

var REFLECT = ['{C}. How has that left you feeling?', '{C}. What’s that been like for you?', 'So {c}. What part of it is staying with you tonight?', '{C}. Is that what’s on your mind most, or is there more to it?'];

Conversation.prototype.understand = function (text, n, words, r) {
  var expect = this.expect, self = this;
  var top = r[0] && r[0].score >= 2 ? r[0] : null, cause = top && !MOOD[top.topic] && top.score >= 3;
  function out(t, topic, next) { self.nextExpect = next; return { safety: false, text: t, topics: [], topic: topic || self.topic, understood: true }; }
  var a = n.trim();

  /* 1. quick replies and their typed equivalents */
  for (var i = 0; i < ANSWERS.length; i++) {
    var A = ANSWERS[i];
    if ((A[1] === 'any' || A[1] === expect) && A[0].test(a)) {
      if (A[2][0] === 'SAFE') return { safety: true, text: SAFE_REPLY, topics: [] };
      var t = this.pick(A[2]) || A[2][0];
      return out(t, null, A[3]);
    }
  }

  var person = n.match(PEOPLE), who = person ? (person[1] ? 'your ' + person[1] : person[2]) : null;
  var pos = POS.test(n), neg = NEG_ACT.test(n), win = WIN.test(n) && !DOUBT.test(n), feel = feelingOf(n);
  var c = clause(n), cf = flip(c);
  if (!feel && words <= 3 && !BARE.test(n)) feel = feelingOf(' i feel ' + a.replace(/^(i'?m|im|i am|i feel|feeling)\s+/, '') + ' ');

  /* 2. an answer to "what helps" or "a good moment" */
  if ((expect === 'helps' || expect === 'moment') && !cause && words <= 25 && !BARE.test(n)) {
    if (who && (pos || ACT.test(n)) && !neg) { this.told = true; return out('That’s lovely. ' + cap(cf) + '. Small kind things like that matter more than they look, especially on a heavy day. How did it feel?', null, 'feltgood'); }
    if (expect === 'helps' && !/^(no|not|nothing|idk|dunno)\b/.test(a)) return out(cap(cf.replace(/\s*(usually |always |sometimes |normally )?helps?\b.*$/, '')) + ', that’s worth knowing about yourself. Could you do a bit of that tonight, or plan it for tomorrow?', null, 'yesno');
    if (expect === 'moment' && pos) return out('That’s a good one to hold on to: ' + cf + '. Moments like that are easy to lose by bedtime. How did it feel at the time?', 'goodthings', 'feeling');
  }
  if (!cause && words <= 15 && /\b(usually helps|always helps|really helps|helps me|that helps|it helps|helped me|helps a bit|helps a lot|makes me feel better|calms me( down)?)\b/.test(n) && !who) {
    return out(cap(cf.replace(/\s*(usually |always |really |sometimes |normally )?(helps?|helped)( me| a bit| a lot)?\b.*$/, '').replace(/\s*(makes you feel better|calms you( down)?)\b.*$/, '')) + ', that\u2019s worth knowing about yourself. Could you do a bit of that tonight, or plan it for tomorrow?', null, 'yesno');
  }
  /* 3. an answer to "who" */
  if (who && /^(dog|cat|puppy)$/.test(person[1] || '') && !NEG_ACT.test(n) && /\b(helps?|helped|next to me|with me|on my lap|cuddl\w*|company|here|asleep on)\b/.test(n) && !/\b(died|dead|dying|put down|put to sleep|passed|lost|missing|ran away|ill|sick|poorly|vet|hit by)\b/.test(n)) return out(cap(who) + ' being there counts for a lot. Animals are good company on a hard night. Is there anything else that helps, even a little?', null, 'helps');
  if (who && !cause && (expect === 'person' || /^(lonely|friendrift)$/.test(this.topic || '') && !ACT.test(n))) {
    var close = /\b(used to be close|lost touch|haven'?t spoken|havent spoken|drifted|been a while)\b/.test(n);
    return out(cap(who) + (close ? '. Even after a while, a short message often lands better than you’d think.' : ' sounds like a good person to have.') + ' Could you send them a short message tomorrow, even just to say hello?', null, 'yesno');
  }
  /* 4. a bare yes, no or not sure to a yes/no question */
  if (expect === 'yesno' && /^ ?(yes|yeah|yep|yh|ya|yup|sure|ok|okay|i will|i could|i can|probably|maybe)\s*$/.test(a)) return out(this.pick(['Good. When do you think you could do it?', 'Okay, good. What would make it a little easier to do?']) || 'Okay. Tell me a bit more?', null, 'open');
  if (expect === 'yesno' && /^ ?(no|nope|nah|not really|not yet|i can'?t|i cant|i don'?t think so|i dont think so)\s*$/.test(a)) return out(this.pick(['That’s okay. What gets in the way, do you think?', 'Fair enough. What would make it feel more possible?']) || 'That’s okay. Tell me more?', null, 'open');
  if (expect === 'yesno' && /^ ?(i'?m not sure|im not sure|not sure|idk|dunno|i don'?t know|i dont know|maybe)\s*$/.test(a)) return out(this.pick(['That’s fine, you don’t have to know tonight. What’s your best guess?', 'Not knowing is allowed. What would make it clearer?']) || 'That’s okay. Tell me more?', null, 'open');

  /* 5. good news */
  if (win && !neg) return out('Well done. ' + cap(flip(n.trim().split(/\s*(?:[.!?,;]|\band\b|\bso\b)\s*/)[0])) + ', and that’s worth letting land before the next thing. How do you feel now?', 'goodthings', 'feeling');
  /* 6. someone did something, kind or hurtful */
  var careful = top && /^(home|caring|grief|deceived|health)$/.test(top.topic);
  if (who && ACT.test(n) && !careful && words <= 25 && n.search(PEOPLE) < n.search(ACT)) {
    this.told = true;
    if (/\b(cried|crying|tears|teared up|welled up)\b/.test(n) && !neg) return out(cap(flip(n.trim().split(/\s*[.!?;]\s*/)[0])) + '. Sometimes kindness lets out what’s been held in. How are you feeling now?', top ? top.topic : null, 'feeling');
    if (pos && !neg && (/\b(helped|made me feel better|cheered me up|made my day|felt better|feel better)\b/.test(n) || feel && /^(better|happy)$/.test(feel.fam))) return out('That’s lovely. ' + cap(cf) + ', and it made a real difference. Small kind things like that matter more than they look. Could you tell them it meant something to you?', top ? top.topic : null, 'yesno');
    if (pos && !neg) return out('That’s lovely. ' + cap(cf) + '. Small kind things like that matter more than they look. How did it feel?', top ? top.topic : null, 'feltgood');
    if (neg) return out('That sounds hurtful. ' + cap(cf) + '. How did you feel when it happened?', top ? top.topic : null, 'felthurt');
  }
  /* 7. a feeling, said plainly */
  /* with a named cause ("sad because my grandma is in hospital") the cause leads and the feeling is acknowledged first */
  var named = top && !MOOD[top.topic] && (top.score >= 3 || words > 8 && top.score >= 2) && top.topic !== FEEL_TOPIC[feel ? feel.fam : ''];
  if (feel && this.asked && this.asked[qOf(feelReply(feel, this.told))]) feel = null;
  if (feel && !named && !/\b(because|since|after|about)\b/.test(n)) return out(feelReply(feel, this.told), FEEL_TOPIC[feel.fam], feel.fam === 'better' ? 'helps' : 'open');
  if (feel && top) this.feelPrefix = (/^(sad|lonely|hopeless|numb|ashamed|tired)$/.test(feel.fam) ? 'I’m sorry you’re feeling ' : 'It makes sense to feel ') + feelPhrase(feel) + '.';
  else if (feel && !top) return out(feelReply(feel, this.told), FEEL_TOPIC[feel.fam], 'open');
  return null;
};

/* owning up to having been absent, and saying they're trying */
Conversation.prototype.own = function (n) {
  var who = this.rel ? 'your ' + this.rel : 'them', list = null;
  if (/\b(haven'?t|havent|have not|wasn'?t|wasnt|was not) (really )?(been )?there for (him|her|them|my)\b|\bi('ve|ve| have)?( been)? (ignored|ignoring|neglected|neglecting) (him|her|them|my)\b/.test(n)) {
    list = ['That sounds like it’s sitting heavily with you. Noticing you’ve been distant from ' + who + ' already counts for something. What’s one small thing you could do for ' + who + ' this week?'];
  } else if (n.trim().split(' ').length <= 14 && /\b(i am|i'?m|im) (still |really )?(trying|working on (it|that))\b/.test(n) && !/\btrying (not )?to (sleep|die|cope)\b/.test(n)) {
    list = ['Trying counts, especially when it’s been this way for a long time. What has trying looked like with ' + who + ' so far?'];
  }
  var t = list && this.pick(list);
  return t ? { safety: false, text: t, topics: ['regret'], topic: this.topic || 'regret', changed: false } : null;
};

/* when nothing else fits: hand their words back and ask openly, never the same line twice */
Conversation.prototype.reflect = function (n, words) {
  var c = clause(n);
  if (words < 2 || !/[a-z]{3}/.test(c) || /^(blah|meh|ugh|hmm+|idk|ok|k)$/.test(c.trim())) return this.pick(['I’m here. Say it however it comes out; it doesn’t have to make sense. What’s going on?', 'Take your time. What’s on your mind?']);
  var t = this.pick(REFLECT);
  return t ? t.replace('{C}', cap(flip(c))).replace('{c}', flip(c)) : null;
};

var api = { CHIPS: CHIPS, expectOf: expectOf, feelingOf: feelingOf, isAbuse: isAbuse, ABUSE_REPLY: ABUSE_REPLY, ABUSE_FOLLOW: ABUSE_FOLLOW, needsCheck: needsCheck, CHECK_REPLY: CHECK_REPLY, EXTRA: EXTRA, SW: SW, isUnsafe: isUnsafe, rank: rank, score: score, Conversation: Conversation, TOPICS: T, VOICE: VOICE, FOLLOW: FOLLOW, ACKS: ACKS, ECHO: ECHO, FALLBACK: FALLBACK, SAFE_REPLY: SAFE_REPLY };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TalkEngine = api;
})(this);
