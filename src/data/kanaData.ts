import { KanaItem } from '../types';

export interface KanaRowMeta {
  id: string;
  label: string;
  jpLabel: string;
  vibe: string;
  tip: string;
}

export const KANA_ROWS: KanaRowMeta[] = [
  { id: 'a', label: 'A-Row (Vowels)', jpLabel: 'あ行', vibe: 'The 5 pure sounds of Japanese', tip: 'Master these 5 vowels first — every other kana is just a consonant + one of these 5!' },
  { id: 'ka', label: 'K-Row', jpLabel: 'か行', vibe: 'Crisp K + vowels', tip: 'Add two tiny dots (゛) later and K becomes G (が・ぎ・ぐ・げ・ご)!' },
  { id: 'sa', label: 'S-Row', jpLabel: 'さ行', vibe: 'Watch out for し (shi)!', tip: 'There is no "si" in Japanese — it slides naturally into "shi" (し).' },
  { id: 'ta', label: 'T-Row', jpLabel: 'た行', vibe: 'Meet ち (chi) & つ (tsu)', tip: 'Two fun rebels here: "ti" becomes chi (ち) and "tu" becomes tsu (つ).' },
  { id: 'na', label: 'N-Row', jpLabel: 'な行', vibe: 'Warm, nasal & super common', tip: 'の (no) is one of the most common characters you will ever see on signs in Japan!' },
  { id: 'ha', label: 'H-Row', jpLabel: 'は行', vibe: 'Gentle ふ (fu) breath', tip: 'For ふ (fu), never bite your lip like English F — blow gently as if cooling hot ramen.' },
  { id: 'ma', label: 'M-Row', jpLabel: 'ま行', vibe: 'Easy, friendly shapes', tip: 'Clean M sounds. Notice how ま and も look like twins with loops!' },
  { id: 'ya', label: 'Y-Row', jpLabel: 'や行', vibe: 'Only 3 characters!', tip: 'Only ya, yu, yo exist — and tiny versions (ゃゅょ) combine with other kana!' },
  { id: 'ra', label: 'R-Row', jpLabel: 'ら行', vibe: 'The famous Japanese R/L tap', tip: 'Tap your tongue lightly once behind your top teeth — like the quick "tt" in American "butter".' },
  { id: 'wa', label: 'W-Row & N', jpLabel: 'わ行・ん', vibe: 'The final boss trio!', tip: 'ん (n) is the ONLY standalone consonant in Japanese — and it gets a full beat of its own!' },
];

