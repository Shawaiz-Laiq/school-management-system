// Question bank: har class aur har subject ke 24 MCQs aur 24 written questions
// (pichle saal ke exam aur pichle monthly test ke). Manager aur teacher apne questions bhi jod sakte hain.
const KEY = "school_bank";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const SRC = { year: "Last year exam (2025)", test: "Last monthly test (Nov 2026)", added: "Added by staff" };

// lvl|topic|question|correct|wrong1|wrong2|wrong3   (lvl 1 = class 3, 2 = class 4, 3 = class 5)
const POOL = {
  English: `1|Noun|A word that names a person, place or thing is a ...|Noun|Verb|Adjective|Adverb
1|Verb|A word that shows an action is a ...|Verb|Noun|Pronoun|Adjective
1|Adjective|A word that describes a noun is an ...|Adjective|Verb|Adverb|Pronoun
1|Plural nouns|The plural of "child" is ...|Children|Childs|Childes|Childrens
1|Opposites|The opposite of "hot" is ...|Cold|Warm|Soft|Dry
1|Articles|Choose the correct word: ___ apple is red.|An|A|Is|On
1|Pronoun|Which word is a pronoun?|She|Run|Happy|Table
1|Past tense|The past tense of "go" is ...|Went|Goed|Gone|Going
1|Plural nouns|The plural of "box" is ...|Boxes|Boxs|Boxen|Boxies
1|Opposites|The opposite of "big" is ...|Small|Tall|Long|Wide
1|Sentence|A sentence begins with a ... letter.|Capital|Small|Silent|Curly
1|Vowels|Which of these is a vowel?|E|B|T|M
1|Punctuation|A full stop is put at the ... of a sentence.|End|Start|Middle|Top
2|Preposition|The cat is hiding ___ the table (below it).|Under|Run|Blue|Quickly
2|Adverb|Which word in "He ran quickly" is the adverb?|Quickly|He|Ran|Run
2|Synonyms|A synonym of "happy" is ...|Glad|Sad|Angry|Tired
2|Antonyms|The antonym of "ancient" is ...|Modern|Old|Aged|Past
2|Present continuous|"She is reading a book." This is the ... tense.|Present continuous|Simple past|Simple future|Present perfect
2|Plural nouns|The plural of "leaf" is ...|Leaves|Leafs|Leafes|Leavs
2|Homophones|Which word sounds like "write"?|Right|Wrote|Writer|Rough
2|Gender|The feminine of "actor" is ...|Actress|Actoress|Actra|Actors
2|Contractions|"Do not" can be shortened to ...|Don't|Do'nt|Dont'|Do't
2|Collective nouns|A group of ships is called a ...|Fleet|Herd|Pack|Bunch
2|Questions|Which word starts a question?|Where|Because|And|But
3|Conjunction|Which word is a conjunction?|Because|Quickly|Beautiful|Under
3|Future tense|"They will play football tomorrow." This is the ... tense.|Simple future|Simple past|Present perfect|Past continuous
3|Idioms|"A piece of cake" means something that is ...|Very easy|Very sweet|Very small|Very costly
3|Passive voice|"The letter was written by Ali." This sentence is in the ... voice.|Passive|Active|Direct|Future
3|Superlative|The superlative of "good" is ...|Best|Better|Goodest|Most good
3|Comparative|The comparative of "tall" is ...|Taller|Tallest|More tall|Tallier
3|Prefix|The prefix "un" in "unhappy" means ...|Not|Again|Before|Very
3|Suffix|Add a suffix to "care" to mean "without care": care + ...|Less|Ful|Ness|Ly
3|Direct speech|Which sentence uses quotation marks correctly?|He said, "I am hungry."|He said "I am hungry.|He said, I am hungry."|"He said, I am hungry.
3|Apostrophe|Which phrase is correct?|The boy's bag|The boys's bag|The boy bag's|The boys bag`,
  Science: `1|Plants|Plants make their food in their ...|Leaves|Roots|Flowers|Seeds
1|Water|Water freezes into ice at ...|0°C|50°C|100°C|20°C
1|Senses|We smell with our ...|Nose|Ears|Eyes|Tongue
1|The Sun|The Sun gives us ...|Light and heat|Only rain|Only wind|Only snow
1|Animals|An animal that eats only plants is called a ...|Herbivore|Carnivore|Omnivore|Insectivore
1|The Moon|The Moon moves around the ...|Earth|Sun|Mars|A star
1|Bones|Bones give our body ...|Shape and support|Colour|Taste|Smell
1|Solids|Which one is a solid?|Stone|Water|Air|Steam
1|Birds|Which of these can fly?|Eagle|Cow|Fish|Dog
1|Day and night|We get day and night because the Earth ...|Spins on its axis|Moves around the Moon|Stops moving|Gets cold
1|Rainbow|A rainbow is seen when sunlight passes through ...|Raindrops|Stones|Clouds of smoke|Mirrors
1|Roots|The part of a plant that holds it in the soil is the ...|Root|Leaf|Fruit|Flower
2|Solar system|The planet closest to the Sun is ...|Mercury|Venus|Earth|Mars
2|Gases|Plants take in ... from the air.|Carbon dioxide|Oxygen|Nitrogen|Helium
2|Magnets|A magnet attracts ...|Iron|Wood|Plastic|Paper
2|Digestion|Food is first chewed in the ...|Mouth|Stomach|Intestine|Liver
2|The heart|The heart pumps ...|Blood|Air|Food|Water
2|Food chain|The first link of a food chain is a ...|Plant|Lion|Snake|Eagle
2|Light|Light travels in ...|Straight lines|Circles|Zigzag only|Curves only
2|Evaporation|Water changes into vapour by ...|Evaporation|Freezing|Melting|Sinking
2|Insects|An insect has ... legs.|Six|Four|Eight|Ten
2|Heat|Which material is a good conductor of heat?|Copper|Wood|Rubber|Plastic
2|Teeth|Adults normally have ... teeth.|32|20|28|36
2|Sound|Sound travels by ...|Vibrations|Light only|Magnets|Shadows
2|Mammals|Which animal is a mammal?|Whale|Shark|Eagle|Frog
3|Photosynthesis|Plants make food using sunlight in a process called ...|Photosynthesis|Digestion|Evaporation|Respiration
3|Respiration|We breathe in ... for respiration.|Oxygen|Carbon dioxide|Nitrogen|Hydrogen
3|The skeleton|An adult human body has about ... bones.|206|106|306|56
3|Force|Force is measured in ...|Newtons|Metres|Litres|Kilograms
3|Gravity|The force that pulls things towards the Earth is ...|Gravity|Friction|Magnetism|Pressure
3|Friction|Rubbing two surfaces together creates ...|Friction|Gravity|Magnetism|Light
3|Electric circuit|A complete path for electric current is a ...|Circuit|Switch|Battery|Bulb
3|Planets|How many planets are in our solar system?|8|7|9|10
3|Water cycle|Clouds form when water vapour ...|Condenses|Evaporates|Melts|Burns
3|Soil|Which layer of soil is rich in humus?|Topsoil|Bedrock|Subsoil|Core
3|Solutions|Salt dissolved in water forms a ...|Solution|Metal|Gas|Solid
3|Eclipse|A solar eclipse happens when the ... comes between the Sun and the Earth.|Moon|Mars|Venus|A star`,
  Computer: `1|Computer|The brain of the computer is the ...|CPU|Monitor|Mouse|Printer
1|Mouse|A mouse is an ... device.|Input|Output|Storage|Power
1|Monitor|The screen of a computer is called the ...|Monitor|Keyboard|Speaker|Scanner
1|Keyboard|We type letters using the ...|Keyboard|Mouse|Printer|Speaker
1|Printer|A printer gives ... on paper.|Printout|Sound|Power|Memory
1|Speaker|Which device gives sound?|Speaker|Mouse|Scanner|Keyboard
1|Click|Pressing the mouse button once is called a ...|Click|Drag|Scroll|Type
1|Shut down|Before switching off the computer we should ...|Shut it down properly|Pull the plug|Hit the monitor|Close the door
1|MS Paint|MS Paint is used to ...|Draw pictures|Write letters|Calculate marks|Send email
1|Desktop|The first screen after the computer starts is the ...|Desktop|Folder|Printer|Cable
2|Software|Programs that run on a computer are called ...|Software|Hardware|Cables|Wires
2|Hardware|Parts of a computer that you can touch are called ...|Hardware|Software|Programs|Apps
2|MS Word|MS Word is used to ...|Write documents|Draw machines|Play music|Edit video
2|Save|The shortcut to save a file is ...|Ctrl + S|Ctrl + P|Ctrl + C|Ctrl + V
2|Copy|The shortcut to copy is ...|Ctrl + C|Ctrl + X|Ctrl + Z|Ctrl + A
2|Storage|Which one is a storage device?|USB drive|Mouse|Monitor|Speaker
2|Internet|The Internet connects computers around the ...|World|Room|Desk|Table
2|Email|Email stands for ...|Electronic mail|Easy mail|Every mail|Emergency mail
2|Folder|A folder is used to ...|Keep files together|Delete the screen|Print pages|Charge the PC
2|Password|A password should be ...|Kept secret|Shared with friends|Written on the desk|Very easy
2|Byte|A group of 8 bits makes a ...|Byte|Pixel|Hertz|Folder
3|MS Excel|MS Excel is used for ...|Spreadsheets|Drawing|Typing letters only|Playing games
3|PowerPoint|MS PowerPoint is used to make ...|Presentations|Spreadsheets|Databases|Websites
3|Browser|Which one is a web browser?|Chrome|Windows|Word|Excel
3|RAM|RAM is the ... memory of a computer.|Temporary|Permanent|Optical|Printed
3|Undo|The shortcut to undo is ...|Ctrl + Z|Ctrl + Y|Ctrl + X|Ctrl + B
3|Operating system|Windows is an example of an ...|Operating system|Application|Browser|Printer
3|Virus|A computer virus is a harmful ...|Program|Cable|Screen|Key
3|Cell|In Excel, the box where a row and a column meet is a ...|Cell|Page|Folder|Slide
3|Binary|Computers understand only ...|0s and 1s|A to Z|Colours|Sounds
3|Online safety|On the internet you should not share your ...|Personal details|Favourite colour|Class name|School bag
3|Slides|Each page in PowerPoint is called a ...|Slide|Sheet|Cell|Tab`,
  Urdu: `1|اسم|وہ لفظ جو کسی شخص، جگہ یا چیز کا نام ہو، کہلاتا ہے:|اسم|فعل|صفت|حرف
1|فعل|کام کرنے یا ہونے کو ظاہر کرنے والا لفظ کہلاتا ہے:|فعل|اسم|صفت|ضمیر
1|متضاد|"دن" کا متضاد (الٹ) کیا ہے؟|رات|صبح|شام|دوپہر
1|جمع|"کتاب" کی جمع ہے:|کتابیں|کتابا|کتابو|کتابی
1|حروفِ تہجی|اردو حروفِ تہجی کا پہلا حرف ہے:|الف|ب|پ|ت
1|مؤنث|"لڑکا" کی مؤنث ہے:|لڑکی|لڑکے|لڑکیاں|لڑکوں
1|متضاد|"بڑا" کا متضاد ہے:|چھوٹا|لمبا|موٹا|اونچا
1|جمع|"بچہ" کی جمع ہے:|بچے|بچی|بچہے|بچیہ
1|رنگ|اردو میں "Red" کو کہتے ہیں:|سرخ|سبز|نیلا|پیلا
1|ہفتہ|ہفتے میں کتنے دن ہوتے ہیں؟|سات|پانچ|چھ|آٹھ
2|ضمیر|اسم کی جگہ استعمال ہونے والا لفظ کہلاتا ہے:|ضمیر|صفت|فعل|حرف
2|صفت|وہ لفظ جو اسم کی خوبی بیان کرے، کہلاتا ہے:|صفت|اسم|ضمیر|فعل
2|مترادف|"خوبصورت" کا مترادف ہے:|حسین|بدصورت|برا|پرانا
2|متضاد|"سچ" کا متضاد ہے:|جھوٹ|حق|ایمان|سچا
2|جمع|"عورت" کی جمع ہے:|عورتیں|عورتے|عورتو|عورتا
2|زمانہ|"وہ کھانا کھا رہا ہے" کون سا زمانہ ہے؟|حال|ماضی|مستقبل|امر
2|محاورہ|"آسمان سے باتیں کرنا" کا مطلب ہے:|بہت اونچا ہونا|بات کرنا|اوپر دیکھنا|خاموش رہنا
2|مؤنث|"استاد" کی مؤنث ہے:|استانی|استادہ|استانیں|استاداں
2|اوقاف|عام جملے کے آخر میں کون سا نشان لگتا ہے؟|۔|؟|،|!
2|جمع|"قلم" کی جمع ہے:|قلمیں|قلمو|قلمے|قلما
3|حرفِ جار|"کتاب میز پر ہے" میں حرفِ جار ہے:|پر|کتاب|میز|ہے
3|حرفِ عطف|"علی اور احمد" میں حرفِ عطف ہے:|اور|علی|احمد|کا
3|فاعل|"احمد کتاب پڑھتا ہے" میں فاعل کون ہے؟|احمد|کتاب|پڑھتا|ہے
3|مفعول|"احمد کتاب پڑھتا ہے" میں مفعول کون ہے؟|کتاب|احمد|پڑھتا|ہے
3|ماضی|"اس نے خط لکھا تھا" کون سا زمانہ ہے؟|ماضی|حال|مستقبل|امر
3|مضمون|مضمون کے عموماً کتنے حصے ہوتے ہیں (تمہید، تفصیل، خاتمہ)؟|تین|دو|چار|پانچ
3|شاعرِ مشرق|"شاعرِ مشرق" کس کو کہا جاتا ہے؟|علامہ اقبال|مرزا غالب|میر تقی میر|فیض احمد فیض
3|محاورہ|"آنکھوں کا تارا" کا مطلب ہے:|بہت پیارا|بہت دور|اندھا|ستارہ
3|متضاد|"امیر" کا متضاد ہے:|غریب|دولت مند|مالدار|سخی
3|جمع|"صدی" کی جمع ہے:|صدیاں|صدیں|صدی|صدیو
3|ضرب المثل|"جیسی کرنی ویسی بھرنی" کا مطلب ہے:|اپنے اعمال کا پھل ملتا ہے|دوسروں کی مدد کرو|کم بولو|سب کچھ ملتا ہے`,
};

