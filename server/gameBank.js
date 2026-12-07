// Server-only Learning Games Answer Bank (Rooms 1-20).
// NEVER served to the browser — all grading happens on the server so answers cannot be inspected via DevTools (F12).

const TITLES = [
  'Office Basics', 'Document Handling', 'Filing and Records', 'Customer Service',
  'Workplace Safety', 'Email Etiquette', 'Government Offices', 'Time Management',
  'True or False: SPES Facts', 'True or False: Workplace', 'Guess the Word', '4 Pics 1 Word',
  'Memory Match', 'Color Puzzle', 'Word Search', 'Bible Questions',
  'Scramble Words', 'Guess the Place', 'Bible Guess', 'Guess the Country'
];

const KINDS = { 10: 'type', 11: 'type', 12: 'memory', 14: 'search', 16: 'type', 18: 'type' };

const L = t => t.trim().split('\n').map(l => l.trim().split('|'));
const mc = t => L(t).map(([q, right, ...wrong]) => ({ q, o: [right, ...wrong], answer: right }));
const tf = t => L(t).map(([q, a]) => ({ q, o: ['True', 'False'], answer: a === 'T' ? 'True' : 'False' }));
const ty = (t, prompt) => L(t).map(([q, ans]) => ({ q, ans, prompt: `${prompt} (${ans.length} letters)` }));

