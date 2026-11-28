import type { LanguageCode } from '../types/baglongfan.js';
import {
  EDITORIAL_MATERIAL_LIBRARY,
  EDITORIAL_PATTERN_ATELIER,
  EDITORIAL_QC_INSPECTION,
} from './catalog.js';
import { buildExtraLocalizedGuides, buildExtraLocalizedMarkets } from './editorialExtra.js';

export interface DestinationMarket {
  id: string;
  regionName: string;
  marketParam: string;
  shortSubtitle: string;
  shippingRoutes: string;
  planningFocus: string[];
  imageUrl: string;
  imageAlt: string;
}

export interface SourcingGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface SourcingGuide {
  slug: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  imageAlt: string;
  keyTakeaways: string[];
  sections: SourcingGuideSection[];
}

export const DESTINATION_MARKETS: DestinationMarket[] = [
  {
    id: 'us',
    regionName: 'United States',
    marketParam: 'United States (USA)',
    shortSubtitle:
      'FBA-ready carton prep, CPSIA-compliant materials, and West/East Coast ocean or air freight.',
    shippingRoutes: 'Express · Air · Sea (LA / NY)',
    planningFocus: [
      'Retail barcode labels, polybag suffocation warnings, and Amazon FBA carton dimension limits.',
      'Material compliance guidance for CPSIA, Prop 65, and durable everyday commuter fabrics.',
      'Flexible express air drops for initial launches paired with consolidated LCL/FCL ocean shipping.',
    ],
    imageUrl: '/src/assets/images/market_united_states_1795421775513.jpg',
    imageAlt: 'United States wholesale bag export and logistics planning',
  },
  {
    id: 'eu',
    regionName: 'Europe (EU)',
    marketParam: 'Europe (EU)',
    shortSubtitle:
      'REACH-conscious textiles, recycled RPET options, and rail, sea, or air consolidation into EU ports.',
    shippingRoutes: 'Air · Rail · Sea (Rotterdam / Hamburg)',
    planningFocus: [
      'REACH-aligned dyes, coatings, and recycled RPET or matte nylon fabrics preferred by EU retailers.',
      'Multilingual care labels, woven brand tabs, and plastic-reduced kraft or dust-bag packaging.',
      'Port-to-port and door-to-door freight quotes aligned with seasonal retail launch calendars.',
    ],
    imageUrl: '/src/assets/images/market_europe_1795421775155.jpg',
    imageAlt: 'European Union wholesale bag sourcing and freight planning',
  },
  {
    id: 'uk',
    regionName: 'United Kingdom',
    marketParam: 'United Kingdom (UK)',
    shortSubtitle:
      'Boutique retail packaging, commercial invoice prep, and direct air or Felixstowe/Southampton sea routes.',
    shippingRoutes: 'Express · Air · Sea (UK Ports)',
    planningFocus: [
      'Clean HS code documentation and commercial packing lists prepared for smooth UK customs clearance.',
      'Tailored small-to-mid batch runs suitable for independent D2C brands and high-street buyers.',
      'Structured pre-shipment inspection photos covering stitching, hardware finish, and carton strength.',
    ],
    imageUrl: '/src/assets/images/market_united_kingdom_1795421775225.jpg',
    imageAlt: 'United Kingdom wholesale bag export coordination',
  },
  {
    id: 'asia-me',
    regionName: 'Asia & Middle East',
    marketParam: 'Asia & Middle East',
    shortSubtitle:
      'Fast regional transit times, custom gift-ready trims, and multi-colourway wholesale assortments.',
    shippingRoutes: 'Express · Air · Sea (Dubai / Singapore)',
    planningFocus: [
      'Shorter transit lead times from southern China ports for fast replenishment and seasonal promotions.',
      'Custom metallic hardware, luxury PU accents, and gift-box or dust-bag presentation options.',
      'Direct WhatsApp order coordination with bilingual packing marks and regional port documentation.',
    ],
    imageUrl: '/src/assets/images/market_asia_middle_east_1795421775158.jpg',
    imageAlt: 'Asia and Middle East wholesale bag trade routes',
  },
];