const EXTRA = {
  English: ["Write a paragraph of five sentences about your school.", "Write a letter to your friend inviting him to your birthday party.", "Write a short story about a clever crow in ten lines.", "Write five sentences about your best friend.", "Write an application to your principal for one day's leave.", "Write the names of the four seasons and say one thing about each.", "Make five sentences using the words: happy, quickly, under, because, and.", "Write a paragraph on \"My Favourite Fruit\"."],
  Science: ["Draw and label the parts of a plant.", "Write the names of the five senses and their organs.", "Explain the water cycle in your own words.", "Write three differences between living and non-living things.", "Why do we need to drink clean water? Write four lines.", "Write the names of the planets of the solar system in order.", "Name three sources of light and three sources of heat.", "Write a short note on the importance of a balanced diet."],
  Computer: ["Write the names of four input devices and four output devices.", "Write the steps to save a file in MS Word.", "Write any five rules of using a computer lab.", "What is the difference between hardware and software? Write three points.", "Write five safety rules for using the internet.", "Write the steps to make a new folder on the desktop.", "Name four uses of a computer in daily life.", "Write a short note on the Internet and email."],
  Urdu: ["اپنے اسکول کے بارے میں پانچ جملے لکھیں۔", "اپنے دوست کو سالگرہ کی دعوت کا خط لکھیں۔", "\"میرا پسندیدہ پھل\" پر ایک مضمون لکھیں۔", "چھٹی کی درخواست اپنے ہیڈ ماسٹر کے نام لکھیں۔", "پانچ اسم اور پانچ فعل لکھیں۔", "\"سچ بولنے کے فائدے\" پر چھ جملے لکھیں۔", "اپنی ماں کے بارے میں پانچ جملے لکھیں۔", "درج ذیل الفاظ کے متضاد لکھیں: دن، بڑا، سچ، امیر۔"],
};
const TPL = {
  Urdu: [(t) => `"${t}" پر ایک مختصر نوٹ لکھیں۔`, (t) => `"${t}" کی تعریف لکھیں اور دو مثالیں دیں۔`, (t) => `"${t}" کے بارے میں تین جملے لکھیں۔`],
  _: [(t) => `Write a short note on "${t}".`, (t) => `What do you know about "${t}"? Write three lines.`, (t) => `Define "${t}" in your own words.`, (t) => `Write two examples or facts about "${t}".`, (t) => `Explain "${t}" with an example.`],
};

