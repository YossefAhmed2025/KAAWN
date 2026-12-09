import type { DepartmentId } from './departments';

/**
 * The product catalogue.
 *
 * Copy lives on the product in both languages rather than in the i18n
 * catalogues, because that is the shape an API returns: a product is a record
 * with translations, not four hundred interface strings. When phase 4 wires
 * this to the KAWN backend, `getProducts()` changes and nothing else does.
 */

export interface Localised {
  en: string;
  ar: string;
}

export interface ProductVariant {
  id: string;
  name: Localised;
  /** Added to (or taken off) the base price. */
  priceDelta: number;
  /** Hex colour shown in the selector, when the variant is a finish. */
  swatch?: string;
}

export interface ProductAddOn {
  id: string;
  name: Localised;
  description: Localised;
  price: number;
}

export interface ProductHotspot {
  id: string;
  /** model-viewer data-position, "x y z" in metres. */
  position: string;
  /** model-viewer data-normal, "x y z". */
  normal: string;
  title: Localised;
  body: Localised;
}

export interface ProductSpecGroup {
  id: string;
  title: Localised;
  rows: { label: Localised; value: Localised }[];
}

export interface Product {
  id: string;
  department: DepartmentId;
  name: string;
  type: Localised;
  tagline: Localised;
  description: Localised;
  price: number;
  currency: string;
  /** GLB for the product page viewer. Null falls back to a still illustration. */
  model: string | null;
  /** Poster shown before the model loads, and in AR-less browsers. */
  poster: string | null;
  inStock: boolean;
  /**
   * Big-ticket items can be reserved rather than bought outright, per the
   * brief. Null means the product is paid for in full.
   */
  deposit: number | null;
  variants: ProductVariant[];
  addOns: ProductAddOn[];
  hotspots: ProductHotspot[];
  specs: ProductSpecGroup[];
  faq: { q: Localised; a: Localised }[];
  highlights: Localised[];
}

const EGP = 'EGP';

