import type { LanguageCode } from '../types/baglongfan.js';
import type { DestinationMarket, SourcingGuide } from './editorial.js';

export function buildExtraLocalizedMarkets(
  base: DestinationMarket[]
): Partial<Record<LanguageCode, DestinationMarket[]>> {
  return {
    hi: [
      {
        ...base[0],
        regionName: 'संयुक्त राज्य अमेरिका (USA)',
        shortSubtitle: 'FBA-रेडी कार्टन पैकिंग, CPSIA-अनुरूप फैब्रिक और पश्चिमी/पूर्वी तट के लिए एयर व सी फ्रेट।',
        shippingRoutes: 'एक्सप्रेस · एयर · सी (LA / NY)',
        planningFocus: [
          'रिटेल बारकोड लेबल, पॉलीबैग चेतावनी प्रिंट और Amazon FBA कार्टन साइज मानक।',
          'CPSIA, Prop 65 और टिकाऊ दैनिक कम्यूटर फैब्रिक के लिए मटीरियल गाइडेंस।',
          'शुरुआती लॉन्च के लिए तेज़ एयर शिपिंग और बल्क ऑर्डर के लिए LCL/FCL सी फ्रेट।',
        ],
      },
      {
        ...base[1],
        regionName: 'यूरोप (EU)',
        shortSubtitle: 'REACH-अनुरूप टेक्सटाइल, रीसाइकल्ड RPET विकल्प और यूरोपीय बंदरगाहों तक रेल, सी या एयर फ्रेट।',
        shippingRoutes: 'एयर · रेल · सी (रॉटरडैम / हैम्बर्ग)',
        planningFocus: [
          'EU रिटेलर्स द्वारा पसंद किए जाने वाले REACH-अनुरूप डाई, कोटिंग, RPET और मैट नायलॉन फैब्रिक।',
          'बहुभाषी केयर लेबल, बुने हुए ब्रांड टैब और कम-प्लास्टिक क्राफ्ट या डस्ट-बैग पैकेजिंग।',
          'सीज़नल रिटेल लॉन्च के अनुसार पोर्ट-टू-पोर्ट और डोर-टू-डोर फ्रेट कोटेशन।',
        ],
      },
      {
        ...base[2],
        regionName: 'यूनाइटेड किंगडम (UK)',
        shortSubtitle: 'बुटीक रिटेल पैकेजिंग, कमर्शियल इनवॉइस तैयारी और सीधे UK पोर्ट्स तक एयर या सी रूट।',
        shippingRoutes: 'एक्सप्रेस · एयर · सी (UK पोर्ट्स)',
        planningFocus: [
          'सुगम UK कस्टम्स क्लियरेंस के लिए सटीक HS कोड और कमर्शियल पैकिंग लिस्ट।',
          'स्वतंत्र D2C ब्रांड और हाई-स्ट्रीट खरीदारों के लिए छोटे से मध्यम बैच विकल्प।',
          'शिपमेंट से पहले सिलाई, हार्डवेयर और कार्टन मज़बूती की स्पष्ट इंस्पेक्शन तस्वीरें।',
        ],
      },
      {
        ...base[3],
        regionName: 'एशिया और मध्य पूर्व',
        shortSubtitle: 'तेज़ क्षेत्रीय ट्रांज़िट समय, कस्टम गिफ्ट-रेडी ट्रिम्स और मल्टी-कलर होलसेल असॉर्टमेंट।',
        shippingRoutes: 'एक्सप्रेस · एयर · सी (दुबई / सिंगापुर / मुंबई)',
        planningFocus: [
          'दक्षिणी चीन के बंदरगाहों से तेज़ डिलीवरी, भारत, दक्षिण-पूर्व एशिया और मध्य पूर्व के लिए आदर्श।',
          'कस्टम मेटल हार्डवेयर, प्रीमियम PU एक्सेंट और गिफ्ट-बॉक्स या डस्ट-बैग पैकिंग विकल्प।',
          'सीधे WhatsApp ऑर्डर कोऑर्डिनेशन के साथ क्षेत्रीय पोर्ट डॉक्यूमेंटेशन।',
        ],
      },
    ],
    ur: [
      {
        ...base[0],
        regionName: 'ریاستہائے متحدہ امریکہ (USA)',
        shortSubtitle: 'FBA کارٹن تیاری، CPSIA مطابق فیبرکس اور امریکی بندرگاہوں تک ایئر یا سی فریٹ۔',
        shippingRoutes: 'ایکسپریس · ایئر · سی (LA / NY)',
        planningFocus: [
          'ریٹیل بارکوڈ لیبلز، پولی بیگ وارننگز اور Amazon FBA کارٹن سائز کے تقاضے۔',
          'CPSIA اور Prop 65 کے مطابق مضبوط روزمرہ فیبرکس کی رہنمائی۔',
          'فوری لانچ کے لیے ایئر کارگو اور بلک ری اسٹاک کے لیے LCL/FCL بحری شپنگ۔',
        ],
      },
      {
        ...base[1],
        regionName: 'یورپ (EU)',
        shortSubtitle: 'REACH معیار کے کپڑے، ری سائیکل شدہ RPET اور یورپی بندرگاہوں تک ریل، بحری یا فضائی شپنگ۔',
        shippingRoutes: 'ایئر · ریل · سی (راٹرڈیم / ہیمبرگ)',
        planningFocus: [
          'یورپی ریٹیلرز کے لیے REACH مطابق ڈائز، کوٹنگز، RPET اور میٹ نائلون فیبرکس۔',
          'کثیر لسانی کیئر لیبلز، وون برانڈ ٹیگز اور کم پلاسٹک ڈسٹ بیگ پیکیجنگ۔',
          'موسمی لانچ کیلنڈر کے مطابق پورٹ ٹو پورٹ اور ڈور ٹو ڈور فریٹ کوٹس۔',
        ],
      },
      {
        ...base[2],
        regionName: 'برطانیہ (UK)',
        shortSubtitle: 'بوتیک ریٹیل پیکیجنگ، کمرشل انوائس دستاویزات اور برطانوی بندرگاہوں تک براہِ راست شپنگ۔',
        shippingRoutes: 'ایکسپریس · ایئر · سی (UK بندرگاہیں)',
        planningFocus: [
          'آسان UK کسٹمز کلیئرنس کے لیے درست HS کوڈ اور کمرشل پیکنگ لسٹ۔',
          'آزاد D2C برانڈز اور بوتیک خریداروں کے لیے لچکدار چھوٹے و درمیانے بیچ۔',
          'شپمنٹ سے پہلے سلائی، ہارڈویئر اور کارٹن مضبوطی کی تفصیلی انسپیکشن تصاویر۔',
        ],
      },
      {
        ...base[3],
        regionName: 'ایشیا اور مشرقِ وسطیٰ',
        shortSubtitle: 'تیز علاقائی ترسیل، کسٹم گفٹ ریڈی فنشنگ اور ملٹی کلر ہول سیل ترتیب۔',
        shippingRoutes: 'ایکسپریس · ایئر · سی (دبئی / کراچی / سنگاپور)',
        planningFocus: [
          'جنوبی چین کی بندرگاہوں سے پاکستان، مشرقِ وسطیٰ اور ایشیا کے لیے کم ٹرانزٹ ٹائم۔',
          'کسٹم میٹل ہارڈویئر، پریمیم PU تفصیلات اور گفٹ باکس یا ڈسٹ بیگ پیکیجنگ۔',
          'علاقائی بندرگاہ دستاویزات کے ساتھ براہِ راست WhatsApp آرڈر کوآرڈینیشن۔',
        ],
      },
    ],
    fa: [
      {
        ...base[0],
        regionName: 'ایالات متحده امریکا (USA)',
        shortSubtitle: 'بسته‌بندی کارتن آماده FBA، پارچه‌های مطابق CPSIA و حمل هوایی یا دریایی به امریکا.',
        shippingRoutes: 'اکسپرس · هوایی · دریایی (LA / NY)',
        planningFocus: [
          'برچسب بارکد خرده‌فروشی، هشدار پلاستیک و ابعاد استاندارد کارتن Amazon FBA.',
          'راهنمایی انتخاب پارچه‌های مقاوم و مطابق استانداردهای CPSIA و Prop 65.',
          'ارسال هوایی سریع برای عرضه اولیه همراه با حمل دریایی LCL/FCL برای سفارش عمده.',
        ],
      },
      {
        ...base[1],
        regionName: 'اروپا (EU)',
        shortSubtitle: 'منسوجات مطابق REACH، گزینه‌های بازیافتی RPET و حمل ریلی، دریایی یا هوایی به اروپا.',
        shippingRoutes: 'هوایی · ریلی · دریایی (روتردام / هامبورگ)',
        planningFocus: [
          'رنگ‌ها، پوشش‌ها و پارچه‌های RPET یا نایلون مات مطابق استاندارد REACH اروپا.',
          'لیبل مراقبت چندزبانه، تگ بافته برند و بسته‌بندی پارچه‌ای یا کرافت با پلاستیک کمتر.',
          'پیش‌فاکتور حمل بندر به بندر یا تحویل درب منزل هماهنگ با تقویم فروش فصلی.',
        ],
      },
      {
        ...base[2],
        regionName: 'بریتانیا (UK)',
        shortSubtitle: 'بسته‌بندی بوتیک خرده‌فروشی، آماده‌سازی فاکتور تجاری و مسیر مستقیم هوایی یا دریایی.',
        shippingRoutes: 'اکسپرس · هوایی · دریایی (بنادر UK)',
        planningFocus: [
          'کد HS دقیق و لیست بسته‌بندی تجاری برای ترخیص روان در گمرک بریتانیا.',
          'تولید منعطف در تیراژ کوچک تا متوسط مناسب برندهای مستقل D2C.',
          'عکس‌های بازرسی پیش از ارسال از دوخت، کیفیت یراق‌آلات و استحکام کارتن‌ها.',
        ],
      },
      {
        ...base[3],
        regionName: 'آسیا و خاورمیانه',
        shortSubtitle: 'زمان ترانزیت سریع منطقه‌ای، یراق‌آلات لوکس و ترکیب چندرنگ عمده‌فروشی.',
        shippingRoutes: 'اکسپرس · هوایی · دریایی (دبی / سنگاپور / آسیای مرکزی)',
        planningFocus: [
          'مسیرهای کوتاه‌تر از بنادر جنوب چین برای تأمین سریع بازار افغانستان، آسیا و خاورمیانه.',
          'یراق‌آلات فلزی سفارشی، جزئیات PU لوکس و بسته‌بندی جعبه هدیه یا کیسه پارچه‌ای.',
          'هماهنگی مستقیم سفارش در واتساپ همراه با علائم کارتن و اسناد گمرکی منطقه‌ای.',
        ],
      },
    ],
    de: [
      {
        ...base[0],
        regionName: 'Vereinigte Staaten (USA)',
        shortSubtitle: 'FBA-konforme Kartonvorbereitung, CPSIA-konforme Stoffe sowie Luft- oder Seefracht an US-Küsten.',
        shippingRoutes: 'Express · Luft · See (LA / NY)',
        planningFocus: [
          'Einzelhandels-Barcodes, Polybeutel-Warnhinweise und Amazon-FBA-Kartonmaße.',
          'Materialberatung für CPSIA, Prop 65 und langlebige Pendler-Textilien.',
          'Schnelle Luftfracht für Produktstarts kombiniert mit LCL/FCL-Seefracht.',
        ],
      },
      {
        ...base[1],
        regionName: 'Europa (EU)',
        shortSubtitle: 'REACH-konforme Textilien, recyceltes RPET sowie Bahn-, See- oder Luftfracht in EU-Häfen.',
        shippingRoutes: 'Luft · Bahn · See (Rotterdam / Hamburg)',
        planningFocus: [
          'REACH-konforme Farben, Beschichtungen sowie RPET und mattes Nylon für den EU-Handel.',
          'Mehrsprachige Pflegeetiketten, Weblabels und plastikreduzierte Kraft- oder Staubbeutel.',
          'Hafen-zu-Hafen- oder Tür-zu-Tür-Frachtangebote passend zu Ihren Saisonstarts.',
        ],
      },
      {
        ...base[2],
        regionName: 'Vereinigtes Königreich (UK)',
        shortSubtitle: 'Boutique-Verpackung, Handelsrechnungen und direkte Luft- oder Seerouten nach Großbritannien.',
        shippingRoutes: 'Express · Luft · See (UK-Häfen)',
        planningFocus: [
          'Saubere HS-Codes und Packlisten für eine reibungslose britische Zollabfertigung.',
          'Kleine bis mittlere Losgrößen geeignet für unabhängige D2C-Marken und Fachhändler.',
          'Strukturierte Inspektionsfotos von Nähten, Beschlägen und Kartonstabilität vor Versand.',
        ],
      },
      {
        ...base[3],
        regionName: 'Asien & Naher Osten',
        shortSubtitle: 'Kurze regionale Laufzeiten, hochwertige Metallbeschläge und mehrfarbige Großhandelssortimente.',
        shippingRoutes: 'Express · Luft · See (Dubai / Singapur)',
        planningFocus: [
          'Kurze Transitzeiten ab Südchina für schnelle Nachlieferungen und Saisonaktionen.',
          'Individuelle Metallbeschläge, edle PU-Akzente sowie Geschenkbox- oder Staubbeutel-Optionen.',
          'Direkte WhatsApp-Koordination mit zweisprachigen Kartonmarkierungen und Exportdokumenten.',
        ],
      },
    ],
    id: [
      {
        ...base[0],
        regionName: 'Amerika Serikat (USA)',
        shortSubtitle: 'Karton siap FBA, bahan sesuai CPSIA, serta pengiriman udara atau laut ke pantai barat/timur AS.',
        shippingRoutes: 'Ekspres · Udara · Laut (LA / NY)',
        planningFocus: [
          'Label barcode ritel, peringatan polybag, dan batas dimensi karton Amazon FBA.',
          'Panduan material sesuai CPSIA, Prop 65, dan kain komuter harian yang awet.',
          'Pengiriman udara cepat untuk peluncuran awal dipadukan dengan kargo laut LCL/FCL.',
        ],
      },
      {
        ...base[1],
        regionName: 'Eropa (EU)',
        shortSubtitle: 'Tekstil ramah REACH, opsi RPET daur ulang, serta konsolidasi kereta, laut, atau udara ke pelabuhan EU.',
        shippingRoutes: 'Udara · Kereta · Laut (Rotterdam / Hamburg)',
        planningFocus: [
          'Pewarna dan pelapis sesuai REACH serta RPET daur ulang dan nilon matte pilihan ritel Eropa.',
          'Label perawatan multibahasa, label tenun merek, dan kemasan kraft atau dust-bag minim plastik.',
          'Penawaran pengiriman port-to-port dan door-to-door selaras dengan jadwal peluncuran musiman.',
        ],
      },
      {
        ...base[2],
        regionName: 'Inggris Raya (UK)',
        shortSubtitle: 'Kemasan ritel butik, dokumen invoice komersial, serta rute udara dan laut langsung ke pelabuhan UK.',
        shippingRoutes: 'Ekspres · Udara · Laut (Pelabuhan UK)',
        planningFocus: [
          'Dokumen kode HS dan packing list rapi untuk kelancaran bea cukai Inggris.',
          'Batch produksi kecil hingga menengah yang cocok untuk merek D2C independen.',
          'Foto inspeksi pra-pengiriman meliputi jahitan, kualitas aksesori, dan kekuatan karton.',
        ],
      },
      {
        ...base[3],
        regionName: 'Asia & Timur Tengah',
        shortSubtitle: 'Waktu transit regional lebih singkat, aksesori kustom siap hadiah, dan variasi warna grosir.',
        shippingRoutes: 'Ekspres · Udara · Laut (Jakarta / Singapura / Dubai)',
        planningFocus: [
          'Waktu tempuh singkat dari pelabuhan Tiongkok selatan ke Indonesia, Asia Tenggara, dan Timur Tengah.',
          'Aksesori logam kustom, aksen PU mewah, serta opsi kotak hadiah atau dust-bag.',
          'Koordinasi pesanan langsung lewat WhatsApp lengkap dengan dokumen pelabuhan regional.',
        ],
      },
    ],
    th: [
      {
        ...base[0],
        regionName: 'สหรัฐอเมริกา (USA)',
        shortSubtitle: 'เตรียมกล่องพร้อมส่ง FBA วัสดุตามมาตรฐาน CPSIA และขนส่งทางอากาศหรือทางเรือสู่สหรัฐฯ',
        shippingRoutes: 'ด่วนพิเศษ · ทางอากาศ · ทางเรือ (LA / NY)',
        planningFocus: [
          'ป้ายบาร์โค้ดค้าปลีก คำเตือนบนถุงโพลี และขนาดกล่องตามมาตรฐาน Amazon FBA',
          'คำแนะนำวัสดุตามมาตรฐาน CPSIA, Prop 65 และผ้าทนทานสำหรับใช้งานประจำวัน',
          'ส่งทางอากาศอย่างรวดเร็วช่วงเปิดตัว ควบคู่กับการส่งทางเรือ LCL/FCL สำหรับล็อตใหญ่',
        ],
      },
      {
        ...base[1],
        regionName: 'ยุโรป (EU)',
        shortSubtitle: 'สิ่งทอตามมาตรฐาน REACH ผ้ารีไซเคิล RPET และขนส่งทางรถไฟ เรือ หรืออากาศสู่ยุโรป',
        shippingRoutes: 'ทางอากาศ · รถไฟ · ทางเรือ (รอตเทอร์ดัม / ฮัมบูร์ก)',
        planningFocus: [
          'สีย้อม สารเคลือบ และผ้ารีไซเคิล RPET หรือไนลอนด้านตามมาตรฐาน REACH ที่ร้านค้ายุโรปนิยม',
          'ป้ายดูแลรักษาหลายภาษา ป้ายทอแบรนด์ และบรรจุภัณฑ์ถุงผ้าหรือกระดาษคราฟท์ลดพลาสติก',
          'เสนอราคาขนส่งทั้งแบบถึงท่าเรือและถึงหน้าประตูให้สอดคล้องกับรอบเปิดตัวสินค้า',
        ],
      },
      {
        ...base[2],
        regionName: 'สหราชอาณาจักร (UK)',
        shortSubtitle: 'บรรจุภัณฑ์สไตล์บูติก เอกสารอินวอยซ์ครบถ้วน และเส้นทางอากาศหรือเรือตรงสู่ UK',
        shippingRoutes: 'ด่วนพิเศษ · ทางอากาศ · ทางเรือ (ท่าเรือ UK)',
        planningFocus: [
          'จัดเตรียมรหัส HS และเอกสารแพ็กกิ้งลิสต์อย่างถูกต้องเพื่อผ่านศุลกากร UK อย่างราบรื่น',
          'รองรับการผลิตล็อตเล็กถึงกลางสำหรับแบรนด์ D2C อิสระและร้านค้าปลีกเฉพาะทาง',
          'ส่งภาพตรวจสินค้าก่อนส่งออกครอบคลุมฝีเข็ม อะไหล่ และความแข็งแรงของกล่อง',
        ],
      },
      {
        ...base[3],
        regionName: 'เอเชียและตะวันออกกลาง',
        shortSubtitle: 'ขนส่งภูมิภาครวดเร็ว อะไหล่พรีเมียมพร้อมเป็นของขวัญ และคละสีสั่งผลิตค้าส่งได้ยืดหยุ่น',
        shippingRoutes: 'ด่วนพิเศษ · ทางอากาศ · ทางเรือ (กรุงเทพฯ / สิงคโปร์ / ดูไบ)',
        planningFocus: [
          'ระยะเวลาขนส่งสั้นจากท่าเรือจีนตอนใต้ เหมาะสำหรับการเติมสต็อกอย่างรวดเร็วในไทยและเอเชีย',
          'ตัวเลือกอะไหล่โลหะเฉพาะแบรนด์ ตกแต่ง PU พรีเมียม และบรรจุภัณฑ์กล่องของขวัญหรือถุงผ้า',
          'ประสานงานตรงผ่าน WhatsApp พร้อมเอกสารและเครื่องหมายกล่องตามมาตรฐานภูมิภาค',
        ],
      },
    ],
    ms: [
      {
        ...base[0],
        regionName: 'Amerika Syarikat (USA)',
        shortSubtitle: 'Karton sedia FBA, bahan patuh CPSIA serta pengangkutan udara atau laut ke pantai barat/timur AS.',
        shippingRoutes: 'Ekspres · Udara · Laut (LA / NY)',
        planningFocus: [
          'Label kod bar runcit, amaran polibeg dan had dimensi karton Amazon FBA.',
          'Panduan bahan patuh CPSIA, Prop 65 dan fabrik harian yang tahan lasak.',
          'Penghantaran udara pantas untuk pelancaran awal digabungkan dengan kargo laut LCL/FCL.',
        ],
      },
      {
        ...base[1],
        regionName: 'Eropah (EU)',
        shortSubtitle: 'Tekstil patuh REACH, pilihan RPET kitar semula serta gabungan kereta api, laut atau udara ke pelabuhan EU.',
        shippingRoutes: 'Udara · Kereta Api · Laut (Rotterdam / Hamburg)',
        planningFocus: [
          'Pewarna, salutan dan fabrik RPET kitar semula atau nilon matte yang mematuhi REACH.',
          'Label penjagaan berbilang bahasa, label tenunan jenama dan beg habuk kurang plastik.',
          'Sebut harga penghantaran pelabuhan-ke-pelabuhan atau pintu-ke-pintu mengikut kalendar pelancaran.',
        ],
      },
      {
        ...base[2],
        regionName: 'United Kingdom (UK)',
        shortSubtitle: 'Pembungkusan butik runcit, penyediaan invois komersial dan laluan udara atau laut terus ke UK.',
        shippingRoutes: 'Ekspres · Udara · Laut (Pelabuhan UK)',
        planningFocus: [
          'Dokumentasi kod HS dan senarai pembungkusan kemas untuk pelepasan kastam UK yang lancar.',
          'Kelompok kecil hingga sederhana sesuai untuk jenama D2C bebas dan pembeli butik.',
          'Foto pemeriksaan pra-penghantaran meliputi jahitan, kemasan perkakasan dan kekuatan karton.',
        ],
      },
      {
        ...base[3],
        regionName: 'Asia & Timur Tengah',
        shortSubtitle: 'Masa transit serantau yang singkat, kemasan perkakasan hadiah dan variasi warna borong.',
        shippingRoutes: 'Ekspres · Udara · Laut (Pelabuhan Klang / Singapura / Dubai)',
        planningFocus: [
          'Tempoh penghantaran singkat dari pelabuhan selatan China ke Malaysia, ASEAN dan Timur Tengah.',
          'Perkakasan logam khas, aksen PU mewah serta pilihan kotak hadiah atau beg habuk.',
          'Koordinasi pesanan terus di WhatsApp dengan tanda karton dan dokumentasi pelabuhan serantau.',
        ],
      },
    ],
  };
}