// ---- Mathematics: numbers har baar naye, jawab hamesha sahi
const rng = (seed) => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fmtN = (x) => String(+Number(x).toFixed(2));
const MATH = {
  1: [(n) => { const a = n(100, 499), b = n(100, 499); return [`${a} + ${b} = ?`, a + b]; },
  (n) => { const a = n(500, 999), b = n(100, 499); return [`${a} − ${b} = ?`, a - b]; },
  (n) => { const a = n(2, 10), b = n(2, 10); return [`${a} × ${b} = ?`, a * b]; },
  (n) => { const b = n(2, 10), q = n(2, 10); return [`${b * q} ÷ ${b} = ?`, q]; },
  (n) => { const a = n(20, 99); return [`What is the double of ${a}?`, 2 * a]; },
  (n) => { const a = 2 * n(10, 49); return [`What is the half of ${a}?`, a / 2]; },
  (n) => { const a = n(10, 90), b = n(10, 90); return [`? + ${b} = ${a + b}. Find the missing number.`, a]; },
  (n) => { const s = n(2, 20); return [`A square has a side of ${s} cm. Find its perimeter (in cm).`, 4 * s]; },
  (n) => { const p = n(5, 12), q = n(2, 9); return [`One box has ${p} pencils. How many pencils are in ${q} boxes?`, p * q]; },
  (n) => { const k = n(5, 90); return [`How many tens are in ${k * 10}?`, k]; }],
  2: [(n) => { const a = n(1000, 4999), b = n(1000, 4999); return [`${a} + ${b} = ?`, a + b]; },
  (n) => { const a = n(5000, 9999), b = n(1000, 4999); return [`${a} − ${b} = ?`, a - b]; },
  (n) => { const a = n(12, 99), b = n(2, 9); return [`${a} × ${b} = ?`, a * b]; },
  (n) => { const b = n(6, 12), q = n(10, 30); return [`${b * q} ÷ ${b} = ?`, q]; },
  (n) => { const d = [2, 4, 5, 10][n(0, 3)], k = n(1, d - 1), m = d * n(2, 12); return [`${k}/${d} of ${m} = ?`, (m / d) * k]; },
  (n) => { const l = n(5, 30), w = n(3, 20); return [`A rectangle is ${l} cm long and ${w} cm wide. Find its perimeter (in cm).`, 2 * (l + w)]; },
  (n) => { const l = n(5, 30), w = n(3, 20); return [`A rectangle is ${l} cm long and ${w} cm wide. Find its area (in cm²).`, l * w]; },
  (n) => { const p = n(5, 60), c = n(3, 12); return [`A pen costs Rs. ${p}. What is the cost of ${c} pens (in Rs.)?`, p * c]; },
  (n) => { const x = n(101, 9999); return [`Round ${x} to the nearest 100.`, Math.round(x / 100) * 100]; },
  (n) => { const a = n(3, 12), b = n(3, 12); return [`${a} × ? = ${a * b}. Find the missing number.`, b]; }],
  3: [(n) => { const x = n(12, 99), y = n(12, 99); return [`${(x / 10).toFixed(1)} + ${(y / 10).toFixed(1)} = ?`, (x + y) / 10]; },
  (n) => { const x = n(500, 999), y = n(100, 499); return [`${(x / 100).toFixed(2)} − ${(y / 100).toFixed(2)} = ?`, (x - y) / 100]; },
  (n) => { const a = n(100, 999), b = n(11, 25); return [`${a} × ${b} = ?`, a * b]; },
  (n) => { const b = n(11, 25), q = n(12, 60); return [`${b * q} ÷ ${b} = ?`, q]; },
  (n) => { const p = [10, 20, 25, 50][n(0, 3)], m = 20 * n(2, 15); return [`${p}% of ${m} = ?`, (p * m) / 100]; },
  (n) => { const g = n(2, 9), x = g * n(2, 6), y = g * n(2, 6); return [`Find the HCF of ${x} and ${y}.`, gcd(x, y)]; },
  (n) => { const x = n(2, 12), y = n(2, 12); return [`Find the LCM of ${x} and ${y}.`, (x * y) / gcd(x, y)]; },
  (n) => { const b = 2 * n(2, 15), h = n(3, 20); return [`A triangle has a base of ${b} cm and a height of ${h} cm. Find its area (in cm²).`, (b * h) / 2]; },
  (n) => { const m = n(10, 90), d = n(1, 9); return [`Find the average of ${m - d}, ${m} and ${m + d}.`, m]; },
  (n) => { const k = n(2, 15); return k % 2 ? [`${k} km = ? m`, k * 1000] : [`${k} kg = ? g`, k * 1000]; }],
};
const near = (ans) => {
  const step = Number.isInteger(ans) ? [1, 10, 2, 5, 100, 3] : [0.1, 1, 0.01, 0.5];
  const set = new Set();
  for (let i = 0; set.size < 3 && i < 60; i++) { const v = +(ans + step[i % step.length] * (i % 2 ? 1 : -1) * (1 + Math.floor(i / step.length))).toFixed(2); if (v >= 0 && v !== ans) set.add(v); }
  return [...set];
};
const mathItems = (L, seed) => { const r = rng(seed); const n = (a, b) => a + Math.floor(r() * (b - a + 1)); return Array.from({ length: 24 }, (_, i) => MATH[L][i % 10](n)); };