const QUESTIONS = {
  0: mc(`What should you do first when you arrive at the office?|Check your tasks and greet colleagues|Browse social media|Wait outside|Leave your bag and go out
A visitor asks for the Office Head, who is away. You should:|Politely explain and offer to take a message|Say nothing|Tell them to leave|Ignore them
The best way to keep your desk is:|Clean and organized|Piled with papers|Full of snacks|Covered with personal items
If you do not understand a task, you should:|Ask your supervisor to clarify|Guess|Skip it|Ask a stranger
Proper office attire for SPES beneficiaries is:|Neat and appropriate clothes|Beachwear|Pajamas|A costume
Office phones should be answered:|Politely, with a greeting|After 10 rings|Only if you like the caller|Never
Printing personal files on office printers is:|Not allowed without permission|Always fine|Encouraged|Required
Before leaving at the end of the day you should:|Tidy up, save work, and log out|Leave the computer and lights on|Hide your work|Take office supplies home
A coworker is busy and you need help. You should:|Wait for a good moment and ask politely|Shout|Take their things|Complain
Being punctual shows:|Responsibility|Nothing|Boredom|Laziness`),

  1: mc(`Before filing a document you should:|Check it is complete and labeled|Throw it away|Fold it small|Leave it unsigned
A confidential document should be:|Stored securely|Left on a desk|Posted publicly|Shared on social media
Photocopying is used to:|Make duplicates|Delete files|Send email|Sign documents
An incoming letter should be:|Logged with the date received|Hidden|Burned|Ignored
A memo is mainly used for:|Internal communication|Advertising|Entertainment|Social invites only
If a document has an error, you should:|Correct it properly or tell your supervisor|Pretend nothing is wrong|Tear it up|Hide it
Documents are best arranged:|In a consistent order (date or alphabet)|Randomly|By paper color only|By weight
Scanning a document creates:|A digital copy|A shredded copy|A new law|A signature
Shredding is for documents that are:|Sensitive and no longer needed|Brand new|Still in use|Unread
Documents should be handled with:|Care and accuracy|Speed only|Humor|Carelessness`),

  2: mc(`Alphabetical filing sorts records by|Letter order|Weight|Color|Price
A folder label should show|The folder's contents|A joke|Nothing|A phone number
Old records no longer needed should follow|The retention policy|Your mood|A coin toss|Nothing
Chronological filing arranges records by|Date|Name length|Color|Size
Borrowed files should be|Logged out and returned|Taken home|Lost|Hidden
A filing cabinet should be kept|Organized and labeled|Open and messy|Empty|Without a label
Misfiled documents are|Hard to find later|Easy to find|Safer|Better
Digital files should be named|Clearly and consistently|Randomly|"asdf"|With no name
Backing up files means|Making an extra copy|Deleting them|Printing only|Hiding them
Records should be accessible to|Authorized people only|Everyone|Strangers|No one ever`),

  3: mc(`A customer is upset. First you should|Listen calmly|Argue|Walk away|Laugh
Visitors should be greeted|Warmly and promptly|Never|Rudely|After an hour
If you cannot answer a question|Refer them to who can|Make up an answer|Ignore it|Hang up
Good service means being|Helpful and respectful|Loud|Absent|Rushed only
Complaints should be|Recorded and addressed|Deleted|Mocked|Ignored
Your tone on calls should be|Polite and clear|Angry|Sleepy|Whispering
Waiting clients should be|Told how long it may take|Left unnoticed|Sent away|Scolded
A smile and eye contact show|Courtesy|Boredom|Anger|Nothing
A client's personal information is|Kept private|Posted online|Sold|Joked about
After helping a client you should|Ask if they need anything else|Leave suddenly|Close the window|Eat lunch`),

  4: mc(`A spill on the floor should be|Cleaned or marked right away|Ignored|Stepped over|Hidden
In a fire alarm you should|Use the nearest safe exit|Hide|Keep working|Take the elevator
Cables across walkways are|A trip hazard|Decorations|Safe|Required
Heavy boxes should be lifted|With bent knees and straight back|With a bent back|Quickly|While running
Emergency exits must be|Kept clear|Blocked|Locked|Decorated
If you see an injury you should|Report it and call for help|Ignore it|Film it|Leave
Overloaded power outlets can cause|Fires|Savings|Speed|Cooling
First aid kits are for|Emergencies|Lunch|Decoration|Storing snacks
Wet hands should never touch|Electrical plugs|Soap|Towels|Water
Unsafe conditions should be reported to|Your supervisor|Nobody|Strangers|Social media`),

  5: mc(`A good email subject line is|Short and specific|Empty|All caps|A joke
A formal email starts with|A proper greeting|"Hey you"|Nothing|Emojis
Typing in ALL CAPS seems like|Shouting|Politeness|Formality|Whispering
Before sending an email you should|Proofread it|Delete it|Forward it to all|Skip checking
"Reply All" should be used|Only when everyone needs it|Always|Never|For jokes
Attachments should be|Mentioned in the email|Hidden|Unnamed|Always huge
An official email should end with|Your name and position|A meme|A rumor|Nothing
Suspicious links should be|Left unclicked|Clicked|Shared|Opened quickly
The tone of work emails should be|Respectful|Rude|Sarcastic|Angry
Official emails should use|Work email accounts|Random accounts|Fake names|Group chats`),

  6: mc(`Public servants serve|The people|Themselves only|Friends only|Nobody
A province is led by the|Governor|Mayor|Barangay Captain|President
A capitol is the seat of|The provincial government|A school|A mall|A farm
Public funds must be used|Honestly for public good|For gifts|Privately|Freely
Transparency means|Being open about actions|Hiding records|Being quiet|Being late
Government documents often need|Proper signatures|Jokes|Stickers|Nothing
A government service is|Issuing permits|Selling snacks|Streaming movies|Gaming
Corruption is|Abuse of public position|Hard work|Honesty|Saving money
SPES stands for|Special Program for Employment of Students|Student Pay Extra Scheme|Special Public Exam Series|Summer Pay for Every Student
A citizen's charter lists|Services and requirements|Jokes|Menus|Songs`),

  7: mc(`Urgent and important tasks should be|Done first|Delayed|Ignored|Hidden
A to-do list helps you|Stay organized|Sleep|Hide|Forget
Procrastination means|Delaying tasks|Finishing early|Planning|Resting
To meet a deadline you should|Plan and start early|Wait|Panic|Skip it
Too much multitasking can|Lower quality|Raise quality|Fix errors|Save all time
You should arrive for work|On or before time|Whenever|Late|Never
Breaks should be|Taken within allowed time|Endless|Secret|Skipped always
Estimating task length helps you|Plan your day|Waste time|Avoid work|Nothing
Phone distractions at work should be|Limited|Increased|Encouraged|Required
Reviewing your day helps you|Improve tomorrow|Waste time|Cause stress|Nothing`),

  8: tf(`SPES gives students temporary work during school breaks|T
Attendance photos are optional|F
Attendance needs a photo with date and time|T
Being on time shows responsibility|T
Confidential files can be posted online|F
A journal records your daily work|T
Unsafe conditions should be reported to your supervisor|T
Personal phone calls are best while serving clients|F
Teamwork helps an office succeed|T
Honesty is important in public service|T`),

  9: tf(`Arriving late every day is acceptable|F
Asking questions helps you learn|T
Office supplies may be taken home|F
Politeness applies to every client|T
A clean desk helps productivity|T
Corruption is the abuse of public office|T
Sharing your password is safe|F
Proofreading prevents errors|T
Gossip improves teamwork|F
Saving files often prevents data loss|T`),

  10: ty(`Used to write on paper|PEN
A machine that prints documents|PRINTER
You sit on it at your desk|CHAIR
Place where files are kept|CABINET
Device used to type|KEYBOARD
Opposite of absent|PRESENT
Daily record of your tasks|JOURNAL
The leader of an office|HEAD
Runs programs and stores data|COMPUTER
A short written reminder|MEMO`, 'Guess the word'),

  11: ty(`🍎🍌🍇🍓|FRUIT
🐶🐱🐰🐹|PETS
⚽🏀🎾🏐|SPORTS
🚗🚌🚲✈️|VEHICLES
☀️🌧️⛈️❄️|WEATHER
📚✏️🎒📏|SCHOOL
🍕🍔🍟🌭|FOOD
🎸🥁🎹🎤|MUSIC
🌳🌲🌴🌵|PLANTS
💻📱⌨️🖱️|GADGETS`, '4 pics, 1 word'),

  12: ['🍎', '🚗', '📚', '⚽', '🎸', '🌳', '💻', '🐶', '☀️', '🏆'],
  13: Array(10).fill(0),
  14: ['DESK', 'FILE', 'PRINT', 'EMAIL', 'CLERK', 'PEN', 'MEMO', 'BOSS', 'TEAM', 'SAFE'],

  15: mc(`Who built the ark?|Noah|Moses|David|Paul
Who was swallowed by a big fish?|Jonah|Peter|Elijah|Samuel
In how many days did God create the world?|Six|Three|Ten|Forty
Who defeated Goliath?|David|Saul|Joshua|Gideon
What is the first book of the Bible?|Genesis|Exodus|Psalms|Matthew
Who led Israel out of Egypt?|Moses|Abraham|Joseph|Daniel
Who was thrown into the lions' den?|Daniel|Isaac|Jacob|Job
Jesus was born in which town?|Bethlehem|Nazareth|Jericho|Cana
How many apostles did Jesus choose?|Twelve|Seven|Ten|Three
Who denied Jesus three times?|Peter|John|Thomas|Andrew`),

  16: [
    { q: 'FCOFIE', ans: 'OFFICE', prompt: 'Unscramble the letters (6 letters)' },
    { q: 'ORJLAUN', ans: 'JOURNAL', prompt: 'Unscramble the letters (7 letters)' },
    { q: 'TTANCDENAE', ans: 'ATTENDANCE', prompt: 'Unscramble the letters (10 letters)' },
    { q: 'EVSRICE', ans: 'SERVICE', prompt: 'Unscramble the letters (7 letters)' },
    { q: 'ODCMUNET', ans: 'DOCUMENT', prompt: 'Unscramble the letters (8 letters)' },
    { q: 'ASFYET', ans: 'SAFETY', prompt: 'Unscramble the letters (6 letters)' },
    { q: 'AEWMRTOK', ans: 'TEAMWORK', prompt: 'Unscramble the letters (8 letters)' },
    { q: 'UPLBIC', ans: 'PUBLIC', prompt: 'Unscramble the letters (6 letters)' },
    { q: 'ESRPETC', ans: 'RESPECT', prompt: 'Unscramble the letters (7 letters)' },
    { q: 'RGOPRAM', ans: 'PROGRAM', prompt: 'Unscramble the letters (7 letters)' }
  ],

  17: mc(`City with the Eiffel Tower|Paris|Rome|London|Cairo
Country of the Great Pyramids|Egypt|Peru|India|Greece
City with Big Ben|London|Paris|Berlin|Dublin
Country with Mount Fuji|Japan|China|Korea|Nepal
Country with the Taj Mahal|India|Iran|Turkey|Brazil
Capital of the Philippines|Manila|Cebu|Davao|Baguio
Country with the Colosseum|Italy|Spain|Greece|Portugal
Chocolate Hills are found in|Philippines|Indonesia|Thailand|Vietnam
Country famous for kangaroos|Australia|Canada|Mexico|Chile
City with the Statue of Liberty|New York|Chicago|Boston|Miami`),

  18: ty(`First man created by God|ADAM
First woman created by God|EVE
Brother of Moses|AARON
The disciple who betrayed Jesus|JUDAS
Man who built the ark|NOAH
Strong man whose power was in his hair|SAMSON
Queen who saved her people|ESTHER
Garden where Adam and Eve lived|EDEN
Mountain where Moses received the commandments|SINAI
Baby found in a basket on the river|MOSES`, 'Bible guess'),

  19: mc(`Land of the Rising Sun|Japan|China|Korea|Laos
Pearl of the Orient|Philippines|Malaysia|Brunei|Taiwan
Home of pizza and pasta|Italy|Germany|Norway|Egypt
The Land Down Under|Australia|Austria|Ireland|Iceland
Home of samba and Carnival|Brazil|Peru|Spain|Cuba
The maple leaf country|Canada|Sweden|Finland|Chile
Land of the Pharaohs|Egypt|Kenya|Iran|Yemen
Home of K-pop|South Korea|Thailand|Vietnam|Laos
Land of tulips and windmills|Netherlands|Greece|Poland|Austria
Home of the Great Wall|China|Mongolia|Nepal|India`)
};

