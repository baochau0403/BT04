import { createContext, useState } from "react";
import { getImageUrl } from "../../util/image"; 

export const CartContext = createContext({});

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    setCart(prev => {
      const exist = prev.find(p => p._id === product._id);
      if (exist) {
        return prev.map(p => 
          p._id === product._id 
            ? { ...p, quantity: p.quantity + 1 }
            : p
        );
      }
      return [...prev, { 
        ...product, 
        quantity: 1, 
        selected: true,
        image: getImageUrl(product.image) 
      }];
    });
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(p => p._id !== id));
  const updateQuantity = (id, qty) => setCart(prev => prev.map(p => p._id === id ? { ...p, quantity: Math.max(1, qty) } : p));
  const toggleSelect = (id) => setCart(prev => prev.map(p => p._id === id ? { ...p, selected: !p.selected } : p));
  const selectAll = (checked) => setCart(prev => prev.map(p => ({ ...p, selected: checked })));

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, toggleSelect, selectAll }}>
      {children}
    </CartContext.Provider>
  );
};