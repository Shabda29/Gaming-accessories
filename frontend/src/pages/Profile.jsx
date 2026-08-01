import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import ProductThumb from '../components/ProductThumb';

const T = {
    bg: "#f5f0ff",
    surface: "#ffffff",
    primary: "#7c3aed",
    accent: "#f97316",
    text: "#1a0533",
    muted: "#6b7280",
    border: "#e9d5ff",
};

const statusColors = {
    pending: { bg: '#fef3c7', color: '#92400e' },
    processing: { bg: '#dbeafe', color: '#1e40af' },
    shipped: { bg: '#d1fae5', color: '#065f46' },
    delivered: { bg: '#d1fae5', color: '#065f46' },
    cancelled: { bg: '#fee2e2', color: '#991b1b' }
};

const formatNPR = (n) => `NPR ${Number(n || 0).toLocaleString("en-IN")}`;

const statusDot = {
    pending: '#f59e0b',
    processing: '#3b82f6',
    shipped: '#10b981',
    delivered: '#10b981',
    cancelled: '#ef4444'
};

const statusIcon = {
    pending: '⏳',
    processing: '⚙️',
    shipped: '🚚',
    delivered: '✅',
    cancelled: '✕'
};

const relativeDate = (dateStr) => {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diffMs / 86400000);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? 's' : ''} ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const keyframes = `
@keyframes gg-pulse {
    0%, 100% { opacity: 0.5; }
    50% { opacity: 1; }
}
@keyframes gg-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
@keyframes gg-modal-in {
    from { opacity: 0; transform: translateY(12px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
}
`;

const SkeletonRow = () => (
    <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '16px 18px',
        borderRadius: 14,
        border: `1.5px solid ${T.border}`,
    }}>
        <div style={{ width: 4, alignSelf: 'stretch', borderRadius: 4, background: T.border, animation: 'gg-pulse 1.4s ease-in-out infinite' }} />
        <div style={{ width: 44, height: 44, minWidth: 44, borderRadius: 12, background: T.border, animation: 'gg-pulse 1.4s ease-in-out infinite' }} />
        <div style={{ flex: 1 }}>
            <div style={{ width: '35%', height: 14, borderRadius: 4, background: T.border, marginBottom: 8, animation: 'gg-pulse 1.4s ease-in-out infinite' }} />
            <div style={{ width: '55%', height: 11, borderRadius: 4, background: T.border, animation: 'gg-pulse 1.4s ease-in-out infinite' }} />
        </div>
        <div style={{ width: 70, height: 22, borderRadius: 20, background: T.border, animation: 'gg-pulse 1.4s ease-in-out infinite' }} />
        <div style={{ width: 80, height: 16, borderRadius: 4, background: T.border, animation: 'gg-pulse 1.4s ease-in-out infinite' }} />
    </div>
);

const Profile = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/orders/my-orders');
            setOrders(response.data || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching orders:', err);
            setError('Failed to load your orders');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const viewOrder = async (orderId) => {
        try {
            setDetailsLoading(true);
            const response = await api.get(`/orders/${orderId}`);
            setSelectedOrder(response.data);
        } catch (err) {
            console.error('Error fetching order details:', err);
            toast.error('Failed to load order details');
        } finally {
            setDetailsLoading(false);
        }
    };

    const initials = (user?.full_name || user?.username || '?')
        .split(' ')
        .map(w => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2.5rem' }}>
            <style>{keyframes}</style>
            {/* Profile Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                background: '#fff',
                border: `1.5px solid ${T.border}`,
                borderRadius: 20,
                padding: '2rem',
                marginBottom: 28,
                boxShadow: '0 4px 20px rgba(124,58,237,0.06)'
            }}>
                <div style={{
                    width: 72,
                    height: 72,
                    minWidth: 72,
                    borderRadius: '50%',
                    background: `linear-gradient(135deg,${T.primary},${T.accent})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontWeight: 900,
                    fontSize: 26,
                    letterSpacing: 1
                }}>
                    {initials}
                </div>
                <div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: T.text }}>
                        {user?.full_name || user?.username}
                    </div>
                    <div style={{ color: T.muted, fontSize: 14, marginTop: 2 }}>
                        {user?.email}
                    </div>
                    {user?.phone && (
                        <div style={{ color: T.muted, fontSize: 13, marginTop: 2 }}>
                            📞 {user.phone}
                        </div>
                    )}
                </div>
            </div>

            {/* Order History */}
            <div style={{
                background: '#fff',
                border: `1.5px solid ${T.border}`,
                borderRadius: 20,
                padding: '1.75rem 2rem',
                boxShadow: '0 4px 20px rgba(124,58,237,0.06)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                            width: 40,
                            height: 40,
                            minWidth: 40,
                            borderRadius: 12,
                            background: `linear-gradient(135deg,${T.primary},${T.accent})`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 18,
                            boxShadow: '0 4px 12px rgba(124,58,237,0.28)'
                        }}>
                            📋
                        </div>
                        <div>
                            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 900, color: T.text }}>
                                Order History
                            </h2>
                            <div style={{ fontSize: 12.5, color: T.muted, marginTop: 1 }}>
                                {loading ? 'Loading…' : `${orders.length} order${orders.length === 1 ? '' : 's'} placed`}
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={fetchOrders}
                        disabled={loading}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '8px 16px',
                            background: 'transparent',
                            color: T.primary,
                            border: `1.5px solid ${T.primary}`,
                            borderRadius: 10,
                            cursor: loading ? 'default' : 'pointer',
                            fontWeight: 700,
                            fontSize: 13,
                            opacity: loading ? 0.6 : 1,
                            transition: 'background 0.15s'
                        }}
                        onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#f5f0ff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                    >
                        <span style={{
                            display: 'inline-flex',
                            fontSize: 14,
                            animation: loading ? 'gg-spin 0.8s linear infinite' : 'none'
                        }}>↻</span>
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <SkeletonRow />
                        <SkeletonRow />
                        <SkeletonRow />
                    </div>
                ) : error ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '2.5rem 0',
                        color: '#991b1b',
                        background: '#fef2f2',
                        borderRadius: 14,
                        border: '1.5px solid #fecaca'
                    }}>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>⚠️</div>
                        {error}
                    </div>
                ) : orders.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '3.5rem 1rem',
                        color: T.muted,
                        background: T.bg,
                        borderRadius: 16,
                        border: `1.5px dashed ${T.border}`
                    }}>
                        <div style={{
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            background: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 28,
                            margin: '0 auto 14px',
                            boxShadow: '0 4px 14px rgba(124,58,237,0.12)'
                        }}>
                            🛍️
                        </div>
                        <div style={{ fontWeight: 800, color: T.text, fontSize: 15, marginBottom: 4 }}>
                            No orders yet
                        </div>
                        <div style={{ fontSize: 13.5 }}>
                            Everything you order will show up here.
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {orders.map(order => (
                            <div
                                key={order.id}
                                onClick={() => viewOrder(order.id)}
                                style={{
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    flexWrap: 'wrap',
                                    gap: 14,
                                    padding: '16px 18px 16px 24px',
                                    borderRadius: 14,
                                    border: `1.5px solid ${T.border}`,
                                    cursor: 'pointer',
                                    overflow: 'hidden',
                                    transition: 'transform 0.15s, box-shadow 0.15s, border-color 0.15s'
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.borderColor = T.primary;
                                    e.currentTarget.style.boxShadow = '0 10px 24px rgba(124,58,237,0.14)';
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                    const chev = e.currentTarget.querySelector('.gg-chev');
                                    if (chev) chev.style.transform = 'translateX(4px)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.borderColor = T.border;
                                    e.currentTarget.style.boxShadow = 'none';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    const chev = e.currentTarget.querySelector('.gg-chev');
                                    if (chev) chev.style.transform = 'translateX(0)';
                                }}
                            >
                                <span style={{
                                    position: 'absolute',
                                    left: 0,
                                    top: 0,
                                    bottom: 0,
                                    width: 5,
                                    background: statusDot[order.status] || '#9ca3af'
                                }} />

                                <div style={{
                                    width: 44,
                                    height: 44,
                                    minWidth: 44,
                                    borderRadius: 12,
                                    background: statusColors[order.status]?.bg || '#e5e7eb',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 19
                                }}>
                                    {statusIcon[order.status] || '📦'}
                                </div>

                                <div style={{ minWidth: 140 }}>
                                    <div style={{ fontWeight: 800, color: T.text, fontSize: 14.5, fontFamily: "'Courier New', monospace", letterSpacing: 0.3 }}>
                                        Order #{order.id}
                                    </div>
                                    <div style={{ fontSize: 12.5, color: T.muted, marginTop: 3 }}>
                                        {relativeDate(order.created_at)}
                                    </div>
                                </div>

                                <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '5px 14px',
                                    borderRadius: 20,
                                    fontSize: 11.5,
                                    fontWeight: 800,
                                    letterSpacing: 0.4,
                                    background: statusColors[order.status]?.bg || '#e5e7eb',
                                    color: statusColors[order.status]?.color || '#6b7280'
                                }}>
                                    <span style={{
                                        width: 6,
                                        height: 6,
                                        borderRadius: '50%',
                                        background: statusDot[order.status] || '#6b7280'
                                    }} />
                                    {order.status?.toUpperCase()}
                                </span>

                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto' }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontWeight: 800, color: T.primary, fontSize: 16 }}>
                                            {formatNPR(order.total_amount)}
                                        </div>
                                        <div style={{ fontSize: 11.5, color: T.muted, marginTop: 1 }}>
                                            Click to view details
                                        </div>
                                    </div>
                                    <span className="gg-chev" style={{
                                        display: 'inline-flex',
                                        color: T.primary,
                                        fontSize: 18,
                                        fontWeight: 900,
                                        transition: 'transform 0.15s'
                                    }}>
                                        →
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Order Details Modal */}
            {(selectedOrder || detailsLoading) && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(4px)'
                }} onClick={() => setSelectedOrder(null)}>
                    <div style={{
                        background: '#fff',
                        borderRadius: 18,
                        padding: '30px',
                        maxWidth: '640px',
                        width: '90%',
                        maxHeight: '85vh',
                        overflowY: 'auto',
                        boxShadow: '0 20px 60px rgba(26,5,51,0.28)',
                        animation: 'gg-modal-in 0.2s ease-out'
                    }} onClick={e => e.stopPropagation()}>
                        {detailsLoading || !selectedOrder ? (
                            <div style={{ textAlign: 'center', padding: '3rem 0', color: T.muted }}>
                                <div style={{
                                    width: 32,
                                    height: 32,
                                    margin: '0 auto 14px',
                                    borderRadius: '50%',
                                    border: `3px solid ${T.border}`,
                                    borderTopColor: T.primary,
                                    animation: 'gg-spin 0.7s linear infinite'
                                }} />
                                Loading order details...
                            </div>
                        ) : (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                    <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: T.text }}>
                                        Order #{selectedOrder.order.id}
                                    </h3>
                                    <button
                                        onClick={() => setSelectedOrder(null)}
                                        aria-label="Close"
                                        style={{
                                            width: 32,
                                            height: 32,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            background: T.bg,
                                            border: 'none',
                                            borderRadius: '50%',
                                            fontSize: 18,
                                            cursor: 'pointer',
                                            color: T.muted,
                                            transition: 'background 0.15s, color 0.15s'
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#991b1b'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = T.bg; e.currentTarget.style.color = T.muted; }}
                                    >
                                        ×
                                    </button>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: 16,
                                    padding: '14px 16px',
                                    background: T.bg,
                                    borderRadius: 8
                                }}>
                                    <div>
                                        <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, letterSpacing: 1 }}>STATUS</div>
                                        <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 6,
                                            padding: '4px 12px',
                                            borderRadius: 20,
                                            fontSize: 12,
                                            fontWeight: 700,
                                            background: statusColors[selectedOrder.order.status]?.bg || '#e5e7eb',
                                            color: statusColors[selectedOrder.order.status]?.color || '#6b7280'
                                        }}>
                                            <span>{statusIcon[selectedOrder.order.status] || '📦'}</span>
                                            {selectedOrder.order.status?.toUpperCase()}
                                        </span>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, letterSpacing: 1 }}>PLACED ON</div>
                                        <div style={{ color: T.text, fontWeight: 700 }}>
                                            {new Date(selectedOrder.order.created_at).toLocaleString()}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginBottom: 16 }}>
                                    <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>
                                        Shipping Address
                                    </div>
                                    <div style={{ padding: '12px', background: T.bg, borderRadius: 8, color: T.text }}>
                                        {selectedOrder.order.customer_address}
                                    </div>
                                </div>

                                <div>
                                    <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>
                                        Items
                                    </div>
                                    <div style={{ border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
                                        {selectedOrder.items.map(item => (
                                            <div key={item.id} style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 12,
                                                padding: '10px 14px',
                                                borderBottom: `1px solid ${T.border}`
                                            }}>
                                                <div style={{
                                                    width: 42,
                                                    height: 42,
                                                    minWidth: 42,
                                                    borderRadius: 8,
                                                    background: T.bg,
                                                    overflow: 'hidden',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}>
                                                    <ProductThumb src={item.image_url} fallbackFontSize={22} />
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: 700, color: T.text, fontSize: 14 }}>{item.name}</div>
                                                    <span style={{
                                                        display: 'inline-block',
                                                        marginTop: 3,
                                                        padding: '1px 8px',
                                                        borderRadius: 10,
                                                        fontSize: 11,
                                                        fontWeight: 700,
                                                        color: T.primary,
                                                        background: T.bg
                                                    }}>
                                                        Qty {item.quantity}
                                                    </span>
                                                </div>
                                                <div style={{ fontWeight: 700, color: T.primary }}>
                                                    {formatNPR(item.price * item.quantity)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        padding: '12px 14px',
                                        marginTop: 4,
                                        fontWeight: 900,
                                        color: T.text
                                    }}>
                                        <span>Total</span>
                                        <span style={{ color: T.primary }}>{formatNPR(selectedOrder.order.total_amount)}</span>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
