import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductThumb from '../components/ProductThumb';

const ProductCard = ({ product, onToggleWishlist, isWishlisted }) => {
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();
    const [added, setAdded] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            alert('Please login to add items to cart');
            return;
        }

        setLoading(true);
        const result = await addToCart(product.id);
        if (result.success) {
            setAdded(true);
            setTimeout(() => setAdded(false), 2000);
        }
        setLoading(false);
    };

    const specs = product.specs ? (typeof product.specs === 'string' ? JSON.parse(product.specs) : product.specs) : [];
    const accentColor = product.accent_color || '#7c3aed';

    return (
        <div style={{
            background: '#ffffff',
            borderRadius: 16,
            overflow: 'hidden',
            border: `1px solid ${accentColor}30`,
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
        }}
        onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-8px)';
            e.currentTarget.style.boxShadow = `0 12px 40px ${accentColor}30`;
            e.currentTarget.style.borderColor = accentColor;
        }}
        onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
            e.currentTarget.style.borderColor = `${accentColor}30`;
        }}>
            {/* Image Section */}
            <div style={{
                height: 180,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 64,
                background: `${accentColor}10`,
                position: 'relative',
                borderBottom: `1px solid ${accentColor}20`,
                overflow: 'hidden'
            }}>
                <ProductThumb src={product.image_url} fallbackFontSize={64} />
                
                {/* Wishlist Button */}
                <button
                    onClick={() => onToggleWishlist(product.id)}
                    style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        background: 'rgba(255,255,255,0.9)',
                        border: 'none',
                        borderRadius: 8,
                        width: 36,
                        height: 36,
                        cursor: 'pointer',
                        fontSize: 18,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                    {isWishlisted ? '❤️' : '🤍'}
                </button>
                
                {/* Badge */}
                {product.badge && (
                    <span style={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        background: product.badge === 'Hot Deal' ? '#f97316' : 
                                   product.badge === 'New' ? '#10b981' :
                                   product.badge === 'Best Seller' ? '#7c3aed' : '#6b7280',
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: 20,
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: 1,
                        textTransform: 'uppercase'
                    }}>
                        {product.badge}
                    </span>
                )}
            </div>

            {/* Content Section */}
            <div style={{ 
                padding: '16px', 
                flex: 1,
                display: 'flex',
                flexDirection: 'column'
            }}>
                {/* Brand */}
                <div style={{ 
                    fontSize: 10, 
                    color: '#6b7280', 
                    letterSpacing: 2, 
                    fontWeight: 700,
                    textTransform: 'uppercase'
                }}>
                    {product.brand}
                </div>
                
                {/* Name */}
                <div style={{ 
                    fontWeight: 700, 
                    fontSize: 16, 
                    color: '#1a0533', 
                    marginTop: 4,
                    marginBottom: 8
                }}>
                    {product.name}
                </div>
                
                {/* Specs */}
                <div style={{ 
                    display: 'flex', 
                    gap: 4, 
                    flexWrap: 'wrap', 
                    marginBottom: 12
                }}>
                    {specs.slice(0, 3).map((spec, index) => (
                        <span key={index} style={{
                            fontSize: 9,
                            padding: '2px 8px',
                            borderRadius: 12,
                            background: `${accentColor}15`,
                            color: accentColor,
                            fontWeight: 700,
                            border: `1px solid ${accentColor}30`
                        }}>
                            {spec}
                        </span>
                    ))}
                </div>

                {/* Price */}
                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    marginTop: 'auto'
                }}>
                    <div>
                        <div style={{ 
                            fontSize: 18, 
                            fontWeight: 800, 
                            color: '#1a0533'
                        }}>
                            NPR {product.price.toLocaleString()}
                        </div>
                        {product.original_price && (
                            <div style={{ 
                                fontSize: 12, 
                                color: '#6b7280', 
                                textDecoration: 'line-through' 
                            }}>
                                NPR {product.original_price.toLocaleString()}
                            </div>
                        )}
                    </div>
                    {product.original_price && (
                        <span style={{
                            background: '#dcfce7',
                            color: '#10b981',
                            padding: '2px 8px',
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 700
                        }}>
                            {Math.round((1 - product.price / product.original_price) * 100)}% OFF
                        </span>
                    )}
                </div>

                {/* Add to Cart Button */}
                <button
                    onClick={handleAddToCart}
                    disabled={loading || added}
                    style={{
                        width: '100%',
                        marginTop: 12,
                        padding: '10px',
                        background: added ? '#10b981' : 
                                   loading ? '#999' : accentColor,
                        border: 'none',
                        borderRadius: 8,
                        color: 'white',
                        fontWeight: 700,
                        cursor: loading || added ? 'default' : 'pointer',
                        fontSize: 13,
                        letterSpacing: 1,
                        transition: 'all 0.2s',
                        opacity: loading ? 0.7 : 1
                    }}
                    onMouseEnter={e => {
                        if (!loading && !added) {
                            e.currentTarget.style.opacity = '0.85';
                            e.currentTarget.style.transform = 'scale(1.02)';
                        }
                    }}
                    onMouseLeave={e => {
                        if (!loading && !added) {
                            e.currentTarget.style.opacity = '1';
                            e.currentTarget.style.transform = 'scale(1)';
                        }
                    }}
                >
                    {loading ? 'Adding...' : added ? '✓ Added!' : 'Add to Cart'}
                </button>

                {!isAuthenticated && (
                    <div style={{ 
                        color: '#6b7280', 
                        textAlign: 'center',
                        marginTop: 6,
                        fontSize: 10
                    }}>
                        🔐 Login to add to cart
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductCard;