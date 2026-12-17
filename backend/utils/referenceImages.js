const files = {
  tigerAloe: ['10-9.jpg?v=1727684850', '11-8.jpg?v=1727684850'],
  beginnerSet: ['16-1_5f1bbfe2-f7bc-4b45-a536-57fd4bd03363.jpg?v=1727684845', '14-3.jpg?v=1727684845'],
  rubberTree: ['10-6.jpg?v=1727684836'],
  pinkDragon: ['8.jpg?v=1727684830', '7.jpg?v=1727684830'],
  peaceLily: ['10-3.jpg?v=1727684820', '1.jpg?v=1727684820'],
  palm: ['4_e38424b6-c524-41ed-9909-c9060fd972c1.jpg?v=1727684815'],
  philippineEvergreen: ['10-2.jpg?v=1727684825', '10-5.jpg?v=1727684825'],
  spiderPlant: ['15-5.jpg?v=1727684840', '12-4.jpg?v=1727684840'],
  umbrellaTree: ['14-9.jpg?v=1727684856'],
  jadeSucculent: ['1_7d889b7e-e9b3-48c1-8e8d-a696e8d84f7d.jpg?v=1727684809'],
  banner1: ['banner-1.jpg?v=1727768126'],
  banner2: ['banner-2.jpg?v=1727768127'],
  banner3: ['banner-3.jpg?v=1727768127'],
  category5: ['home-5.jpg?v=1729049735'],
  category6: ['home-6.jpg?v=1729049735'],
};

const url = (asset) => `https://wpbingo-flacio.myshopify.com/cdn/shop/files/${asset}`;

const productImageSet = {
  'monstera-deliciosa': 'philippineEvergreen',
  'snake-plant-sansevieria': 'tigerAloe',
  'peace-lily': 'peaceLily',
  'rubber-plant-ficus-elastica': 'rubberTree',
  'pothos-golden-pothos': 'philippineEvergreen',
  'fiddle-leaf-fig': 'umbrellaTree',
  'echeveria-succulent-set': 'jadeSucculent',
  'jade-plant': 'jadeSucculent',
  'aloe-vera': 'tigerAloe',
  'english-lavender': 'banner1',
  'rose-bush-red-hybrid': 'banner3',
  'terracotta-ceramic-planter-set': 'category5',
  'white-speckled-ceramic-pot': 'category5',
  'premium-plant-nutrient-kit': 'category6',
  'copper-watering-can': 'category6',
};

function getReferenceProductImages(slug) {
  const assets = files[productImageSet[slug]] || files.philippineEvergreen;
  return assets.map(url);
}

module.exports = { files, url, getReferenceProductImages };
