import { createContext, useContext, useMemo, useReducer } from 'react';

const CartContext = createContext(null);

export const initialCartState = {
  items: [],
};

export const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item } = action.payload;
      const key = (entry) => `${entry.id}::${entry.selectedSize ?? 'default'}::${entry.selectedColorName ?? 'default'}`;
      const normalizedItem = {
        ...item,
        selectedSize: item.selectedSize ?? null,
        selectedColorName: item.selectedColorName ?? null,
        selectedColorImage: item.selectedColorImage ?? null,
      };
      const existing = state.items.find((entry) => key(entry) === key(normalizedItem));
      if (existing) {
        return {
          ...state,
          items: state.items.map((entry) =>
            key(entry) === key(normalizedItem)
              ? { ...entry, quantity: entry.quantity + 1 }
              : entry
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...normalizedItem, quantity: 1 }],
      };
    }
    case 'REMOVE_ITEM': {
      const { id, selectedSize, selectedColorName } = action.payload;
      const key = `${id}::${selectedSize ?? 'default'}::${selectedColorName ?? 'default'}`;
      return {
        ...state,
        items: state.items.filter(
          (entry) => `${entry.id}::${entry.selectedSize ?? 'default'}::${entry.selectedColorName ?? 'default'}` !== key
        ),
      };
    }
    case 'SET_QUANTITY': {
      const { id, quantity, selectedSize, selectedColorName } = action.payload;
      const key = `${id}::${selectedSize ?? 'default'}::${selectedColorName ?? 'default'}`;
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(
            (entry) => `${entry.id}::${entry.selectedSize ?? 'default'}::${entry.selectedColorName ?? 'default'}` !== key
          ),
        };
      }
      return {
        ...state,
        items: state.items.map((entry) =>
          `${entry.id}::${entry.selectedSize ?? 'default'}::${entry.selectedColorName ?? 'default'}` === key
            ? { ...entry, quantity }
            : entry
        ),
      };
    }
    case 'CLEAR':
      return { ...initialCartState, items: [] };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);

  const summary = useMemo(() => {
    const subtotal = state.items.reduce(
      (total, entry) => total + (entry.price || 0) * entry.quantity,
      0
    );
    const itemCount = state.items.reduce(
      (count, entry) => count + entry.quantity,
      0
    );
    return {
      subtotal,
      itemCount,
    };
  }, [state.items]);

  const actions = useMemo(
    () => ({
      addItem: (item) => dispatch({ type: 'ADD_ITEM', payload: { item } }),
      removeItem: (id, selectedSize, selectedColorName) =>
        dispatch({ type: 'REMOVE_ITEM', payload: { id, selectedSize, selectedColorName } }),
      setQuantity: (id, quantity, selectedSize, selectedColorName) =>
        dispatch({ type: 'SET_QUANTITY', payload: { id, quantity, selectedSize, selectedColorName } }),
      clearCart: () => dispatch({ type: 'CLEAR' }),
    }),
    []
  );

  const value = useMemo(
    () => ({
      items: state.items,
      ...summary,
      ...actions,
    }),
    [state.items, summary, actions]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