const LOCALIZED_MARKETS: Partial<Record<LanguageCode, DestinationMarket[]>> = {
  zh: [
    {
      ...DESTINATION_MARKETS[0],
      regionName: '美国市场',
      shortSubtitle: 'FBA 规范外箱贴标、CPSIA 合规面料，支持美西/美东空运及海运专线。',
      shippingRoutes: '快递 · 空运 · 海运（洛杉矶 / 纽约）',
      planningFocus: [
        '支持零售条码贴标、胶袋警示语印刷及亚马逊 FBA 外箱尺寸规范。',
        '提供符合 CPSIA 及加州 65 标准的耐用通勤面料选型建议。',
        '首发急单空运直达，大货补货灵活衔接海运拼箱或整柜。',
      ],
    },
    {
      ...DESTINATION_MARKETS[1],
      regionName: '欧洲联盟（EU）',
      shortSubtitle: 'REACH 环保标准面料、RPET 再生织物，支持中欧班列、空运及海运。',
      shippingRoutes: '空运 · 铁路 · 海运（鹿特丹 / 汉堡）',
      planningFocus: [
        '精选符合 REACH 环保标准的染料、涂层及再生 RPET、哑光尼龙面料。',
        '支持多语种洗水标、织唛与减塑环保牛皮纸/防尘袋包装。',
        '按品牌季节上新节奏规划港到港或门到门国际物流。',
      ],
    },
    {
      ...DESTINATION_MARKETS[2],
      regionName: '英国市场',
      shortSubtitle: '精品零售包装、清关单证准备及直达英国主要港口的海空线路。',
      shippingRoutes: '快递 · 空运 · 海运（英国港口）',
      planningFocus: [
        '规范准备 HS 编码、商业发票与装箱单，助力英国海关高效清关。',
        '灵活支持独立 D2C 品牌与精品买手店的中小批量柔性定制。',
        '出货前提供车缝、五金细节及外箱抗压验货实拍报告。',
      ],
    },
    {
      ...DESTINATION_MARKETS[3],
      regionName: '亚洲与中东',
      shortSubtitle: '华南港口近海快线、精致礼赠五金工艺与多配色混批方案。',
      shippingRoutes: '快递 · 空运 · 海运（迪拜 / 新加坡）',
      planningFocus: [
        '依托中国南方港口短航程优势，助力高频补货与节庆促销季交付。',
        '支持定制金属五金件、质感 PU 装饰及礼盒/防尘袋高端包装。',
        'WhatsApp 直连跟单，配合双语箱唛及区域清关文件准备。',
      ],
    },
  ],
  es: [
    {
      ...DESTINATION_MARKETS[0],
      regionName: 'Estados Unidos',
      shortSubtitle: 'Cajas listas para FBA, telas conformes a CPSIA y flete aéreo o marítimo a EE. UU.',
      shippingRoutes: 'Exprés · Aéreo · Marítimo (LA / NY)',
      planningFocus: [
        'Etiquetas de códigos de barras, advertencias en bolsas y dimensiones de caja Amazon FBA.',
        'Orientación sobre materiales conformes con CPSIA y Prop 65 para uso diario duradero.',
        'Envíos aéreos rápidos para lanzamientos combinados con carga marítima LCL/FCL.',
      ],
    },
    {
      ...DESTINATION_MARKETS[1],
      regionName: 'Europa (UE)',
      shortSubtitle: 'Textiles alineados con REACH, RPET reciclado y consolidación aérea, ferroviaria o marítima.',
      shippingRoutes: 'Aéreo · Tren · Marítimo (Róterdam / Hamburgo)',
      planningFocus: [
        'Tintes y recubrimientos compatibles con REACH, RPET reciclado y nylon mate.',
        'Etiquetas multilingües, marcas tejidas y empaques ecológicos con menos plástico.',
        'Cotizaciones de flete puerto a puerto o puerta a puerta según su calendario comercial.',
      ],
    },
    {
      ...DESTINATION_MARKETS[2],
      regionName: 'Reino Unido',
      shortSubtitle: 'Empaque boutique minorista, facturas comerciales y rutas directas aéreas o marítimas.',
      shippingRoutes: 'Exprés · Aéreo · Marítimo (Puertos UK)',
      planningFocus: [
        'Documentación limpia con códigos HS y listas de empaque para aduanas del Reino Unido.',
        'Lotes pequeños y medianos adaptados a marcas D2C independientes y tiendas.',
        'Fotos de inspección previa al envío cubriendo costuras, herrajes y cajas.',
      ],
    },
    {
      ...DESTINATION_MARKETS[3],
      regionName: 'Asia y Medio Oriente',
      shortSubtitle: 'Tránsito regional ágil, herrajes de lujo para regalo y surtidos multicolor al por mayor.',
      shippingRoutes: 'Exprés · Aéreo · Marítimo (Dubái / Singapur)',
      planningFocus: [
        'Plazos de tránsito más cortos desde puertos del sur de China para reposición rápida.',
        'Herrajes metálicos personalizados, detalles PU y empaques en caja de regalo o bolsa guardapolvo.',
        'Coordinación directa por WhatsApp con marcas de caja bilingües.',
      ],
    },
  ],
  ru: [
    {
      ...DESTINATION_MARKETS[0],
      regionName: 'США',
      shortSubtitle: 'Упаковка под FBA, материалы стандарта CPSIA и авиа/морская доставка в порты США.',
      shippingRoutes: 'Экспресс · Авиа · Море (LA / NY)',
      planningFocus: [
        'Штрихкоды, предупреждения на пакетах и габариты коробов по стандартам Amazon FBA.',
        'Подбор износостойких тканей в соответствии с требованиями CPSIA и Prop 65.',
        'Быстрая авиадоставка первых партий и выгодные морские отправки LCL/FCL.',
      ],
    },
    {
      ...DESTINATION_MARKETS[1],
      regionName: 'Европа (ЕС)',
      shortSubtitle: 'Ткани по стандартам REACH, переработанный RPET и доставка авиа, ж/д или морем.',
      shippingRoutes: 'Авиа · Ж/Д · Море (Роттердам / Гамбург)',
      planningFocus: [
        'Красители и покрытия стандарта REACH, переработанный RPET и матовый нейлон.',
        'Мультиязычные этикетки, тканые бирки и экологичная упаковка с минимумом пластика.',
        'Фрахт порт-порт или дверь-дверь под график сезонных запусков.',
      ],
    },
    {
      ...DESTINATION_MARKETS[2],
      regionName: 'Великобритания',
      shortSubtitle: 'Розничная упаковка, полный пакет документов и прямые маршруты в порты UK.',
      shippingRoutes: 'Экспресс · Авиа · Море (Порты UK)',
      planningFocus: [
        'Точные коды ТН ВЭД (HS), инвойсы и упаковочные листы для таможни UK.',
        'Гибкие малые и средние партии для независимых D2C-брендов.',
        'Фотоотчёт предотгрузочной проверки швов, фурнитуры и коробов.',
      ],
    },
    {
      ...DESTINATION_MARKETS[3],
      regionName: 'Азия и Ближний Восток',
      shortSubtitle: 'Быстрая региональная логистика, премиальная фурнитура и мультицветовые партии.',
      shippingRoutes: 'Экспресс · Авиа · Море (Дубай / Сингапур)',
      planningFocus: [
        'Короткие сроки доставки из портов южного Китая для быстрого пополнения склада.',
        'Металлическая фурнитура на заказ, акценты PU и подарочная упаковка.',
        'Прямая координация в WhatsApp и двуязычная маркировка коробов.',
      ],
    },
  ],
  ar: [
    {
      ...DESTINATION_MARKETS[0],
      regionName: 'الولايات المتحدة',
      shortSubtitle: 'تجهيز كراتين متوافقة مع FBA وخامات CPSIA وشحن جوي أو بحري للسواحل الأمريكية.',
      shippingRoutes: 'سريع · جوي · بحري (لوس أنجلوس / نيويورك)',
      planningFocus: [
        'ملصقات الباركود وتحذيرات الأكياس ومقاسات كراتين أمازون FBA.',
        'خامات متينة متوافقة مع معايير CPSIA و Prop 65 للاستخدام اليومي.',
        'شحن جوي سريع للدفعات الأولى مع شحن بحري LCL/FCL للكميات الكبيرة.',
      ],
    },
    {
      ...DESTINATION_MARKETS[1],
      regionName: 'أوروبا (الاتحاد الأوروبي)',
      shortSubtitle: 'أقمشة مطابقة لمعايير REACH وخيارات RPET معاد تدويرها وشحن جوي وبحري وسككي.',
      shippingRoutes: 'جوي · سككي · بحري (روتردام / هامبورغ)',
      planningFocus: [
        'أصباغ وطلاءات متوافقة مع REACH وأقمشة RPET المعاد تدويرها والنايلون المطفي.',
        'ملصقات عناية متعددة اللغات وتغليف صديق للبيئة بتقليل البلاستيك.',
        'عروض شحن متوافقة مع جدول إطلاق المواسم التجارية في أوروبا.',
      ],
    },
    {
      ...DESTINATION_MARKETS[2],
      regionName: 'المملكة المتحدة',
      shortSubtitle: 'تغليف بوتيك للتجزئة وفواتير تجارية منظمة ومسارات شحن مباشرة إلى موانئ بريطانيا.',
      shippingRoutes: 'سريع · جوي · بحري (موانئ بريطانيا)',
      planningFocus: [
        'مستندات أكواد HS وقوائم تعبئة واضحة لتخليص جمركي سلس في المملكة المتحدة.',
        'دفعات إنتاج مرنة تناسب العلامات المستقلة ومتاجر التجزئة.',
        'صور فحص قبل الشحن تغطي الخياطة والإكسسوارات ومتانة الكراتين.',
      ],
    },
    {
      ...DESTINATION_MARKETS[3],
      regionName: 'آسيا والشرق الأوسط',
      shortSubtitle: 'مدة شحن إقليمية سريعة وإكسسوارات فاخرة للهدايا وتشكيلات ألوان متعددة للجملة.',
      shippingRoutes: 'سريع · جوي · بحري (دبي / سنغافورة)',
      planningFocus: [
        'فترات عبور أقصر من موانئ جنوب الصين لتجديد المخزون بسرعة.',
        'إكسسوارات معدنية مخصصة ولمسات جلد صناعي فاخر وخيارات تغليف هدايا.',
        'تنسيق مباشر عبر واتساب مع علامات شحن ثنائية اللغة.',
      ],
    },
  ],
  fr: [
    {
      ...DESTINATION_MARKETS[0],
      regionName: 'États-Unis',
      shortSubtitle: 'Cartons prêts FBA, matériaux conformes CPSIA et fret aérien ou maritime vers les USA.',
      shippingRoutes: 'Express · Aérien · Maritime (LA / NY)',
      planningFocus: [
        'Étiquettes codes-barres, avertissements sachets et dimensions cartons Amazon FBA.',
        'Matériaux durables conformes aux exigences CPSIA et Prop 65.',
        'Envois aériens rapides pour lancements associés au fret maritime LCL/FCL.',
      ],
    },
    {
      ...DESTINATION_MARKETS[1],
      regionName: 'Europe (UE)',
      shortSubtitle: 'Textiles conformes REACH, RPET recyclé et consolidation aérienne, ferroviaire ou maritime.',
      shippingRoutes: 'Aérien · Rail · Maritime (Rotterdam / Hambourg)',
      planningFocus: [
        'Teintures conformes REACH, tissus RPET recyclés et nylon mat prisés en Europe.',
        'Étiquettes d’entretien multilingues et emballages réduisant le plastique.',
        'Devis de fret alignés sur votre calendrier de lancements saisonniers.',
      ],
    },
    {
      ...DESTINATION_MARKETS[2],
      regionName: 'Royaume-Uni',
      shortSubtitle: 'Packaging boutique retail, factures commerciales et liaisons directes vers le Royaume-Uni.',
      shippingRoutes: 'Express · Aérien · Maritime (Ports UK)',
      planningFocus: [
        'Codes HS et listes de colisage préparés pour un dédouanement fluide au Royaume-Uni.',
        'Séries petites à moyennes adaptées aux marques D2C indépendantes.',
        'Photos d’inspection pré-expédition couvrant coutures, bouclerie et cartons.',
      ],
    },
    {
      ...DESTINATION_MARKETS[3],
      regionName: 'Asie & Moyen-Orient',
      shortSubtitle: 'Délais de transit régionaux courts, finitions cadeaux et assortiments multi-coloris.',
      shippingRoutes: 'Express · Aérien · Maritime (Dubaï / Singapour)',
      planningFocus: [
        'Transit rapide depuis les ports du sud de la Chine pour réassorts rapides.',
        'Bouclerie métallique personnalisée, détails PU et pochettes ou boîtes cadeaux.',
        'Suivi direct sur WhatsApp avec marquage carton bilingue.',
      ],
    },
  ],
};