const lvlOf = (cls) => Math.min(3, Math.max(1, parseInt(cls, 10) - 2));
const cache = {};
function seeded(cls, subject) {
  const k = `${cls}|${subject}`;
  if (cache[k]) return cache[k];
  const L = lvlOf(cls);
  let mcq = [], written = [];
  if (subject === "Mathematics") {
    mcq = mathItems(L, L * 97 + 13).map(([text, ans], n) => { const pos = (n + L) % 4, opts = near(ans).map(fmtN); opts.splice(pos, 0, fmtN(ans)); return { type: "mcq", text, options: opts, answer: pos, marks: 1 }; });
    written = mathItems(L, L * 131 + 7).map(([text]) => ({ type: "written", text: text.includes("= ?") ? `Solve: ${text}` : text, marks: 3 }));
  } else if (POOL[subject]) {
    const facts = POOL[subject].split("\n").map((l, i) => { const [lv, topic, q, a, ...w] = l.split("|"); return { i, lv: +lv, topic, q, a, w }; })
      .sort((x, y) => Math.abs(x.lv - L) - Math.abs(y.lv - L) || x.i - y.i);
    mcq = facts.slice(0, 24).map((f, n) => { const pos = (n + L) % 4, opts = [...f.w]; opts.splice(pos, 0, f.a); return { type: "mcq", text: f.q, options: opts, answer: pos, marks: 1 }; });
    const t = TPL[subject] || TPL._, ex = EXTRA[subject], r = ((L - 1) * 2) % ex.length;
    written = [...ex.slice(r), ...ex.slice(0, r)].map((text) => ({ type: "written", text, marks: 5 }))
      .concat([...new Set(facts.map((f) => f.topic))].map((topic, n) => ({ type: "written", text: t[n % t.length](topic), marks: 5 }))).slice(0, 24);
  }
  const tag = (list, kind) => list.map((q, n) => { const srcKey = n % 3 === 2 ? "test" : "year"; return { ...q, id: `${k}|${kind}${n}`, srcKey, src: SRC[srcKey] }; });
  return (cache[k] = { mcq: tag(mcq, "m"), written: tag(written, "w") });
}

