/* Charlotte's Finest: Battle Stadium — character + move data.
   Edit this file to tweak fighters, stats, attacks and looks. */

const TYPES = {
  BRAIN: { color: '#5878f0', beats: ['SNARK', 'BREW'] },
  SNARK: { color: '#a858c8', beats: ['SPORT', 'HYPE'] },
  SPORT: { color: '#e06030', beats: ['BREW', 'SMOKE'] },
  BREW:  { color: '#c89820', beats: ['BRAIN', 'SNARK'] },
  GRASS: { color: '#48a038', beats: ['STORM', 'BRAIN'] },
  STORM: { color: '#3890b8', beats: ['SMOKE', 'SPORT'] },
  SMOKE: { color: '#707080', beats: ['GRASS', 'HYPE'] },
  HYPE:  { color: '#e84890', beats: ['STORM', 'GRASS'] },
};

/* Move fields:
   type, pow (0 = status move), acc, desc, say (flavor line shown when used)
   hits:[min,max]  multi-hit      pri:1  goes first
   toasts:[...]    one pops up per hit (group-chat style notification)
   powFn:'numbers' random head-count power
   fx: [{k:'stage',who:'self'|'foe',stat:'atk'|'def'|'spd'|'acc',n,chance}
        {k:'status',s:'daze'|'sleep',chance} {k:'heal',f} {k:'drain',f}
        {k:'recoil',f} {k:'jinx'}]                                         */

