const CDN = 'https://wpbingo-flacio.myshopify.com/cdn/shop/files/';

const file = (name, version) => `${CDN}${name}?v=${version}`;

// Public storefront assets, mapped from the Flacio reference homepage.
export const referenceImages = {
  logo: `${CDN}logo.png?crop=center&height=125&v=1727749187&width=400`,
  hero: [
    file('slider-1-1.jpg', '1727765932'),
    file('slider-1-2.jpg', '1727765932'),
    file('slider-1-3_87c2a061-1b63-41f1-9ab1-9762598d377a.jpg', '1727765984'),
  ],
  categories: [
    file('home-1.jpg', '1729049735'),
    file('home-2.jpg', '1729049735'),
    file('home-3.jpg', '1729049735'),
    file('home-4.jpg', '1729049735'),
    file('home-5.jpg', '1729049735'),
    file('home-6.jpg', '1729049735'),
  ],
  promo: [
    file('banner-1.jpg', '1727768126'),
    file('banner-2.jpg', '1727768127'),
    file('banner-3.jpg', '1727768127'),
    file('banner-4.jpg', '1727860877'),
    file('banner-5.jpg', '1727860876'),
  ],
  editorial: [
    file('policy-image-1.webp', '1727772240'),
    file('policy-image-2.png', '1727772240'),
    file('policy-image-3.png', '1727772240'),
  ],
  instagram: [
    'https://wpbingo-flacio.myshopify.com/cdn/shop/files/ig-1_540x.jpg?v=1727923475',
    'https://wpbingo-flacio.myshopify.com/cdn/shop/files/ig-2_540x.jpg?v=1727923475',
    'https://wpbingo-flacio.myshopify.com/cdn/shop/files/ig-3_540x.jpg?v=1727923475',
    'https://wpbingo-flacio.myshopify.com/cdn/shop/files/ig-4_540x.jpg?v=1727923475',
  ],
  journal: [
    'https://wpbingo-flacio.myshopify.com/cdn/shop/articles/blog-6_600x260.webp?v=1727686488',
    'https://wpbingo-flacio.myshopify.com/cdn/shop/articles/blog-2_600x260.webp?v=1727686423',
    file('ig-1.jpg', '1727923475'),
  ],
  products: {
    tigerAloe: [file('10-9.jpg', '1727684850'), file('11-8.jpg', '1727684850')],
    beginnerSet: [file('16-1_5f1bbfe2-f7bc-4b45-a536-57fd4bd03363.jpg', '1727684845'), file('14-3.jpg', '1727684845')],
    rubberTree: [file('10-6.jpg', '1727684836')],
    pinkDragon: [file('8.jpg', '1727684830'), file('7.jpg', '1727684830')],
    peaceLily: [file('10-3.jpg', '1727684820'), file('1.jpg', '1727684820')],
    palm: [file('4_e38424b6-c524-41ed-9909-c9060fd972c1.jpg', '1727684815')],
    philippineEvergreen: [file('10-2.jpg', '1727684825'), file('10-5.jpg', '1727684825')],
    spiderPlant: [file('15-5.jpg', '1727684840'), file('12-4.jpg', '1727684840')],
    umbrellaTree: [file('14-9.jpg', '1727684856')],
    jadeSucculent: [file('1_7d889b7e-e9b3-48c1-8e8d-a696e8d84f7d.jpg', '1727684809')],
  },
};

const productAssetBySlug = [
  [/tiger-aloe/, 'tigerAloe'],
  [/beginner-set/, 'beginnerSet'],
  [/ruby-rubber/, 'rubberTree'],
  [/pink-dragon/, 'pinkDragon'],
  [/peace-lily/, 'peaceLily'],
  [/philippine-evergreen/, 'philippineEvergreen'],
  [/spider-plant/, 'spiderPlant'],
  [/umbrella-tree/, 'umbrellaTree'],
  [/jade-succulent/, 'jadeSucculent'],
  [/\bpalm\b/, 'palm'],
  [/monstera|pothos|fiddle-leaf/, 'philippineEvergreen'],
  [/snake-plant|aloe-vera/, 'tigerAloe'],
  [/peace-lily/, 'peaceLily'],
  [/rubber-plant/, 'rubberTree'],
  [/echeveria|jade-plant/, 'jadeSucculent'],
  [/lavender|rose-bush/, 'beginnerSet'],
  [/ceramic|planter/, 'palm'],
  [/nutrient|watering-can/, 'spiderPlant'],
];

export function getProductImages(product, index = 0) {
  const slug = `${product?.slug || ''} ${product?.name || ''}`.toLowerCase();
  const match = productAssetBySlug.find(([pattern]) => pattern.test(slug));
  const referenceSet = match ? referenceImages.products[match[1]] : null;
  const savedImages = (product?.images || []).filter((image) => image && !image.includes('images.unsplash.com'));
  const images = savedImages.length ? savedImages : (referenceSet || referenceImages.products.philippineEvergreen);
  return images[index % images.length];
}
