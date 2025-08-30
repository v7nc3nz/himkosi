export const addToCart = (cart, item, qty = 1) => {
  const ex = cart.find(i => i._id === item._id);
  if (ex) return cart.map(i => i._id === item._id ? { ...i, qty: i.qty + qty } : i);
  return [...cart, { ...item, qty }];
};

export const removeFromCart = (cart, id) => cart.filter(i => i._id !== id);

export const updateQty = (cart, id, qty) => 
  cart.map(i => i._id === id ? { ...i, qty } : i);

export const total = (cart) => 
  cart.reduce((s, i) => s + i.qty * i.price, 0);

export const clearCart = () => {
  localStorage.removeItem('hk_cart');
};