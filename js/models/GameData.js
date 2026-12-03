// Public Learning Games questions ONLY (Rooms 3-20).
// All correct answers live exclusively on the backend server (server/gameBank.js) and are never sent to the browser.
(function () {
  const G = SPES.GameModel;
  const sh = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const L = t => t.trim().split('\n').map(l => l.trim().split('|'));
  const mc = t => L(t).map(([q, ...opts]) => ({ q, o: sh(opts) }));
  const tf = t => t.trim().split('\n').map(q => ({ q: q.trim(), o: ['True', 'False'] }));
  const ty = (t, prompt) => L(t).map(([q, len]) => ({ q, prompt: `${prompt} (${len} letters)` }));

  // Shuffle rooms 0 and 1 choices on load too
  [0, 1].forEach(r => { G.QUESTIONS[r] = G.QUESTIONS[r].map(x => ({ q: x.q, o: sh(x.o) })); });

  G.TITLES.splice(8, 12, 'True or False: SPES Facts', 'True or False: Workplace', 'Guess the Word', '4 Pics 1 Word', 'Memory Match', 'Color Puzzle', 'Word Search', 'Bible Questions', 'Scramble Words', 'Guess the Place', 'Bible Guess', 'Guess the Country');
  G.KINDS = { 10: 'type', 11: 'type', 12: 'memory', 14: 'search', 16: 'type', 18: 'type' };
  const Q = G.QUESTIONS;

  // Options below are intentionally pre-mixed (correct answer is NOT in a fixed position)
  Q[2] = mc(`Alphabetical filing sorts records by|Weight|Letter order|Color|Price
A folder label should show|A joke|Nothing|The folder's contents|A phone number
Old records no longer needed should follow|Your mood|A coin toss|Nothing|The retention policy
Chronological filing arranges records by|Date|Name length|Color|Size
Borrowed files should be|Taken home|Logged out and returned|Lost|Hidden
A filing cabinet should be kept|Open and messy|Empty|Organized and labeled|Without a label
Misfiled documents are|Easy to find|Safer|Better|Hard to find later
Digital files should be named|Clearly and consistently|Randomly|"asdf"|With no name
Backing up files means|Deleting them|Making an extra copy|Printing only|Hiding them
Records should be accessible to|Everyone|Strangers|Authorized people only|No one ever`);

  Q[3] = mc(`A customer is upset. First you should|Argue|Listen calmly|Walk away|Laugh
Visitors should be greeted|Never|Rudely|Warmly and promptly|After an hour
If you cannot answer a question|Make up an answer|Ignore it|Hang up|Refer them to who can
Good service means being|Helpful and respectful|Loud|Absent|Rushed only
Complaints should be|Deleted|Recorded and addressed|Mocked|Ignored
Your tone on calls should be|Angry|Sleepy|Polite and clear|Whispering
Waiting clients should be|Left unnoticed|Sent away|Scolded|Told how long it may take
A smile and eye contact show|Courtesy|Boredom|Anger|Nothing
A client's personal information is|Posted online|Kept private|Sold|Joked about
After helping a client you should|Leave suddenly|Close the window|Ask if they need anything else|Eat lunch`);

  Q[4] = mc(`A spill on the floor should be|Ignored|Cleaned or marked right away|Stepped over|Hidden
In a fire alarm you should|Hide|Keep working|Use the nearest safe exit|Take the elevator
Cables across walkways are|Decorations|Safe|Required|A trip hazard
Heavy boxes should be lifted|With bent knees and straight back|With a bent back|Quickly|While running
Emergency exits must be|Blocked|Kept clear|Locked|Decorated
If you see an injury you should|Ignore it|Film it|Report it and call for help|Leave
Overloaded power outlets can cause|Savings|Speed|Cooling|Fires
First aid kits are for|Emergencies|Lunch|Decoration|Storing snacks
Wet hands should never touch|Soap|Electrical plugs|Towels|Water
Unsafe conditions should be reported to|Nobody|Strangers|Your supervisor|Social media`);

  Q[5] = mc(`A good email subject line is|Empty|Short and specific|All caps|A joke
A formal email starts with|"Hey you"|Nothing|A proper greeting|Emojis
Typing in ALL CAPS seems like|Politeness|Formality|Whispering|Shouting
Before sending an email you should|Proofread it|Delete it|Forward it to all|Skip checking
"Reply All" should be used|Always|Only when everyone needs it|Never|For jokes
Attachments should be|Hidden|Unnamed|Mentioned in the email|Always huge
An official email should end with|A meme|A rumor|Nothing|Your name and position
Suspicious links should be|Left unclicked|Clicked|Shared|Opened quickly
The tone of work emails should be|Rude|Respectful|Sarcastic|Angry
Official emails should use|Random accounts|Fake names|Work email accounts|Group chats`);

  Q[6] = mc(`Public servants serve|Themselves only|The people|Friends only|Nobody
A province is led by the|Mayor|Barangay Captain|Governor|President
A capitol is the seat of|A school|A mall|A farm|The provincial government
Public funds must be used|Honestly for public good|For gifts|Privately|Freely
Transparency means|Hiding records|Being open about actions|Being quiet|Being late
Government documents often need|Jokes|Stickers|Proper signatures|Nothing
A government service is|Selling snacks|Streaming movies|Gaming|Issuing permits
Corruption is|Abuse of public position|Hard work|Honesty|Saving money
SPES stands for|Student Pay Extra Scheme|Special Program for Employment of Students|Special Public Exam Series|Summer Pay for Every Student
A citizen's charter lists|Jokes|Menus|Services and requirements|Songs`);

  Q[7] = mc(`Urgent and important tasks should be|Delayed|Done first|Ignored|Hidden
A to-do list helps you|Sleep|Hide|Stay organized|Forget
Procrastination means|Finishing early|Planning|Resting|Delaying tasks
To meet a deadline you should|Plan and start early|Wait|Panic|Skip it
Too much multitasking can|Raise quality|Lower quality|Fix errors|Save all time
You should arrive for work|Whenever|Late|On or before time|Never
Breaks should be|Endless|Secret|Skipped always|Taken within allowed time
Estimating task length helps you|Plan your day|Waste time|Avoid work|Nothing
Phone distractions at work should be|Increased|Limited|Encouraged|Required
Reviewing your day helps you|Waste time|Cause stress|Improve tomorrow|Nothing`);

  Q[8] = tf(`SPES gives students temporary work during school breaks
Attendance photos are optional
Attendance needs a photo with date and time
Being on time shows responsibility
Confidential files can be posted online
A journal records your daily work
Unsafe conditions should be reported to your supervisor
Personal phone calls are best while serving clients
Teamwork helps an office succeed
Honesty is important in public service`);

  Q[9] = tf(`Arriving late every day is acceptable
Asking questions helps you learn
Office supplies may be taken home
Politeness applies to every client
A clean desk helps productivity
Corruption is the abuse of public office
Sharing your password is safe
Proofreading prevents errors
Gossip improves teamwork
Saving files often prevents data loss`);

  Q[10] = ty(`Used to write on paper|3
A machine that prints documents|7
You sit on it at your desk|5
Place where files are kept|7
Device used to type|8
Opposite of absent|7
Daily record of your tasks|7
The leader of an office|4
Runs programs and stores data|8
A short written reminder|4`, 'Guess the word');

  Q[11] = ty(`🍎🍌🍇🍓|5
🐶🐱🐰🐹|4
⚽🏀🎾🏐|6
🚗🚌🚲✈️|8
☀️🌧️⛈️❄️|7
📚✏️🎒📏|6
🍕🍔🍟🌭|4
🎸🥁🎹🎤|5
🌳🌲🌴🌵|6
💻📱⌨️🖱️|7`, '4 pics, 1 word');

  Q[12] = ['🍎', '🚗', '📚', '⚽', '🎸', '🌳', '💻', '🐶', '☀️', '🏆'];
  Q[13] = Array(10).fill(0);
  Q[14] = ['DESK', 'FILE', 'PRINT', 'EMAIL', 'CLERK', 'PEN', 'MEMO', 'BOSS', 'TEAM', 'SAFE'];

  Q[15] = mc(`Who built the ark?|Moses|Noah|David|Paul
Who was swallowed by a big fish?|Peter|Elijah|Jonah|Samuel
In how many days did God create the world?|Three|Ten|Forty|Six
Who defeated Goliath?|David|Saul|Joshua|Gideon
What is the first book of the Bible?|Exodus|Genesis|Psalms|Matthew
Who led Israel out of Egypt?|Abraham|Joseph|Moses|Daniel
Who was thrown into the lions' den?|Isaac|Jacob|Job|Daniel
Jesus was born in which town?|Bethlehem|Nazareth|Jericho|Cana
How many apostles did Jesus choose?|Seven|Twelve|Ten|Three
Who denied Jesus three times?|John|Thomas|Peter|Andrew`);

  Q[16] = [
    { q: 'FCOFIE', prompt: 'Unscramble the letters (6 letters)' },
    { q: 'ORJLAUN', prompt: 'Unscramble the letters (7 letters)' },
    { q: 'TTANCDENAE', prompt: 'Unscramble the letters (10 letters)' },
    { q: 'EVSRICE', prompt: 'Unscramble the letters (7 letters)' },
    { q: 'ODCMUNET', prompt: 'Unscramble the letters (8 letters)' },
    { q: 'ASFYET', prompt: 'Unscramble the letters (6 letters)' },
    { q: 'AEWMRTOK', prompt: 'Unscramble the letters (8 letters)' },
    { q: 'UPLBIC', prompt: 'Unscramble the letters (6 letters)' },
    { q: 'ESRPETC', prompt: 'Unscramble the letters (7 letters)' },
    { q: 'RGOPRAM', prompt: 'Unscramble the letters (7 letters)' }
  ];

  Q[17] = mc(`City with the Eiffel Tower|Rome|Paris|London|Cairo
Country of the Great Pyramids|Peru|India|Egypt|Greece
City with Big Ben|Paris|Berlin|Dublin|London
Country with Mount Fuji|Japan|China|Korea|Nepal
Country with the Taj Mahal|Iran|India|Turkey|Brazil
Capital of the Philippines|Cebu|Davao|Manila|Baguio
Country with the Colosseum|Spain|Greece|Portugal|Italy
Chocolate Hills are found in|Philippines|Indonesia|Thailand|Vietnam
Country famous for kangaroos|Canada|Australia|Mexico|Chile
City with the Statue of Liberty|Chicago|Boston|New York|Miami`);

  Q[18] = ty(`First man created by God|4
First woman created by God|3
Brother of Moses|5
The disciple who betrayed Jesus|5
Man who built the ark|4
Strong man whose power was in his hair|6
Queen who saved her people|6
Garden where Adam and Eve lived|4
Mountain where Moses received the commandments|5
Baby found in a basket on the river|5`, 'Bible guess');

  Q[19] = mc(`Land of the Rising Sun|China|Japan|Korea|Laos
Pearl of the Orient|Malaysia|Brunei|Philippines|Taiwan
Home of pizza and pasta|Germany|Norway|Egypt|Italy
The Land Down Under|Australia|Austria|Ireland|Iceland
Home of samba and Carnival|Peru|Brazil|Spain|Cuba
The maple leaf country|Sweden|Finland|Canada|Chile
Land of the Pharaohs|Kenya|Iran|Yemen|Egypt
Home of K-pop|South Korea|Thailand|Vietnam|Laos
Land of tulips and windmills|Greece|Netherlands|Poland|Austria
Home of the Great Wall|Mongolia|Nepal|China|India`);
})();