export function buildExtraLocalizedGuides(
  base: SourcingGuide[]
): Partial<Record<LanguageCode, SourcingGuide[]>> {
  return {
    hi: [
      {
        ...base[0],
        category: 'OEM और ODM गाइड',
        readTime: '6 मिनट पढ़ें',
        title: 'रेफरेंस फोटो को उत्पादन के लिए तैयार कस्टम बैग कोटेशन में कैसे बदलें',
        excerpt: 'चीन से सोर्सिंग शुरू करने के लिए CAD टेक पैक ज़रूरी नहीं। ये 5 विवरण साझा करें और तेज़, सटीक कीमत व सैंपल पाएं।',
        keyTakeaways: [
          'स्पष्ट रेफरेंस फोटो, अनुमानित आकार और मात्रा से तुरंत शुरुआती होलसेल कीमत मिलती है।',
          'उपयोग (लैपटॉप, स्कूल, ट्रैवल या गिफ्टिंग) बताने से सही फैब्रिक और पैडिंग तय करना आसान होता है।',
          'बल्क कटिंग से पहले फिजिकल सैंपल को मंज़ूरी देने से सिलाई, हार्डवेयर और रंग सुनिश्चित होते हैं।',
        ],
        sections: [
          {
            heading: 'केवल डिज़ाइन नहीं, उपयोग और लोड से शुरुआत करें',
            paragraphs: [
              'अधिकांश नए खरीदारों को लगता है कि चीन के सप्लायर से बात करने से पहले विस्तृत CAD टेक पैक होना चाहिए। वास्तव में, स्पष्ट फोटो और वास्तविक उपयोग की जानकारी से कोटेशन ज़्यादा तेज़ और सटीक बनता है।',
            ],
            bullets: [
              'सामने, पीछे और अंदर के लेआउट की 2–4 स्पष्ट तस्वीरें साझा करें।',
              'अनुमानित लंबाई × चौड़ाई × गहराई या सबसे बड़ी वस्तु (जैसे 16-इंच लैपटॉप) बताएं।',
              'अपनी अनुमानित मात्रा और डेस्टिनेशन मार्केट साझा करें ताकि सटीक यूनिट कीमत दी जा सके।',
            ],
          },
        ],
      },
      {
        ...base[1],
        category: 'मटीरियल और ट्रिम्स',
        readTime: '5 मिनट पढ़ें',
        title: 'बैग फैब्रिक और हार्डवेयर चुनना: 600D ऑक्सफोर्ड, मैट नायलॉन, कैनवास और RPET की तुलना',
        excerpt: 'सबसे ज़्यादा मांगे जाने वाले बैग फैब्रिक की मजबूती, वॉटर रेज़िस्टेंस और यूनिट कॉस्ट पर व्यावहारिक तुलना।',
        keyTakeaways: [
          '600D–900D पॉलिएस्टर स्कूल और रोज़मर्रा के बैकपैक के लिए सबसे बेहतरीन कीमत-मजबूती संतुलन देता है।',
          'हाई-डेंसिटी मैट नायलॉन हल्के वज़न के साथ प्रीमियम रिटेल लुक प्रदान करता है।',
          'ज़िपर, बकल और वेबिंग की क्वालिटी ग्राहक के अनुभव में बाहरी फैब्रिक जितनी ही महत्वपूर्ण है।',
        ],
        sections: [
          {
            heading: 'अपने रिटेल सेगमेंट के अनुसार सही आउटर फैब्रिक चुनें',
            paragraphs: [
              'सही बाहरी फैब्रिक चुनना ब्रांड की गुणवत्ता बनाए रखते हुए टारगेट यूनिट कीमत हासिल करने का सबसे बड़ा आधार है।',
            ],
            bullets: [
              '210D–420D पॉलिएस्टर: ड्रॉस्ट्रिंग बैग और इनर लाइनिंग के लिए हल्का व किफायती।',
              '600D–900D ऑक्सफोर्ड: मज़बूत, टिकाऊ और कई स्टॉक रंगों में उपलब्ध।',
              'मैट नायलॉन, कैनवास और RPET: D2C और प्रीमियम ब्रांडों के लिए आधुनिक व इको-फ्रेंडली विकल्प।',
            ],
          },
        ],
      },
      {
        ...base[2],
        category: 'क्वालिटी और लॉजिस्टिक्स',
        readTime: '5 मिनट पढ़ें',
        title: 'प्री-शिपमेंट बैग इंस्पेक्शन और एक्सपोर्ट फ्रेट प्लानिंग चेकलिस्ट',
        excerpt: 'चीन से बल्क कार्टन निकलने से पहले क्या जांचा जाता है — सिलाई, ज़िपर, 5-प्लाई कार्टन और एयर बनाम सी फ्रेट।',
        keyTakeaways: [
          'स्पष्ट इंस्पेक्शन चेकलिस्ट सिलाई, स्ट्रैप मजबूती, लोगो और माप को शिपमेंट से पहले सत्यापित करती है।',
          'एक्सप्रेस, एयर और सी फ्रेट का चुनाव कार्टन CBM और डिलीवरी की तात्कालिकता पर निर्भर करता है।',
          'कार्टन मार्किंग और बारकोड पहले तय करने से अंतिम समय की देरी नहीं होती।',
        ],
        sections: [
          {
            heading: 'डिस्पैच से पहले मुख्य क्वालिटी चेकपॉइंट्स',
            paragraphs: [
              'स्थिर गुणवत्ता बनाए रखने के लिए सिलाई के दौरान इन-लाइन जांच और पैक किए गए तैयार माल की फाइनल जांच दोनों ज़रूरी हैं।',
            ],
            bullets: [
              'विज़ुअल जांच: सीधी सिलाई, साफ फिनिशिंग और पॉकेट का सही संरेखण।',
              'फंक्शनल जांच: स्मूद ज़िपर चाल और हैंडल व शोल्डर स्ट्रैप पर मजबूत बार-टैक।',
              'पैकेजिंग जांच: सटीक लोगो, अलग पॉलीबैग और मज़बूत 5-प्लाई एक्सपोर्ट कार्टन।',
            ],
          },
        ],
      },
    ],
    ur: [
      {
        ...base[0],
        category: 'OEM اور ODM گائیڈ',
        readTime: '6 منٹ مطالعہ',
        title: 'ریفرنس تصاویر کو پروڈکشن کے لیے تیار کسٹم بیگ کوٹیشن میں کیسے بدلیں',
        excerpt: 'چین سے سورسنگ شروع کرنے کے لیے CAD ٹیک پیک ضروری نہیں۔ یہ 5 تفصیلات بھیجیں اور تیز، درست قیمت و سیمپل حاصل کریں۔',
        keyTakeaways: [
          'واضح ریفرنس تصاویر، اندازاً سائز اور مقدار کے ساتھ فوری ابتدائی ہول سیل قیمت مل جاتی ہے۔',
          'استعمال (لیپ ٹاپ، اسکول، سفر یا گفٹنگ) بتانے سے درست فیبرک اور پیڈنگ کا انتخاب آسان ہوتا ہے۔',
          'بلک کٹائی سے پہلے فزیکل سیمپل کی منظوری سلائی، ہارڈویئر اور رنگ کو یقینی بناتی ہے۔',
        ],
        sections: [
          {
            heading: 'صرف ڈیزائن نہیں بلکہ استعمال اور وزن سے آغاز کریں',
            paragraphs: [
              'اکثر نئے خریدار سمجھتے ہیں کہ چین سے سورسنگ کے لیے مکمل CAD ٹیک پیک لازمی ہے۔ درحقیقت واضح تصاویر اور عملی ضروریات زیادہ تیزی سے درست کوٹیشن دلاتی ہیں۔',
            ],
            bullets: [
              'سامنے، پیچھے اور اندرونی ڈھانچے کی 2 سے 4 واضح تصاویر شیئر کریں۔',
              'اندازاً لمبائی × چوڑائی × گہرائی یا سب سے بڑی چیز (مثلاً 16 انچ لیپ ٹاپ) بتائیں۔',
              'اپنی متوقع مقدار اور منزل مارکیٹ بتائیں تاکہ درست فی یونٹ قیمت دی جا سکے۔',
            ],
          },
        ],
      },
      {
        ...base[1],
        category: 'مٹیریل اور ٹرمس',
        readTime: '5 منٹ مطالعہ',
        title: 'بیگ فیبرکس اور ہارڈویئر کا انتخاب: 600D آکسفورڈ، میٹ نائلون، کینوس اور RPET کا موازنہ',
        excerpt: 'مقبول ترین بیگ فیبرکس کی پائیداری، واٹر ریزسٹنس اور فی یونٹ لاگت کا عملی جائزہ۔',
        keyTakeaways: [
          '600D–900D پالئیےسٹر اسکول اور روزمرہ بیک پیک کے لیے قیمت اور مضبوطی کا بہترین توازن دیتا ہے۔',
          'ہائی ڈینسٹی میٹ نائلون ہلکے وزن کے ساتھ پریمیم ریٹیل لک فراہم کرتا ہے۔',
          'زپر، بکل اور اسٹریپ کی کوالٹی صارف کے تاثر پر بیرونی فیبرک جتنا ہی اثر ڈالتی ہے۔',
        ],
        sections: [
          {
            heading: 'اپنے ریٹیل معیار کے مطابق درست بیرونی فیبرک منتخب کریں',
            paragraphs: [
              'صحیح بیرونی فیبرک کا انتخاب برانڈ کے معیار کو برقرار رکھتے ہوئے مطلوبہ یونٹ لاگت حاصل کرنے کا سب سے اہم ذریعہ ہے۔',
            ],
            bullets: [
              '210D–420D پالئیےسٹر: ڈراسٹرنگ بیگز اور اندرونی استر کے لیے ہلکا اور کفایتی۔',
              '600D–900D آکسفورڈ: مضبوط، پائیدار اور متعدد اسٹاک رنگوں میں دستیاب۔',
              'میٹ نائلون، کینوس اور RPET: D2C اور پریمیم برانڈز کے لیے جدید اور ماحول دوست انتخاب۔',
            ],
          },
        ],
      },
      {
        ...base[2],
        category: 'کوالٹی اور لاجسٹکس',
        readTime: '5 منٹ مطالعہ',
        title: 'پری شپمنٹ بیگ انسپیکشن اور ایکسپورٹ فریٹ پلاننگ چیک لسٹ',
        excerpt: 'چین سے بلک کارٹن روانہ ہونے سے پہلے کیا چیک کیا جاتا ہے — سلائی، زپر، 5-پلائی کارٹن اور ایئر بمقابلہ سی فریٹ۔',
        keyTakeaways: [
          'واضح انسپیکشن چیک لسٹ شپمنٹ سے پہلے سلائی، اسٹریپ مضبوطی، لوگو اور سائز کی تصدیق کرتی ہے۔',
          'ایکسپریس، ایئر یا سی فریٹ کا انتخاب کارٹن CBM اور ترسیل کی عجلت پر منحصر ہے۔',
          'کارٹن مارکنگ اور بارکوڈ پہلے طے کرنے سے آخری وقت کی تاخیر نہیں ہوتی۔',
        ],
        sections: [
          {
            heading: 'روانگی سے پہلے بنیادی کوالٹی چیک پوائنٹس',
            paragraphs: [
              'مستقل معیار کو یقینی بنانے کے لیے سلائی کے دوران ان لائن معائنہ اور پیک شدہ تیار مال کا حتمی معائنہ دونوں ضروری ہیں۔',
            ],
            bullets: [
              'بصری معائنہ: یکساں سلائی، صاف فنشنگ اور جیبوں کی درست سیدھ۔',
              'عملی جانچ: زپر کی ہموار حرکت اور ہینڈل و شولڈر اسٹریپ پر مضبوط بار ٹیک۔',
              'پیکیجنگ معائنہ: درست لوگو، الگ پولی بیگ اور مضبوط 5-پلائی ایکسپورٹ کارٹن۔',
            ],
          },
        ],
      },
    ],
    fa: [
      {
        ...base[0],
        category: 'راهنمای OEM و ODM',
        readTime: '۶ دقیقه مطالعه',
        title: 'چگونه عکس‌های مرجع را به پیش‌فاکتور تولید بیک سفارشی تبدیل کنیم',
        excerpt: 'برای شروع تأمین از چین نیازی به فایل CAD نیست. این ۵ مشخصه را بفرستید تا قیمت دقیق و نمونه سریع‌تر دریافت کنید.',
        keyTakeaways: [
          'عکس مرجع واضح، ابعاد تقریبی و تیراژ برای دریافت حدود قیمت عمده کافی است.',
          'توضیح نوع استفاده (لپ‌تاپ، مکتب، سفر یا هدیه) انتخاب پارچه و فوم مناسب را سریع‌تر می‌کند.',
          'تأیید نمونه فیزیکی پیش از برش عمده کیفیت دوخت، یراق و رنگ را تضمین می‌کند.',
        ],
        sections: [
          {
            heading: 'از کاربرد و ظرفیت شروع کنید، نه فقط ظاهر',
            paragraphs: [
              'بسیاری از خریداران تازه‌کار تصور می‌کنند برای مکاتبه با تولیدکننده چینی باید فایل CAD کامل داشته باشند؛ در حالی که عکس واضح و نیاز واقعی شما سریع‌تر به قیمت دقیق می‌رسد.',
            ],
            bullets: [
              '۲ تا ۴ عکس واضح از نمای جلو، پشت و داخل بیک ارسال کنید.',
              'ابعاد تقریبی یا بزرگ‌ترین وسیله داخل آن (مانند لپ‌تاپ ۱۶ اینچ) را مشخص کنید.',
              'تیراژ تخمینی و بازار مقصد را برای محاسبه دقیق قیمت واحد ذکر نمایید.',
            ],
          },
        ],
      },
      {
        ...base[1],
        category: 'پارچه و یراق‌آلات',
        readTime: '۵ دقیقه مطالعه',
        title: 'انتخاب پارچه و یراق بیک: مقایسه آکسفورد 600D، نایلون مات، کتان و RPET',
        excerpt: 'مقایسه کاربردی دوام، مقاومت در برابر آب و تأثیر بر قیمت واحد در پرطرفدارترین پارچه‌های بیک.',
        keyTakeaways: [
          'پلی‌استر 600D تا 900D بهترین تعادل قیمت و دوام را برای بیک‌های مکتب و روزمره دارد.',
          'نایلون مات پرتراکم جلوه برند را با وزن سبک و ظاهر لوکس ارتقا می‌دهد.',
          'کیفیت زیپ، سگک و بند به اندازه پارچه اصلی در احساس کیفیت محصول مؤثر است.',
        ],
        sections: [
          {
            heading: 'تطبیق پارچه بیرونی با سطح بازار هدف',
            paragraphs: [
              'انتخاب پارچه بیرونی مناسب مهم‌ترین عامل برای رسیدن به قیمت هدف بدون کاهش کیفیت ظاهری برند است.',
            ],
            bullets: [
              'پلی‌استر 210D–420D: سبک و اقتصادی برای بیک‌های بندی و آستر داخلی.',
              'آکسفورد 600D–900D: مستحکم، بادوام و موجود در رنگ‌های متنوع انبار.',
              'نایلون مات، کتان و RPET بازیافتی: گزینه‌های پریمیوم و دوستدار محیط زیست برای برندهای مدرن.',
            ],
          },
        ],
      },
      {
        ...base[2],
        category: 'کیفیت و لجستیک',
        readTime: '۵ دقیقه مطالعه',
        title: 'چک‌لیست بازرسی پیش از ارسال و برنامه‌ریزی حمل صادراتی',
        excerpt: 'آنچه پیش از خروج کارتن‌ها از چین بررسی می‌شود — دوخت، زیپ، کارتن ۵ لایه و انتخاب حمل هوایی یا دریایی.',
        keyTakeaways: [
          'چک‌لیست دقیق، تراکم دوخت، استحکام بند، لوگو و ابعاد را پیش از ارسال تأیید می‌کند.',
          'انتخاب بین اکسپرس، هوایی و دریایی به حجم CBM و زمان تحویل شما بستگی دارد.',
          'تأیید زودهنگام علائم کارتن و لیبل‌ها از دوباره کاری جلوگیری می‌کند.',
        ],
        sections: [
          {
            heading: 'نقاط کلیدی کنترل کیفیت پیش از ترخیص',
            paragraphs: [
              'تداوم کیفیت بر پایه بازرسی حین دوخت و بازرسی نهایی روی کالاهای بسته‌بندی‌شده به دست می‌آید.',
            ],
            bullets: [
              'بازرسی ظاهری: خطوط دوخت منظم، تمیزی داخل کار و تقارن جیب‌ها.',
              'آزمایش عملکردی: حرکت روان زیپ و دوخت تقویتی روی دسته‌ها و بند دوشی.',
              'بسته‌بندی: دقت رنگ لوگو، کیسه محافظ جداگانه و کارتن صادراتی ۵ لایه.',
            ],
          },
        ],
      },
    ],
    de: [
      {
        ...base[0],
        category: 'OEM- & ODM-Leitfaden',
        readTime: '6 Min. Lesezeit',
        title: 'So wird aus Referenzfotos ein produktionsreifes Taschen-Angebot',
        excerpt: 'Für den Start in China ist kein CAD-Tech-Pack nötig. Mit diesen 5 Angaben erhalten Sie schneller präzise Preise und Muster.',
        keyTakeaways: [
          'Klare Referenzfotos, ungefähre Maße und Zielmengen reichen für eine schnelle Erstkalkulation.',
          'Die Beschreibung des Einsatzzwecks erleichtert die Wahl von Stoffgewicht und Polsterung.',
          'Ein physisches Vorserienmuster sichert Nähte, Beschläge und Farben vor dem Großzuschnitt ab.',
        ],
        sections: [
          {
            heading: 'Mit Funktion und Inhalt starten — nicht nur mit Optik',
            paragraphs: [
              'Viele Einkäufer glauben, sie bräuchten vor dem ersten Kontakt ein 20-seitiges Tech-Pack. Tatsächlich führen klare Fotos und praktische Nutzungsanforderungen schneller zu einem belastbaren Angebot.',
            ],
            bullets: [
              '2–4 Fotos von Vorderseite, Rückseite und Innenaufteilung teilen.',
              'Ungefähre Maße oder den größten Inhalt (z. B. 16-Zoll-Laptop) nennen.',
              'Zielmenge und Zielmarkt für eine präzise Stückpreisstaffel angeben.',
            ],
          },
        ],
      },
      {
        ...base[1],
        category: 'Materialien & Beschläge',
        readTime: '5 Min. Lesezeit',
        title: 'Taschenstoffe & Beschläge wählen: 600D Oxford, mattes Nylon, Canvas & RPET im Vergleich',
        excerpt: 'Praxisvergleich von Haptik, Haltbarkeit, Wasserabweisung und Stückkosten der gefragtesten Taschentextilien.',
        keyTakeaways: [
          '600D–900D Polyester bietet das beste Preis-Leistungs-Verhältnis für Schul- und Alltagsrucksäcke.',
          'Hochdichtes mattes Nylon hebt die Markenwirkung durch geringes Gewicht und edle Optik.',
          'Reißverschlüsse, Schnallen und Gurtbänder prägen den Qualitätseindruck ebenso wie der Außenstoff.',
        ],
        sections: [
          {
            heading: 'Außenstoff passend zur Preisklasse wählen',
            paragraphs: [
              'Die Wahl des richtigen Außenmaterials ist der stärkste Hebel, um Ihren Zielpreis bei überzeugender Haptik zu erreichen.',
            ],
            bullets: [
              '210D–420D Polyester: federleicht und wirtschaftlich für Turnbeutel und Innenfutter.',
              '600D–900D Oxford: formstabil, abriebfest und in vielen Lagerfarben verfügbar.',
              'Mattes Nylon, Canvas & recyceltes RPET: nachhaltige Premium-Optionen für D2C-Marken.',
            ],
          },
        ],
      },
      {
        ...base[2],
        category: 'Qualität & Logistik',
        readTime: '5 Min. Lesezeit',
        title: 'Checkliste für Vorversand-Inspektion & Export-Frachtplanung',
        excerpt: 'Was geprüft wird, bevor Kartons China verlassen — Nähte, Reißverschlüsse, 5-lagige Kartons und Luft- vs. Seefracht.',
        keyTakeaways: [
          'Eine klare Checkliste prüft Nahtdichte, Gurtverstärkungen, Logo und Maßtoleranzen.',
          'Die Wahl zwischen Express, Luft- und Seefracht richtet sich nach CBM-Volumen und Zeitplan.',
          'Früh bestätigte Kartonmarkierungen und Etiketten vermeiden Verzögerungen.',
        ],
        sections: [
          {
            heading: 'Wichtige Qualitätskontrollen vor Freigabe',
            paragraphs: [
              'Gleichbleibende Serienqualität entsteht durch laufende Nähkontrollen und eine Endprüfung verpackter Ware.',
            ],
            bullets: [
              'Sichtprüfung: gleichmäßige Nähte, saubere Kanten und symmetrische Taschen.',
              'Belastungstest: leichtgängige Reißverschlüsse und Riegelnähte an Griffen und Gurten.',
              'Verpackung: korrekte Logofarbe, Einzel-Polybeutel und stabile 5-lagige Exportkartons.',
            ],
          },
        ],
      },
    ],
    id: [
      {
        ...base[0],
        category: 'Panduan OEM & ODM',
        readTime: 'Baca 6 menit',
        title: 'Cara Mengubah Foto Referensi Menjadi Penawaran Tas Kustom Siap Produksi',
        excerpt: 'Tidak perlu tech pack CAD untuk mulai sourcing di Tiongkok. Bagikan 5 detail ini agar harga dan sampel lebih cepat dan akurat.',
        keyTakeaways: [
          'Foto referensi jelas, perkiraan ukuran, dan jumlah sudah cukup untuk estimasi harga grosir awal.',
          'Menjelaskan fungsi penggunaan memudahkan pemilihan ketebalan kain dan busa pelindung.',
          'Menyetujui sampel fisik sebelum pemotongan massal mengunci kualitas jahitan, aksesori, dan warna.',
        ],
        sections: [
          {
            heading: 'Mulai dari Fungsi dan Kapasitas, Bukan Hanya Tampilan',
            paragraphs: [
              'Banyak pembeli pemula mengira harus punya tech pack 20 halaman sebelum menghubungi pemasok Tiongkok. Faktanya, foto jelas dan kebutuhan penggunaan nyata jauh lebih cepat menghasilkan penawaran akurat.',
            ],
            bullets: [
              'Bagikan 2–4 foto tampak depan, belakang, dan tata letak bagian dalam.',
              'Sebutkan perkiraan ukuran atau barang terbesar yang dibawa (mis. laptop 16 inci).',
              'Sertakan perkiraan jumlah dan pasar tujuan untuk harga satuan yang tepat.',
            ],
          },
        ],
      },
      {
        ...base[1],
        category: 'Material & Aksesori',
        readTime: 'Baca 5 menit',
        title: 'Memilih Bahan & Aksesori Tas: Perbandingan Oxford 600D, Nilon Matte, Kanvas & RPET',
        excerpt: 'Panduan praktis membandingkan tekstur, daya tahan, ketahanan air, dan dampak biaya satuan pada tekstil tas terpopuler.',
        keyTakeaways: [
          'Poliester 600D–900D memberi rasio harga dan ketahanan terbaik untuk tas sekolah dan harian.',
          'Nilon matte berkerapatan tinggi meningkatkan kesan merek dengan bobot ringan.',
          'Kualitas ritsleting, gesper, dan tali sama pentingnya dengan kain luar dalam nilai ritel.',
        ],
        sections: [
          {
            heading: 'Sesuaikan Bahan Luar dengan Segmen Ritel Anda',
            paragraphs: [
              'Memilih bahan luar yang tepat adalah kunci utama mencapai target biaya satuan tanpa mengorbankan kualitas merek.',
            ],
            bullets: [
              'Poliester 210D–420D: ringan dan ekonomis untuk tas serut serta furing.',
              'Oxford 600D–900D: kokoh, tahan gesekan, dan tersedia banyak pilihan warna stok.',
              'Nilon Matte, Kanvas & RPET Daur Ulang: pilihan premium dan ramah lingkungan untuk merek D2C.',
            ],
          },
        ],
      },
      {
        ...base[2],
        category: 'Kualitas & Logistik',
        readTime: 'Baca 5 menit',
        title: 'Daftar Periksa Inspeksi Pra-Pengiriman & Perencanaan Kargo Ekspor',
        excerpt: 'Apa saja yang diperiksa sebelum karton meninggalkan Tiongkok — jahitan, ritsleting, karton 5 lapis, serta rute udara vs laut.',
        keyTakeaways: [
          'Daftar periksa jelas memastikan kerapian jahitan, kekuatan tali, akurasi logo, dan ukuran.',
          'Pilihan antara ekspres, udara, dan laut bergantung pada volume CBM dan tenggat peluncuran.',
          'Konfirmasi marka karton dan label sejak awal mencegah pekerjaan ulang di akhir.',
        ],
        sections: [
          {
            heading: 'Titik Pemeriksaan Kualitas Utama Sebelum Kirim',
            paragraphs: [
              'Kualitas konsisten dicapai melalui pengecekan selama proses jahit dan pemeriksaan akhir pada barang yang sudah dikemas.',
            ],
            bullets: [
              'Cek Visual: garis jahitan rapi, bagian dalam bersih, dan posisi saku simetris.',
              'Cek Fungsi: kelancaran ritsleting serta jahitan penguat (bar-tack) pada pegangan dan tali bahu.',
              'Cek Kemasan: warna logo tepat, polybag satuan, dan karton ekspor 5 lapis.',
            ],
          },
        ],
      },
    ],
    th: [
      {
        ...base[0],
        category: 'คู่มือ OEM & ODM',
        readTime: 'อ่าน 6 นาที',
        title: 'วิธีเปลี่ยนรูปอ้างอิงให้เป็นใบเสนอราคาสั่งผลิตกระเป๋าพร้อมผลิตจริง',
        excerpt: 'ไม่จำเป็นต้องมีไฟล์ CAD Tech Pack ก็เริ่มจัดหาในจีนได้ เพียงแจ้ง 5 รายละเอียดนี้เพื่อรับราคาและตัวอย่างที่แม่นยำยิ่งขึ้น',
        keyTakeaways: [
          'รูปอ้างอิงที่ชัดเจน ขนาดโดยประมาณ และจำนวนสั่งซื้อเพียงพอสำหรับประเมินราคาค้าส่งเบื้องต้น',
          'การระบุการใช้งานจริงช่วยให้เลือกความหนาผ้าและแผ่นบุรองได้อย่างเหมาะสม',
          'การตรวจอนุมัติตัวอย่างจริงก่อนตัดผ้าล็อตใหญ่ช่วยล็อกคุณภาพตะเข็บ อะไหล่ และสีได้แม่นยำ',
        ],
        sections: [
          {
            heading: 'เริ่มจากฟังก์ชันการใช้งาน ไม่ใช่แค่รูปลักษณ์ภายนอก',
            paragraphs: [
              'ผู้ซื้อจำนวนมากคิดว่าต้องมี Tech Pack ยาวหลายสิบหน้าก่อนติดต่อผู้ผลิตในจีน แต่ความจริงแล้วรูปภาพที่ชัดเจนพร้อมความต้องการใช้งานจริงช่วยให้ได้ใบเสนอราคาที่แม่นยำเร็วกว่า',
            ],
            bullets: [
              'ส่งรูปอ้างอิงด้านหน้า ด้านหลัง และด้านในประมาณ 2–4 รูป',
              'ระบุขนาดโดยประมาณ หรือสิ่งของขนาดใหญ่สุดที่ต้องใส่ เช่น โน้ตบุ๊ก 16 นิ้ว',
              'แจ้งจำนวนสั่งผลิตโดยประมาณและประเทศปลายทางเพื่อคำนวณราคาต่อชิ้นที่เหมาะสม',
            ],
          },
        ],
      },
      {
        ...base[1],
        category: 'วัสดุและอะไหล่',
        readTime: 'อ่าน 5 นาที',
        title: 'เลือกผ้าและอะไหล่กระเป๋า: เปรียบเทียบ Oxford 600D ไนลอนด้าน แคนวาส และ RPET',
        excerpt: 'สรุปเปรียบเทียบสัมผัส ความทนทาน การกันละอองน้ำ และต้นทุนต่อชิ้นของผ้ากระเป๋ายอดนิยม',
        keyTakeaways: [
          'โพลีเอสเตอร์ 600D–900D คุ้มค่าที่สุดด้านราคาและความทนทานสำหรับเป้นักเรียนและใช้งานทุกวัน',
          'ไนลอนด้านความหนาแน่นสูงช่วยยกระดับภาพลักษณ์แบรนด์ด้วยน้ำหนักเบาและสัมผัสพรีเมียม',
          'ซิป ตัวล็อก และสายสะพายส่งผลต่อความรู้สึกคุณภาพไม่แพ้ผ้าด้านนอก',
        ],
        sections: [
          {
            heading: 'เลือกผ้าด้านนอกให้เหมาะกับระดับราคาของแบรนด์',
            paragraphs: [
              'การเลือกผ้าหลักที่เหมาะสมคือปัจจัยสำคัญที่สุดในการคุมต้นทุนต่อชิ้นโดยยังคงภาพลักษณ์แบรนด์ที่ดี',
            ],
            bullets: [
              'โพลีเอสเตอร์ 210D–420D: น้ำหนักเบาและประหยัด เหมาะกับกระเป๋าหูรูดและซับใน',
              'Oxford 600D–900D: อยู่ทรง ทนทานต่อการเสียดสี และมีสีสต็อกให้เลือกหลากหลาย',
              'ไนลอนด้าน แคนวาส และ RPET รีไซเคิล: ตัวเลือกพรีเมียมและรักษ์โลกสำหรับแบรนด์ D2C',
            ],
          },
        ],
      },
      {
        ...base[2],
        category: 'คุณภาพและโลจิสติกส์',
        readTime: 'อ่าน 5 นาที',
        title: 'เช็กลิสต์ตรวจคุณภาพก่อนส่งออกและการวางแผนขนส่งระหว่างประเทศ',
        excerpt: 'สิ่งที่ตรวจสอบก่อนกล่องสินค้าออกจากจีน — ตะเข็บ ซิป กล่อง 5 ชั้น และการเลือกส่งทางอากาศหรือทางเรือ',
        keyTakeaways: [
          'เช็กลิสต์ที่ชัดเจนช่วยตรวจสอบฝีเข็ม แรงดึงสาย ตำแหน่งโลโก้ และขนาดก่อนส่งมอบ',
          'การเลือกส่งด่วน ทางอากาศ หรือทางเรือขึ้นอยู่กับปริมาตร CBM และความเร่งด่วน',
          'การยืนยันลายกล่องและบาร์โค้ดล่วงหน้าช่วยหลีกเลี่ยงการแก้ไขในนาทีสุดท้าย',
        ],
        sections: [
          {
            heading: 'จุดตรวจสอบคุณภาพสำคัญก่อนปล่อยสินค้า',
            paragraphs: [
              'คุณภาพที่สม่ำเสมอเกิดจากการตรวจสอบระหว่างเย็บควบคู่กับการตรวจขั้นสุดท้ายก่อนแพ็กลงกล่องส่งออก',
            ],
            bullets: [
              'ตรวจลักษณะภายนอก: แนวตะเข็บสม่ำเสมอ เก็บขอบเรียบร้อย และช่องกระเป๋าสมมาตร',
              'ตรวจการใช้งาน: ซิปรูดลื่นไม่สะดุด พร้อมเย็บย้ำความแข็งแรงที่หูหิ้วและสายสะพาย',
              'ตรวจบรรจุภัณฑ์: สีโลโก้ถูกต้อง ถุงโพลีแยกชิ้น และกล่องส่งออกหนา 5 ชั้น',
            ],
          },
        ],
      },
    ],
    ms: [
      {
        ...base[0],
        category: 'Panduan OEM & ODM',
        readTime: '6 minit bacaan',
        title: 'Cara Menukar Foto Rujukan Menjadi Sebut Harga Beg Khas Sedia Pengeluaran',
        excerpt: 'Anda tidak perlukan tech pack CAD untuk mula menyumber di China. Kongsi 5 butiran ini untuk harga dan sampel yang lebih cepat dan tepat.',
        keyTakeaways: [
          'Foto rujukan jelas, anggaran saiz dan kuantiti sudah memadai untuk anggaran harga borong awal.',
          'Menjelaskan kegunaan harian memudahkan pemilihan ketebalan kain dan pelapik yang tepat.',
          'Meluluskan sampel fizikal sebelum pemotongan pukal mengunci mutu jahitan, perkakasan dan warna.',
        ],
        sections: [
          {
            heading: 'Mulakan dengan Fungsi dan Muatan, Bukan Sekadar Rupa',
            paragraphs: [
              'Ramai pembeli baharu menyangka mereka perlu menyediakan tech pack CAD lengkap sebelum menghubungi pembekal di China. Hakikatnya, foto rujukan jelas dan keperluan fungsi sebenar menghasilkan sebut harga tepat dengan lebih cepat.',
            ],
            bullets: [
              'Sertakan 2–4 foto bahagian hadapan, belakang dan susun atur dalaman.',
              'Nyatakan anggaran dimensi atau barang terbesar yang ingin dibawa (cth. komputer riba 16 inci).',
              'Kongsi anggaran kuantiti dan pasaran destinasi untuk penetapan harga seunit yang tepat.',
            ],
          },
        ],
      },
      {
        ...base[1],
        category: 'Bahan & Perkakasan',
        readTime: '5 minit bacaan',
        title: 'Memilih Fabrik & Perkakasan Beg: Perbandingan Oxford 600D, Nilon Matte, Kanvas & RPET',
        excerpt: 'Perbandingan praktikal rasa sentuhan, ketahanan, kalis percikan dan kesan kos seunit bagi tekstil beg paling popular.',
        keyTakeaways: [
          'Poliester 600D–900D menawarkan keseimbangan harga dan ketahanan terbaik untuk beg sekolah dan harian.',
          'Nilon matte berketumpatan tinggi menaikkan imej jenama dengan berat ringan dan kemasan kemas.',
          'Zip, gesper dan tali bahu mempengaruhi mutu yang dirasai pembeli sama seperti kain luar.',
        ],
        sections: [
          {
            heading: 'Padankan Fabrik Luar dengan Tahap Pasaran Runcit Anda',
            paragraphs: [
              'Memilih fabrik luar yang tepat ialah faktor utama untuk mencapai kos sasaran seunit tanpa menjejaskan mutu jenama.',
            ],
            bullets: [
              'Poliester 210D–420D: sangat ringan dan menjimatkan untuk beg tali serut dan lapisan dalam.',
              'Oxford 600D–900D: berstruktur, tahan lasak dan tersedia dalam pelbagai warna stok.',
              'Nilon Matte, Kanvas & RPET Kitar Semula: pilihan premium dan mesra alam untuk jenama D2C.',
            ],
          },
        ],
      },
      {
        ...base[2],
        category: 'Kualiti & Logistik',
        readTime: '5 minit bacaan',
        title: 'Senarai Semak Pemeriksaan Pra-Penghantaran & Perancangan Kargo Eksport',
        excerpt: 'Perkara yang disahkan sebelum karton pukal meninggalkan China — jahitan, zip, karton 5 lapis dan pilihan udara atau laut.',
        keyTakeaways: [
          'Senarai semak jelas mengesahkan ketumpatan jahitan, kekuatan tali, ketepatan logo dan ukuran.',
          'Pilihan antara kurier ekspres, kargo udara dan laut bergantung pada isi padu CBM serta jadual pelancaran.',
          'Mengesahkan tanda karton dan label lebih awal mengelakkan kelewatan saat akhir.',
        ],
        sections: [
          {
            heading: 'Titik Semakan Kualiti Utama Sebelum Pelepasan',
            paragraphs: [
              'Kualiti yang konsisten bergantung pada pemeriksaan semasa proses jahitan dan semakan akhir ke atas barangan siap dibungkus.',
            ],
            bullets: [
              'Semakan Visual: garisan jahitan sekata, kemasan dalaman bersih dan poket simetri.',
              'Semakan Fungsi: kelancaran zip serta jahitan pengukuh pada pemegang dan tali bahu.',
              'Semakan Pembungkusan: warna logo tepat, polibeg individu dan karton eksport 5 lapis.',
            ],
          },
        ],
      },
    ],
  };
}