// Server-side grading: returns boolean (true = correct, false = wrong)
function grade(room, key, submission) {
  const list = QUESTIONS[room];
  if (!Array.isArray(list)) return false;
  // Interactive client-visual puzzles (Memory, Color Match, Word Search)
  if (room === 12 || room === 13 || room === 14) return !!(submission && submission.ok);
  const idx = Number(key);
  if (!Number.isInteger(idx) || idx < 0 || idx >= list.length) return false;
  const item = list[idx];
  if (!item) return false;
  if (KINDS[room] === 'type') {
    const val = String((submission && submission.text) || '').trim().toUpperCase();
    return !!val && val === String(item.ans || '').trim().toUpperCase();
  }
  // Multiple Choice & True/False: compare submitted choice text against true answer
  const choice = String((submission && submission.choice) || '').trim();
  return !!choice && choice === String(item.answer || '').trim();
}

// Office Head Answer Key payload (ONLY returned after verified Office Head password unlock)
function fullAnswerKey() {
  const out = {};
  Object.entries(QUESTIONS).forEach(([room, list]) => {
    const r = Number(room);
    if (r === 12 || r === 13 || r === 14) { out[r] = list; return; }
    if (KINDS[r] === 'type') {
      out[r] = list.map(x => ({ q: x.q, ans: x.ans, prompt: x.prompt }));
      return;
    }
    out[r] = list.map(x => ({ q: x.q, o: x.o, a: x.o.indexOf(x.answer) }));
  });
  return { titles: TITLES, kinds: KINDS, questions: out };
}

// Lightweight one-way hash so client gets 0ms instant visual feedback without ever seeing plaintext answers
function fnvHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function answerHashes() {
  const out = {};
  Object.entries(QUESTIONS).forEach(([room, list]) => {
    const r = Number(room);
    if (r === 12 || r === 13 || r === 14 || !Array.isArray(list)) return;
    out[r] = list.map((item, idx) => {
      const val = KINDS[r] === 'type' ? item.ans : item.answer;
      return fnvHash(`spes26:${r}:${idx}:${String(val || '').trim().toUpperCase()}`);
    });
  });
  return out;
}

module.exports = { TITLES, KINDS, QUESTIONS, grade, fullAnswerKey, answerHashes };