const CHARS = [
  {
    id: 'agt', name: 'AGT', title: 'The Philly Encyclopedia', types: ['BRAIN'],
    hp: 85, atk: 100, def: 75, spd: 88,
    bio: "Raised on soft pretzels and box scores, AGT absorbed every Philadelphia stat ever recorded. Scholars believe he hasn't lost an argument about the Sixers since birth. Approach the group chat with caution.",
    intro: "Fun fact: you're about to lose.",
    look: { skin: '#f0c090', hair: '#503020', hairStyle: 'short', glasses: 'glasses', shirt: '#1848b0', shirtDetail: 'stripe', detail: '#d02030', pants: '#283048', shoes: '#f0f0f0', prop: 'phone', aura: 'spark' },
    moves: [
      { name: 'SIXERS DEEP CUT', type: 'BRAIN', pow: 75, acc: 100, desc: 'An obscure 76ers fact nobody asked for.', say: "\"The Sixers are named for 1776. But you knew that... right?\"" },
      { name: 'GO BIRDS', type: 'SPORT', pow: 80, acc: 90, desc: 'An Eagles chant with real force behind it.', say: '"E-A-G-L-E-S! EAGLES!"' },
      { name: 'WELL, ACTUALLY', type: 'BRAIN', pow: 45, acc: 100, desc: 'A correction that lowers the foe\'s ATTACK.', say: '"Well, actually, it was a cheesesteak WIT, not witout."', fx: [{ k: 'stage', who: 'foe', stat: 'atk', n: -1, chance: 100 }] },
      { name: 'BEATTY BURST', type: 'BRAIN', pow: 14, acc: 95, hits: [7, 8], desc: 'SPECIAL. 7-8 facts posted to the group chat all at once.', say: 'The group chat starts buzzing...',
        toasts: [
          'Wilt scored 100 in Hershey, PA in 1962 — as a Philadelphia WARRIOR.',
          'The Sixers won it all in 1967 and 1983.',
          'Moses said "Fo, Fo, Fo" in \'83. They went 12-1.',
          'The Philly Special was on 4th-and-goal.',
          'Eagles 41, Patriots 33. Super Bowl LII.',
          'The Eagles were founded in 1933.',
          'There are 72 Rocky steps at the Art Museum.',
          'Eagles 40, Chiefs 22. Super Bowl LIX.',
        ] },
    ],
  },
  {
    id: 'tyler', name: 'TYLER', title: 'CF Fantasy Honesty Broker', types: ['BRAIN', 'SPORT'],
    hp: 95, atk: 90, def: 85, spd: 75,
    bio: "The league's one trusted voice. Tyler will grade your trade honestly even when it hurts — especially when it hurts. Powered by waiver-wire research and a deli sub from the grocery store.",
    intro: "I'll be honest with you: this is a bad matchup for you.",
    look: { skin: '#f0c090', hair: '#703818', hairStyle: 'short', shirt: '#f07818', shirtDetail: 'apron', detail: '#2c8a3c', pants: '#303030', shoes: '#f0f0f0', prop: 'banana' },
    moves: [
      { name: 'WAIVER WIRE SNIPE', type: 'BRAIN', pow: 80, acc: 95, desc: 'Grabs the player you wanted at 3:01 AM.', say: '"He was sitting right there on waivers."' },
      { name: 'HONEST TRADE GRADE', type: 'SNARK', pow: 60, acc: 100, desc: 'Brutal honesty. Lowers the foe\'s DEFENSE.', say: '"I\'m giving that trade a D-minus. Respectfully."', fx: [{ k: 'stage', who: 'foe', stat: 'def', n: -1, chance: 100 }] },
      { name: 'WHO DEY', type: 'SPORT', pow: 15, acc: 70, desc: 'A Bengals attack. It is super weak. Because, well, the Bengals.', say: '"WHO DEY!" ...it barely does anything.' },
      { name: 'PUBLIX BANANA TOSS', type: 'GRASS', pow: 70, acc: 95, desc: 'Fresh produce, thrown hard. May leave the foe DAZED.', say: 'Straight from the produce aisle!', fx: [{ k: 'status', s: 'daze', chance: 30 }] },
    ],
  },
  {
    id: 'dom', name: 'DUKEY DOM', title: 'The Endurance Engine', types: ['SPORT'],
    hp: 125, atk: 72, def: 95, spd: 92, trait: 'endurance',
    bio: "Dukey Dom has never been seen out of breath. He runs before sunrise, after sunset, and probably in between. His loyal sidekick CHESTNUT keeps pace on four tiny legs and fears nothing.",
    intro: "Already ran ten miles this morning. This is my cooldown.",
    look: { skin: '#f0c090', hair: '#302018', hairStyle: 'short', hat: 'headband', hatColor: '#e02828', shirt: '#2038a0', shirtDetail: 'singlet', detail: '#f8f8f8', pants: '#181818', shorts: true, shoes: '#f0e020', sidekick: 'chestnut' },
    moves: [
      { name: 'TEMPO RUN', type: 'SPORT', pow: 65, acc: 100, desc: 'A steady hit that raises his own SPEED.', say: 'Dom settles into race pace.', fx: [{ k: 'stage', who: 'self', stat: 'spd', n: 1, chance: 100 }] },
      { name: 'MILE REPEATS', type: 'SPORT', pow: 25, acc: 95, hits: [2, 5], desc: 'Hits 2-5 times. He just keeps going.', say: '"One more. And one more after that."' },
      { name: 'CHESTNUT CHOMP', type: 'HYPE', pow: 55, acc: 100, pri: 1, desc: 'Chestnut strikes first, ankle-high.', say: 'CHESTNUT darts in at ankle height!' },
      { name: 'SECOND WIND', type: 'SPORT', pow: 0, acc: 100, desc: 'Conditioning pays off. Restores half his HP (3 uses per battle).', say: 'All that conditioning kicks in.', fx: [{ k: 'heal', f: 0.5 }] },
    ],
  },
  {
    id: 'lanky', name: 'LANKY D', title: 'The Lawn Whisperer', types: ['GRASS', 'STORM'],
    hp: 95, atk: 92, def: 80, spd: 70,
    bio: "Tall enough to check the gutters without a ladder, Lanky D reads the sky like a newspaper. His lawn is the envy of the neighborhood, and legend says the rain shows up when he asks it to.",
    intro: "Radar says there's a 100% chance of you losing.",
    look: { skin: '#f0c090', hair: '#806030', hairStyle: 'short', hat: 'straw', hatColor: '#e8d070', shirt: '#58a848', pants: '#806840', shoes: '#604020', tall: true, slim: true, prop: 'rake', aura: 'cloud' },
    moves: [
      { name: 'FRESH CUT STRIPES', type: 'GRASS', pow: 80, acc: 100, desc: 'Perfect diagonal mowing lines, at speed.', say: 'Perfect diagonal stripes. Not a blade out of place.' },
      { name: 'LEAF BLOWER', type: 'GRASS', pow: 55, acc: 100, desc: 'A loud gust at 7 AM. Lowers the foe\'s SPEED.', say: 'It is 7 AM on a Saturday.', fx: [{ k: 'stage', who: 'foe', stat: 'spd', n: -1, chance: 100 }] },
      { name: 'SUMMON DOWNPOUR', type: 'STORM', pow: 95, acc: 85, desc: 'Calls down a sudden rainstorm.', say: 'The sky goes dark. Lanky D raises one hand...' },
      { name: '7-DAY FORECAST', type: 'STORM', pow: 0, acc: 100, desc: 'Studies the radar. Raises his ATTACK and SPEED.', say: 'He checks three weather apps and nods slowly.', fx: [{ k: 'stage', who: 'self', stat: 'atk', n: 1, chance: 100 }, { k: 'stage', who: 'self', stat: 'spd', n: 1, chance: 100 }] },
    ],
  },
  {
    id: 'adam', name: 'NON-NBA ADAM', title: 'Commissioner of Sunday Hoops', types: ['SPORT', 'HYPE'],
    hp: 90, atk: 95, def: 78, spd: 85,
    bio: "Not to be confused with the other commissioner named Adam. This one runs the Sunday game with an iron thumb and a group text. If ten show up, it's a great day. If nine show up, somebody's getting an email.",
    intro: "Quick question first — are you in for Sunday?",
    look: { skin: '#f0c090', hair: '#403020', hairStyle: 'short', shirt: '#f8f8f8', shirtDetail: 'jersey', detail: '#d02030', pants: '#d02030', shorts: true, shoes: '#181818', prop: 'basketball' },
    moves: [
      { name: 'GOT NUMBERS?', type: 'HYPE', pow: 1, acc: 100, powFn: 'numbers', desc: 'Asks who\'s in for Sunday. Power depends on how many reply.', say: '"Do we have enough numbers to play Sunday?"' },
      { name: 'DYNASTY EMAIL', type: 'BRAIN', pow: 70, acc: 95, desc: 'A very long league email. May put the foe to SLEEP.', say: 'Subject: "Dynasty League Updates (Part 1 of 4)"', fx: [{ k: 'status', s: 'sleep', chance: 30 }] },
      { name: 'FAST BREAK FLOATER', type: 'SPORT', pow: 95, acc: 90, desc: 'Coast to coast, finished with a soft floater.', say: 'Full-court break... he lofts the floater... GOOD!' },
      { name: 'NEXT POINT WINS', type: 'HYPE', pow: 0, acc: 100, desc: 'Game point energy. Sharply raises his ATTACK.', say: '"Next point wins. Check ball."', fx: [{ k: 'stage', who: 'self', stat: 'atk', n: 2, chance: 100 }] },
    ],
  },
  {
    id: 'klyde', name: 'COLORADO KLYDE', title: 'The Mile-High Smart Mouth', types: ['SNARK'],
    hp: 88, atk: 98, def: 72, spd: 95, trait: 'comeback',
    bio: "Forged in thin mountain air, Klyde has a comeback loaded for every occasion — one witty, one rude. He will also tell you, correctly and at length, about Florida Gators football.",
    intro: "Oh good, a warm-up.",
    look: { skin: '#f0c090', hair: '#604028', hairStyle: 'short', hat: 'beanie', hatColor: '#6040a0', glasses: 'shades', mouth: 'smirk', shirt: '#404858', shirtDetail: 'zip', detail: '#e0e0e0', longSleeve: true, pants: '#283048', shoes: '#806040', aura: 'spark' },
    moves: [
      { name: 'WITTY COMEBACK', type: 'SNARK', pow: 75, acc: 100, desc: 'Clever. Annoyingly clever.', say: '"I\'d explain it to you, but I left my crayons at home."' },
      { name: 'RUDE COMEBACK', type: 'SNARK', pow: 100, acc: 80, desc: 'Not clever. Just rude. Hits hard, misses sometimes.', say: '"Nobody asked. Literally nobody."' },
      { name: 'STUPID JOKE', type: 'SNARK', pow: 50, acc: 100, desc: 'So dumb it leaves the foe DAZED.', say: '"Why did the scarecrow win an award? He was outstanding in his field."', fx: [{ k: 'status', s: 'daze', chance: 50 }] },
      { name: 'GATOR FACT CHECK', type: 'BRAIN', pow: 80, acc: 95, desc: 'A correct and unrequested Florida Gators fact.', say: '"Florida won titles in \'96, \'06 and \'08. Look it up."' },
    ],
    comebacks: [
      'KLYDE: "Wow. Did you practice that?"',
      'KLYDE: "Cool. My grandma hits harder."',
      'KLYDE: "That\'s it? I\'ve had worse sunburns."',
      'KLYDE: "Bold move for someone with your record."',
      'KLYDE: "I\'d clap, but I don\'t want to encourage you."',
      'KLYDE: "Was that the attack, or the warm-up?"',
      'KLYDE: "You hit like a preseason game."',
    ],
  },
  {
    id: 'chase', name: 'CHASE RANDOLPH', title: 'The Ramblin\' Wizard', types: ['SPORT', 'HYPE'],
    hp: 90, atk: 92, def: 82, spd: 82,
    bio: "A helluva engineer of outcomes. Chase discovered long ago that saying the opposite of what he wants makes it come true. He has been reverse-jinxing Georgia Tech games ever since, with mixed but magical results.",
    intro: "There's NO way I win this one. (wink)",
    look: { skin: '#f0c090', hair: '#503020', hairStyle: 'short', hat: 'wizard', hatColor: '#c8a020', shirt: '#182850', shirtDetail: 'stripe', detail: '#c8a020', longSleeve: true, pants: '#f0f0e8', shoes: '#182850', prop: 'wand', aura: 'spark' },
    moves: [
      { name: 'TRIPLE OPTION', type: 'SPORT', pow: 28, acc: 95, hits: [3, 3], desc: 'Old-school Tech football. Hits exactly 3 times.', say: 'Dive... keep... PITCH!' },
      { name: 'THRILLERDOME THREE', type: 'SPORT', pow: 85, acc: 90, desc: 'A Yellow Jackets dagger from deep.', say: 'From way downtown at the Thrillerdome... BANG!' },
      { name: '222 TO NOTHING', type: 'BRAIN', pow: 70, acc: 100, desc: 'Reminds the foe about the 1916 Cumberland game. Lowers DEFENSE.', say: '"Tech beat Cumberland 222-0 in 1916. Just saying."', fx: [{ k: 'stage', who: 'foe', stat: 'def', n: -1, chance: 50 }] },
      { name: 'REVERSE JINX', type: 'HYPE', pow: 0, acc: 100, desc: 'MAGIC. The foe\'s next attack backfires on itself.', say: '"Oh, you\'re DEFINITELY going to land your next attack."', fx: [{ k: 'jinx' }] },
    ],
  },
  {
    id: 'dadlani', name: 'MIAMI DADLANI', title: 'The 305 Live Wire', types: ['HYPE', 'SMOKE'],
    hp: 88, atk: 96, def: 74, spd: 100,
    bio: "He arrives fresh, fitted and fully charged, earrings catching the light. Miami Dadlani brings all of the energy to every room, with his sleek doberman sidekick at his heel and the Gators always on his mind.",
    intro: "LET'S GOOOO! Who's ready?!",
    look: { skin: '#b07848', hair: '#181818', hairStyle: 'slick', earrings: true, mouth: 'grin', shirt: '#f060a0', shirtDetail: 'open', detail: '#30c8c0', pants: '#f8f8f8', shoes: '#f8f8f8', chain: true, sidekick: 'doberman' },
    moves: [
      { name: 'MIAMI ENERGY', type: 'HYPE', pow: 0, acc: 100, desc: 'Brings ALL the energy. Raises ATTACK and SPEED.', say: 'The whole room just got louder.', fx: [{ k: 'stage', who: 'self', stat: 'atk', n: 1, chance: 100 }, { k: 'stage', who: 'self', stat: 'spd', n: 1, chance: 100 }] },
      { name: 'HOTBOX HAZE', type: 'SMOKE', pow: 75, acc: 100, desc: 'A thick green cloud. May leave the foe DAZED.', say: 'A suspiciously fragrant cloud rolls in...', fx: [{ k: 'status', s: 'daze', chance: 35 }] },
      { name: 'GATOR CHOMP', type: 'SPORT', pow: 85, acc: 95, desc: 'Two arms, one big chomp.', say: 'Arms out... CHOMP CHOMP!' },
      { name: 'DOBIE DASH', type: 'HYPE', pow: 55, acc: 100, pri: 1, desc: 'The doberman strikes first.', say: 'The doberman is off the leash!' },
    ],
  },
  {
    id: 'trey', name: 'TREYMAN', title: 'The Smokin\' Competitor', types: ['SMOKE', 'SPORT'],
    hp: 92, atk: 100, def: 80, spd: 80, trait: 'clutch',
    bio: "Treyman has never played a casual game of anything. Cornhole, wiffle ball, rock-paper-scissors: all of it counts. Smoke follows him wherever he goes, and so do disputed calls.",
    intro: "We're keeping score. We're ALWAYS keeping score.",
    look: { skin: '#f0c090', hair: '#402818', hairStyle: 'short', hat: 'cap', hatColor: '#b02020', mouth: 'angry', shirt: '#b02020', shirtDetail: 'jersey', detail: '#f8f8f8', pants: '#d8d8d0', shoes: '#181818', aura: 'smoke' },
    moves: [
      { name: 'SMOKE SHOW', type: 'SMOKE', pow: 85, acc: 95, desc: 'A rolling wall of smoke.', say: 'Smoke pours across the field!' },
      { name: 'SMOKE SCREEN', type: 'SMOKE', pow: 0, acc: 100, desc: 'Can\'t hit what you can\'t see. Lowers the foe\'s ACCURACY.', say: 'Everything disappears in the haze.', fx: [{ k: 'stage', who: 'foe', stat: 'acc', n: -1, chance: 100 }] },
      { name: 'YELL AT THE UMP', type: 'SNARK', pow: 70, acc: 100, desc: 'A bad call gets what it deserves. May lower DEFENSE.', say: '"ARE YOU KIDDING ME, BLUE?! THAT WAS A STRIKE!"', fx: [{ k: 'stage', who: 'foe', stat: 'def', n: -1, chance: 50 }] },
      { name: 'MUST-WIN MODE', type: 'SPORT', pow: 0, acc: 100, desc: 'It was never just a game. Sharply raises ATTACK.', say: '"It was NEVER just a game."', fx: [{ k: 'stage', who: 'self', stat: 'atk', n: 2, chance: 100 }] },
    ],
  },
  {
    id: 'willy', name: 'WILLYBOY', title: 'Mayor of the Barstool', types: ['BREW'],
    hp: 120, atk: 88, def: 100, spd: 45,
    bio: "Third stool from the left has a groove shaped exactly like Willyboy. He knows the bartender, the bartender's dog, and the wifi password. On weekends he migrates briefly to the home improvement store, then returns.",
    intro: "I was sitting here first.",
    look: { skin: '#f0c090', hair: '#705030', hairStyle: 'short', shirt: '#a03828', shirtDetail: 'flannel', detail: '#402018', longSleeve: true, pants: '#405080', shoes: '#604020', prop: 'bottle', stool: true },
    moves: [
      { name: 'HIGH LIFE TOSS', type: 'BREW', pow: 85, acc: 90, desc: 'Hurls a Miller High Life. The Champagne of Attacks.', say: 'A cold gold bottle sails across the bar!' },
      { name: 'OPEN A TAB', type: 'BREW', pow: 60, acc: 100, desc: 'Puts it on the foe\'s tab. Heals him for half the damage.', say: '"Put it on their tab."', fx: [{ k: 'drain', f: 0.5 }] },
      { name: 'ONE MORE ROUND', type: 'BREW', pow: 0, acc: 100, desc: 'Orders another. Restores half his HP (3 uses per battle).', say: '"One more, then I\'m leaving." (He is not leaving.)', fx: [{ k: 'heal', f: 0.5 }] },
      { name: 'LOWE\'S RUN', type: 'GRASS', pow: 80, acc: 95, desc: 'Came back from Lowe\'s with lumber and bad intentions.', say: 'He went in for one screw and came out with a 2x4.' },
    ],
  },
  {
    id: 'aaron', name: 'SOCCER AARON', title: 'The Quiet Striker', types: ['SPORT', 'STORM'],
    hp: 82, atk: 98, def: 80, spd: 105,
    bio: "Soccer Aaron says about nine words a week, and six of them are \"Go Heels.\" He prefers the far corner of any room, but put a ball at his feet and he becomes the loudest thing on the field.",
    intro: "...hi.",
    look: { skin: '#f0c090', hair: '#604020', hairStyle: 'short', hat: 'hood', hatColor: '#78b8e8', blush: true, shirt: '#78b8e8', longSleeve: true, pants: '#182850', shorts: true, shoes: '#181818', prop: 'soccer' },
    moves: [
      { name: 'BICYCLE KICK', type: 'SPORT', pow: 100, acc: 85, desc: 'Spectacular when it lands.', say: 'He goes airborne without saying a word.' },
      { name: 'NUTMEG', type: 'SPORT', pow: 60, acc: 100, desc: 'Right through the legs. Lowers the foe\'s DEFENSE.', say: 'Through the legs. He does not celebrate.', fx: [{ k: 'stage', who: 'foe', stat: 'def', n: -1, chance: 100 }] },
      { name: 'CAROLINA BLUE WAVE', type: 'STORM', pow: 80, acc: 95, desc: 'A Tar Heel tidal wave in the correct shade of blue.', say: '"...go Heels."' },
      { name: 'IRISH GOODBYE', type: 'HYPE', pow: 0, acc: 100, desc: 'Slips out without telling anyone. Sharply lowers foe ACCURACY.', say: 'Wait... where did Aaron go?', fx: [{ k: 'stage', who: 'foe', stat: 'acc', n: -2, chance: 100 }] },
    ],
  },
  {
    id: 'zach', name: 'ZACH ATTACK', title: 'Stuck in Y2K', types: ['SNARK', 'BRAIN'],
    hp: 90, atk: 94, def: 80, spd: 78, trait: 'temper',
    bio: "For Zach, it is still the year 2000 and it always will be. His flip phone has Snake on it. His jokes have a 56k connection. Do not, under any circumstances, bring up the Steelers' offensive line.",
    intro: "WASSSSUP! ...also, I'm already mad.",
    look: { skin: '#f0c090', hair: '#705028', hairStyle: 'spiky', tips: '#f0e080', mouth: 'angry', shirt: '#181818', shirtDetail: 'stripe', detail: '#f0c020', pants: '#5068a0', shoes: '#f0f0f0', prop: 'flipphone', chain: true },
    moves: [
      { name: 'ASK JEEVES', type: 'BRAIN', pow: 65, acc: 100, desc: 'A joke from the dial-up era. May leave the foe DAZED.', say: '"I asked Jeeves how to beat you. He\'s still loading."', fx: [{ k: 'status', s: 'daze', chance: 40 }] },
      { name: 'FLIP PHONE FLING', type: 'SNARK', pow: 80, acc: 95, desc: 'It\'s indestructible, so he throws it.', say: 'He snaps it shut and lets it fly!' },
      { name: 'STEELERS RANT', type: 'SPORT', pow: 60, acc: 100, desc: 'Spouts off about Pittsburgh. Raises his own ATTACK every time.', say: '"SIX RINGS! And don\'t even get me STARTED on the play-calling!"', fx: [{ k: 'stage', who: 'self', stat: 'atk', n: 1, chance: 100 }] },
      { name: 'Y2K BUG', type: 'BRAIN', pow: 90, acc: 85, desc: 'The computers were supposed to crash. Now you will.', say: 'The clock strikes midnight, January 1st, 2000...' },
    ],
  },
  {
    id: 'tom', name: 'SPORTS TOM', title: 'Plays Everything, Hates Losing', types: ['SPORT'],
    hp: 95, atk: 102, def: 82, spd: 90, trait: 'clutch',
    bio: "Sports Tom owns a bag for every sport and has a ranking for every bag. He will beat you at tennis in the morning, drain jumpers on you at lunch, and want a rematch at whatever you finally win.",
    intro: "Best of three. Actually, best of seven.",
    look: { skin: '#f0c090', hair: '#503828', hairStyle: 'short', hat: 'headband', hatColor: '#f8f8f8', shirt: '#f8f8f8', shirtDetail: 'polo', detail: '#2060c0', pants: '#2060c0', shorts: true, shoes: '#f8f8f8', prop: 'racket' },
    moves: [
      { name: 'ACE SERVE', type: 'SPORT', pow: 55, acc: 100, pri: 1, desc: 'Untouchable down the T. Always goes first.', say: 'Down the T. Didn\'t even see it.' },
      { name: '10-FOOT JUMPER', type: 'SPORT', pow: 80, acc: 100, desc: 'Automatic from ten feet. Never misses.', say: 'Ten feet out. Nothing but net. Every time.' },
      { name: 'TOPSPIN FOREHAND', type: 'SPORT', pow: 95, acc: 85, desc: 'A heavy forehand ripped crosscourt.', say: 'He loads up and RIPS it crosscourt!' },
      { name: 'GAME FACE', type: 'SPORT', pow: 0, acc: 100, desc: 'Locks in. Raises ATTACK and SPEED.', say: 'Tom stops smiling.', fx: [{ k: 'stage', who: 'self', stat: 'atk', n: 1, chance: 100 }, { k: 'stage', who: 'self', stat: 'spd', n: 1, chance: 100 }] },
    ],
  },
  {
    id: 'skinny', name: 'SKINNY BUSINESS', title: 'Chief Watch Party Officer', types: ['HYPE'],
    hp: 86, atk: 94, def: 76, spd: 96,
    bio: "Skinny Business means business, specifically the business of getting everyone to the same bar by kickoff. He has a calendar invite for every Florida Gators game through 2031 and he WILL follow up.",
    intro: "Per my last message: it's great to be a Florida Gator.",
    look: { skin: '#f0c090', hair: '#403020', hairStyle: 'slick', shirt: '#f0f0f8', shirtDetail: 'tie', detail: '#f06818', longSleeve: true, pants: '#2040a0', shoes: '#181818', slim: true, prop: 'clipboard' },
    moves: [
      { name: 'WATCH PARTY INVITE', type: 'HYPE', pow: 80, acc: 100, desc: 'You\'re coming. It\'s already on your calendar.', say: '"Gators at noon. I got us a table."' },
      { name: 'CALENDAR HOLD', type: 'BRAIN', pow: 40, acc: 90, desc: 'Blocks the foe\'s schedule. Leaves them DAZED.', say: 'You have been marked BUSY from 12 to 4.', fx: [{ k: 'status', s: 'daze', chance: 100 }] },
      { name: 'GATOR BAIT', type: 'SPORT', pow: 85, acc: 95, desc: 'If you ain\'t a Gator...', say: '"If you ain\'t a Gator, you must be GATOR BAIT!"' },
      { name: 'REPLY-ALL REMINDER', type: 'HYPE', pow: 26, acc: 95, hits: [2, 4], desc: 'Follows up 2-4 times.', say: '"Just bumping this to the top of your inbox!"' },
    ],
  },
  {
    id: 'kenny', name: 'KENNYG', title: 'The D3 Turf Technician', types: ['GRASS', 'BRAIN'],
    hp: 92, atk: 95, def: 84, spd: 80,
    bio: "Half lawn scientist, half artificial intelligence evangelist. KennyG's grass is cut at exactly the right height and his robots do his paperwork. He played Division III basketball and it will come up within four minutes of meeting him.",
    intro: "Did I ever mention I played D3 ball?",
    look: { skin: '#f0c090', hair: '#302820', hairStyle: 'short', glasses: 'visor', shirt: '#308040', shirtDetail: 'jersey', detail: '#f8f8f8', pants: '#383838', shorts: true, shoes: '#f0f0f0', prop: 'basketball', aura: 'leaf' },
    moves: [
      { name: 'ZERO-TURN MOWER', type: 'GRASS', pow: 85, acc: 95, desc: 'Spins on a dime and cuts everything in its path.', say: 'The zero-turn whips around at full throttle!' },
      { name: 'OVERSEED', type: 'GRASS', pow: 60, acc: 100, desc: 'New growth. Heals him for half the damage dealt.', say: 'Fresh fescue sprouts everywhere.', fx: [{ k: 'drain', f: 0.5 }] },
      { name: 'AI AGENT SWARM', type: 'BRAIN', pow: 26, acc: 95, hits: [2, 4], desc: 'Deploys 2-4 AI agents. "I had the AI do it."', say: '"I didn\'t even do this myself. I had the AI do it."' },
      { name: 'D3 GLORY DAYS', type: 'SPORT', pow: 75, acc: 100, desc: 'A long story about college hoops. May put the foe to SLEEP.', say: '"Back when I played D3 ball, we had this one game..."', fx: [{ k: 'status', s: 'sleep', chance: 30 }] },
    ],
  },
];

const TRAITS = {
  endurance: { name: 'ENDURANCE', desc: 'Recovers a little HP at the end of every turn.' },
  comeback:  { name: 'COMEBACK KING', desc: 'Has a comeback for everything. Sometimes it rattles the attacker (ATTACK down).' },
  temper:    { name: 'SHORT FUSE', desc: 'Gets angry easily. May gain ATTACK when hit.' },
  clutch:    { name: 'COMPETITOR', desc: 'Hits 25% harder when below half HP.' },
};

if (typeof module !== 'undefined') module.exports = { TYPES, CHARS, TRAITS };