export const SOURCING_GUIDES: SourcingGuide[] = [
  {
    slug: 'custom-backpack-sourcing-guide',
    category: 'OEM & ODM Playbook',
    readTime: '6 min read',
    title: 'How to Turn Inspiration Photos into a Production-Ready Custom Bag Quote',
    excerpt:
      'You do not need a CAD tech pack to start sourcing from China. Learn which 5 brief details unlock accurate unit pricing and faster sample turnaround.',
    imageUrl: EDITORIAL_PATTERN_ATELIER,
    imageAlt: 'Baglongfan technical bag pattern drafting studio',
    keyTakeaways: [
      'Reference photos plus target dimensions and quantity are enough to receive an initial wholesale price range.',
      'Clarifying end-user function (laptop carry, school, travel, promo) immediately narrows down fabric weight and padding.',
      'Approving a physical pre-production sample locks down stitching density, hardware finish, and colour matching before bulk cutting.',
    ],
    sections: [
      {
        heading: 'Start with Function, Not Just Aesthetics',
        paragraphs: [
          'Many first-time brand buyers assume they need an industrial designer to produce a 20-page CAD tech pack before contacting a sourcing partner in China. In practice, clear reference photos paired with practical carry requirements get you to an accurate quote far faster.',
          'When our sourcing desk reviews your brief, we first look at load weight and daily usage. A promotional drawstring bag and a 16-inch commuter laptop backpack require completely different fabric deniers, seam bindings, and strap reinforcement.',
        ],
        bullets: [
          'Share 2–4 front, back, and interior inspiration images if you have them.',
          'State approximate height × width × depth (cm or inches) or the largest item it must hold.',
          'Indicate your target retail price or target landed wholesale cost so we propose the right fabric tier.',
        ],
      },
      {
        heading: 'Balancing MOQ, Colourways, and Custom Hardware',
        paragraphs: [
          'Minimum Order Quantities in bag manufacturing are largely driven by fabric rolls and custom-molded trims. Choosing in-stock fabric colours lets you test lower MOQs and launch multiple colourways without tying up budget in custom dye lots.',
          'Once your core silhouette proves itself in your market, upgrading to Pantone-dyed fabrics, custom printed linings, and engraved metal zipper pulls is seamless on repeat orders.',
        ],
      },
      {
        heading: 'The Pre-Production Sample Milestone',
        paragraphs: [
          'Before bulk production begins, Baglongfan coordinates a physical sample built to your confirmed spec sheet. Typical sampling runs 7–14 days depending on custom logo tooling.',
          'We recommend testing the sample packed with real everyday items—checking strap comfort, zipper glide around corners, and standing balance—before signing off for bulk production on WhatsApp.',
        ],
      },
    ],
  },
  {
    slug: 'bag-fabrics-and-hardware-guide',
    category: 'Materials & Trims',
    readTime: '5 min read',
    title: 'Choosing Bag Fabrics & Hardware: 600D Oxford, Matte Nylon, Canvas & RPET Compared',
    excerpt:
      'A practical wholesale breakdown of hand-feel, durability, water resistance, and unit-cost impact across the most requested bag textiles.',
    imageUrl: EDITORIAL_MATERIAL_LIBRARY,
    imageAlt: 'Baglongfan textile library of nylon, canvas, buckles, and zippers',
    keyTakeaways: [
      '600D–900D polyester offers the strongest price-to-durability ratio for school, promotional, and everyday backpacks.',
      'High-density matte nylon elevates brand perception with lightweight sheen and abrasion resistance.',
      'Zippers, buckles, and webbing density influence perceived retail quality as much as the outer shell fabric.',
    ],
    sections: [
      {
        heading: 'Matching Shell Fabric to Your Retail Tier',
        paragraphs: [
          'Selecting the right outer shell fabric is the single biggest lever for hitting your target unit cost without compromising brand feel. Each textile family carries distinct strengths in weight, structure, and water repellency.',
        ],
        bullets: [
          '210D–420D Polyester / Ripstop: Featherweight and economical for drawstring bags, foldable totes, and interior linings.',
          '600D–900D Oxford Polyester: Structured, abrasion-resistant, and widely stocked in dozens of colours—ideal for commuter and school packs.',
          'Matte Twill & Crinkle Nylon: Smooth hand-feel, refined retail drape, and lightweight strength for lifestyle boutiques and D2C brands.',
          '12oz–16oz Cotton Canvas & Recycled RPET: Tactile, sustainability-forward options favoured by European and North American lifestyle labels.',
        ],
      },
      {
        heading: 'Hardware & Branding Details That Define Perceived Value',
        paragraphs: [
          'Buyers immediately feel zipper smoothness and buckle snap weight the moment they pick up a bag. Specifying smooth-gliding coil or waterproof reverse zippers, bar-tack reinforced stress points, and clean woven or debossed branding elevates a mid-tier silhouette into a flagship retail product.',
        ],
      },
    ],
  },
  {
    slug: 'wholesale-bag-qc-and-export-checklist',
    category: 'Quality & Logistics',
    readTime: '5 min read',
    title: 'Pre-Shipment Bag Inspection & Export Freight Planning Checklist',
    excerpt:
      'What gets verified before bulk cartons leave China—from stitching tension and zipper cycles to carton strength and air vs. sea routing.',
    imageUrl: EDITORIAL_QC_INSPECTION,
    imageAlt: 'Quality inspection specialist checking backpack seams and zippers',
    keyTakeaways: [
      'A clear inspection checklist verifies stitching density, strap pull reinforcement, logo accuracy, and measurement tolerances before dispatch.',
      'Choosing between express courier, air freight, and ocean LCL/FCL depends on carton CBM volume and launch urgency.',
      'Confirming carton markings, polybag labels, and hangtags early prevents costly last-minute rework.',
    ],
    sections: [
      {
        heading: 'Core Quality Checkpoints Before Release',
        paragraphs: [
          'Because bags are sewn products involving dozens of manual assembly steps, consistent quality relies on checking critical points both in-line during sewing and on finished packed goods.',
        ],
        bullets: [
          'Visual & Structural Check: Even stitch lines, clean interior binding, zero loose threads, and symmetrical pocket alignment.',
          'Functional Stress Check: Smooth zipper operation across corners, secure buckle release, and bar-tack reinforcement on top handles and shoulder straps.',
          'Branding & Packaging Check: Correct logo colour, crisp print or embroidery placement, accurate care labels, and moisture-protected polybags.',
        ],
      },
      {
        heading: 'Planning Export Cartons & International Freight',
        paragraphs: [
          'Bags are volumetric cargo—meaning carton dimensions directly impact shipping cost. Folding flat-packable styles or nesting structured backpacks efficiently inside 5-ply export cartons can reduce freight spend substantially.',
          'Every Baglongfan quote outlines practical shipping options—express courier for urgent sample or launch batches, air freight for tight retail windows, and LCL/FCL ocean shipping for cost-efficient bulk replenishment.',
        ],
      },
    ],
  },
];

const LOCALIZED_GUIDES: Partial<Record<LanguageCode, SourcingGuide[]>> = {
  zh: [
    {
      ...SOURCING_GUIDES[0],
      category: 'OEM & ODM 指南',
      readTime: '阅读约 6 分钟',
      title: '如何把参考照片转化为可落地的定制箱包大货报价',
      excerpt: '无需 CAD 工艺单即可启动中国采购。掌握这 5 项需求信息，更快拿到精准单价与实物打样。',
      keyTakeaways: [
        '提供参考图片、大致尺寸与采购数量，即可快速获得初步批发价格区间。',
        '明确使用场景（电脑通勤、学生书包、旅行或礼赠）可迅速锁定面料克重与海绵填充标准。',
        '大货裁剪前确认实物产前样，可牢牢锁定针距、五金质感与配色还原度。',
      ],
      sections: [
        {
          heading: '从功能与承重出发，而不只是外观',
          paragraphs: [
            '许多初次采购的品牌方以为必须准备 20 页 CAD 工艺单才能联系中国供应商。实际上，清晰的参考照片加上实用装载需求就能更快拿到准确报价。',
          ],
          bullets: [
            '尽量提供 2–4 张正面、背面与内部结构的参考图片。',
            '说明大致长 × 宽 × 厚尺寸，或需要装下的最大物品（如 16 寸电脑）。',
            '告知目标零售价或到岸成本区间，便于我们推荐最匹配的面料档次。',
          ],
        },
        {
          heading: '产前实物样是品质保障的关键节点',
          paragraphs: [
            '大货生产前，Baglongfan 会依据确认规格制作实物样（通常 7–14 天）。建议装入真实物品实测背负舒适度与拉链顺滑度，确认无误后再通过 WhatsApp 启动大货排产。',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[1],
      category: '面料与五金',
      readTime: '阅读约 5 分钟',
      title: '箱包面料与五金选型对比：600D 牛津布、哑光尼龙、帆布与 RPET',
      excerpt: '从手感、耐磨度、防泼水性能与单价影响四个维度拆解常见箱包面料。',
      keyTakeaways: [
        '600D–900D 涤纶牛津布在校园、促销及日常背包中具备极佳的性价比与耐磨表现。',
        '高密哑光尼龙轻盈有质感，非常适合提升都市时尚及 D2C 品牌定位。',
        '拉链顺滑度、扣具手感与织带密度同样决定消费者的品质第一印象。',
      ],
      sections: [
        {
          heading: '根据品牌定位匹配外层面料',
          paragraphs: [
            '选择合适的外层面料是兼顾目标单价与产品质感的最关键决策。',
          ],
          bullets: [
            '210D–420D 涤纶/格子布：轻盈经济，适合抽绳包、折叠购物袋与内衬。',
            '600D–900D 牛津布：挺括耐磨、现货颜色丰富，适合通勤包与书包。',
            '哑光斜纹/皱感尼龙：手感细腻、轻便耐磨，深受精品零售品牌欢迎。',
            '12oz–16oz 帆布与再生 RPET：环保叙事强，契合欧美生活方式品牌需求。',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[2],
      category: '质检与物流',
      readTime: '阅读约 5 分钟',
      title: '箱包出货前质量检验与出口海空运规划清单',
      excerpt: '出货离开中国前需要重点核验哪些细节？从车缝拉力、拉链测试到外箱尺寸与运费优化。',
      keyTakeaways: [
        '清晰的质检清单覆盖缝线密度、提手打枣加固、Logo 准确度与尺寸公差。',
        '快递、空运还是海运 LCL/FCL 取决于总箱数体积（CBM）与上市时间窗口。',
        '提前确认箱唛、条码与吊牌方案，可避免大货尾期返工。',
      ],
      sections: [
        {
          heading: '出货前三大核心质检项',
          paragraphs: [
            '箱包属于多工序缝制产品，稳定品质依赖产中巡检与成品终检结合。',
          ],
          bullets: [
            '外观与结构：针距均匀、包边整洁、无多余线头、口袋对称。',
            '功能与承重：转角拉链顺滑无卡顿、插扣清脆牢固、肩带提手打枣加固。',
            '品牌与包装：Logo 颜色位置准确、洗水标完整、防潮胶袋及五层出口外箱完好。',
          ],
        },
      ],
    },
  ],
  es: [
    {
      ...SOURCING_GUIDES[0],
      category: 'Guía OEM y ODM',
      readTime: '6 min de lectura',
      title: 'Cómo Convertir Fotos de Inspiración en una Cotización Lista para Producción',
      excerpt: 'No necesita un tech pack CAD para empezar. Descubra los 5 detalles clave para obtener precios exactos y muestras más rápidas.',
      keyTakeaways: [
        'Fotos de referencia junto con medidas y cantidad bastan para un rango inicial mayorista.',
        'Definir el uso final (portátil, escuela, viaje) acota de inmediato tela y acolchado.',
        'Aprobar una muestra física asegura costuras, herrajes y color antes del corte masivo.',
      ],
      sections: [
        {
          heading: 'Empiece por la Función, No Solo la Estética',
          paragraphs: [
            'Fotos claras combinadas con el uso diario permiten cotizar mucho más rápido que esperar un plano CAD completo.',
          ],
          bullets: [
            'Comparta de 2 a 4 imágenes de frente, espalda e interior si las tiene.',
            'Indique medidas aproximadas o el tamaño del portátil u objetos a transportar.',
            'Señale su costo objetivo para proponer el nivel de tela más adecuado.',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[1],
      category: 'Materiales y Herrajes',
      readTime: '5 min de lectura',
      title: 'Cómo Elegir Telas y Herrajes: Oxford 600D, Nylon Mate, Lona y RPET',
      excerpt: 'Comparativa mayorista de tacto, durabilidad, resistencia al agua e impacto en el costo unitario.',
      keyTakeaways: [
        'El poliéster 600D–900D ofrece la mejor relación durabilidad-precio para mochilas escolares y diarias.',
        'El nylon mate de alta densidad eleva la percepción de marca con gran ligereza.',
        'Cremalleras, hebillas y correas definen la calidad percibida tanto como la tela exterior.',
      ],
      sections: [
        {
          heading: 'Alinear la Tela Exterior con Su Segmento Comercial',
          paragraphs: [
            'Elegir la familia textil adecuada es la decisión más importante para alcanzar su costo objetivo sin sacrificar calidad.',
          ],
          bullets: [
            'Poliéster 210D–420D: Ligero y económico para mochilas de cordón y forros.',
            'Oxford 600D–900D: Estructurado, resistente y disponible en decenas de colores en stock.',
            'Nylon Mate y Canvas / RPET: Acabado premium y sostenible ideal para marcas D2C.',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[2],
      category: 'Calidad y Logística',
      readTime: '5 min de lectura',
      title: 'Lista de Inspección Pre-Embarque y Planificación de Flete Exportación',
      excerpt: 'Qué se verifica antes de que los cartones salgan de China: costuras, cremalleras, empaque y rutas aéreas o marítimas.',
      keyTakeaways: [
        'Un buen checklist verifica costuras, refuerzos en correas, logotipo y tolerancias de medida.',
        'Elegir entre courier, carga aérea o marítima depende del volumen CBM y la urgencia.',
        'Confirmar etiquetas y marcas de caja con antelación evita retrasos al final.',
      ],
      sections: [
        {
          heading: 'Puntos Críticos de Control Antes del Despacho',
          paragraphs: [
            'La calidad constante en bolsos depende de revisar tanto la costura en línea como el producto terminado embalado.',
          ],
          bullets: [
            'Revisión visual: Costuras parejas, sin hilos sueltos y simetría de bolsillos.',
            'Prueba funcional: Deslizamiento fluido de cremalleras y refuerzos en asas y tirantes.',
            'Empaque: Logo exacto, bolsas individuales y cajas de exportación de 5 capas.',
          ],
        },
      ],
    },
  ],
  ru: [
    {
      ...SOURCING_GUIDES[0],
      category: 'Гайд OEM и ODM',
      readTime: '6 мин чтения',
      title: 'Как превратить фото-референсы в готовый производственный расчёт',
      excerpt: 'Готовый CAD-техпак не обязателен. Узнайте, какие 5 параметров ускоряют точный расчёт цены и пошив образца.',
      keyTakeaways: [
        'Фото-референсов, размеров и тиража достаточно для первичной оптовой оценки.',
        'Понимание сценария использования (ноутбук, школа, поездки) сразу определяет плотность ткани.',
        'Утверждение физического образца фиксирует швы, фурнитуру и цвет до запуска партии.',
      ],
      sections: [
        {
          heading: 'Начните с функции, а не только с внешнего вида',
          paragraphs: [
            'Чёткие референсы и требования к нагрузке позволяют рассчитать проект гораздо быстрее, чем ожидание многостраничного CAD-файла.',
          ],
          bullets: [
            'Приложите 2–4 фото вида спереди, сзади и внутри.',
            'Укажите примерные габариты или диагональ ноутбука.',
            'Сообщите целевой бюджет, чтобы мы подобрали оптимальный класс материалов.',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[1],
      category: 'Материалы и фурнитура',
      readTime: '5 мин чтения',
      title: 'Выбор тканей и фурнитуры: Oxford 600D, матовый нейлон, канвас и RPET',
      excerpt: 'Практическое сравнение тактильности, износостойкости, влагозащиты и влияния на себестоимость.',
      keyTakeaways: [
        'Полиэстер 600D–900D даёт лучшее соотношение цены и прочности для повседневных рюкзаков.',
        'Плотный матовый нейлон повышает визуальную ценность бренда при малом весе.',
        'Молнии, пряжки и стропы влияют на впечатление клиента не меньше основной ткани.',
      ],
      sections: [
        {
          heading: 'Подбор основной ткани под ваш ценовой сегмент',
          paragraphs: [
            'Правильный выбор внешней ткани — главный инструмент управления себестоимостью без потери качества.',
          ],
          bullets: [
            'Полиэстер 210D–420D: лёгкий и экономичный для промо-сумок и подкладки.',
            'Оксфорд 600D–900D: держит форму, устойчив к истиранию, широкий выбор складских цветов.',
            'Матовый нейлон, канвас и RPET: премиальная фактура и экопозиционирование.',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[2],
      category: 'Качество и логистика',
      readTime: '5 мин чтения',
      title: 'Чек-лист предотгрузочной инспекции и экспортной логистики',
      excerpt: 'Что проверяется до отправки коробов из Китая: швы, молнии, прочность упаковки и выбор авиа или моря.',
      keyTakeaways: [
        'Чек-лист охватывает плотность строчки, усиление лямок, логотип и допуски по размерам.',
        'Выбор между курьером, авиа и морем зависит от объёма CBM и срочности запуска.',
        'Заранее согласованная маркировка коробов исключает задержки перед отгрузкой.',
      ],
      sections: [
        {
          heading: 'Ключевые контрольные точки перед отгрузкой',
          paragraphs: [
            'Стабильное качество швейной продукции обеспечивается проверками как на линии пошива, так и на готовой партии.',
          ],
          bullets: [
            'Визуальный осмотр: ровные швы, чистая обработка, симметрия карманов.',
            'Функциональный тест: плавный ход молний и усиление ручек и плечевых лямок.',
            'Маркировка и тара: точный логотип, индивидуальные пакеты и 5-слойные экспортные короба.',
          ],
        },
      ],
    },
  ],
  ar: [
    {
      ...SOURCING_GUIDES[0],
      category: 'دليل OEM و ODM',
      readTime: '6 دقائق للقراءة',
      title: 'كيف تحوّل صور الإلهام إلى عرض سعر جاهز لتصنيع الحقائب',
      excerpt: 'لا تحتاج إلى ملف CAD للبدء بالتوريد من الصين. تعرّف على أهم 5 تفاصيل للحصول على تسعير دقيق وعينة أسرع.',
      keyTakeaways: [
        'الصور المرجعية مع الأبعاد والكمية تكفي للحصول على نطاق تسعير مبدئي للجملة.',
        'توضيح الاستخدام (لابتوب، مدرسة، سفر) يحدد سريعاً سماكة القماش والحشو المناسب.',
        'اعتماد العينة الفعلية يضمن جودة الخياطة والإكسسوارات وتطابق الألوان قبل الإنتاج.',
      ],
      sections: [
        {
          heading: 'ابدأ بالوظيفة العملية وليس الشكل فقط',
          paragraphs: [
            'الصور الواضحة مع تحديد الاستخدام اليومي والوزن المحمول تسرّع التسعير الدقيق أكثر من انتظار مخططات معقدة.',
          ],
          bullets: [
            'شارك 2 إلى 4 صور للواجهة والظهر والتقسيم الداخلي إن وجدت.',
            'حدد المقاسات التقريبية أو حجم اللابتوب الذي يجب أن تتسع له الحقيبة.',
            'اذكر التكلفة المستهدفة لنقترح عليك فئة الأقمشة الأنسب.',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[1],
      category: 'الخامات والإكسسوارات',
      readTime: '5 دقائق للقراءة',
      title: 'مقارنة أقمشة الحقائب: أوكسفورد 600D والنايلون المطفي والكانفاس و RPET',
      excerpt: 'مقارنة عملية للملمس والمتانة ومقاومة الماء وتأثير كل خامة على تكلفة القطعة بالجملة.',
      keyTakeaways: [
        'بوليستر 600D–900D يوفر أفضل توازن بين السعر والمتانة لحقائب المدارس والتنقل.',
        'النايلون المطفي عالي الكثافة يرفع قيمة العلامة التجارية مع وزن خفيف.',
        'السحابات والأبازيم وجودة الأحزمة لا تقل أهمية عن القماش الخارجي.',
      ],
      sections: [
        {
          heading: 'اختيار القماش المناسب لفئة علامتك التجارية',
          paragraphs: [
            'اختيار القماش الخارجي الصحيح هو العامل الأهم لتحقيق السعر المستهدف دون التضحية بجودة المظهر.',
          ],
          bullets: [
            'بوليستر 210D–420D: خفيف واقتصادي لحقائب السحب والبطانات.',
            'أوكسفورد 600D–900D: متين ومتماسك ومتوفر بعشرات الألوان الجاهزة.',
            'النايلون المطفي والكانفاس و RPET: خيارات فاخرة ومستدامة للعلامات الحديثة.',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[2],
      category: 'الجودة واللوجستيات',
      readTime: '5 دقائق للقراءة',
      title: 'قائمة فحص جودة الحقائب قبل الشحن وتخطيط الشحن الدولي',
      excerpt: 'ما الذي يتم التحقق منه قبل مغادرة الكراتين للصين — من الخياطة والسحابات حتى خيارات الشحن الجوي والبحري.',
      keyTakeaways: [
        'تشمل قائمة الفحص كثافة الخياطة وتقوية الأحزمة ودقة الشعار والمقاسات قبل الشحن.',
        'الاختيار بين البريد السريع والشحن الجوي والبحري يعتمد على الحجم بالمتر المكعب والجدول الزمني.',
        'تأكيد ملصقات الكراتين والبطاقات مبكراً يمنع أي تأخير في اللحظات الأخيرة.',
      ],
      sections: [
        {
          heading: 'نقاط الفحص الأساسية قبل إطلاق الشحنة',
          paragraphs: [
            'تعتمد الجودة الثابتة على المراجعة أثناء الخياطة والفحص النهائي للمنتجات المعبأة.',
          ],
          bullets: [
            'الفحص البصري: خطوط خياطة متناسقة ونظافة التشطيب وتماثل الجيوب.',
            'فحص التحمل: سلاسة السحابات وتقوية نقاط الشد في المقابض وأحزمة الكتف.',
            'التغليف والهوية: دقة الشعار، الأكياس الفردية، وكراتين تصدير مقواة من 5 طبقات.',
          ],
        },
      ],
    },
  ],
  fr: [
    {
      ...SOURCING_GUIDES[0],
      category: 'Guide OEM & ODM',
      readTime: '6 min de lecture',
      title: 'Transformer des Photos d’Inspiration en Devis Prêt pour la Production',
      excerpt: 'Pas besoin de dossier CAO complet pour démarrer en Chine. Découvrez les 5 informations clés pour un chiffrage précis.',
      keyTakeaways: [
        'Des photos de référence avec dimensions et quantité suffisent pour une première fourchette grossiste.',
        'Préciser l’usage final (ordinateur, école, voyage) oriente immédiatement tissu et rembourrage.',
        'Valider un échantillon physique sécurise coutures, accessoires et coloris avant la coupe.',
      ],
      sections: [
        {
          heading: 'Commencer par la Fonction Autant que le Design',
          paragraphs: [
            'Des photos claires accompagnées des exigences de portage permettent d’obtenir un devis fiable beaucoup plus rapidement.',
          ],
          bullets: [
            'Partagez 2 à 4 visuels face, dos et intérieur si disponibles.',
            'Indiquez les dimensions souhaitées ou la taille d’ordinateur à transporter.',
            'Précisez votre prix cible afin que nous proposions la gamme de textile adaptée.',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[1],
      category: 'Matières & Accessoires',
      readTime: '5 min de lecture',
      title: 'Choisir Tissus & Bouclerie : Oxford 600D, Nylon Mat, Canvas & RPET Comparés',
      excerpt: 'Analyse grossiste du toucher, de la résistance, de l’imperméabilité et du coût unitaire des principaux textiles.',
      keyTakeaways: [
        'Le polyester 600D–900D offre le meilleur rapport qualité-prix pour sacs quotidiens et scolaires.',
        'Le nylon mat haute densité rehausse l’image de marque tout en restant léger.',
        'Zips, boucles et sangles comptent autant que le tissu principal dans la qualité perçue.',
      ],
      sections: [
        {
          heading: 'Adapter le Tissu Principal à Votre Positionnement',
          paragraphs: [
            'Le choix du tissu extérieur reste le levier principal pour atteindre votre coût cible sans compromis sur le rendu.',
          ],
          bullets: [
            'Polyester 210D–420D : léger et économique pour sacs à cordon et doublures.',
            'Oxford 600D–900D : structuré, résistant et disponible en nombreux coloris en stock.',
            'Nylon mat, Canvas & RPET recyclé : finitions premium et écoresponsables pour marques D2C.',
          ],
        },
      ],
    },
    {
      ...SOURCING_GUIDES[2],
      category: 'Qualité & Logistique',
      readTime: '5 min de lecture',
      title: 'Check-List Inspection Pré-Expédition & Planification du Fret Export',
      excerpt: 'Ce qui est contrôlé avant le départ de Chine — coutures, zips, cartons 5 plis et choix aérien ou maritime.',
      keyTakeaways: [
        'Une check-list claire vérifie densité des coutures, renforts bretelles, logo et tolérances.',
        'Le choix entre express, aérien et maritime dépend du volume CBM et de l’urgence.',
        'Valider marquages cartons et étiquettes tôt évite les reprises de dernière minute.',
      ],
      sections: [
        {
          heading: 'Points de Contrôle Clés Avant Expédition',
          paragraphs: [
            'La régularité qualité repose sur des contrôles en cours de montage et une inspection finale sur produits emballés.',
          ],
          bullets: [
            'Contrôle visuel : coutures régulières, finitions propres et symétrie des poches.',
            'Tests mécaniques : glisse fluide des zips et renforts sur poignées et bretelles.',
            'Packaging : fidélité du logo, sachets individuels et cartons export 5 plis.',
          ],
        },
      ],
    },
  ],
};

const EXTRA_LOCALIZED_MARKETS = buildExtraLocalizedMarkets(DESTINATION_MARKETS);
const EXTRA_LOCALIZED_GUIDES = buildExtraLocalizedGuides(SOURCING_GUIDES);

export function getDestinationMarkets(lang: LanguageCode = 'en'): DestinationMarket[] {
  return LOCALIZED_MARKETS[lang] ?? EXTRA_LOCALIZED_MARKETS[lang] ?? DESTINATION_MARKETS;
}

export function getSourcingGuides(lang: LanguageCode = 'en'): SourcingGuide[] {
  return LOCALIZED_GUIDES[lang] ?? EXTRA_LOCALIZED_GUIDES[lang] ?? SOURCING_GUIDES;
}

export function findGuideBySlug(
  slug: string,
  lang: LanguageCode = 'en'
): SourcingGuide | undefined {
  const normalized = (slug || '').trim().toLowerCase();
  if (!normalized) return undefined;
  const list = getSourcingGuides(lang);
  return list.find((g) => g.slug.toLowerCase() === normalized);
}
