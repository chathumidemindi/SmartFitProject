import { cartReducer, initialCartState } from '../CartContext';

const sampleItem = {
  id: 'sample-item',
  name: 'Sample',
  price: 50,
};

const sizedItem = {
  id: 'sized-item',
  name: 'Sized Sample',
  price: 80,
  selectedSize: 'M',
};

describe('cartReducer', () => {
  it('adds new items with default quantity', () => {
    const state = cartReducer(initialCartState, {
      type: 'ADD_ITEM',
      payload: { item: sampleItem },
    });
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(1);
  });

  it('increments quantity when item re-added', () => {
    const state = cartReducer(
      { items: [{ ...sampleItem, quantity: 1 }] },
      {
        type: 'ADD_ITEM',
        payload: { item: sampleItem },
      }
    );
    expect(state.items[0].quantity).toBe(2);
  });

  it('removes item when quantity set to zero', () => {
    const state = cartReducer(
      { items: [{ ...sampleItem, quantity: 2 }] },
      {
        type: 'SET_QUANTITY',
        payload: { id: sampleItem.id, quantity: 0 },
      }
    );
    expect(state.items).toHaveLength(0);
  });

  it('clears cart back to initial state', () => {
    const state = cartReducer(
      { items: [{ ...sampleItem, quantity: 1 }] },
      { type: 'CLEAR' }
    );
    expect(state).toEqual(initialCartState);
  });

  it('treats different sizes as distinct items', () => {
    const state = cartReducer(
      { items: [{ ...sizedItem, quantity: 1 }] },
      {
        type: 'ADD_ITEM',
        payload: { item: { ...sizedItem, selectedSize: 'L' } },
      }
    );

    expect(state.items).toHaveLength(2);
    expect(state.items.find((entry) => entry.selectedSize === 'M')?.quantity).toBe(1);
    expect(state.items.find((entry) => entry.selectedSize === 'L')?.quantity).toBe(1);
  });
});
