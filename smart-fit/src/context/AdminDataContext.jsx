import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { catalog } from '../data/catalog';
import { DEFAULT_RULE_WEIGHTS, setRuleWeights, setTryOnCategoryOverrides } from '../utils/ruleEngine';

const STORAGE_KEY = 'smartfit_admin_data';

const createId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Math.random().toString(36).slice(2, 10)}-${Date.now()}`;
};

const today = () => new Date().toISOString();

const buildInitialCategories = () => {
  const groups = ['women', 'men'];
  return groups.map((group) => {
    const config = catalog[group];
    return {
      id: group,
      name: config.name,
      description:
        group === 'women'
          ? 'Tailored edits and contemporary essentials curated for modern women.'
          : 'Polished staples and relaxed layers designed for versatile menswear.',
      bannerImage: config.subcategories[0]?.image ?? '',
      tryOnEnabled: true,
      subcategories: config.subcategories.map((sub) => ({
        id: `${group}-${sub.slug}`,
        name: sub.name,
        enabled: true,
        description: `Explore refined ${sub.name.toLowerCase()} crafted for elevated wardrobes.`,
        bannerImage: sub.image ?? '',
      })),
    };
  });
};

const buildInitialProducts = () => {
  const products = [];
  Object.keys(catalog).forEach((groupKey) => {
    const group = catalog[groupKey];
    group.subcategories.forEach((subcategory) => {
      subcategory.products.forEach((product, index) => {
        const fallbackImage = product.bannerImage ?? subcategory.image ?? '';
        products.push({
          id: product.id,
          name: product.name,
          category: groupKey,
          subcategory: `${product.gender}-${subcategory.slug}`,
          price: product.price,
          sizes: ['S', 'M', 'L', 'XL'],
          colors: product.colorFamily ? [product.colorFamily] : [],
          image: product.image ?? fallbackImage,
          imageName: product.imageName ?? (product.image ?? fallbackImage).split('/').pop() ?? '',
          tryOnEnabled: true,
          status: 'active',
          stock: 24 - index,
          lowStockThreshold: 8,
          createdAt: today(),
        });
      });
    });
  });
  return products;
};

const buildInitialUsers = () => [
  {
    id: 'user-1',
    name: 'Amelia Hart',
    email: 'amelia.hart@example.com',
    status: 'active',
    joinedAt: today(),
    orderIds: ['order-1001', 'order-1003'],
  },
  {
    id: 'user-2',
    name: 'Liam Brooks',
    email: 'liam.brooks@example.com',
    status: 'active',
    joinedAt: today(),
    orderIds: ['order-1002'],
  },
  {
    id: 'user-3',
    name: 'Noah Wells',
    email: 'noah.wells@example.com',
    status: 'disabled',
    joinedAt: today(),
    orderIds: [],
  },
];

const buildInitialOrders = () => [
  {
    id: 'order-1001',
    number: 'SF-1001',
    userId: 'user-1',
    status: 'Processing',
    paymentStatus: 'Paid',
    total: 245.5,
    createdAt: today(),
    items: [
      {
        id: createId(),
        productId: 'women-dresses-1',
        name: 'Dress 1',
        size: 'M',
        quantity: 1,
        price: 129.5,
      },
      {
        id: createId(),
        productId: 'women-trousers-2',
        name: 'Trouser 2',
        size: 'S',
        quantity: 1,
        price: 116,
      },
    ],
    shipping: {
      name: 'Amelia Hart',
      address: '19 Oak View, Portland',
      city: 'Portland',
      country: 'USA',
    },
  },
  {
    id: 'order-1002',
    number: 'SF-1002',
    userId: 'user-2',
    status: 'Shipped',
    paymentStatus: 'Paid',
    total: 89,
    createdAt: today(),
    items: [
      {
        id: createId(),
        productId: 'men-shirts-3',
        name: 'Shirt 3',
        size: 'L',
        quantity: 1,
        price: 89,
      },
    ],
    shipping: {
      name: 'Liam Brooks',
      address: '72 Palm Grove, Miami',
      city: 'Miami',
      country: 'USA',
    },
  },
  {
    id: 'order-1003',
    number: 'SF-1003',
    userId: 'user-1',
    status: 'Delivered',
    paymentStatus: 'Paid',
    total: 162,
    createdAt: today(),
    items: [
      {
        id: createId(),
        productId: 'women-crop-tops-5',
        name: 'Crop Top 5',
        size: 'S',
        quantity: 2,
        price: 81,
      },
    ],
    shipping: {
      name: 'Amelia Hart',
      address: '19 Oak View, Portland',
      city: 'Portland',
      country: 'USA',
    },
  },
];

const buildInitialMedia = () => {
  const paths = [
    '/images/products/women/blouses/blouse.avif',
    '/images/products/women/dresses/dress.jpg',
    '/images/products/women/trousers/pants.jpg',
    '/images/products/men/shirts/shirtmen.jpg',
    '/images/products/men/t-shirts/tshirtmen.jpg',
    '/images/products/men/trousers/trousersmen.jpg',
    '/images/homepage/smartfithomepage.avif',
  ];
  return paths.map((path) => ({
    id: createId(),
    path,
    label: path.split('/').pop(),
    uploadedAt: today(),
  }));
};

const initialState = () => ({
  categories: buildInitialCategories(),
  products: buildInitialProducts(),
  users: buildInitialUsers(),
  orders: buildInitialOrders(),
  ruleWeights: { ...DEFAULT_RULE_WEIGHTS },
  tryOnByCategory: { women: true, men: true },
  mediaLibrary: buildInitialMedia(),
});

const persistState = (state) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'RESET_STATE':
      return action.payload;
    case 'UPDATE_CATEGORY': {
      const categories = state.categories.map((category) =>
        category.id === action.payload.id ? { ...category, ...action.payload.updates } : category
      );
      return { ...state, categories };
    }
    case 'UPDATE_SUBCATEGORY': {
      const { categoryId, subcategoryId, updates } = action.payload;
      const categories = state.categories.map((category) => {
        if (category.id !== categoryId) return category;
        return {
          ...category,
          subcategories: category.subcategories.map((sub) =>
            sub.id === subcategoryId ? { ...sub, ...updates } : sub
          ),
        };
      });
      return { ...state, categories };
    }
    case 'ADD_PRODUCT':
      return { ...state, products: [{ ...action.payload }, ...state.products] };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((product) =>
          product.id === action.payload.id ? { ...product, ...action.payload.updates } : product
        ),
      };
    case 'TOGGLE_PRODUCT_STATUS':
      return {
        ...state,
        products: state.products.map((product) =>
          product.id === action.payload.id
            ? { ...product, status: product.status === 'active' ? 'inactive' : 'active' }
            : product
        ),
      };
    case 'UPDATE_ORDER_STATUS':
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.id === action.payload.id ? { ...order, status: action.payload.status } : order
        ),
      };
    case 'UPDATE_USER_STATUS':
      return {
        ...state,
        users: state.users.map((user) =>
          user.id === action.payload.id ? { ...user, status: action.payload.status } : user
        ),
      };
    case 'UPDATE_RULE_WEIGHTS':
      return { ...state, ruleWeights: { ...state.ruleWeights, ...action.payload } };
    case 'UPDATE_TRYON_CATEGORY':
      return {
        ...state,
        tryOnByCategory: { ...state.tryOnByCategory, [action.payload.categoryId]: action.payload.enabled },
      };
    case 'ADD_MEDIA_ITEM':
      return { ...state, mediaLibrary: [{ ...action.payload }, ...state.mediaLibrary] };
    case 'REMOVE_MEDIA_ITEM':
      return {
        ...state,
        mediaLibrary: state.mediaLibrary.filter((item) => item.id !== action.payload.id),
      };
    default:
      return state;
  }
};

const AdminDataContext = createContext(null);

const createInitialState = () => {
  if (typeof window === 'undefined') return initialState();
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return {
        ...initialState(),
        ...parsed,
        ruleWeights: { ...DEFAULT_RULE_WEIGHTS, ...parsed.ruleWeights },
      };
    } catch (error) {
      return initialState();
    }
  }
  return initialState();
};

export const AdminDataProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);

  useEffect(() => {
    setRuleWeights(state.ruleWeights);
    setTryOnCategoryOverrides(state.tryOnByCategory);
    persistState(state);
  }, [state]);

  const value = useMemo(
    () => ({
      state,
      dispatch,
    }),
    [state]
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
};

export const useAdminData = () => {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error('useAdminData must be used within an AdminDataProvider');
  }

  const { state, dispatch } = context;

  return {
    state,
    updateCategory: (id, updates) => dispatch({ type: 'UPDATE_CATEGORY', payload: { id, updates } }),
    updateSubcategory: (categoryId, subcategoryId, updates) =>
      dispatch({ type: 'UPDATE_SUBCATEGORY', payload: { categoryId, subcategoryId, updates } }),
    addProduct: (product) =>
      dispatch({ type: 'ADD_PRODUCT', payload: { ...product, id: product.id ?? createId(), createdAt: today() } }),
    updateProduct: (id, updates) => dispatch({ type: 'UPDATE_PRODUCT', payload: { id, updates } }),
    toggleProductStatus: (id) => dispatch({ type: 'TOGGLE_PRODUCT_STATUS', payload: { id } }),
    updateOrderStatus: (id, status) => dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { id, status } }),
    updateUserStatus: (id, status) => dispatch({ type: 'UPDATE_USER_STATUS', payload: { id, status } }),
    updateRuleWeights: (weights) => dispatch({ type: 'UPDATE_RULE_WEIGHTS', payload: weights }),
    updateTryOnCategory: (categoryId, enabled) =>
      dispatch({ type: 'UPDATE_TRYON_CATEGORY', payload: { categoryId, enabled } }),
    addMediaItem: ({ path, label }) =>
      dispatch({ type: 'ADD_MEDIA_ITEM', payload: { id: createId(), path, label: label || path, uploadedAt: today() } }),
    removeMediaItem: (id) => dispatch({ type: 'REMOVE_MEDIA_ITEM', payload: { id } }),
  };
};

export const useTryOnConfig = () => {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error('useTryOnConfig must be used within an AdminDataProvider');
  }
  const { state, dispatch } = context;
  return {
    ruleWeights: state.ruleWeights,
    tryOnByCategory: state.tryOnByCategory,
    setRuleWeights: (weights) => dispatch({ type: 'UPDATE_RULE_WEIGHTS', payload: weights }),
    setCategoryTryOn: (categoryId, enabled) =>
      dispatch({ type: 'UPDATE_TRYON_CATEGORY', payload: { categoryId, enabled } }),
  };
};
