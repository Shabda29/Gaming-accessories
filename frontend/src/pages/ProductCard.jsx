import { useState } from 'react';
import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductThumb from '../components/ProductThumb';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();
    const [added, setAdded] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showDetail, setShowDetail] = useState(false);

    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            toast.info('Please login to add items to cart');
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
        <>
        <div
        onClick={() => setShowDetail(true)}
        style={{
            background: '#ffffff',
            borderRadius: 16,
            overflow: 'hidden',
            border: `1px solid ${accentColor}30`,
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            cursor: 'pointer'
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
                    onClick={(e) => { e.stopPropagation(); handleAddToCart(); }}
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

        {/* Product Detail Modal */}
        {showDetail && (
            <div
                onClick={() => setShowDetail(false)}
                style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(10,5,25,0.6)',
                    backdropFilter: 'blur(4px)',
                    zIndex: 1000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px'
                }}
            >
                <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                        background: '#fff',
                        borderRadius: 20,
                        maxWidth: 780,
                        width: '100%',
                        maxHeight: '88vh',
                        overflowY: 'auto',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
                        position: 'relative'
                    }}
                >
                    <button
                        onClick={() => setShowDetail(false)}
                        style={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            border: 'none',
                            background: '#f5f0ff',
                            color: '#1a0533',
                            fontSize: 18,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 1
                        }}
                    >
                        ×
                    </button>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.15fr)',
                        gap: 0
                    }}>
                        {/* Image side */}
                        <div style={{
                            background: `${accentColor}12`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 130,
                            minHeight: 280,
                            borderRadius: '20px 0 0 20px',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <ProductThumb src={product.image_url} fallbackFontSize={130} />
                            {product.badge && (
                                <span style={{
                                    position: 'absolute',
                                    top: 16,
                                    left: 16,
                                    background: product.badge === 'Hot Deal' ? '#f97316' :
                                               product.badge === 'New' ? '#10b981' :
                                               product.badge === 'Best Seller' ? '#7c3aed' : '#6b7280',
                                    color: 'white',
                                    padding: '5px 14px',
                                    borderRadius: 20,
                                    fontSize: 11,
                                    fontWeight: 700,
                                    letterSpacing: 1,
                                    textTransform: 'uppercase'
                                }}>
                                    {product.badge}
                                </span>
                            )}
                        </div>

                        {/* Info side */}
                        <div style={{ padding: '32px 32px 32px 28px' }}>
                            <div style={{
                                fontSize: 11,
                                color: '#6b7280',
                                letterSpacing: 2,
                                fontWeight: 700,
                                textTransform: 'uppercase'
                            }}>
                                {product.brand}
                            </div>
                            <h2 style={{
                                fontSize: 24,
                                fontWeight: 800,
                                color: '#1a0533',
                                margin: '6px 0 10px'
                            }}>
                                {product.name}
                            </h2>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                                <span style={{ color: '#f59e0b', fontSize: 14 }}>
                                    {'★'.repeat(Math.round(product.rating || 0))}
                                    {'☆'.repeat(5 - Math.round(product.rating || 0))}
                                </span>
                                <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>
                                    {product.rating || '4.5'} ({product.reviews || 0} reviews)
                                </span>
                            </div>

                            {product.description && (
                                <p style={{
                                    color: '#374151',
                                    fontSize: 14,
                                    lineHeight: 1.7,
                                    marginBottom: 18,
                                    whiteSpace: 'pre-line'
                                }}>
                                    {product.description}
                                </p>
                            )}

                            {specs.length > 0 && (
                                <div style={{ marginBottom: 20 }}>
                                    <div style={{
                                        fontSize: 11,
                                        fontWeight: 700,
                                        color: '#6b7280',
                                        letterSpacing: 1,
                                        textTransform: 'uppercase',
                                        marginBottom: 8
                                    }}>
                                        Key Specs
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                        {specs.map((spec, i) => (
                                            <span key={i} style={{
                                                fontSize: 12,
                                                padding: '5px 12px',
                                                borderRadius: 14,
                                                background: `${accentColor}15`,
                                                color: accentColor,
                                                fontWeight: 700,
                                                border: `1px solid ${accentColor}30`
                                            }}>
                                                {spec}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                background: '#f5f0ff',
                                borderRadius: 12,
                                padding: '14px 18px',
                                marginBottom: 18
                            }}>
                                <div>
                                    <div style={{ fontSize: 22, fontWeight: 800, color: '#1a0533' }}>
                                        NPR {product.price.toLocaleString()}
                                    </div>
                                    {product.original_price && (
                                        <div style={{ fontSize: 13, color: '#6b7280', textDecoration: 'line-through' }}>
                                            NPR {product.original_price.toLocaleString()}
                                        </div>
                                    )}
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    {product.original_price && (
                                        <div style={{
                                            background: '#dcfce7',
                                            color: '#10b981',
                                            padding: '3px 10px',
                                            borderRadius: 12,
                                            fontSize: 12,
                                            fontWeight: 700,
                                            marginBottom: 4,
                                            display: 'inline-block'
                                        }}>
                                            {Math.round((1 - product.price / product.original_price) * 100)}% OFF
                                        </div>
                                    )}
                                    <div style={{
                                        fontSize: 12,
                                        fontWeight: 700,
                                        color: product.stock > 0 ? '#10b981' : '#ef4444'
                                    }}>
                                        {product.stock > 0 ? `✓ In Stock (${product.stock})` : '✕ Out of Stock'}
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => { handleAddToCart(); }}
                                disabled={loading || added || product.stock === 0}
                                style={{
                                    width: '100%',
                                    padding: '13px',
                                    background: added ? '#10b981' :
                                               loading ? '#999' : accentColor,
                                    border: 'none',
                                    borderRadius: 10,
                                    color: 'white',
                                    fontWeight: 700,
                                    cursor: (loading || added || product.stock === 0) ? 'default' : 'pointer',
                                    fontSize: 14,
                                    letterSpacing: 1,
                                    opacity: product.stock === 0 ? 0.5 : 1
                                }}
                            >
                                {loading ? 'Adding...' : added ? '✓ Added!' : product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                            </button>

                            {!isAuthenticated && (
                                <div style={{ color: '#6b7280', textAlign: 'center', marginTop: 8, fontSize: 11 }}>
                                    🔐 Login to add to cart
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )}
        </>
    );
};

export default ProductCard;