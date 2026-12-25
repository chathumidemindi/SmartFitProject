const buildProducts = (group, subcategoryConfig) => {
  return Array.from({ length: 8 }, (_, index) => {
    const number = index + 1;
    const usdPrice = Number(((number * 15) + 35).toFixed(2));
    const product = {
      id: `${group}-${subcategoryConfig.slug}-${number}`,
      name: `${subcategoryConfig.labelPrefix} ${number}`,
      price: usdPrice,
      description:
        'Premium placeholder showcasing silhouette, fabric inspiration, and styling versatility for SmartFit shoppers.',
      image: subcategoryConfig.image,
      imageName: subcategoryConfig.image?.split('/').pop() ?? null,
      gender: group,
      subcategory: subcategoryConfig.slug,
      category: subcategoryConfig.category,
      colorFamily: subcategoryConfig.colorFamily,
      bodyTypes: subcategoryConfig.bodyTypes,
      skinTones: subcategoryConfig.skinTones,
      bannerImage: subcategoryConfig.image,
    };

    if (group === 'women' && subcategoryConfig.slug === 'crop-tops' && number === 1) {
      product.image = '/images/products/women/crop-tops/croptop1black.png';
      product.imageName = 'croptop1black.png';
      product.colorFamily = 'black';
      product.colors = ['Black', 'White'];
      product.colorImages = {
        Black: '/images/products/women/crop-tops/croptop1black.png',
        White: '/images/products/women/crop-tops/croptop1white.png',
      };
    }

    return product;
  });
};

const womenConfigs = [
  {
    slug: 'crop-tops',
    name: 'Crop Tops',
    image: '/images/products/women/crop-tops/croptop.jpg',
    category: 'tops',
    colorFamily: 'white',
    bodyTypes: ['slim', 'average'],
    skinTones: ['light', 'medium', 'dark'],
    labelPrefix: 'Crop Top',
  },
  {
    slug: 'dresses',
    name: 'Dresses',
    image: '/images/products/women/dresses/dress.jpg',
    category: 'dresses',
    colorFamily: 'emerald',
    bodyTypes: ['average', 'curvy'],
    skinTones: ['light', 'medium', 'dark'],
    labelPrefix: 'Dress',
  },
  {
    slug: 'trousers',
    name: 'Trousers',
    image: '/images/products/women/trousers/pants.jpg',
    category: 'bottoms',
    colorFamily: 'charcoal',
    bodyTypes: ['average', 'curvy'],
    skinTones: ['light', 'medium', 'dark'],
    labelPrefix: 'Trouser',
  },
  {
    slug: 'blouses',
    name: 'Blouses',
    image: '/images/products/women/blouses/blouse.avif',
    category: 'tops',
    colorFamily: 'burnt-orange',
    bodyTypes: ['slim', 'average'],
    skinTones: ['light', 'medium', 'dark'],
    labelPrefix: 'Blouse',
  },
];

const menConfigs = [
  {
    slug: 'shirts',
    name: 'Shirts',
    image: '/images/products/men/shirts/shirtmen.jpg',
    category: 'tops',
    colorFamily: 'light-blue',
    bodyTypes: ['slim', 'average'],
    skinTones: ['light', 'medium', 'dark'],
    labelPrefix: 'Shirt',
  },
  {
    slug: 't-shirts',
    name: 'T-Shirts',
    image: '/images/products/men/t-shirts/tshirtmen.jpg',
    category: 'tops',
    colorFamily: 'navy',
    bodyTypes: ['slim', 'average', 'curvy'],
    skinTones: ['light', 'medium', 'dark'],
    labelPrefix: 'T-Shirt',
  },
  {
    slug: 'trousers',
    name: 'Trousers',
    image: '/images/products/men/trousers/trousersmen.jpg',
    category: 'bottoms',
    colorFamily: 'khaki',
    bodyTypes: ['average', 'curvy'],
    skinTones: ['light', 'medium', 'dark'],
    labelPrefix: 'Trouser',
  },
];

export const catalog = {
  women: {
    name: 'Women',
    subcategories: womenConfigs.map((config) => ({
      ...config,
      products: buildProducts('women', config),
    })),
  },
  men: {
    name: 'Men',
    subcategories: menConfigs.map((config) => ({
      ...config,
      products: buildProducts('men', config),
    })),
  },
};

const subcategoryIndex = Object.values(catalog)
  .flatMap((group) =>
    group.subcategories.map((subcategory) => ({
      key: `${subcategory.products[0].gender}-${subcategory.slug}`,
      subcategory,
    }))
  )
  .reduce((acc, { key, subcategory }) => {
    acc[key] = subcategory;
    return acc;
  }, {});

export const getSubcategories = (group) => catalog[group]?.subcategories ?? [];

export const getSubcategory = (group, slug) =>
  catalog[group]?.subcategories.find((subcategory) => subcategory.slug === slug) ?? null;

export const getProductsForSubcategory = (group, slug) =>
  getSubcategory(group, slug)?.products ?? [];

export const getProductById = (id) => {
  for (const group of Object.values(catalog)) {
    for (const subcategory of group.subcategories) {
      const product = subcategory.products.find((entry) => entry.id === id);
      if (product) {
        return {
          ...product,
          categoryName: group.name,
          subcategoryName: subcategory.name,
          bannerImage: subcategory.image,
        };
      }
    }
  }
  return null;
};

export const findGroupBySubcategory = (slug) => {
  const entry = Object.entries(subcategoryIndex).find(([key]) => key.endsWith(slug));
  if (!entry) return null;
  const [key] = entry;
  return key.split('-')[0];
};
