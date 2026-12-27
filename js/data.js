// Dukaan ka naam, kamre, products aur bhasha: sab yahan badlo.
// Nayi photo jodni ho: img/ me file rakho aur neeche ROOMS ya PRODUCTS me ek line badhao.
export const BRAND = 'Begum';
export const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
export const ROOMS = [
  { id: 'xmas', img: 'xmas', name: ['Christmas', 'क्रिसमस', 'الكريسماس'] },
  { id: 'bags', img: 'bags', name: ['Bags', 'बैग', 'الحقائب'] },
  { id: 'ny', img: 'ny', name: ['New Year', 'नया साल', 'رأس السنة'] },
  { id: 'shoes', img: 'shoes', name: ['Shoes', 'जूते', 'الأحذية'] },
];
// at: [x, y] kamre ki photo ke pixel me (941 x 1672). Dress ke liye hook ka upari sira, bag ke liye tala. h: unchai pixel me.
export const PRODUCTS = [
  { id: 'red', room: 0, kind: 'dress', cat: 'dresses', img: 'red', model: 'red-model', at: [252, 567], h: 668, hook: .5, tag: [.315, .135], order: 1, name: 'Anaar gown', color: ['Pomegranate red', 'अनार लाल', 'أحمر رماني'], fabric: ['Satin', 'साटन', 'ساتان'], price: 12500 },
  { id: 'green', room: 0, kind: 'dress', cat: 'dresses', img: 'green', at: [478, 567], h: 604, hook: .479, tag: [.3, .16], order: 2, name: 'Deodar dress', color: ['Emerald', 'पन्ना हरा', 'زمردي'], fabric: ['Velvet', 'मखमल', 'مخمل'], price: 8900 },
  { id: 'ivory', room: 0, kind: 'dress', cat: 'dresses', img: 'ivory', at: [690, 567], h: 668, hook: .464, tag: [.235, .13], order: 1, name: 'Kohra slip', color: ['Ivory', 'आइवरी', 'عاجي'], fabric: ['Silk satin, gold lace', 'सिल्क साटन, सुनहरी लेस', 'ساتان حريري ودانتيل ذهبي'], price: 9500 },
  { id: 'vanity', room: 1, kind: 'bag', cat: 'bags', img: 'vanity', at: [305, 689], h: 262, hook: .5, tag: [.16, .3], order: 1, name: 'Raat vanity bag', color: ['Black, gold', 'काला, सुनहरा', 'أسود وذهبي'], fabric: ['Patent leather', 'पेटेंट लेदर', 'جلد لامع'], price: 5900 },
  { id: 'clutch', room: 1, kind: 'bag', cat: 'bags', img: 'clutch', at: [628, 687], h: 232, hook: .5, tag: [.13, .36], order: 1, name: 'Genda clutch', color: ['Marigold orange', 'गेंदा नारंगी', 'برتقالي'], fabric: ['Pleated satin', 'प्लीटेड साटन', 'ساتان مكسّر'], price: 4900 },
  { id: 'silver', room: 1, kind: 'bag', cat: 'bags', img: 'silver', at: [300, 893], h: 112, hook: .5, tag: [.13, .22], tagK: .62, order: 1, name: 'Sitara clutch', color: ['Silver', 'चाँदी', 'فضي'], fabric: ['Crystal', 'क्रिस्टल', 'كريستال'], price: 5400 },
  { id: 'potli', room: 1, kind: 'bag', cat: 'bags', img: 'potli', at: [632, 895], h: 150, hook: .5, tag: [.3, .3], tagK: .62, order: 1, name: 'Rani potli', color: ['Rani pink', 'रानी गुलाबी', 'فوشيا'], fabric: ['Raw silk, zari', 'कच्चा रेशम, ज़री', 'حرير خام وزري'], price: 3200 },
  { id: 'emerald', room: 1, kind: 'bag', cat: 'bags', img: 'emerald', at: [470, 1388], h: 330, hook: .5, tag: [.17, .34], order: 1, name: 'Panna handbag', color: ['Emerald', 'पन्ना हरा', 'زمردي'], fabric: ['Croc-embossed leather', 'क्रॉक एम्बॉस्ड लेदर', 'جلد بنقشة التمساح'], price: 7900 },
  { id: 'blue', room: 2, kind: 'dress', cat: 'dresses', img: 'blue', at: [236, 567], h: 520, hook: .492, pin: .215, tag: [.135, .185], order: 1, name: 'Taara mini', color: ['Midnight blue', 'आधी रात नीला', 'أزرق ليلي'], fabric: ['Sequin', 'सितारा', 'ترتر'], price: 13500 },
  { id: 'gold', room: 2, kind: 'dress', cat: 'dresses', img: 'gold', at: [455, 567], h: 566, hook: .493, pin: .19, loose: 1.9, tag: [.15, .16], order: 2, name: 'Jugnu fringe', color: ['Champagne gold', 'शैंपेन गोल्ड', 'ذهبي'], fabric: ['Beaded fringe', 'मोती झालर', 'شراشيب خرز'], price: 11900 },
  { id: 'pink', room: 2, kind: 'dress', cat: 'dresses', img: 'pink', at: [684, 567], h: 540, hook: .485, pin: .195, loose: 1.4, tag: [.2, .155], order: 1, name: 'Gulkand ruffle', color: ['Rose pink', 'गुलाबी', 'وردي'], fabric: ['Chiffon', 'शिफ़ॉन', 'شيفون'], price: 8900 },
  { id: 'goldheel', room: 3, kind: 'bag', cat: 'shoes', img: 'goldheel', sizes: ['36', '37', '38', '39', '40'], at: [300, 688], h: 236, hook: .5, tag: [.12, .5], order: 1, name: 'Sona sandal', color: ['Gold', 'सुनहरा', 'ذهبي'], fabric: ['Metallic leather', 'मेटैलिक लेदर', 'جلد معدني'], price: 6500 },
  { id: 'redheel', room: 3, kind: 'bag', cat: 'shoes', img: 'redheel', sizes: ['36', '37', '38', '39', '40'], at: [640, 688], h: 226, hook: .5, tag: [.12, .5], order: 1, name: 'Laal velvet heel', color: ['Deep red', 'गहरा लाल', 'أحمر داكن'], fabric: ['Velvet', 'मखमल', 'مخمل'], price: 5800 },
  { id: 'kitten', room: 3, kind: 'bag', cat: 'shoes', img: 'kitten', sizes: ['36', '37', '38', '39', '40'], at: [296, 895], h: 142, hook: .5, tag: [.12, .36], tagK: .62, order: 1, name: 'Moti slingback', color: ['Ivory', 'आइवरी', 'عاجي'], fabric: ['Satin, pearl bow', 'साटन, मोती बो', 'ساتان ولؤلؤ'], price: 4800 },
  { id: 'jutti', room: 3, kind: 'bag', cat: 'shoes', img: 'jutti', sizes: ['36', '37', '38', '39', '40'], at: [640, 895], h: 130, hook: .5, tag: [.13, .3], tagK: .62, order: 1, name: 'Shahi jutti', color: ['Maroon, gold', 'मरून, सुनहरा', 'عنابي وذهبي'], fabric: ['Velvet, zardozi', 'मखमल, ज़रदोज़ी', 'مخمل وزردوزي'], price: 3600 },
  { id: 'blackheel', room: 3, kind: 'bag', cat: 'shoes', img: 'blackheel', sizes: ['36', '37', '38', '39', '40'], at: [420, 1388], h: 268, hook: .5, tag: [.1, .42], order: 1, name: 'Raat block heel', color: ['Black', 'काला', 'أسود'], fabric: ['Suede', 'स्वेड', 'شمواه'], price: 5200 },
];
export const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
// EU size: [UK, pair ki lambai cm]
export const SHOE = { 36: ['3', 23], 37: ['4', 23.7], 38: ['5', 24.3], 39: ['6', 25], 40: ['7', 25.7] };
export const CHART = { XS: [78, 82, 60, 64, 86, 90], S: [82, 86, 64, 68, 90, 94], M: [86, 92, 68, 74, 94, 100], L: [92, 98, 74, 80, 100, 106], XL: [98, 104, 80, 86, 106, 112] };
const T = {
  shelf: ['On shelf', 'शेल्फ़ पर', 'على الرف'], foot: ['Foot length', 'पैर की लंबाई', 'طول القدم'], hf: ['Stand on paper, mark heel and longest toe, measure between the marks.', 'काग़ज़ पर खड़े हों, एड़ी और सबसे लंबी उँगली पर निशान लगाएँ, बीच की दूरी नापें।', 'قف على ورقة وضع علامة عند الكعب وأطول إصبع وقِس المسافة.'],
  shop: ['Shop', 'दुकान', 'المتجر'], bag: ['Shopping bag', 'शॉपिंग बैग', 'حقيبة التسوق'], menu: ['Menu', 'मेन्यू', 'القائمة'],
  close: ['Close', 'बंद करें', 'إغلاق'], prev: ['Previous', 'पिछला', 'السابق'], next: ['Next', 'अगला', 'التالي'], size: ['Size', 'साइज़', 'المقاس'], oneSize: ['One size', 'एक साइज़', 'مقاس واحد'],
  guide: ['Size guide', 'साइज़ गाइड', 'دليل المقاسات'], pick: ['Select a size', 'साइज़ चुनें', 'اختر المقاس'], add: ['Add to bag', 'बैग में डालें', 'أضف إلى الحقيبة'],
  rail: ['On hanger', 'हैंगर पर', 'على الشماعة'], model: ['On model', 'मॉडल पर', 'على العارضة'], detail: ['Fabric detail', 'कपड़ा पास से', 'تفاصيل القماش'], closeup: ['Close-up', 'पास से', 'عن قرب'],
  spin: ['Drag to turn it. Flick it to make it swing.', 'घुमाने के लिए खींचें, झटका दें तो झूलेगा।', 'اسحب للتدوير، وانقر بسرعة ليتأرجح.'],
  hint: ['Swipe to walk. Brush the clothes to move them.', 'चलने के लिए स्वाइप करें। कपड़ों को छूकर हिलाएँ।', 'مرّر للتنقل، والمس الملابس لتحريكها.'],
  added: ['Added to bag', 'बैग में डाल दिया', 'أضيف إلى الحقيبة'], view: ['View bag', 'बैग देखें', 'عرض الحقيبة'], empty: ['Your bag is empty.', 'आपका बैग खाली है।', 'حقيبتك فارغة.'],
  keep: ['Continue shopping', 'खरीदारी जारी रखें', 'متابعة التسوق'], remove: ['Remove', 'हटाएँ', 'إزالة'], sub: ['Subtotal', 'उप-योग', 'المجموع الفرعي'], checkout: ['Checkout', 'चेकआउट', 'الدفع'],
  demo: ['This is a demo. No payment or contact details needed.', 'यह डेमो है। पेमेंट या संपर्क जानकारी नहीं चाहिए।', 'هذا عرض تجريبي. لا حاجة للدفع أو بيانات الاتصال.'],
  delivery: ['Delivery', 'डिलीवरी', 'التوصيل'], std: ['Standard', 'स्टैंडर्ड', 'عادي'], exp: ['Express', 'एक्सप्रेस', 'سريع'], d23: ['2–3 days', '2–3 दिन', '٢–٣ أيام'], d1: ['Next day', 'अगले दिन', 'اليوم التالي'], free: ['Free', 'मुफ़्त', 'مجاني'],
  pay: ['Payment', 'पेमेंट', 'الدفع'], card: ['Demo card', 'डेमो कार्ड', 'بطاقة تجريبية'], cod: ['Cash on delivery', 'कैश ऑन डिलीवरी', 'الدفع عند الاستلام'], total: ['Total', 'कुल', 'الإجمالي'], finish: ['Finish demo order', 'डेमो ऑर्डर पूरा करें', 'إنهاء الطلب التجريبي'],
  done: ['Demo order complete', 'डेमो ऑर्डर पूरा', 'اكتمل الطلب التجريبي'], donep: ['No order was sent and no payment was taken.', 'कोई असली ऑर्डर या पेमेंट नहीं हुआ।', 'لم يُرسل أي طلب ولم يتم أي دفع.'], back: ['Back to bag', 'बैग पर वापस', 'العودة إلى الحقيبة'], summary: ['Order summary', 'ऑर्डर का सार', 'ملخص الطلب'],
  coll: ['Holiday collection', 'हॉलिडे कलेक्शन', 'مجموعة الأعياد'], all: ['All', 'सभी', 'الكل'], dresses: ['Dresses', 'ड्रेस', 'فساتين'], search: ['Search products', 'प्रोडक्ट खोजें', 'ابحث عن المنتجات'], sort: ['Sort by', 'क्रम', 'ترتيب'],
  feat: ['Featured', 'खास', 'مميز'], low: ['Price: low to high', 'कीमत: कम से ज़्यादा', 'السعر: من الأقل'], high: ['Price: high to low', 'कीमत: ज़्यादा से कम', 'السعر: من الأعلى'], none: ['Nothing matches. Try another word or category.', 'कुछ नहीं मिला। दूसरा शब्द या कैटेगरी आज़माएँ।', 'لا نتائج. جرّب كلمة أو فئة أخرى.'], pieces: ['pieces', 'पीस', 'قطع'],
  chart: ['Size chart', 'साइज़ चार्ट', 'جدول المقاسات'], find: ['Find my size', 'मेरा साइज़ बताओ', 'اعرف مقاسي'], bust: ['Bust', 'बस्ट', 'الصدر'], waist: ['Waist', 'कमर', 'الخصر'], hips: ['Hips', 'हिप', 'الورك'],
  how: ['How to measure', 'कैसे नापें', 'كيفية القياس'], h1: ['Bust: around the fullest part, tape level.', 'बस्ट: सबसे भरे हिस्से पर, टेप सीधा रखें।', 'الصدر: حول أعرض جزء مع إبقاء الشريط مستويًا.'], h2: ['Waist: the narrowest part, tape not tight.', 'कमर: सबसे पतला हिस्सा, टेप ढीला रखें।', 'الخصر: أنحف جزء دون شد الشريط.'], h3: ['Hips: feet together, around the widest part.', 'हिप: पैर मिलाकर सबसे चौड़े हिस्से पर।', 'الورك: ضم القدمين وقِس أعرض جزء.'],
  yours: ['Your size', 'आपका साइज़', 'مقاسك'], use: ['Use size', 'यह साइज़ लें', 'اختر مقاس'], bigger: ['These measurements are above our XL. Ask the shop about custom stitching.', 'यह नाप XL से बड़ी है। दुकान से कस्टम सिलाई पूछें।', 'القياسات أكبر من XL. اسأل المتجر عن التفصيل.'], sample: ['Sample size chart. Fit varies by cut and fabric.', 'नमूना चार्ट। फ़िटिंग कपड़े के हिसाब से बदल सकती है।', 'جدول تجريبي. يختلف المقاس حسب القصة والقماش.'],
  lang: ['Language', 'भाषा', 'اللغة'], night: ['Night mode', 'नाइट मोड', 'الوضع الليلي'], report: ['Sales report', 'सेल्स रिपोर्ट', 'تقرير المبيعات'], owner: ['For the shop owner', 'दुकानदार के लिए', 'لصاحب المتجر'],
  fict: ['Sample sales data', 'नमूना सेल्स डेटा', 'بيانات مبيعات تجريبية'], days: ['days', 'दिन', 'أيام'], channel: ['Sales channel', 'सेल्स चैनल', 'قناة البيع'], allch: ['All channels', 'सभी चैनल', 'كل القنوات'], online: ['Online checkout', 'ऑनलाइन चेकआउट', 'الدفع الإلكتروني'], wa: ['WhatsApp', 'WhatsApp', 'واتساب'], manual: ['Manual entry', 'हाथ से दर्ज', 'إدخال يدوي'],
  net: ['Net sales', 'नेट सेल', 'صافي المبيعات'], gross: ['Gross sales', 'कुल सेल', 'إجمالي المبيعات'], refunds: ['Refunds', 'रिफंड', 'المبالغ المستردة'], orders: ['Orders', 'ऑर्डर', 'الطلبات'], avg: ['Average order', 'औसत ऑर्डर', 'متوسط الطلب'], vs: ['vs previous period', 'पिछली अवधि से', 'مقارنة بالفترة السابقة'], daily: ['Daily net sales', 'रोज़ की नेट सेल', 'صافي المبيعات اليومية'], top: ['Top products', 'सबसे ज़्यादा बिके', 'الأكثر مبيعًا'], sold: ['sold', 'बिके', 'مباع'], csv: ['Export CSV', 'CSV निकालें', 'تصدير CSV'], copied: ['Copied', 'कॉपी हो गया', 'تم النسخ'], saved: ['CSV saved', 'CSV सेव हो गया', 'تم حفظ CSV'], now: ['This period', 'यह अवधि', 'هذه الفترة'], before: ['Previous period', 'पिछली अवधि', 'الفترة السابقة'],

  failcopy: ['Copying is blocked here. Select the text instead.', 'यहाँ कॉपी बंद है। टेक्स्ट चुनकर कॉपी करें।', 'النسخ محظور هنا. حدد النص يدويًا.'],
};
export const state = { lang: 0 };
export const t = k => (T[k] || [k])[state.lang] || T[k][0];
export const L = a => a[state.lang] || a[0];

