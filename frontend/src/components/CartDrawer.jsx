import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import ProductThumb from './ProductThumb';

const CartDrawer = ({ open, onClose }) => {
    const { cart, loading, removeFromCart, updateQuantity, clearCart, getCartTotal } = useCart();
    const { isAuthenticated, user } = useAuth();
    const [checkout, setCheckout] = useState(false);
    const [formData, setFormData] = useState({
        shipping_address: '',
        phone: ''
    });
    const [orderStatus, setOrderStatus] = useState(null);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cod');

    const total = getCartTotal();
    const shipping = total >= 5000 ? 0 : 250;
    const grandTotal = total + shipping;
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const formatNPR = (n) => `NPR ${n.toLocaleString("en-IN")}`;

    const handleCheckout = async () => {
        if (!isAuthenticated) {
            onClose();
            return;
        }

        if (!formData.shipping_address) {
            setOrderStatus({
                success: false,
                message: 'Please enter your shipping address'
            });
            return;
        }

        setPlacingOrder(true);

        if (paymentMethod === 'khalti') {
            try {
                const response = await api.post('/payment/khalti/initiate', {
                    shipping_address: formData.shipping_address,
                    phone: formData.phone
                });

                if (response.data.success && response.data.payment_url) {
                    // The cart is already cleared server-side once the order is created.
                    // Redirect the browser to Khalti to complete payment.
                    window.location.href = response.data.payment_url;
                    return;
                }

                setOrderStatus({
                    success: false,
                    message: 'Failed to start Khalti payment. Please try again.'
                });
                setPlacingOrder(false);
            } catch (error) {
                setOrderStatus({
                    success: false,
                    message: error.response?.data?.error || 'Failed to start Khalti payment. Please try again.'
                });
                setPlacingOrder(false);
            }
            return;
        }

        try {
            const response = await api.post('/orders/checkout', {
                shipping_address: formData.shipping_address,
                phone: formData.phone
            });

            if (response.data.success) {
                setOrderStatus({
                    success: true,
                    message: `Order placed successfully! Order #${response.data.order_id}`
                });
                
                await clearCart();
                
                setTimeout(() => {
                    onClose();
                    setCheckout(false);
                    setOrderStatus(null);
                    setFormData({
                        shipping_address: user?.address || '',
                        phone: user?.phone || ''
                    });
                    setPlacingOrder(false);
                }, 3000);
            }
        } catch (error) {
            setOrderStatus({
                success: false,
                message: error.response?.data?.error || 'Failed to place order. Please try again.'
            });
            setPlacingOrder(false);
        }
    };

    if (!open) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            right: 0,
            bottom: 0,
            width: '400px',
            maxWidth: '100vw',
            background: '#0a0a1a',
            zIndex: 1000,
            boxShadow: '-4px 0 20px rgba(0,0,0,0.5)',
            display: 'flex',
            flexDirection: 'column',
            animation: 'slideIn 0.3s ease-out'
        }}>
            <style>{`
                @keyframes slideIn {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }
            `}</style>

            {/* Backdrop */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0,0,0,0.5)',
                zIndex: -1
            }} onClick={onClose} />

            {/* Header */}
            <div style={{
                padding: '20px 24px',
                borderBottom: '1px solid #333',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'linear-gradient(135deg, #7c3aed08, #06b6d406)'
            }}>
                <h2 style={{ color: 'white', margin: 0, fontSize: '18px' }}>
                    Shopping Cart ({itemCount})
                </h2>
                <button
                    onClick={onClose}
                    style={{
                        background: 'none',
                        border: '1px solid #333',
                        borderRadius: 8,
                        width: 36,
                        height: 36,
                        color: '#8888aa',
                        cursor: 'pointer',
                        fontSize: 20,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    ×
                </button>
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
                {orderStatus && (
                    <div style={{
                        padding: '10px 14px',
                        borderRadius: 8,
                        marginBottom: 16,
                        background: orderStatus.success ? '#dcfce7' : '#fee2e2',
                        color: orderStatus.success ? '#166534' : '#991b1b',
                        border: `1px solid ${orderStatus.success ? '#86efac' : '#fecaca'}`
                    }}>
                        {orderStatus.message}
                    </div>
                )}

                {!isAuthenticated && (
                    <div style={{
                        padding: '10px 14px',
                        borderRadius: 8,
                        marginBottom: 16,
                        background: '#fef3c7',
                        color: '#92400e',
                        border: '1px solid #fcd34d'
                    }}>
                        ⚠️ Please login to add items to cart and checkout
                    </div>
                )}

                {loading ? (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '200px'
                    }}>
                        <div style={{ color: '#00ff88' }}>Loading...</div>
                    </div>
                ) : cart.length === 0 ? (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '300px'
                    }}>
                        <div style={{ fontSize: 64 }}>🛒</div>
                        <div style={{ color: '#8888aa', marginTop: 16, fontSize: 16 }}>
                            Your cart is empty
                        </div>
                        <div style={{ color: '#666', fontSize: 14, marginTop: 8 }}>
                            Add some gear to get started!
                        </div>
                    </div>
                ) : !checkout ? (
                    // Cart Items View
                    <>
                        {cart.map((item) => (
                            <div key={item.product_id} style={{
                                display: 'flex',
                                gap: 14,
                                padding: '12px 0',
                                borderBottom: '1px solid #222',
                                alignItems: 'center'
                            }}>
                                <div style={{
                                    width: 50,
                                    height: 50,
                                    borderRadius: 8,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 30,
                                    background: `${item.accent_color || '#7c3aed'}20`,
                                    flexShrink: 0,
                                    overflow: 'hidden'
                                }}>
                                    <ProductThumb src={item.image_url} fallbackFontSize={30} imgStyle={{ borderRadius: 8 }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{
                                        fontSize: 10,
                                        color: '#8888aa',
                                        letterSpacing: 2,
                                        fontWeight: 700
                                    }}>
                                        {item.brand}
                                    </div>
                                    <div style={{
                                        fontWeight: 600,
                                        fontSize: 14,
                                        color: 'white'
                                    }}>
                                        {item.name}
                                    </div>
                                    <div style={{
                                        fontWeight: 700,
                                        fontSize: 14,
                                        color: '#00ff88'
                                    }}>
                                        {formatNPR(item.price)}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <button
                                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                                        style={{
                                            width: 26,
                                            height: 26,
                                            borderRadius: 6,
                                            border: '1px solid #333',
                                            background: 'transparent',
                                            color: 'white',
                                            cursor: 'pointer',
                                            fontWeight: 700,
                                            fontSize: 14,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        −
                                    </button>
                                    <span style={{ color: 'white', minWidth: 24, textAlign: 'center' }}>
                                        {item.quantity}
                                    </span>
                                    <button
                                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                                        style={{
                                            width: 26,
                                            height: 26,
                                            borderRadius: 6,
                                            border: '1px solid #333',
                                            background: 'transparent',
                                            color: 'white',
                                            cursor: 'pointer',
                                            fontWeight: 700,
                                            fontSize: 14,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        +
                                    </button>
                                    <button
                                        onClick={() => removeFromCart(item.product_id)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#ff4444',
                                            cursor: 'pointer',
                                            fontSize: 16
                                        }}
                                    >
                                        🗑
                                    </button>
                                </div>
                            </div>
                        ))}
                    </>
                ) : (
                    // Checkout Form
                    <div>
                        <h3 style={{ color: 'white', marginBottom: 16 }}>Checkout</h3>

                        <div style={{ marginBottom: 12 }}>
                            <label style={{
                                display: 'block',
                                fontSize: 11,
                                fontWeight: 700,
                                color: '#8888aa',
                                letterSpacing: 2,
                                marginBottom: 4
                            }}>
                                SHIPPING ADDRESS *
                            </label>
                            <textarea
                                placeholder="Enter your shipping address"
                                value={formData.shipping_address}
                                onChange={(e) => setFormData({ ...formData, shipping_address: e.target.value })}
                                rows="2"
                                disabled={placingOrder}
                                style={{
                                    width: '100%',
                                    padding: '10px 14px',
                                    border: '1px solid #333',
                                    borderRadius: 8,
                                    background: placingOrder ? '#1a1a2e' : 'transparent',
                                    color: 'white',
                                    fontSize: 14,
                                    fontFamily: 'inherit',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                    resize: 'vertical'
                                }}
                                onFocus={e => e.target.style.borderColor = '#00ff88'}
                                onBlur={e => e.target.style.borderColor = '#333'}
                            />
                        </div>

                        <div style={{ marginBottom: 12 }}>
                            <label style={{
                                display: 'block',
                                fontSize: 11,
                                fontWeight: 700,
                                color: '#8888aa',
                                letterSpacing: 2,
                                marginBottom: 4
                            }}>
                                PHONE NUMBER
                            </label>
                            <input
                                type="tel"
                                placeholder="Enter your phone number"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                disabled={placingOrder}
                                style={{
                                    width: '100%',
                                    padding: '10px 14px',
                                    border: '1px solid #333',
                                    borderRadius: 8,
                                    background: placingOrder ? '#1a1a2e' : 'transparent',
                                    color: 'white',
                                    fontSize: 14,
                                    fontFamily: 'inherit',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                }}
                                onFocus={e => e.target.style.borderColor = '#00ff88'}
                                onBlur={e => e.target.style.borderColor = '#333'}
                            />
                        </div>

                        <div style={{ marginBottom: 16 }}>
                            <label style={{
                                display: 'block',
                                fontSize: 11,
                                fontWeight: 700,
                                color: '#8888aa',
                                letterSpacing: 2,
                                marginBottom: 8
                            }}>
                                PAYMENT METHOD
                            </label>
                            <div style={{ display: 'flex', gap: 10 }}>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('cod')}
                                    disabled={placingOrder}
                                    style={{
                                        flex: 1,
                                        padding: '10px 12px',
                                        borderRadius: 8,
                                        border: paymentMethod === 'cod' ? '1.5px solid #00ff88' : '1px solid #333',
                                        background: paymentMethod === 'cod' ? '#00ff8815' : 'transparent',
                                        color: paymentMethod === 'cod' ? '#00ff88' : '#8888aa',
                                        cursor: placingOrder ? 'not-allowed' : 'pointer',
                                        fontWeight: 700,
                                        fontSize: 12,
                                        fontFamily: 'inherit'
                                    }}
                                >
                                    💵 Cash on Delivery
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('khalti')}
                                    disabled={placingOrder}
                                    style={{
                                        flex: 1,
                                        padding: '10px 12px',
                                        borderRadius: 8,
                                        border: paymentMethod === 'khalti' ? '1.5px solid #5C2D91' : '1px solid #333',
                                        background: paymentMethod === 'khalti' ? '#5C2D9120' : 'transparent',
                                        color: paymentMethod === 'khalti' ? '#a78bfa' : '#8888aa',
                                        cursor: placingOrder ? 'not-allowed' : 'pointer',
                                        fontWeight: 700,
                                        fontSize: 12,
                                        fontFamily: 'inherit'
                                    }}
                                >
                                    🅺 Pay with Khalti
                                </button>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div style={{
                            background: '#1a1a2e',
                            padding: '12px 16px',
                            borderRadius: 8,
                            marginBottom: 16
                        }}>
                            <div style={{ color: '#8888aa', fontSize: 12, marginBottom: 8 }}>
                                Order Summary
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'white' }}>
                                <span>Items ({itemCount})</span>
                                <span>{formatNPR(total)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'white' }}>
                                <span>Shipping</span>
                                <span style={{ color: shipping === 0 ? '#00ff88' : 'white' }}>
                                    {shipping === 0 ? 'FREE' : formatNPR(shipping)}
                                </span>
                            </div>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                paddingTop: 8,
                                marginTop: 8,
                                borderTop: '1px solid #333'
                            }}>
                                <span style={{ fontWeight: 700, color: 'white' }}>Total</span>
                                <span style={{ fontWeight: 700, color: '#00ff88' }}>
                                    {formatNPR(grandTotal)}
                                </span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: 10 }}>
                            <button
                                onClick={() => {
                                    setCheckout(false);
                                    setOrderStatus(null);
                                }}
                                disabled={placingOrder}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: 8,
                                    border: '1px solid #333',
                                    background: 'transparent',
                                    color: '#8888aa',
                                    cursor: placingOrder ? 'not-allowed' : 'pointer',
                                    fontWeight: 700,
                                    fontSize: 13,
                                    fontFamily: 'inherit'
                                }}
                            >
                                Back
                            </button>
                            <button
                                onClick={handleCheckout}
                                disabled={placingOrder || !formData.shipping_address}
                                style={{
                                    flex: 2,
                                    padding: '12px',
                                    borderRadius: 8,
                                    border: 'none',
                                    background: placingOrder || !formData.shipping_address 
                                        ? '#555' 
                                        : 'linear-gradient(135deg, #00ff88, #00cc6a)',
                                    color: '#0a0a1a',
                                    cursor: placingOrder || !formData.shipping_address 
                                        ? 'not-allowed' 
                                        : 'pointer',
                                    fontWeight: 700,
                                    fontSize: 13,
                                    fontFamily: 'inherit',
                                    opacity: placingOrder || !formData.shipping_address ? 0.5 : 1
                                }}
                            >
                                {placingOrder
                                    ? (paymentMethod === 'khalti' ? 'Redirecting to Khalti...' : 'Placing Order...')
                                    : (paymentMethod === 'khalti' ? 'Pay with Khalti →' : 'Place Order ✓')}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            {cart.length > 0 && !checkout && (
                <div style={{
                    padding: '16px 24px',
                    borderTop: '1px solid #333',
                    background: '#0a0a1a'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ color: '#8888aa' }}>Subtotal</span>
                        <span style={{ color: 'white', fontWeight: 700 }}>{formatNPR(total)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span style={{ color: '#8888aa' }}>Shipping</span>
                        <span style={{ 
                            color: shipping === 0 ? '#00ff88' : 'white',
                            fontWeight: 700 
                        }}>
                            {shipping === 0 ? 'FREE' : formatNPR(shipping)}
                        </span>
                    </div>
                    {shipping > 0 && (
                        <div style={{
                            background: '#00ff8820',
                            padding: '8px 12px',
                            borderRadius: 8,
                            marginBottom: 12,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8
                        }}>
                            <span style={{ fontSize: 12, color: '#00ff88' }}>
                                🚚 Add {formatNPR(5000 - total)} more for FREE shipping!
                            </span>
                        </div>
                    )}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        paddingTop: 12,
                        borderTop: '1px solid #333',
                        marginBottom: 12
                    }}>
                        <span style={{ fontWeight: 700, color: 'white', fontSize: 16 }}>Total</span>
                        <span style={{ fontWeight: 700, color: '#00ff88', fontSize: 16 }}>
                            {formatNPR(grandTotal)}
                        </span>
                    </div>

                    <button
                        onClick={() => {
                            if (!isAuthenticated) {
                                onClose();
                                return;
                            }
                            setFormData(prev => ({
                                shipping_address: prev.shipping_address || user?.address || '',
                                phone: prev.phone || user?.phone || ''
                            }));
                            setCheckout(true);
                        }}
                        disabled={!isAuthenticated}
                        style={{
                            width: '100%',
                            padding: '14px',
                            borderRadius: 10,
                            border: 'none',
                            background: isAuthenticated 
                                ? 'linear-gradient(135deg, #00ff88, #00cc6a)' 
                                : '#555',
                            color: isAuthenticated ? '#0a0a1a' : '#8888aa',
                            fontWeight: 700,
                            fontSize: 14,
                            letterSpacing: 2,
                            cursor: isAuthenticated ? 'pointer' : 'not-allowed',
                            fontFamily: 'inherit',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => {
                            if (isAuthenticated) {
                                e.currentTarget.style.transform = 'scale(1.02)';
                            }
                        }}
                        onMouseLeave={e => {
                            if (isAuthenticated) {
                                e.currentTarget.style.transform = 'scale(1)';
                            }
                        }}
                    >
                        {isAuthenticated ? 'Proceed to Checkout →' : '🔐 Login to Checkout'}
                    </button>
                    {!isAuthenticated && (
                        <div style={{
                            color: '#8888aa',
                            textAlign: 'center',
                            marginTop: 8,
                            fontSize: 11
                        }}>
                            Please login to complete your purchase
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CartDrawer;