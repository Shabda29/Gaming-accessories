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
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: T.text }}>
                        📋 Order History
                    </h2>
                    <button
                        onClick={fetchOrders}
                        style={{
                            padding: '8px 16px',
                            background: 'transparent',
                            color: T.primary,
                            border: `1.5px solid ${T.primary}`,
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 700,
                            fontSize: 13
                        }}
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem 0', color: T.muted }}>
                        Loading your orders...
                    </div>
                ) : error ? (
                    <div style={{ textAlign: 'center', padding: '2rem 0', color: '#991b1b' }}>
                        {error}
                    </div>
                ) : orders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem 0', color: T.muted }}>
                        <div style={{ fontSize: 48, marginBottom: 10 }}>🛍️</div>
                        You haven't placed any orders yet.
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {orders.map(order => (
                            <div
                                key={order.id}
                                onClick={() => viewOrder(order.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    flexWrap: 'wrap',
                                    gap: 10,
                                    padding: '14px 16px',
                                    borderRadius: 12,
                                    border: `1.5px solid ${T.border}`,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = T.primary; e.currentTarget.style.background = '#faf7ff'; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = 'transparent'; }}
                            >
                                <div>
                                    <div style={{ fontWeight: 800, color: T.text, fontSize: 14 }}>
                                        Order #{order.id}
                                    </div>
                                    <div style={{ fontSize: 12.5, color: T.muted, marginTop: 2 }}>
                                        {new Date(order.created_at).toLocaleDateString('en-US', {
                                            year: 'numeric', month: 'short', day: 'numeric'
                                        })}
                                    </div>
                                </div>
                                <div style={{ fontWeight: 800, color: T.primary, fontSize: 15 }}>
                                    {formatNPR(order.total_amount)}
                                </div>
                                <span style={{
                                    padding: '5px 14px',
                                    borderRadius: 20,
                                    fontSize: 12,
                                    fontWeight: 700,
                                    background: statusColors[order.status]?.bg || '#e5e7eb',
                                    color: statusColors[order.status]?.color || '#6b7280'
                                }}>
                                    {order.status?.toUpperCase()}
                                </span>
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
                        borderRadius: 16,
                        padding: '30px',
                        maxWidth: '640px',
                        width: '90%',
                        maxHeight: '85vh',
                        overflowY: 'auto',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
                    }} onClick={e => e.stopPropagation()}>
                        {detailsLoading || !selectedOrder ? (
                            <div style={{ textAlign: 'center', padding: '2rem 0', color: T.muted }}>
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
                                        style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: T.muted }}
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
                                            padding: '4px 12px',
                                            borderRadius: 20,
                                            fontSize: 12,
                                            fontWeight: 700,
                                            background: statusColors[selectedOrder.order.status]?.bg || '#e5e7eb',
                                            color: statusColors[selectedOrder.order.status]?.color || '#6b7280'
                                        }}>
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
                                                    <div style={{ fontSize: 12, color: T.muted }}>Qty: {item.quantity}</div>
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
