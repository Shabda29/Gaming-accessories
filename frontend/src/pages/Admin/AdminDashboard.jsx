import { useState, useEffect, useCallback, useMemo } from 'react';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';
import UsersManagement from './UsersManagement';
import ProductsManagement from './ProductsManagement';
import OrdersManagement from './OrdersManagement';
import ProductThumb from '../../components/ProductThumb';

// Status -> color mapping used across the donut chart, legend, and orders table
const STATUS_STYLES = {
    pending: { solid: '#f59e0b', bg: '#fef3c7', text: '#92400e' },
    processing: { solid: '#3b82f6', bg: '#dbeafe', text: '#1e40af' },
    shipped: { solid: '#06b6d4', bg: '#cffafe', text: '#155e75' },
    delivered: { solid: '#10b981', bg: '#d1fae5', text: '#065f46' },
    cancelled: { solid: '#ef4444', bg: '#fee2e2', text: '#991b1b' },
};
const statusStyle = (status) => STATUS_STYLES[status] || { solid: '#9ca3af', bg: '#f3f4f6', text: '#374151' };

const AdminDashboard = ({ onGoHome }) => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user, logout } = useAuth();

    const fetchStats = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/stats');
            if (response.data.success) {
                setStats(response.data.stats);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const formatNPR = (n) => `NPR ${n.toLocaleString("en-IN")}`;

    const tabs = [
        { id: 'dashboard', label: 'Dashboard', icon: '📊' },
        { id: 'users', label: 'Users', icon: '👥' },
        { id: 'products', label: 'Products', icon: '📦' },
        { id: 'orders', label: 'Orders', icon: '📋' },
    ];

    // Build a conic-gradient donut chart straight from real order-status counts.
    const donut = useMemo(() => {
        if (!stats?.orderStatus?.length) return null;
        const total = stats.orderStatus.reduce((sum, s) => sum + s.count, 0);
        if (total === 0) return null;
        let cursor = 0;
        const segments = stats.orderStatus.map(item => {
            const pct = (item.count / total) * 100;
            const start = cursor;
            cursor += pct;
            return { ...item, pct, start, end: cursor, color: statusStyle(item.status).solid };
        });
        const gradient = segments
            .map(s => `${s.color} ${s.start}% ${s.end}%`)
            .join(', ');
        return { total, segments, gradient };
    }, [stats]);

    // Horizontal bar list scaled against the best-selling product in the set.
    const topProductsMax = useMemo(() => {
        if (!stats?.topProducts?.length) return 0;
        return Math.max(...stats.topProducts.map(p => p.total_sold || 0), 1);
    }, [stats]);

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#f5f0ff'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>⏳</div>
                    <div style={{ color: '#7c3aed', fontWeight: 700, fontSize: 18 }}>
                        Loading Dashboard...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: '#f4f1fb', display: 'flex' }}>

            {/* ============== SIDEBAR ============== */}
            <div style={{
                width: 240,
                minWidth: 240,
                background: 'linear-gradient(180deg,#2d1155 0%,#3b1170 55%,#4c1d95 100%)',
                display: 'flex',
                flexDirection: 'column',
                position: 'sticky',
                top: 0,
                height: '100vh',
                boxShadow: '4px 0 24px rgba(45,17,85,0.15)',
                zIndex: 100
            }}>
                <div style={{ padding: '26px 22px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: 11,
                        background: 'linear-gradient(135deg,#f97316,#fb923c)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 20, boxShadow: '0 4px 14px rgba(249,115,22,0.4)'
                    }}>⚡</div>
                    <div>
                        <div style={{ fontWeight: 900, fontSize: 15, color: '#fff', letterSpacing: 1.5 }}>GAMEGEAR HUB</div>
                        <div style={{ fontSize: 9.5, color: 'rgba(255,255,255,0.55)', letterSpacing: 2 }}>ADMIN PANEL</div>
                    </div>
                </div>

                <div style={{ padding: '18px 14px', flex: 1 }}>
                    <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.4)', letterSpacing: 2, fontWeight: 700, padding: '0 10px', marginBottom: 10 }}>
                        MENU
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                    padding: '12px 14px',
                                    border: 'none',
                                    borderRadius: 10,
                                    cursor: 'pointer',
                                    fontWeight: 700,
                                    fontSize: 14,
                                    textAlign: 'left',
                                    fontFamily: 'inherit',
                                    background: activeTab === tab.id ? 'rgba(255,255,255,0.14)' : 'transparent',
                                    color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.6)',
                                    borderLeft: activeTab === tab.id ? '3px solid #f97316' : '3px solid transparent',
                                    transition: 'all 0.15s'
                                }}
                                onMouseEnter={e => { if (activeTab !== tab.id) e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }}
                                onMouseLeave={e => { if (activeTab !== tab.id) e.currentTarget.style.background = 'transparent'; }}
                            >
                                <span style={{ fontSize: 16 }}>{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{ padding: 14, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <button
                        onClick={onGoHome}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px',
                            background: 'rgba(255,255,255,0.08)', color: '#fff',
                            border: '1px solid rgba(255,255,255,0.16)', borderRadius: 10,
                            cursor: 'pointer', fontWeight: 700, fontSize: 13, fontFamily: 'inherit'
                        }}
                    >
                        🏠 Back to Store
                    </button>
                    <button
                        onClick={() => { if (onGoHome) onGoHome(); logout(); }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px',
                            background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: 'white',
                            border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700,
                            fontSize: 13, fontFamily: 'inherit', boxShadow: '0 4px 14px rgba(239,68,68,0.3)'
                        }}
                    >
                        🚪 Logout
                    </button>
                </div>
            </div>

            {/* ============== MAIN AREA ============== */}
            <div style={{ flex: 1, minWidth: 0 }}>

                {/* Topbar */}
                <div style={{
                    background: '#fff',
                    borderBottom: '1px solid #e9d5ff',
                    padding: '18px 32px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'sticky',
                    top: 0,
                    zIndex: 90,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
                }}>
                    <div>
                        <div style={{ fontSize: 20, fontWeight: 900, color: '#1a0533' }}>
                            {tabs.find(t => t.id === activeTab)?.label}
                        </div>
                        <div style={{ fontSize: 12.5, color: '#9ca3af', marginTop: 2 }}>
                            {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                            width: 38, height: 38, borderRadius: '50%',
                            background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontWeight: 800, fontSize: 14
                        }}>
                            {(user?.username || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#1a0533' }}>
                            {user?.username || 'Admin'}
                        </div>
                    </div>
                </div>

                <div style={{ padding: '28px 32px 48px' }}>
                    {activeTab === 'dashboard' && stats && (
                        <div>
                            {/* Welcome banner */}
                            <div style={{
                                position: 'relative',
                                overflow: 'hidden',
                                background: 'linear-gradient(120deg,#4c1d95 0%,#7c3aed 60%,#a855f7 100%)',
                                borderRadius: 20,
                                padding: '28px 32px',
                                marginBottom: 26,
                                color: '#fff',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 16
                            }}>
                                <div style={{
                                    position: 'absolute', top: -70, right: -30, width: 260, height: 260,
                                    borderRadius: '50%', background: 'rgba(249,115,22,0.3)', filter: 'blur(70px)', pointerEvents: 'none'
                                }} />
                                <div style={{ position: 'relative' }}>
                                    <div style={{ fontSize: 21, fontWeight: 900, marginBottom: 6 }}>
                                        Welcome back, {user?.username || 'Admin'} 👋
                                    </div>
                                    <div style={{ fontSize: 13.5, opacity: 0.85, maxWidth: 460, lineHeight: 1.6 }}>
                                        Here's what's happening across GameGear Hub right now — {stats.totalOrders} orders,{' '}
                                        {stats.totalProducts} products, and {stats.totalUsers} registered gamers.
                                    </div>
                                </div>
                                <div style={{
                                    position: 'relative',
                                    background: 'rgba(255,255,255,0.14)',
                                    border: '1px solid rgba(255,255,255,0.25)',
                                    borderRadius: 14,
                                    padding: '14px 24px',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: 10.5, letterSpacing: 2, opacity: 0.75 }}>TOTAL REVENUE</div>
                                    <div style={{ fontSize: 24, fontWeight: 900 }}>{formatNPR(stats.totalRevenue)}</div>
                                </div>
                            </div>

                            {/* Stats Cards */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                gap: 18,
                                marginBottom: 26
                            }}>
                                {[
                                    { label: 'Total Users', value: stats.totalUsers, color: '#7c3aed', icon: '👥' },
                                    { label: 'Total Products', value: stats.totalProducts, color: '#06b6d4', icon: '📦' },
                                    { label: 'Total Orders', value: stats.totalOrders, color: '#f97316', icon: '📋' },
                                    { label: 'Total Revenue', value: formatNPR(stats.totalRevenue), color: '#10b981', icon: '💰' },
                                ].map(card => (
                                    <div
                                        key={card.label}
                                        style={{
                                            background: '#fff',
                                            borderRadius: 16,
                                            padding: '22px',
                                            boxShadow: '0 4px 16px rgba(76,29,149,0.06)',
                                            border: '1px solid #f0eaff',
                                            transition: 'transform 0.18s ease, box-shadow 0.18s ease',
                                            position: 'relative',
                                            overflow: 'hidden'
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.transform = 'translateY(-5px)';
                                            e.currentTarget.style.boxShadow = '0 14px 30px rgba(76,29,149,0.14)';
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = '0 4px 16px rgba(76,29,149,0.06)';
                                        }}
                                    >
                                        <div style={{
                                            position: 'absolute', top: -18, right: -18, width: 90, height: 90,
                                            borderRadius: '50%', background: `${card.color}12`
                                        }} />
                                        <div style={{
                                            width: 46, height: 46, borderRadius: 13,
                                            background: `${card.color}18`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: 22, marginBottom: 14, position: 'relative'
                                        }}>
                                            {card.icon}
                                        </div>
                                        <div style={{ color: '#6b7280', fontSize: 12.5, fontWeight: 700, letterSpacing: 1, position: 'relative' }}>
                                            {card.label.toUpperCase()}
                                        </div>
                                        <div style={{ fontSize: 26, fontWeight: 900, color: '#1a0533', marginTop: 4, position: 'relative' }}>
                                            {card.value}
                                        </div>
                                        <div style={{ height: 4, borderRadius: 2, background: `${card.color}18`, marginTop: 14, position: 'relative' }}>
                                            <div style={{ height: '100%', width: '100%', borderRadius: 2, background: card.color }} />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Donut + Top Products row */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'minmax(280px, 1fr) minmax(280px, 1.3fr)',
                                gap: 18,
                                marginBottom: 18
                            }}>
                                {/* Order status donut */}
                                <div style={{
                                    background: '#fff', borderRadius: 16, padding: '22px',
                                    boxShadow: '0 4px 16px rgba(76,29,149,0.06)', border: '1px solid #f0eaff'
                                }}>
                                    <h3 style={{ margin: '0 0 18px 0', fontSize: 16.5, fontWeight: 800, color: '#1a0533' }}>
                                        Order Status Distribution
                                    </h3>
                                    {donut ? (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
                                            <div style={{
                                                position: 'relative', width: 150, height: 150, borderRadius: '50%',
                                                background: `conic-gradient(${donut.gradient})`,
                                                flexShrink: 0
                                            }}>
                                                <div style={{
                                                    position: 'absolute', inset: 22, borderRadius: '50%',
                                                    background: '#fff', display: 'flex', flexDirection: 'column',
                                                    alignItems: 'center', justifyContent: 'center',
                                                    boxShadow: 'inset 0 0 0 1px #f0eaff'
                                                }}>
                                                    <div style={{ fontSize: 22, fontWeight: 900, color: '#1a0533' }}>{donut.total}</div>
                                                    <div style={{ fontSize: 9.5, color: '#9ca3af', letterSpacing: 1 }}>ORDERS</div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1, minWidth: 140 }}>
                                                {donut.segments.map(s => (
                                                    <div key={s.status} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                                                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
                                                        <span style={{ color: '#374151', fontWeight: 600, textTransform: 'capitalize', flex: 1 }}>
                                                            {s.status}
                                                        </span>
                                                        <span style={{ fontWeight: 800, color: '#1a0533' }}>{s.count}</span>
                                                        <span style={{ color: '#9ca3af', fontSize: 11.5, width: 38, textAlign: 'right' }}>
                                                            {s.pct.toFixed(0)}%
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div style={{ color: '#9ca3af', fontSize: 13 }}>No orders yet.</div>
                                    )}
                                </div>

                                {/* Top selling products bar chart */}
                                <div style={{
                                    background: '#fff', borderRadius: 16, padding: '22px',
                                    boxShadow: '0 4px 16px rgba(76,29,149,0.06)', border: '1px solid #f0eaff'
                                }}>
                                    <h3 style={{ margin: '0 0 18px 0', fontSize: 16.5, fontWeight: 800, color: '#1a0533' }}>
                                        Top Selling Products
                                    </h3>
                                    {stats.topProducts?.length ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                            {stats.topProducts.map(product => (
                                                <div key={product.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                    <div style={{
                                                        width: 34, height: 34, borderRadius: 8, background: '#f5f0ff',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: 16, overflow: 'hidden', flexShrink: 0
                                                    }}>
                                                        <ProductThumb src={product.image_url} fallbackFontSize={16} />
                                                    </div>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div style={{
                                                            display: 'flex', justifyContent: 'space-between', gap: 8,
                                                            fontSize: 13, marginBottom: 5
                                                        }}>
                                                            <span style={{
                                                                fontWeight: 700, color: '#1a0533', overflow: 'hidden',
                                                                textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                                                            }}>
                                                                {product.name}
                                                            </span>
                                                            <span style={{ fontWeight: 800, color: '#7c3aed', flexShrink: 0 }}>
                                                                {product.total_sold} sold
                                                            </span>
                                                        </div>
                                                        <div style={{ height: 8, borderRadius: 4, background: '#f5f0ff', overflow: 'hidden' }}>
                                                            <div style={{
                                                                height: '100%',
                                                                width: `${Math.max((product.total_sold / topProductsMax) * 100, 4)}%`,
                                                                borderRadius: 4,
                                                                background: 'linear-gradient(90deg,#7c3aed,#a855f7)',
                                                                transition: 'width 0.4s ease'
                                                            }} />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div style={{ color: '#9ca3af', fontSize: 13 }}>No sales data yet.</div>
                                    )}
                                </div>
                            </div>

                            {/* Recent Orders */}
                            <div style={{
                                background: '#fff', borderRadius: 16, padding: '22px',
                                boxShadow: '0 4px 16px rgba(76,29,149,0.06)', border: '1px solid #f0eaff'
                            }}>
                                <h3 style={{ margin: '0 0 16px 0', fontSize: 16.5, fontWeight: 800, color: '#1a0533' }}>
                                    Recent Orders
                                </h3>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '2px solid #f0eaff' }}>
                                                <th style={{ padding: '10px', textAlign: 'left', color: '#9ca3af', fontSize: 11.5, fontWeight: 700, letterSpacing: 1 }}>ORDER ID</th>
                                                <th style={{ padding: '10px', textAlign: 'left', color: '#9ca3af', fontSize: 11.5, fontWeight: 700, letterSpacing: 1 }}>CUSTOMER</th>
                                                <th style={{ padding: '10px', textAlign: 'left', color: '#9ca3af', fontSize: 11.5, fontWeight: 700, letterSpacing: 1 }}>TOTAL</th>
                                                <th style={{ padding: '10px', textAlign: 'left', color: '#9ca3af', fontSize: 11.5, fontWeight: 700, letterSpacing: 1 }}>STATUS</th>
                                                <th style={{ padding: '10px', textAlign: 'left', color: '#9ca3af', fontSize: 11.5, fontWeight: 700, letterSpacing: 1 }}>DATE</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {stats.recentOrders.map((order, i) => {
                                                const st = statusStyle(order.status);
                                                return (
                                                    <tr key={order.id} style={{ background: i % 2 === 0 ? 'transparent' : '#faf8ff' }}>
                                                        <td style={{ padding: '12px 10px', fontWeight: 800, color: '#1a0533' }}>#{order.id}</td>
                                                        <td style={{ padding: '12px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <span style={{
                                                                width: 26, height: 26, borderRadius: '50%',
                                                                background: '#f5f0ff', color: '#7c3aed',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                fontSize: 11, fontWeight: 800, flexShrink: 0
                                                            }}>
                                                                {order.customer_name?.charAt(0).toUpperCase() || '?'}
                                                            </span>
                                                            {order.customer_name}
                                                        </td>
                                                        <td style={{ padding: '12px 10px', fontWeight: 700 }}>{formatNPR(order.total_amount)}</td>
                                                        <td style={{ padding: '12px 10px' }}>
                                                            <span style={{
                                                                padding: '4px 12px', borderRadius: 20, fontSize: 11.5,
                                                                fontWeight: 700, background: st.bg, color: st.text
                                                            }}>
                                                                {order.status.toUpperCase()}
                                                            </span>
                                                        </td>
                                                        <td style={{ padding: '12px 10px', color: '#9ca3af' }}>
                                                            {new Date(order.created_at).toLocaleDateString()}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'users' && <UsersManagement />}
                    {activeTab === 'products' && <ProductsManagement />}
                    {activeTab === 'orders' && <OrdersManagement />}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