// seeded + jo staff ne khud jode
export function bank(cls, subject) {
  const s = seeded(cls, subject), c = read()[`${cls}|${subject}`] || { mcq: [], written: [] };
  return { mcq: [...s.mcq, ...c.mcq], written: [...s.written, ...c.written] };
}
export function addCustom(cls, subject, kind, items) {
  const all = read(), k = `${cls}|${subject}`, cur = all[k] || { mcq: [], written: [] };
  cur[kind] = [...cur[kind], ...items.map((q, n) => ({ ...q, id: `c${Date.now()}${n}`, srcKey: "added", src: SRC.added }))];
  localStorage.setItem(KEY, JSON.stringify({ ...all, [k]: cur }));
}
export function removeCustom(cls, subject, kind, id) {
  const all = read(), k = `${cls}|${subject}`;
  if (!all[k]) return;
  all[k][kind] = all[k][kind].filter((q) => q.id !== id);
  localStorage.setItem(KEY, JSON.stringify(all));
}

// ---- Bulk likhna: har line ek question
const NUM = /^\s*(?:q(?:uestion)?\.?\s*)?\d+\s*[).:]\s+/i;
export function parseWritten(text, defMarks = 5) {
  const items = [], errors = [], bad = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    if (!raw.trim()) return;
    let line = raw.trim().replace(NUM, "").trim(), marks = defMarks;
    const m = line.match(/\s*[[(]\s*(\d+)\s*(?:marks?|m)?\s*[\])]\s*$/i);
    if (m) { marks = +m[1]; line = line.slice(0, m.index).trim(); }
    if (line.length < 3) { errors.push(`Line ${i + 1}: the question is too short.`); bad.push(raw); return; }
    items.push({ type: "written", text: line, marks });
  });
  return { items, errors, bad };
}
export function parseMcq(text, defMarks = 1) {
  const items = [], errors = [], bad = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    if (!raw.trim()) return;
    const fail = (msg) => { errors.push(`Line ${i + 1}: ${msg}`); bad.push(raw); };
    const p = raw.split("|").map((x) => x.trim());
    if (p.length < 5) return fail("write Question | option 1 | option 2 | option 3 | option 4.");
    const q = p[0].replace(NUM, "").trim();
    let opts = p.slice(1, 5), ans = opts.findIndex((o) => o.startsWith("*"));
    opts = opts.map((o) => o.replace(/^\*\s*/, "").trim());
    if (ans < 0 && p[5]) { const L = "ABCD".indexOf(p[5].toUpperCase()); ans = p[5].length === 1 && L >= 0 ? L : opts.findIndex((o) => o === p[5]); }
    if (q.length < 3 || opts.some((o) => !o)) return fail("the question and all 4 options are needed.");
    if (new Set(opts.map((o) => o.toLowerCase())).size < 4) return fail("the 4 options must be different.");
    if (ans < 0) return fail("mark the correct option with * or add A, B, C or D at the end.");
    items.push({ type: "mcq", text: q, options: opts, answer: ans, marks: defMarks });
  });
  return { items, errors, bad };
}