export const HIRAGANA_DATA: KanaItem[] = [
  // A-ROW
  {
    id: 'kana-a', char: 'あ', katakana: 'ア', romaji: 'a', row: 'a', rowLabel: 'あ行',
    soundTip: 'Open "ah" as in "father" — short and crisp, never "ay".',
    mnemonicTitle: 'An Apple with a Stem',
    mnemonicStory: 'Picture a juicy red Apple (あ) with a little cross-stem on top and a big round belly.',
    visualEmoji: '🍎', strokeCount: 3, strokeHint: '1. Horizontal bar → 2. Curved vertical down → 3. Big looping swirl',
    exampleWord: { jp: 'あさ', romaji: 'asa', meaning: 'morning' },
  },
  {
    id: 'kana-i', char: 'い', katakana: 'イ', romaji: 'i', row: 'a', rowLabel: 'あ行',
    soundTip: 'Bright "ee" as in "feet" — smile slightly, keep it short.',
    mnemonicTitle: 'Two Eels Swimming',
    mnemonicStory: 'Two slippery Eels (ee!) swimming side by side — the left one is longer with a tiny hook.',
    visualEmoji: '🐍', strokeCount: 2, strokeHint: '1. Left curved drop with tiny hook → 2. Shorter right stroke',
    exampleWord: { jp: 'いぬ', romaji: 'inu', meaning: 'dog' },
  },
  {
    id: 'kana-u', char: 'う', katakana: 'ウ', romaji: 'u', row: 'a', rowLabel: 'あ行',
    soundTip: 'Relaxed "oo" as in "flu", WITHOUT puckering your lips forward.',
    mnemonicTitle: 'U-Turn / Boxer Getting Punched',
    mnemonicStory: 'Looks like a curved "U" tipped sideways — "Ooh!" says a boxer doubling over.',
    visualEmoji: '🥊', strokeCount: 2, strokeHint: '1. Small diagonal dash on top → 2. Big sweeping ear curve',
    exampleWord: { jp: 'うみ', romaji: 'umi', meaning: 'ocean / sea' },
  },
  {
    id: 'kana-e', char: 'え', katakana: 'エ', romaji: 'e', row: 'a', rowLabel: 'あ行',
    soundTip: 'Clean "eh" as in "pet" — never glide into "ey".',
    mnemonicTitle: 'An Energetic Exotic Bird',
    mnemonicStory: 'An Energetic flamingo/exotic bird strutting with a little feather crest on its head!',
    visualEmoji: '🦩', strokeCount: 2, strokeHint: '1. Top dash → 2. Zig-zag across, down-left, then smooth hump out right',
    exampleWord: { jp: 'えき', romaji: 'eki', meaning: 'train station' },
  },
  {
    id: 'kana-o', char: 'お', katakana: 'オ', romaji: 'o', row: 'a', rowLabel: 'あ行',
    soundTip: 'Pure "oh" as in "more" — keep lips steady, no "w" glide at the end.',
    mnemonicTitle: 'Golf "Oh! Hole in One!"',
    mnemonicStory: 'Looks like あ, but with a flying golf ball (the extra dot on top right) curving around — "Oh!"',
    visualEmoji: '⛳', strokeCount: 3, strokeHint: '1. Short bar → 2. Down, loop left, big arc right → 3. Floating dot top-right',
    exampleWord: { jp: 'おちゃ', romaji: 'ocha', meaning: 'green tea' },
  },

  // K-ROW
  {
    id: 'kana-ka', char: 'か', katakana: 'カ', romaji: 'ka', row: 'ka', rowLabel: 'か行',
    soundTip: 'Light "kah" — slightly softer puff of air than English K.',
    mnemonicTitle: 'A Cutting Blade (Katana)',
    mnemonicStory: 'A sharp Katana blade slicing down a stick with a tiny flying spark on the right — "Ka!"',
    visualEmoji: '⚔️', strokeCount: 3, strokeHint: '1. Across & hook down → 2. Diagonal slice through → 3. Little dash on the right',
    exampleWord: { jp: 'かさ', romaji: 'kasa', meaning: 'umbrella' },
  },
  {
    id: 'kana-ki', char: 'き', katakana: 'キ', romaji: 'ki', row: 'ka', rowLabel: 'か行',
    soundTip: 'Clean "kee" as in "key".',
    mnemonicTitle: 'An Old-Fashioned Key',
    mnemonicStory: 'Literally looks like an antique brass Key with two teeth at the top and a round handle below!',
    visualEmoji: '🗝️', strokeCount: 4, strokeHint: '1. Top bar → 2. Second bar → 3. Diagonal spine → 4. Curved bottom smile',
    exampleWord: { jp: 'き', romaji: 'ki', meaning: 'tree' },
  },
  {
    id: 'kana-ku', char: 'く', katakana: 'ク', romaji: 'ku', row: 'ka', rowLabel: 'か行',
    soundTip: 'Soft "koo" with relaxed lips.',
    mnemonicTitle: 'A Cuckoo Bird Beak',
    mnemonicStory: 'Just a wide-open bird beak going "Coo-coo!" (く). Easiest character in the whole language!',
    visualEmoji: '🐦', strokeCount: 1, strokeHint: '1. One single sharp angle pointing left (like a < sign)',
    exampleWord: { jp: 'くつ', romaji: 'kutsu', meaning: 'shoes' },
  },
  {
    id: 'kana-ke', char: 'け', katakana: 'ケ', romaji: 'ke', row: 'ka', rowLabel: 'か行',
    soundTip: 'Short "keh" as in "keg".',
    mnemonicTitle: 'A Wooden Keg of Sake',
    mnemonicStory: 'Picture a rounded barrel Keg on the left and a tap/spigot cross on the right — "Ke!"',
    visualEmoji: '🛢️', strokeCount: 3, strokeHint: '1. Left curved vertical with little flick → 2. Horizontal bar → 3. Downward curve',
    exampleWord: { jp: 'けさ', romaji: 'kesa', meaning: 'this morning' },
  },
  {
    id: 'kana-ko', char: 'こ', katakana: 'コ', romaji: 'ko', row: 'ka', rowLabel: 'か行',
    soundTip: 'Crisp "koh" as in "koi".',
    mnemonicTitle: 'Two Koi Fish',
    mnemonicStory: 'Two happy Koi fish swimming parallel in a pond — one on top, one underneath.',
    visualEmoji: '🐟', strokeCount: 2, strokeHint: '1. Top horizontal curve with tiny tuck → 2. Bottom scoop curve',
    exampleWord: { jp: 'ここ', romaji: 'koko', meaning: 'here' },
  },

  // S-ROW
  {
    id: 'kana-sa', char: 'さ', katakana: 'サ', romaji: 'sa', row: 'sa', rowLabel: 'さ行',
    soundTip: 'Crisp "sah" like "sake".',
    mnemonicTitle: 'A Smiling Samurai',
    mnemonicStory: 'Looks like き (key) with only ONE bar — a samurai smiling calmly ("Sa!").',
    visualEmoji: '🥷', strokeCount: 3, strokeHint: '1. Horizontal slash → 2. Diagonal down → 3. Bottom smile curve',
    exampleWord: { jp: 'さけ', romaji: 'sake', meaning: 'salmon / sake' },
  },
  {
    id: 'kana-shi', char: 'し', katakana: 'シ', romaji: 'shi', row: 'sa', rowLabel: 'さ行',
    soundTip: 'Soft "shee" — tongue slightly flatter than English "sh".',
    mnemonicTitle: 'A Fishing Hook (Catch a Fish!)',
    mnemonicStory: 'Shaped like a classic fishing hook — "She" caught a huge fish with し!',
    visualEmoji: '🪝', strokeCount: 1, strokeHint: '1. Straight down, then curve gracefully up to the right',
    exampleWord: { jp: 'すし', romaji: 'sushi', meaning: 'sushi' },
  },
  {
    id: 'kana-su', char: 'す', katakana: 'ス', romaji: 'su', row: 'sa', rowLabel: 'さ行',
    soundTip: 'Crisp "soo" — often whispered very lightly at the end of です (desu)!',
    mnemonicTitle: 'A Swirling Loop-de-Loop Swing',
    mnemonicStory: 'A Super loop-de-loop! Straight down, curl into a tight swirl, and drop off the tail.',
    visualEmoji: '🎢', strokeCount: 2, strokeHint: '1. Top horizontal line → 2. Down, small left loop, curve down-left',
    exampleWord: { jp: 'すき', romaji: 'suki', meaning: 'like / fond of' },
  },
  {
    id: 'kana-se', char: 'せ', katakana: 'セ', romaji: 'se', row: 'sa', rowLabel: 'さ行',
    soundTip: 'Clean "seh" as in "set".',
    mnemonicTitle: 'A Mouth Saying "Say!"',
    mnemonicStory: 'Looks like a wide open mouth with a tooth hanging down, yelling "Say something!" (せ).',
    visualEmoji: '🗣️', strokeCount: 3, strokeHint: '1. Long horizontal bar → 2. Short right vertical hook → 3. Left down and curve right',
    exampleWord: { jp: 'せんせい', romaji: 'sensei', meaning: 'teacher' },
  },
  {
    id: 'kana-so', char: 'そ', katakana: 'ソ', romaji: 'so', row: 'sa', rowLabel: 'さ行',
    soundTip: 'Pure "soh" as in "soba".',
    mnemonicTitle: 'A Zig-Zag Sewing Stitch',
    mnemonicStory: 'A single continuous thread Sewing a zig-zag down into a curved stitch — "Sew" (そ)!',
    visualEmoji: '🧵', strokeCount: 1, strokeHint: '1. One stroke: short right, diagonal left, longer right, scoop under',
    exampleWord: { jp: 'そら', romaji: 'sora', meaning: 'sky' },
  },

  // T-ROW
  {
    id: 'kana-ta', char: 'た', katakana: 'タ', romaji: 'ta', row: 'ta', rowLabel: 'た行',
    soundTip: 'Crisp "tah" as in "taco".',
    mnemonicTitle: 'Literally Spells "t + a"!',
    mnemonicStory: 'Look closely: the left side is a "t" and the right side is a mini "co" — "ta-co!"',
    visualEmoji: '🌮', strokeCount: 4, strokeHint: '1. Short bar → 2. Slanted vertical → 3. Small top curve → 4. Small bottom curve',
    exampleWord: { jp: 'たべる', romaji: 'taberu', meaning: 'to eat' },
  },
  {
    id: 'kana-chi', char: 'ち', katakana: 'チ', romaji: 'chi', row: 'ta', rowLabel: 'た行',
    soundTip: 'Bright "chee" as in "cheese".',
    mnemonicTitle: 'A Cheerleader Doing a "5" Pose',
    mnemonicStory: 'Looks just like the number 5 — a Cheerleader holding up 5 fingers ("Chi-chi-chi!").',
    visualEmoji: '📣', strokeCount: 2, strokeHint: '1. Horizontal bar → 2. Downward slant, then big round belly to the right',
    exampleWord: { jp: 'ちず', romaji: 'chizu', meaning: 'map' },
  },
  {
    id: 'kana-tsu', char: 'つ', katakana: 'ツ', romaji: 'tsu', row: 'ta', rowLabel: 'た行',
    soundTip: 'Say "cats" and freeze on the "ts" — then add "oo" ("ts-oo")!',
    mnemonicTitle: 'A Crashing Tsunami Wave',
    mnemonicStory: 'A giant curling Tsunami wave surging across the ocean — "Tsu!"',
    visualEmoji: '🌊', strokeCount: 1, strokeHint: '1. One sweeping wave arching right and curling back underneath',
    exampleWord: { jp: 'つき', romaji: 'tsuki', meaning: 'moon' },
  },
  {
    id: 'kana-te', char: 'て', katakana: 'テ', romaji: 'te', row: 'ta', rowLabel: 'た行',
    soundTip: 'Clean "teh" as in "ten".',
    mnemonicTitle: 'A Dog’s Tail Wagging',
    mnemonicStory: 'Looks like a T with its tail curving around, or a friendly hand ("te" actually means hand in Japanese!).',
    visualEmoji: '✋', strokeCount: 1, strokeHint: '1. Horizontal bar right, then smoothly scoop back down into a C-curve',
    exampleWord: { jp: 'て', romaji: 'te', meaning: 'hand' },
  },
  {
    id: 'kana-to', char: 'と', katakana: 'ト', romaji: 'to', row: 'ta', rowLabel: 'た行',
    soundTip: 'Short "toh" as in "Tokyo".',
    mnemonicTitle: 'A Toe with a Thorn',
    mnemonicStory: 'Ouch! A little splinter sticking into a big round Toe (と)!',
    visualEmoji: '🦶', strokeCount: 2, strokeHint: '1. Short tilted stroke down-right → 2. Curved scoop curling around underneath',
    exampleWord: { jp: 'ともだち', romaji: 'tomodachi', meaning: 'friend' },
  },

  // N-ROW
  {
    id: 'kana-na', char: 'な', katakana: 'ナ', romaji: 'na', row: 'na', rowLabel: 'な行',
    soundTip: 'Clean "nah" as in "nachos".',
    mnemonicTitle: 'A Nun Praying by a Cross & Knot',
    mnemonicStory: 'A cross on the left and a little tied Knot on the right — "Na-t!"',
    visualEmoji: '🪢', strokeCount: 4, strokeHint: '1. Bar → 2. Slant down → 3. Floating dash right → 4. Drop & loop knot',
    exampleWord: { jp: 'なまえ', romaji: 'namae', meaning: 'name' },
  },
  {
    id: 'kana-ni', char: 'に', katakana: 'ニ', romaji: 'ni', row: 'na', rowLabel: 'な行',
    soundTip: 'Clear "nee" as in "knee".',
    mnemonicTitle: 'A Knee with a Kneecap',
    mnemonicStory: 'A straight leg bone on the left and two little bars (こ) like a Kneecap on the right!',
    visualEmoji: '🦵', strokeCount: 3, strokeHint: '1. Left vertical curve → 2. Small top curve → 3. Small bottom curve',
    exampleWord: { jp: 'にほん', romaji: 'nihon', meaning: 'Japan' },
  },
  {
    id: 'kana-nu', char: 'ぬ', katakana: 'ヌ', romaji: 'nu', row: 'na', rowLabel: 'な行',
    soundTip: 'Relaxed "noo" as in "noodle".',
    mnemonicTitle: 'Tangled Ramen Noodles',
    mnemonicStory: 'Chopsticks swirling up a big curly loop of Noodles — notice the extra loop tail at the end!',
    visualEmoji: '🍜', strokeCount: 2, strokeHint: '1. Slanted curve down → 2. Big oval loop with a curly noodle knot at the bottom-right',
    exampleWord: { jp: 'いぬ', romaji: 'inu', meaning: 'dog' },
  },
  {
    id: 'kana-ne', char: 'ね', katakana: 'ネ', romaji: 'ne', row: 'na', rowLabel: 'な行',
    soundTip: 'Crisp "neh" as in "net".',
    mnemonicTitle: 'A Snail (or Neko Cat) Curled Up',
    mnemonicStory: 'A cozy Neko (cat) curled up sleeping behind a straight fence post with a curly tail!',
    visualEmoji: '🐱', strokeCount: 2, strokeHint: '1. Vertical post → 2. Zig-zag across, loop up-right, drop into curly tail',
    exampleWord: { jp: 'ねこ', romaji: 'neko', meaning: 'cat' },
  },
  {
    id: 'kana-no', char: 'の', katakana: 'ノ', romaji: 'no', row: 'na', rowLabel: 'な行',
    soundTip: 'Clear "noh" — like "no!"',
    mnemonicTitle: 'A "No Smoking" Sign Swirl',
    mnemonicStory: 'Looks just like a "NO!" symbol 🚫 — one big spiral swirl. Super common possessive word!',
    visualEmoji: '🚫', strokeCount: 1, strokeHint: '1. Start top-middle, sweep down-left, up-right, and big clockwise arc',
    exampleWord: { jp: 'のむ', romaji: 'nomu', meaning: 'to drink' },
  },

  // H-ROW
  {
    id: 'kana-ha', char: 'は', katakana: 'ハ', romaji: 'ha', row: 'ha', rowLabel: 'は行',
    soundTip: 'Clean "hah" — NOTE: as the topic particle, は is pronounced "wa"!',
    mnemonicTitle: 'Haha! Capital H + a',
    mnemonicStory: 'Looks like an "H" laughing with a little loop on the right — "Ha-ha!"',
    visualEmoji: '😄', strokeCount: 3, strokeHint: '1. Left vertical with flick → 2. Top cross-bar → 3. Down and curl into a loop',
    exampleWord: { jp: 'はな', romaji: 'hana', meaning: 'flower / nose' },
  },
  {
    id: 'kana-hi', char: 'ひ', katakana: 'ヒ', romaji: 'hi', row: 'ha', rowLabel: 'は行',
    soundTip: 'Bright "hee" — gently airy.',
    mnemonicTitle: 'A Big Cheeky "He-he!" Smile',
    mnemonicStory: 'Looks like a giant U-shaped grinning smile laughing "Hee-hee!"',
    visualEmoji: '😁', strokeCount: 1, strokeHint: '1. One flowing stroke: short flick, swoop deep down, rise up and flick right',
    exampleWord: { jp: 'ひと', romaji: 'hito', meaning: 'person' },
  },
  {
    id: 'kana-fu', char: 'ふ', katakana: 'フ', romaji: 'fu', row: 'ha', rowLabel: 'は行',
    soundTip: 'Between "hu" and "fu" — purse lips softly like blowing out a candle, NO teeth on lip!',
    mnemonicTitle: 'Mount Fuji with Clouds',
    mnemonicStory: 'Picture Mount Fuji in the middle with puffy clouds floating on either side — "Fu-ji!"',
    visualEmoji: '🗻', strokeCount: 4, strokeHint: '1. Top dot → 2. Center curving hook → 3. Left wing → 4. Right wing',
    exampleWord: { jp: 'ふゆ', romaji: 'fuyu', meaning: 'winter' },
  },
  {
    id: 'kana-he', char: 'へ', katakana: 'ヘ', romaji: 'he', row: 'ha', rowLabel: 'は行',
    soundTip: 'Clean "heh" — NOTE: as the direction particle, へ is pronounced "e"!',
    mnemonicTitle: 'Pointing Up to Heaven (Hill)',
    mnemonicStory: 'A simple mountain peak pointing up to Heaven! Bonus: Katakana ヘ looks identical!',
    visualEmoji: '⛰️', strokeCount: 1, strokeHint: '1. Short rise up-right, then long gentle slope down-right',
    exampleWord: { jp: 'へや', romaji: 'heya', meaning: 'room' },
  },
  {
    id: 'kana-ho', char: 'ほ', katakana: 'ホ', romaji: 'ho', row: 'ha', rowLabel: 'は行',
    soundTip: 'Clean "hoh" as in "hope".',
    mnemonicTitle: 'Santa Saying "Ho-Ho!" with a Hat',
    mnemonicStory: 'Just like は (ha), except it has an extra hat bar on top — Santa in a hat saying "Ho-ho!"',
    visualEmoji: '🎅', strokeCount: 4, strokeHint: '1. Left stroke → 2. Top bar → 3. Second bar → 4. Down & tie loop (do not poke above top bar!)',
    exampleWord: { jp: 'ほし', romaji: 'hoshi', meaning: 'star' },
  },

  // M-ROW
  {
    id: 'kana-ma', char: 'ま', katakana: 'マ', romaji: 'ma', row: 'ma', rowLabel: 'ま行',
    soundTip: 'Warm "mah" as in "mama".',
    mnemonicTitle: 'A Tall Ship Mast',
    mnemonicStory: 'A ship Mast with two horizontal yardarms and a coiled rope loop at the bottom!',
    visualEmoji: '⛵', strokeCount: 3, strokeHint: '1. Long top bar → 2. Shorter bottom bar → 3. Straight down through both & loop',
    exampleWord: { jp: 'まち', romaji: 'machi', meaning: 'town' },
  },
  {
    id: 'kana-mi', char: 'み', katakana: 'ミ', romaji: 'mi', row: 'ma', rowLabel: 'ま行',
    soundTip: 'Clear "mee" as in "meet".',
    mnemonicTitle: '"Who just turned 21? Me!"',
    mnemonicStory: 'Look at the shape: a cursive number "2" + "1" = 21! "Who is 21? Me!" (み)',
    visualEmoji: '🎂', strokeCount: 2, strokeHint: '1. Cursive "2" curving across → 2. Vertical "1" slicing the tail',
    exampleWord: { jp: 'みず', romaji: 'mizu', meaning: 'water' },
  },
  {
    id: 'kana-mu', char: 'む', katakana: 'ム', romaji: 'mu', row: 'ma', rowLabel: 'ま行',
    soundTip: 'Relaxed "moo" as in cow.',
    mnemonicTitle: 'A Cow Going "Mooo!"',
    mnemonicStory: 'Picture a friendly cow’s snout, curly loop face, and a little floating ear dot on the right — "Muu!"',
    visualEmoji: '🐄', strokeCount: 3, strokeHint: '1. Short bar → 2. Down, tiny loop, curve wide right & up → 3. Floating ear dash',
    exampleWord: { jp: 'むし', romaji: 'mushi', meaning: 'insect / bug' },
  },
  {
    id: 'kana-me', char: 'め', katakana: 'メ', romaji: 'me', row: 'ma', rowLabel: 'ま行',
    soundTip: 'Crisp "meh" as in "met".',
    mnemonicTitle: 'A Messy Noodle (No Knot!)',
    mnemonicStory: 'Looks like ぬ (noodle), minus the tail loop — it’s a simpler "Mess" (め)! Also means "eye"!',
    visualEmoji: '👁️', strokeCount: 2, strokeHint: '1. Slanted curve down → 2. Big sweeping loop without the extra end-knot',
    exampleWord: { jp: 'あめ', romaji: 'ame', meaning: 'rain / candy' },
  },
  {
    id: 'kana-mo', char: 'も', katakana: 'モ', romaji: 'mo', row: 'ma', rowLabel: 'ま行',
    soundTip: 'Clean "moh" as in "more".',
    mnemonicTitle: 'Catching MORE Fish!',
    mnemonicStory: 'Take a fishing hook し and put TWO worms on it to catch MORE fish — "Mo!"',
    visualEmoji: '🎣', strokeCount: 3, strokeHint: '1. Hook straight down & curve up-right → 2. Top worm bar → 3. Bottom worm bar',
    exampleWord: { jp: 'もも', romaji: 'momo', meaning: 'peach' },
  },

  // Y-ROW
  {
    id: 'kana-ya', char: 'や', katakana: 'ヤ', romaji: 'ya', row: 'ya', rowLabel: 'や行',
    soundTip: 'Bright "yah" as in "yard".',
    mnemonicTitle: 'A Fluffy Yak',
    mnemonicStory: 'Picture a Yak’s curved back, little horn sticking up, and sturdy front leg — "Ya!"',
    visualEmoji: '🐃', strokeCount: 3, strokeHint: '1. Sweeping curve right & tuck → 2. Little horn dot on top → 3. Slanted vertical leg',
    exampleWord: { jp: 'やま', romaji: 'yama', meaning: 'mountain' },
  },
  {
    id: 'kana-yu', char: 'ゆ', katakana: 'ユ', romaji: 'yu', row: 'ya', rowLabel: 'や行',
    soundTip: 'Soft "yoo" as in "you".',
    mnemonicTitle: 'A Unique Tropical Fish',
    mnemonicStory: 'Looks like a cute round fish swimming left with a vertical fin slicing through — "You" spotted a fish!',
    visualEmoji: '🐠', strokeCount: 2, strokeHint: '1. Down, bounce up & round fish body → 2. Center line slicing top to bottom',
    exampleWord: { jp: 'ゆき', romaji: 'yuki', meaning: 'snow' },
  },
  {
    id: 'kana-yo', char: 'よ', katakana: 'ヨ', romaji: 'yo', row: 'ya', rowLabel: 'や行',
    soundTip: 'Clean "yoh" as in "yo-yo".',
    mnemonicTitle: 'A Yo-Yo Hanging on a String',
    mnemonicStory: 'A round Yo-yo spinning at the bottom of a string with a finger bar sticking out to the right!',
    visualEmoji: '🪀', strokeCount: 2, strokeHint: '1. Small right branch bar → 2. Straight down into a neat round loop',
    exampleWord: { jp: 'よる', romaji: 'yoru', meaning: 'night' },
  },

  // R-ROW
  {
    id: 'kana-ra', char: 'ら', katakana: 'ラ', romaji: 'ra', row: 'ra', rowLabel: 'ら行',
    soundTip: 'Light tongue-flap between R and L + "ah" (never a heavy English "rrr").',
    mnemonicTitle: 'A Rabbit Sitting Up',
    mnemonicStory: 'Picture a cute Rabbit with floppy ears on top and a round fluffy body below — "Ra!"',
    visualEmoji: '🐇', strokeCount: 2, strokeHint: '1. Top ear dash → 2. Drop down & swing out into a big belly',
    exampleWord: { jp: 'らーめん', romaji: 'raamen', meaning: 'ramen' },
  },
  {
    id: 'kana-ri', char: 'り', katakana: 'リ', romaji: 'ri', row: 'ra', rowLabel: 'ら行',
    soundTip: 'Light R/L tap + "ee".',
    mnemonicTitle: 'Tall Reeds by a River',
    mnemonicStory: 'Two tall Reeds growing upright by a River — right reed is longer and sweeps softly left.',
    visualEmoji: '🌾', strokeCount: 2, strokeHint: '1. Short left vertical with slight flick → 2. Longer right curve sweeping down-left',
    exampleWord: { jp: 'りんご', romaji: 'ringo', meaning: 'apple' },
  },
  {
    id: 'kana-ru', char: 'る', katakana: 'ル', romaji: 'ru', row: 'ra', rowLabel: 'ら行',
    soundTip: 'Light R/L tap + relaxed "oo".',
    mnemonicTitle: 'A Ruby Ring on a "3"',
    mnemonicStory: 'Looks like the number 3 holding a little Ruby loop at the bottom — "Ru" has a Ruby!',
    visualEmoji: '💍', strokeCount: 1, strokeHint: '1. Draw a 3 that curls into a closed jewel loop at the bottom',
    exampleWord: { jp: 'よる', romaji: 'yoru', meaning: 'night' },
  },
  {
    id: 'kana-re', char: 'れ', katakana: 'レ', romaji: 're', row: 'ra', rowLabel: 'ら行',
    soundTip: 'Light R/L tap + "eh".',
    mnemonicTitle: 'A Reindeer Kicking Up Its Leg',
    mnemonicStory: 'Like ね (cat), but instead of curling a tail it kicks its leg outward — "Reindeer running!"',
    visualEmoji: '🦌', strokeCount: 2, strokeHint: '1. Vertical post → 2. Zig-zag across, drop down, and kick right-upward',
    exampleWord: { jp: 'これ', romaji: 'kore', meaning: 'this one' },
  },
  {
    id: 'kana-ro', char: 'ろ', katakana: 'ロ', romaji: 'ro', row: 'ra', rowLabel: 'ら行',
    soundTip: 'Light R/L tap + "oh".',
    mnemonicTitle: 'A Plain "3" — Robbed of Its Ruby!',
    mnemonicStory: 'Look at る (ru) vs ろ (ro): someone Robbed the ruby loop right off the bottom of 3!',
    visualEmoji: '3️⃣', strokeCount: 1, strokeHint: '1. Just like a smooth handwritten number 3 — open at the bottom',
    exampleWord: { jp: 'しろ', romaji: 'shiro', meaning: 'white / castle' },
  },

  // W-ROW & N
  {
    id: 'kana-wa', char: 'わ', katakana: 'ワ', romaji: 'wa', row: 'wa', rowLabel: 'わ行',
    soundTip: 'Soft "wah" — lips barely rounded.',
    mnemonicTitle: 'A White Swan or Big "Wasp"',
    mnemonicStory: 'Like ね and れ, except it puffs out into one big round Swan wing — "Wa-ter swan!"',
    visualEmoji: '🦢', strokeCount: 2, strokeHint: '1. Straight post → 2. Zig-zag across, then big round open belly curving in',
    exampleWord: { jp: 'わたし', romaji: 'watashi', meaning: 'I / me' },
  },
  {
    id: 'kana-wo', char: 'を', katakana: 'ヲ', romaji: 'o (wo)', row: 'wa', rowLabel: 'わ行',
    soundTip: 'Almost always pronounced "o"! Exclusively used as the direct-object grammar particle.',
    mnemonicTitle: 'Whoa! Stick Figure Surfing a Wave',
    mnemonicStory: 'A stick figure balancing on a C-shaped wave yelling "Whoa!" — marks the action target in sentences.',
    visualEmoji: '🏄', strokeCount: 3, strokeHint: '1. Top bar → 2. Step-down h-shape → 3. Big C-curve slicing across the bottom',
    exampleWord: { jp: 'みずを のむ', romaji: 'mizu o nomu', meaning: 'drink water' },
  },
  {
    id: 'kana-n', char: 'ん', katakana: 'ン', romaji: 'n', row: 'wa', rowLabel: 'ん',
    soundTip: 'Gets a FULL rhythmic beat! Sounds like "n", "m" (before p/b/m), or soft "ng".',
    mnemonicTitle: 'Literally a Cursive "n"!',
    mnemonicStory: 'Gift from the Japanese gods: ん looks just like a lowercase cursive "n"!',
    visualEmoji: '✨', strokeCount: 1, strokeHint: '1. Diagonal slide down-left, bounce up into a smooth "n" hump and flick up',
    exampleWord: { jp: 'にほん', romaji: 'nihon', meaning: 'Japan' },
  },
];

