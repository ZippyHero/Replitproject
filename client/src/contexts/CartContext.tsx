import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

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
  clearCart: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
  isInCart: (fileId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  // Get user-specific localStorage key
  const getCartKey = () => {
    return user ? `artconnect-cart-${user.id}` : 'artconnect-cart-guest';
  };

  // Load cart from localStorage when user changes
  useEffect(() => {
    const cartKey = getCartKey();
    const savedCart = localStorage.getItem(cartKey);
    setItems(savedCart ? JSON.parse(savedCart) : []);
    
    // Clean up old shared cart key on first load
    if (localStorage.getItem('artconnect-cart')) {
      localStorage.removeItem('artconnect-cart');
    }
  }, [user?.id]);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    const cartKey = getCartKey();
    localStorage.setItem(cartKey, JSON.stringify(items));
  }, [items, user?.id]);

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
        if (response.status === 401) {
          toast({
            title: "Sign in required",
            description: "Please sign-up/sign-in to purchase art",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Unable to add to cart",
            description: data.message || "This artwork may already be reserved",
            variant: "destructive",
          });
        }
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
        toast({
          title: "Error",
          description: "Failed to remove item from cart",
          variant: "destructive",
        });
        return; // Don't remove locally if backend fails
      }

      // Remove from cart only after successful unreserve
      setItems((prev) => prev.filter((item) => item.fileId !== fileId));
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove item from cart",
        variant: "destructive",
      });
    }
  };

  const clearCart = async () => {
    if (items.length === 0) {
      return; // Nothing to clear
    }

    try {
      // Unreserve all items before clearing
      const unreserveResults = await Promise.allSettled(
        items.map(async (item) => {
          try {
            const response = await fetch(`/api/portfolio-files/${item.fileId}/reserve`, {
              method: 'DELETE',
              credentials: 'include',
            });

            if (!response.ok) {
              throw new Error(`Failed to unreserve ${item.title}`);
            }
            return { success: true, item };
          } catch (error) {
            return { success: false, item, error };
          }
        })
      );

      // Separate successes and failures
      const failedItems: CartItem[] = [];
      const succeededCount = unreserveResults.filter((result) => {
        if (result.status === 'rejected' || !result.value.success) {
          // Keep track of items that failed to unreserve
          if (result.status === 'fulfilled' && result.value.item) {
            failedItems.push(result.value.item);
          }
          return false;
        }
        return true;
      }).length;

      if (failedItems.length > 0) {
        // Keep only the failed items in cart
        setItems(failedItems);
        
        const itemNames = failedItems.map(item => item.title).join(', ');
        toast({
          title: "Partial clear",
          description: `Failed to unreserve: ${itemNames}. These items remain in your cart.`,
          variant: "destructive",
        });
      } else {
        // Clear local cart when all unreserve operations succeed
        setItems([]);
        
        toast({
          title: "Cart cleared",
          description: "All items have been removed from your cart",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear cart. Please try again.",
        variant: "destructive",
      });
    }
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