export const products: Product[] = [
  /* ----------------------------------------------------------- solar */
  {
    id: 'sol-roof-6',
    department: 'solar',
    name: 'SOL-ROOF 6',
    type: { en: 'Rooftop solar array, 6 kW', ar: 'منظومة شمسية للسطح، ٦ كيلوواط' },
    tagline: { en: 'The roof earns its keep.', ar: 'السطح يدفع ثمن نفسه.' },
    description: {
      en: 'Ten 580 W panels, a hybrid inverter and the mounting to carry them. Sized for a household spending around 2,500 EGP a month, and built to keep producing when the grid does not.',
      ar: 'عشرة ألواح بقدرة ٥٨٠ واط، وعاكس هجين، والحوامل التي تحملها. مُصمَّمة لمنزل تبلغ فاتورته نحو ٢٥٠٠ جنيه شهريًا، وتستمر في الإنتاج حين تتوقف الشبكة.',
    },
    price: 168000,
    currency: EGP,
    model: '/models/solar.glb',
    poster: null,
    inStock: true,
    deposit: null,
    variants: [
      { id: 'mono', name: { en: 'Monocrystalline', ar: 'أحادي البلورة' }, priceDelta: 0, swatch: '#1b2a5e' },
      { id: 'bifacial', name: { en: 'Bifacial', ar: 'ثنائي الوجه' }, priceDelta: 24000, swatch: '#2f4a8c' },
    ],
    addOns: [
      {
        id: 'battery',
        name: { en: 'Storage battery, 10 kWh', ar: 'بطارية تخزين ١٠ ك.و.س' },
        description: {
          en: 'Keeps the house running through an outage and stores the afternoon for the evening.',
          ar: 'تُبقي المنزل يعمل أثناء الانقطاع وتخزّن إنتاج الظهيرة لليل.',
        },
        price: 96000,
      },
      {
        id: 'install',
        name: { en: 'Installation and commissioning', ar: 'التركيب والتشغيل' },
        description: {
          en: 'Mounting, wiring, grid paperwork and handover.',
          ar: 'التثبيت والتوصيل وأوراق الشبكة والتسليم.',
        },
        price: 18000,
      },
      {
        id: 'monitoring',
        name: { en: 'Per-panel monitoring', ar: 'مراقبة لكل لوح' },
        description: {
          en: 'Output reported per panel, so a failure is found rather than averaged away.',
          ar: 'قياس الإنتاج لكل لوح على حدة، فيظهر العطل بدل أن يذوب في المتوسط.',
        },
        price: 9500,
      },
    ],
    hotspots: [
      {
        id: 'cells',
        position: '0 0.35 0.2',
        normal: '0 1 0',
        title: { en: 'Monocrystalline cells', ar: 'خلايا أحادية البلورة' },
        body: {
          en: '22.4% conversion efficiency, with a 0.34%/year degradation guarantee.',
          ar: 'كفاءة تحويل ٢٢٫٤٪، وضمان تدهور لا يتجاوز ٠٫٣٤٪ سنويًا.',
        },
      },
      {
        id: 'frame',
        position: '-0.7 0.1 0',
        normal: '-1 0 0',
        title: { en: 'Anodised frame', ar: 'إطار مؤكسد' },
        body: {
          en: 'Rated for 2,400 Pa wind load and the dust that comes with it.',
          ar: 'مصمّم لتحمّل ضغط رياح ٢٤٠٠ باسكال وما يصاحبها من أتربة.',
        },
      },
      {
        id: 'mount',
        position: '0.5 -0.2 -0.2',
        normal: '0 -1 0',
        title: { en: 'Tilt mounting', ar: 'حوامل الميل' },
        body: {
          en: 'Set to your latitude on install, so the array faces the sun it actually gets.',
          ar: 'تُضبط على خط عرض موقعك عند التركيب، ليواجه النظام الشمس التي تصله فعلًا.',
        },
      },
    ],
    specs: [
      {
        id: 'output',
        title: { en: 'Output', ar: 'الإنتاج' },
        rows: [
          { label: { en: 'System size', ar: 'قدرة النظام' }, value: { en: '5.8 kW', ar: '٥٫٨ كيلوواط' } },
          { label: { en: 'Panel rating', ar: 'قدرة اللوح' }, value: { en: '580 W × 10', ar: '٥٨٠ واط × ١٠' } },
          { label: { en: 'Efficiency', ar: 'الكفاءة' }, value: { en: '22.4%', ar: '٢٢٫٤٪' } },
          { label: { en: 'Inverter', ar: 'العاكس' }, value: { en: 'Hybrid, 6 kW', ar: 'هجين، ٦ كيلوواط' } },
        ],
      },
      {
        id: 'physical',
        title: { en: 'Physical', ar: 'المواصفات المادية' },
        rows: [
          { label: { en: 'Panel size', ar: 'مقاس اللوح' }, value: { en: '2278 × 1134 mm', ar: '٢٢٧٨ × ١١٣٤ مم' } },
          { label: { en: 'Roof area needed', ar: 'المساحة المطلوبة' }, value: { en: '26 m²', ar: '٢٦ م²' } },
          { label: { en: 'Weight per panel', ar: 'وزن اللوح' }, value: { en: '27 kg', ar: '٢٧ كجم' } },
          { label: { en: 'Wind load', ar: 'تحمّل الرياح' }, value: { en: '2400 Pa', ar: '٢٤٠٠ باسكال' } },
        ],
      },
      {
        id: 'warranty',
        title: { en: 'Warranty', ar: 'الضمان' },
        rows: [
          { label: { en: 'Product', ar: 'المنتج' }, value: { en: '15 years', ar: '١٥ سنة' } },
          { label: { en: 'Output', ar: 'الإنتاج' }, value: { en: '25 years at 87%', ar: '٢٥ سنة بنسبة ٨٧٪' } },
          { label: { en: 'Inverter', ar: 'العاكس' }, value: { en: '10 years', ar: '١٠ سنوات' } },
        ],
      },
    ],
    faq: [
      {
        q: { en: 'What happens at night?', ar: 'ماذا يحدث ليلًا؟' },
        a: {
          en: 'Without the battery add-on the house draws from the grid as usual. With it, the array charges the battery during the day and the house runs off it in the evening.',
          ar: 'بدون إضافة البطارية يسحب المنزل من الشبكة كالمعتاد. ومعها، يشحن النظام البطارية نهارًا ويعمل المنزل منها مساءً.',
        },
      },
      {
        q: { en: 'Does it work during a power cut?', ar: 'هل يعمل أثناء انقطاع الكهرباء؟' },
        a: {
          en: 'Only with the battery. A grid-tied inverter shuts down in an outage by law, to protect anyone working on the line. The hybrid inverter plus a battery switches to island mode instead.',
          ar: 'مع البطارية فقط. فالعاكس المربوط بالشبكة يتوقف أثناء الانقطاع بحكم القانون حمايةً للعاملين على الخطوط. أما العاكس الهجين مع بطارية فينتقل إلى وضع العزل.',
        },
      },
      {
        q: { en: 'How much roof do I need?', ar: 'كم مساحة سطح أحتاج؟' },
        a: {
          en: 'About 26 m² of unshaded roof for the full ten panels. The calculator on the department page sizes it against your own roof and bill.',
          ar: 'نحو ٢٦ م² من سطح غير مظلّل للألواح العشرة كاملة. والحاسبة في صفحة القسم تحسبها حسب سطحك وفاتورتك.',
        },
      },
    ],
    highlights: [
      { en: '22.4% cell efficiency', ar: 'كفاءة خلايا ٢٢٫٤٪' },
      { en: '25-year output guarantee', ar: 'ضمان إنتاج ٢٥ سنة' },
      { en: 'Hybrid inverter, battery ready', ar: 'عاكس هجين جاهز للبطارية' },
    ],
  },

  {
    id: 'sol-cell-10',
    department: 'solar',
    name: 'SOL-CELL 10',
    type: { en: 'Home storage battery, 10 kWh', ar: 'بطارية تخزين منزلية، ١٠ ك.و.س' },
    tagline: { en: 'The quiet part of the grid.', ar: 'الجزء الهادئ من الشبكة.' },
    description: {
      en: 'Ten kilowatt hours of LFP chemistry in a sealed wall panel. Charges when power is cheap or free, discharges when it is not, and carries the house through an outage.',
      ar: 'عشر كيلوواط ساعة من كيمياء الليثيوم-حديد-فوسفات في لوحة جدارية مغلقة. تشحن حين تكون الكهرباء رخيصة أو مجانية، وتفرّغ حين لا تكون، وتعبر بالمنزل فترة الانقطاع.',
    },
    price: 96000,
    currency: EGP,
    model: null,
    poster: null,
    inStock: true,
    deposit: null,
    variants: [
      { id: '10kwh', name: { en: '10 kWh', ar: '١٠ ك.و.س' }, priceDelta: 0 },
      { id: '20kwh', name: { en: '20 kWh (stacked)', ar: '٢٠ ك.و.س (مزدوجة)' }, priceDelta: 88000 },
    ],
    addOns: [
      {
        id: 'install',
        name: { en: 'Wall mounting and wiring', ar: 'التثبيت والتوصيل' },
        description: { en: 'Bracket, isolator and commissioning.', ar: 'الحامل والعازل والتشغيل.' },
        price: 7500,
      },
    ],
    hotspots: [],
    specs: [
      {
        id: 'cell',
        title: { en: 'Cell', ar: 'الخلية' },
        rows: [
          { label: { en: 'Capacity', ar: 'السعة' }, value: { en: '10 kWh usable', ar: '١٠ ك.و.س قابلة للاستخدام' } },
          { label: { en: 'Chemistry', ar: 'الكيمياء' }, value: { en: 'LFP', ar: 'ليثيوم حديد فوسفات' } },
          { label: { en: 'Cycles', ar: 'الدورات' }, value: { en: '6,000 to 80%', ar: '٦٠٠٠ دورة حتى ٨٠٪' } },
          { label: { en: 'Cutover', ar: 'زمن التحوّل' }, value: { en: '8 ms', ar: '٨ مللي ثانية' } },
        ],
      },
    ],
    faq: [],
    highlights: [
      { en: 'No cobalt, no thermal runaway', ar: 'بلا كوبالت وبلا انفلات حراري' },
      { en: '8 ms switch to island mode', ar: 'تحوّل إلى وضع العزل في ٨ مللي ثانية' },
    ],
  },

  {
    id: 'sol-track-2',
    department: 'solar',
    name: 'SOL-TRACK 2',
    type: { en: 'Dual-axis tracking array', ar: 'منظومة تتبّع ثنائية المحور' },
    tagline: { en: 'Follows the light.', ar: 'تتبع الضوء.' },
    description: {
      en: 'A ground-mounted array that turns to face the sun through the day, adding roughly a fifth to the daily yield of a fixed installation.',
      ar: 'منظومة أرضية تدور لتواجه الشمس طوال النهار، فتضيف نحو خُمس الإنتاج اليومي مقارنة بالتثبيت الثابت.',
    },
    price: 245000,
    currency: EGP,
    model: '/models/solar.glb',
    poster: null,
    inStock: false,
    deposit: null,
    variants: [],
    addOns: [],
    hotspots: [],
    specs: [
      {
        id: 'output',
        title: { en: 'Output', ar: 'الإنتاج' },
        rows: [
          { label: { en: 'Yield gain', ar: 'الزيادة في الإنتاج' }, value: { en: '+19% daily', ar: '+١٩٪ يوميًا' } },
          { label: { en: 'Tracking', ar: 'التتبّع' }, value: { en: 'Dual-axis', ar: 'ثنائي المحور' } },
        ],
      },
    ],
    faq: [],
    highlights: [{ en: '+19% over a fixed array', ar: '+١٩٪ مقارنة بالثابتة' }],
  },

  /* ------------------------------------------------- other departments */
  {
    id: 'eon-x',
    department: 'ev',
    name: 'EON-X',
    type: { en: 'Electric performance vehicle', ar: 'سيارة كهربائية عالية الأداء' },
    tagline: { en: 'Built around the battery.', ar: 'مبنيّة حول البطارية.' },
    description: {
      en: 'The pack is the floor. That one decision drops the centre of mass below the wheel hubs and leaves an interior a combustion platform of the same footprint cannot reach.',
      ar: 'البطارية هي الأرضية. هذا القرار وحده يخفض مركز الثقل تحت محاور العجلات، ويترك مساحة داخلية لا تبلغها منصة احتراق بنفس المقاس.',
    },
    price: 2850000,
    currency: EGP,
    model: '/models/car.glb',
    poster: null,
    inStock: true,
    deposit: 150000,
    variants: [],
    addOns: [],
    hotspots: [],
    specs: [
      {
        id: 'drive',
        title: { en: 'Drivetrain', ar: 'مجموعة النقل' },
        rows: [
          { label: { en: 'Range', ar: 'المدى' }, value: { en: '720 km', ar: '٧٢٠ كم' } },
          { label: { en: '0-100', ar: '٠-١٠٠' }, value: { en: '3.1 s', ar: '٣٫١ ثانية' } },
        ],
      },
    ],
    faq: [],
    highlights: [{ en: '720 km range', ar: 'مدى ٧٢٠ كم' }],
  },
  {
    id: 'k-01',
    department: 'robots',
    name: 'K-01',
    type: { en: 'AI companion robot', ar: 'روبوت رفيق بالذكاء الاصطناعي' },
    tagline: { en: 'Intelligence in motion.', ar: 'ذكاء في حركة.' },
    description: {
      en: 'Reads a room the way a person does. Depth and thermal sensing build a live model of the space, and an on-device reasoning core decides what matters.',
      ar: 'يقرأ المكان كما يقرأه الإنسان. استشعار للعمق والحرارة يبني نموذجًا حيًّا للمساحة، ونواة استدلال داخل الجهاز تقرّر ما يهم.',
    },
    price: 920000,
    currency: EGP,
    model: '/models/robot.glb',
    poster: null,
    inStock: true,
    deposit: 60000,
    variants: [],
    addOns: [],
    hotspots: [],
    specs: [
      {
        id: 'core',
        title: { en: 'Core', ar: 'النواة' },
        rows: [
          { label: { en: 'Battery', ar: 'البطارية' }, value: { en: '48 h', ar: '٤٨ ساعة' } },
          { label: { en: 'Vision', ar: 'الرؤية' }, value: { en: '360°', ar: '٣٦٠°' } },
        ],
      },
    ],
    faq: [],
    highlights: [{ en: 'On-device reasoning', ar: 'استدلال داخل الجهاز' }],
  },
  {
    id: 'home-01',
    department: 'smart',
    name: 'HOME-01',
    type: { en: 'AI smart home hub', ar: 'مركز منزل ذكي' },
    tagline: { en: 'The house, thinking.', ar: 'البيت وهو يفكّر.' },
    description: {
      en: 'Holds the whole automation graph on device, so the house keeps working exactly the same when the internet does not.',
      ar: 'يحتفظ برسم الأتمتة كاملًا داخل الجهاز، فيظل البيت يعمل كما هو حين يتوقف الإنترنت.',
    },
    price: 42000,
    currency: EGP,
    model: null,
    poster: null,
    inStock: true,
    deposit: null,
    variants: [],
    addOns: [],
    hotspots: [],
    specs: [
      {
        id: 'core',
        title: { en: 'Core', ar: 'النواة' },
        rows: [
          { label: { en: 'Latency', ar: 'زمن الاستجابة' }, value: { en: '<40 ms', ar: 'أقل من ٤٠ مللي ثانية' } },
          { label: { en: 'Protocols', ar: 'البروتوكولات' }, value: { en: '11', ar: '١١' } },
        ],
      },
    ],
    faq: [],
    highlights: [{ en: 'Works offline', ar: 'يعمل دون إنترنت' }],
  },
];

/* ------------------------------------------------------------ selectors */

export const productById: Readonly<Record<string, Product>> = Object.freeze(
  Object.fromEntries(products.map((p) => [p.id, p])),
);

export function getProduct(id: string | undefined): Product | null {
  return id ? (productById[id] ?? null) : null;
}

export function getProductsByDepartment(department: DepartmentId): Product[] {
  return products.filter((p) => p.department === department);
}

/** Picks the right translation without every call site reaching into the object. */
export function tr(value: Localised, language: string): string {
  return language.startsWith('ar') ? value.ar : value.en;
}
