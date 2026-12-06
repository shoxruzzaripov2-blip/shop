import { Cake, Language } from '../types/store';

export const HERO_BAKERY_IMAGE =
  '/src/assets/images/hero_samarkand_bakery_1796568782555.jpg';

export const CAKE_GALLERY_IMAGES = [
  {
    label: 'Pistachio & Raspberry',
    url: '/src/assets/images/cake_pistachio_raspberry_1796568783030.jpg',
  },
  {
    label: 'Honey Medovik',
    url: '/src/assets/images/cake_medovik_honey_1796568782418.jpg',
  },
  {
    label: 'Dark Chocolate Praline',
    url: '/src/assets/images/cake_chocolate_ganache_1796568784401.jpg',
  },
  {
    label: 'Vanilla Fig & Berry',
    url: '/src/assets/images/cake_vanilla_berry_1796568783563.jpg',
  },
  {
    label: 'Saffron & Almond',
    url: '/src/assets/images/cake_saffron_almond_1796568783790.jpg',
  },
];

export const STARTER_CAKES: Cake[] = [
  {
    id: 'pistachio-raspberry',
    slug: 'pistachio-raspberry',
    category: 'signature',
    priceUzs: 340000,
    weightGrams: 1600,
    imageUrl: '/src/assets/images/cake_pistachio_raspberry_1796568783030.jpg',
    available: true,
    titleEn: 'Pistachio & Raspberry',
    titleRu: 'Фисташка и Малина',
    titleUz: 'Pista va Malina',
    descEn:
      'Roasted green pistachio sponge layered with tart raspberry confit and light mascarpone cream.',
    descRu:
      'Бисквит из жареной фисташки с прослойкой из свежей малины и нежного крема маскарпоне.',
    descUz:
      'Qovurilgan pista biskviti, nordon malina konfisi va mayin maskarpone kremi qatlamlari.',
    isLocalStarter: true,
  },
  {
    id: 'samarkand-medovik',
    slug: 'samarkand-medovik',
    category: 'classic',
    priceUzs: 260000,
    weightGrams: 1500,
    imageUrl: '/src/assets/images/cake_medovik_honey_1796568782418.jpg',
    available: true,
    titleEn: 'Honey Medovik',
    titleRu: 'Медовик Домашний',
    titleUz: 'Asalli Medovik',
    descEn:
      'Eight thin caramelized mountain-honey layers soaked in sour cream and finished with wild honeycomb.',
    descRu:
      'Восемь тонких медовых коржей на горном меду со сметанным кремом и натуральными сотами.',
    descUz:
      'Tog‘ asalidan tayyorlangan sakkiz qavat yupqa korjlar, qaymoqli krem va tabiiy asal mumlari bilan.',
    isLocalStarter: true,
  },
  {
    id: 'dark-chocolate-praline',
    slug: 'dark-chocolate-praline',
    category: 'chocolate',
    priceUzs: 320000,
    weightGrams: 1700,
    imageUrl: '/src/assets/images/cake_chocolate_ganache_1796568784401.jpg',
    available: true,
    titleEn: 'Dark Chocolate Hazelnut',
    titleRu: 'Тёмный Шоколад и Фундук',
    titleUz: 'Qora Shokolad va Funduk',
    descEn:
      'Rich 70% dark chocolate biscuit with roasted hazelnut praline crunch and velvety ganache.',
    descRu:
      'Насыщенный шоколадный бисквит с хрустящим пралине из фундука и бархатным ганашем.',
    descUz:
      '70% qora shokoladli biskvit, qarsildoq funduk pralinisi va mayin shokolad ganashi.',
    isLocalStarter: true,
  },
  {
    id: 'vanilla-fig-berry',
    slug: 'vanilla-fig-berry',
    category: 'fruit',
    priceUzs: 295000,
    weightGrams: 1500,
    imageUrl: '/src/assets/images/cake_vanilla_berry_1796568783563.jpg',
    available: true,
    titleEn: 'Vanilla Fig & Berry Chiffon',
    titleRu: 'Ваниль, Инжир и Ягоды',
    titleUz: 'Vanil, Anjir va Rezavorlar',
    descEn:
      'Airy Madagascar vanilla chiffon dressed with whipped Chantilly cream, fresh figs, and strawberries.',
    descRu:
      'Воздушный ванильный шифоновый бисквит со взбитыми сливками, спелым инжиром и клубникой.',
    descUz:
      'Mayin vanilli shifon biskvit, ko‘pirtirilgan qaymoq, yangi anjir va qulupnay bilan bezatilgan.',
    isLocalStarter: true,
  },
  {
    id: 'saffron-almond',
    slug: 'saffron-almond',
    category: 'signature',
    priceUzs: 360000,
    weightGrams: 1800,
    imageUrl: '/src/assets/images/cake_saffron_almond_1796568783790.jpg',
    available: true,
    titleEn: 'Saffron & Almond Silk',
    titleRu: 'Шафран и Миндаль',
    titleUz: 'Za’faron va Bodom',
    descEn:
      'Fragrant saffron-infused almond sponge layered with rosewater cream and toasted Samarkand almonds.',
    descRu:
      'Ароматный миндальный бисквит с шафраном, нежным кремом и карамелизированным миндалём.',
    descUz:
      'Xushbo‘y za’faronli bodom biskviti, atirgulli krem va qovurilgan Samarqand bodomi bilan.',
    isLocalStarter: true,
  },
];

