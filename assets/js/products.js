// The gift catalogue. `asin` is the code in an Amazon product address (amazon.com/dp/ASIN).
// `image`: optional photo, e.g. 'assets/images/products/camera.jpg'. Empty = built-in drawing.
const PRODUCTS = [
  { art: 'speaker', asin: 'B0GFQH35ZY', image: '', name: {"en": "Amazon Echo Dot smart speaker, Glacier White", "fa": "بلندگوی هوشمند Amazon Echo Dot، سفید", "fr": "Enceinte connectée Amazon Echo Dot, blanc"} },
  { art: 'orchid', asin: 'B09Q4L157D', image: '', name: {"en": "LEGO Icons Orchid building set (10311)", "fa": "ست ساختنی ارکیدهٔ LEGO Icons (کد 10311)", "fr": "LEGO Icons L’Orchidée (10311)"} },
  { art: 'pot', asin: 'B00FLYWNYQ', image: '', name: {"en": "Instant Pot Duo 7-in-1 pressure cooker, 6 qt", "fa": "زودپز برقی هفت‌کارهٔ Instant Pot Duo", "fr": "Autocuiseur électrique Instant Pot Duo 7 en 1"} },
  { art: 'reader', asin: 'B0CFPJYX7P', image: '', name: {"en": "Kindle Paperwhite, 16 GB", "fa": "کتاب‌خوان Kindle Paperwhite، ۱۶ گیگابایت", "fr": "Liseuse Kindle Paperwhite, 16 Go"} },
  { art: 'camera', asin: 'B0BXS5Q337', image: '', name: {"en": "Fujifilm Instax Mini 12 camera, Pastel Blue", "fa": "دوربین چاپ سریع Fujifilm Instax Mini 12، آبی", "fr": "Appareil photo instantané Fujifilm Instax Mini 12, bleu pastel"} },
  { art: 'tumbler', asin: 'B0CRMY498M', image: '', name: {"en": "Stanley Quencher H2.0 tumbler, 40 oz", "fa": "لیوان نی‌دار Stanley Quencher", "fr": "Gobelet isotherme Stanley Quencher H2.0"} },
  { art: 'game', asin: 'B00U26V4VQ', image: '', name: {"en": "CATAN board game", "fa": "بازی رومیزی CATAN", "fr": "Jeu de société CATAN"} },
  { art: 'phones', asin: 'B09XS7JWHH', image: '', name: {"en": "Sony WH-1000XM5 noise cancelling headphones", "fa": "هدفون نویزگیر Sony WH-1000XM5", "fr": "Casque à réduction de bruit Sony WH-1000XM5"} },
  { art: 'crayons', asin: 'B00CI6J5JQ', image: '', name: {"en": "Crayola Inspiration Art Case", "fa": "کیف نقاشی Crayola", "fr": "Mallette de coloriage Crayola"} },
  { art: 'plush', asin: 'B091Q5P1W5', image: '', name: {"en": "Squishmallows 16 inch Cameron the Cat", "fa": "عروسک گربهٔ Squishmallows", "fr": "Peluche chat Squishmallows Cameron"} },
  { art: 'massager', asin: 'B086Z6LNVS', image: '', name: {"en": "TheraGun Mini massage gun", "fa": "ماساژور تفنگی TheraGun Mini", "fr": "Pistolet de massage TheraGun Mini"} },
  { art: 'book', asin: '0735211299', image: '', name: {"en": "Atomic Habits by James Clear", "fa": "کتاب Atomic Habits (عادت‌های اتمی)، انگلیسی", "fr": "Atomic Habits de James Clear (en anglais)"} },
  { emoji: '🥒', asin: 'B0010VS078', image: '', name: {"en": "Archie McPhee Yodeling Pickle", "fa": "خیارشور آوازخوان Archie McPhee", "fr": "Le cornichon qui fait du yodel"} },
  { emoji: '🍌', asin: 'B0047E0EII', image: '', name: {"en": "Hutzler banana slicer", "fa": "موز خردکن Hutzler", "fr": "Coupe-banane Hutzler"} },
  { emoji: '🐐', asin: '0762459816', image: '', name: {"en": "The Screaming Goat: book and figure", "fa": "بُز جیغ‌جیغو (کتاب و مجسمه)", "fr": "La chèvre qui hurle (livre et figurine)"} },
  { emoji: '🌯', asin: 'B07QX3YJLH', image: '', name: {"en": "Burrito tortilla blanket", "fa": "پتوی گرد طرح نان ساندویچ", "fr": "Plaid façon tortilla de burrito"} },
  { emoji: '🚽', asin: 'B00ESKVN7W', image: '', name: {"en": "Squatty Potty toilet stool", "fa": "زیرپایی توالت فرنگی Squatty Potty", "fr": "Tabouret de toilettes Squatty Potty"} },
  { emoji: '🦖', asin: 'B01LZNTN8S', image: '', name: {"en": "TriceraTaco dinosaur taco holder", "fa": "جای تاکو به شکل دایناسور", "fr": "Porte-tacos tricératops"} },
  { emoji: '🦕', asin: 'B00WSQ0M34', image: '', name: {"en": "Nessie soup ladle", "fa": "ملاقهٔ سوپ به شکل هیولای دریاچه", "fr": "Louche Nessie, le monstre du Loch Ness"} },
  { emoji: '🌈', asin: 'B01J7YVZ6W', image: '', name: {"en": "RainBowl toilet night light", "fa": "چراغ‌خواب رنگی مخصوص توالت", "fr": "Veilleuse de toilettes RainBowl"} },
  { emoji: '🩲', asin: 'B002Q0L6UK', image: '', name: {"en": "Handerpants: underpants for your hands", "fa": "«شورت» مخصوص دست!", "fr": "Handerpants, le slip pour les mains"} },
  { emoji: '🦖', asin: 'B07G619X9F', image: '', name: {"en": "Inflatable ride-on T-Rex costume", "fa": "لباس بادی سوارکاری روی تی‌رکس", "fr": "Costume gonflable à dos de T-Rex"} },
  { emoji: '🌕', asin: 'B0B3XVMQ49', image: '', name: {"en": "Levitating moon lamp", "fa": "چراغ ماه معلق در هوا", "fr": "Lampe lune en lévitation"} }
];

