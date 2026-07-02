import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const { user, isAuthenticated } = useAuth();
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchCart = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/cart');
            setCart(response.data);
            setError(null);
        } catch (error) {
            console.error('Error fetching cart:', error);
            setError('Failed to load cart');
        } finally {
            setLoading(false);
        }
    }, []);

    // Load cart from server
    useEffect(() => {
        if (isAuthenticated && user) {
            fetchCart();
        } else {
            setCart([]);
        }
    }, [isAuthenticated, user, fetchCart]);

    const addToCart = async (productId, quantity = 1) => {
        if (!isAuthenticated) {
            return { success: false, error: 'Please login to add items to cart' };
        }

        try {
            setLoading(true);
            const response = await api.post('/cart/add', { product_id: productId, quantity });
            if (response.data.success) {
                setCart(response.data.cart);
                return { success: true };
            }
        } catch (error) {
            const message = error.response?.data?.error || 'Failed to add to cart';
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const updateQuantity = async (productId, quantity) => {
        if (quantity < 1) {
            return removeFromCart(productId);
        }

        try {
            setLoading(true);
            const response = await api.put(`/cart/update/${productId}`, { quantity });
            if (response.data.success) {
                setCart(response.data.cart);
                return { success: true };
            }
        } catch (error) {
            const message = error.response?.data?.error || 'Failed to update cart';
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const removeFromCart = async (productId) => {
        try {
            setLoading(true);
            const response = await api.delete(`/cart/remove/${productId}`);
            if (response.data.success) {
                setCart(response.data.cart);
                return { success: true };
            }
        } catch (error) {
            const message = error.response?.data?.error || 'Failed to remove from cart';
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const clearCart = async () => {
        try {
            setLoading(true);
            const response = await api.delete('/cart/clear');
            if (response.data.success) {
                setCart([]);
                return { success: true };
            }
        } catch (error) {
            const message = error.response?.data?.error || 'Failed to clear cart';
            setError(message);
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const getCartCount = () => {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    };

    const getCartTotal = () => {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    };

    const value = {
        cart,
        loading,
        error,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getCartCount,
        getCartTotal,
        fetchCart
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};