export interface DakutenRule {
  from: string;
  to: string;
  mark: string;
  examples: string;
  tip: string;
}

export const DAKUTEN_CHEATSHEET: DakutenRule[] = [
  { from: 'K (か)', to: 'G (が)', mark: '゛ (tenten)', examples: 'が ga · ぎ gi · ぐ gu · げ ge · ご go', tip: 'Add two tiny voice-dots to turn K into G!' },
  { from: 'S (さ)', to: 'Z (ざ)', mark: '゛ (tenten)', examples: 'ざ za · じ ji · ず zu · ぜ ze · ぞ zo', tip: 'し (shi) becomes じ (ji) — like "Joe"!' },
  { from: 'T (た)', to: 'D (だ)', mark: '゛ (tenten)', examples: 'だ da · ぢ ji · づ zu · で de · ど do', tip: 'Used in です (desu) and どこ (doko = where)!' },
  { from: 'H (は)', to: 'B (ば)', mark: '゛ (tenten)', examples: 'ば ba · び bi · ぶ bu · べ be · ぼ bo', tip: 'Two dots turn gentle H into bouncy B!' },
  { from: 'H (は)', to: 'P (ぱ)', mark: '゜ (maru)', examples: 'ぱ pa · ぴ pi · ぷ pu · ぺ pe · ぽ po', tip: 'A tiny circle (maru) turns H into crisp P!' },
];