// Built-in drawings, one per product.
const ART={
 speaker:'<circle cx="60" cy="64" r="40" fill="#e8ecf0"/><ellipse cx="60" cy="38" rx="31" ry="10" fill="#aab4c0"/><ellipse cx="60" cy="38" rx="20" ry="5" fill="none" stroke="#38bdf8" stroke-width="3"/>',
 orchid:'<path d="M40 82h40l-6 30H46Z" fill="#c9824f"/><path d="M60 82Q52 40 78 22" stroke="#2f7d4f" stroke-width="4" fill="none"/><g fill="#d869b0"><circle cx="79" cy="22" r="13"/><circle cx="58" cy="36" r="12"/><circle cx="67" cy="56" r="11"/></g><g fill="#ffd35a"><circle cx="79" cy="22" r="4"/><circle cx="58" cy="36" r="4"/><circle cx="67" cy="56" r="4"/></g>',
 pot:'<rect x="26" y="44" width="68" height="62" rx="10" fill="#b8c0c8"/><rect x="22" y="32" width="76" height="16" rx="8" fill="#30343a"/><rect x="50" y="22" width="20" height="12" rx="4" fill="#30343a"/><rect x="40" y="64" width="40" height="24" rx="5" fill="#30343a"/><circle cx="60" cy="76" r="5" fill="#ff7a45"/>',
 reader:'<rect x="30" y="10" width="60" height="100" rx="8" fill="#30343a"/><rect x="36" y="17" width="48" height="80" fill="#f1ece0"/><path d="M42 30h36M42 41h36M42 52h28M42 63h36M42 74h32M42 85h20" stroke="#777" stroke-width="3"/>',
 camera:'<rect x="18" y="32" width="84" height="72" rx="24" fill="#9fc9e8"/><circle cx="60" cy="70" r="25" fill="#eef6fb"/><circle cx="60" cy="70" r="16" fill="#263445"/><circle cx="54" cy="64" r="5" fill="#fff"/><rect x="78" y="40" width="14" height="10" rx="3" fill="#263445"/>',
 tumbler:'<path d="M36 30h46l-4 46-6 36H48l-6-36Z" fill="#8a4f7d"/><path d="M80 42q24 0 18 26q-4 10-22 8" fill="none" stroke="#8a4f7d" stroke-width="8"/><rect x="33" y="24" width="52" height="10" rx="4" fill="#d9d2da"/><path d="M66 24L74 4" stroke="#8a4f7d" stroke-width="6"/>',
 game:'<g stroke="#f4e2b0" stroke-width="3"><path d="M60 12l22 13v26L60 64 38 51V25Z" fill="#3d8b4f"/><path d="M36 54l22 13v26l-22 13-22-13V67Z" fill="#d9a23c"/><path d="M84 54l22 13v26l-22 13-22-13V67Z" fill="#b4543a"/></g>',
 phones:'<path d="M24 76V58a36 36 0 0 1 72 0v18" fill="none" stroke="#2c2f36" stroke-width="9"/><rect x="14" y="64" width="26" height="42" rx="12" fill="#2c2f36"/><rect x="80" y="64" width="26" height="42" rx="12" fill="#2c2f36"/>',
 crayons:'<g><path d="M22 40l9-20 9 20v64H22Z" fill="#d9404d"/><path d="M42 40l9-20 9 20v64H42Z" fill="#f4b731"/><path d="M62 40l9-20 9 20v64H62Z" fill="#2f9a5f"/><path d="M82 40l9-20 9 20v64H82Z" fill="#3d77d6"/><rect x="14" y="66" width="92" height="46" rx="8" fill="#6b4bb3"/></g>',
 plush:'<path d="M26 48L30 14l24 20h12l24-20 4 34Z" fill="#8b8f99"/><ellipse cx="60" cy="68" rx="44" ry="42" fill="#a7abb5"/><ellipse cx="60" cy="84" rx="28" ry="22" fill="#f2eee8"/><g fill="#222"><circle cx="43" cy="62" r="6"/><circle cx="77" cy="62" r="6"/></g><path d="M54 74l6 5 6-5M60 79v6" stroke="#222" stroke-width="3" fill="none"/>',
 massager:'<rect x="22" y="30" width="56" height="34" rx="15" fill="#3a3f47"/><path d="M36 58l26 0-10 50H30Z" fill="#2a2e34"/><rect x="76" y="41" width="14" height="12" fill="#999"/><circle cx="98" cy="47" r="12" fill="#c8323f"/>',
 book:'<rect x="28" y="12" width="66" height="96" rx="4" fill="#f4efe2" stroke="#8a7a5a" stroke-width="3"/><rect x="28" y="12" width="10" height="96" fill="#c9a24a"/><path d="M48 36h36M48 50h36M54 64h24" stroke="#2a1620" stroke-width="6"/>'
};