export const PASTDARGOM_VALUE = 'Pastdargom tumani';

export const DISTRICT_OPTIONS: {
  id: string;
  value: string;
  isPrimaryZone: boolean;
  en: string;
  ru: string;
  uz: string;
}[] = [
  {
    id: 'pastdargom',
    value: PASTDARGOM_VALUE,
    isPrimaryZone: true,
    en: "Pastdarg'om tumani (Juma / Store Area)",
    ru: 'Пастдаргомский район (Джума)',
    uz: 'Pastdarg‘om tumani (Juma)',
  },
  {
    id: 'samarkand-center',
    value: 'Samarkand City Center',
    isPrimaryZone: false,
    en: 'Samarkand City Center (Outside Pastdargom)',
    ru: 'Центр Самарканда (вне Пастдаргома)',
    uz: 'Samarqand shahri markazi (tashqarida)',
  },
  {
    id: 'siyob',
    value: 'Siyob / Registon',
    isPrimaryZone: false,
    en: 'Siyob / Registon (Outside Pastdargom)',
    ru: 'Сиаб / Регистан (вне Пастдаргома)',
    uz: 'Siyob / Registon (tashqarida)',
  },
  {
    id: 'nurobod',
    value: 'Nurobod / Urgut / Other District',
    isPrimaryZone: false,
    en: 'Other Samarkand District',
    ru: 'Другой район Самаркандской области',
    uz: 'Boshqa tuman / hudud',
  },
  {
    id: 'outside',
    value: 'Outside Samarkand Region',
    isPrimaryZone: false,
    en: 'Outside Samarkand Region',
    ru: 'За пределами Самаркандской области',
    uz: 'Samarqand viloyatidan tashqarida',
  },
];

export const PICKUP_TIME_SLOTS = [
  '10:00',
  '12:00',
  '14:00',
  '16:00',
  '18:00',
  '20:00',
];

export const DELIVERY_FEES_UZS = {
  pickup: 0,
  local_delivery: 20000,
  uzum_tezkor: 25000,
} as const;

export function formatUzs(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat('ru-RU').format(Math.round(amount));
  if (lang === 'uz') return `${formatted} so'm`;
  if (lang === 'ru') return `${formatted} сум`;
  return `${formatted} UZS`;
}

export function formatWeight(grams: number, lang: Language): string {
  const kg = (grams / 1000).toFixed(1).replace(/\.0$/, '');
  if (lang === 'ru') return `${kg} кг`;
  return `${kg} kg`;
}

export function getCakeTitle(cake: Cake, lang: Language): string {
  if (lang === 'ru') return cake.titleRu || cake.titleEn;
  if (lang === 'uz') return cake.titleUz || cake.titleEn;
  return cake.titleEn;
}

export function getCakeDesc(cake: Cake, lang: Language): string {
  if (lang === 'ru') return cake.descRu || cake.descEn;
  if (lang === 'uz') return cake.descUz || cake.descEn;
  return cake.descEn;
}
