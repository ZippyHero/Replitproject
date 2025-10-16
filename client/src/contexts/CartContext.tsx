import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface CartItem {
  id: string;
  fileId: string;
  title: string;
  artistName: string;
  price: number;
  fileUrl: string;
  fileType: string;
  category: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: CartItem) => Promise<boolean>;
  removeFromCart: (fileId: string) => Promise<void>;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isInCart: (fileId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [items, setItems] = useState<CartItem[]>(() => {
    // Load cart from localStorage on init
    const savedCart = localStorage.getItem('artconnect-cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('artconnect-cart', JSON.stringify(items));
  }, [items]);

  const addToCart = async (item: CartItem): Promise<boolean> => {
    // Check if already in cart
    if (items.some((i) => i.fileId === item.fileId)) {
      return false;
    }

    try {
      // Call reserve API
      const response = await fetch(`/api/portfolio-files/${item.fileId}/reserve`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        const data = await response.json();
        toast({
          title: "Unable to add to cart",
          description: data.message || "This artwork may already be reserved",
          variant: "destructive",
        });
        return false;
      }

      // Add to cart if reservation successful
      setItems((prev) => [...prev, item]);
      
      toast({
        title: "Added to cart",
        description: `${item.title} has been added to your cart`,
      });
      
      return true;
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive",
      });
      return false;
    }
  };

  const removeFromCart = async (fileId: string): Promise<void> => {
    try {
      // Call unreserve API
      const response = await fetch(`/api/portfolio-files/${fileId}/reserve`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        console.error('Failed to unreserve artwork');
      }

      // Remove from cart regardless
      setItems((prev) => prev.filter((item) => item.fileId !== fileId));
    } catch (error) {
      console.error('Error removing from cart:', error);
      // Still remove from cart locally
      setItems((prev) => prev.filter((item) => item.fileId !== fileId));
    }
  };

  const clearCart = () => {
    setItems([]);
  };

  const isInCart = (fileId: string) => {
    return items.some((item) => item.fileId === fileId);
  };

  const totalItems = items.length;
  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
