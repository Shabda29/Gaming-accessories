import { useState, useEffect, useCallback } from 'react';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';
import UsersManagement from './UsersManagement';
import ProductsManagement from './ProductsManagement';
import OrdersManagement from './OrdersManagement';
import ProductThumb from '../../components/ProductThumb';

const AdminDashboard = ({ onGoHome }) => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const { logout } = useAuth();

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
        { id: 'dashboard', label: '📊 Dashboard' },
        { id: 'users', label: '👥 Users' },
        { id: 'products', label: '📦 Products' },
        { id: 'orders', label: '📋 Orders' },
    ];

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
        <div style={{ minHeight: '100vh', background: '#f5f0ff' }}>
            {/* Header */}
            <div style={{
                background: 'white',
                borderBottom: '2px solid #e9d5ff',
                padding: '16px 32px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'sticky',
                top: 0,
                zIndex: 100
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 20,
                        color: 'white'
                    }}>
                        ⚡
                    </div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 20, color: '#7c3aed', letterSpacing: 2 }}>
                            ADMIN DASHBOARD
                        </div>
                        <div style={{ fontSize: 10, color: '#6b7280', letterSpacing: 3 }}>
                            GAMEGEAR HUB
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                        onClick={onGoHome}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '8px 20px',
                            background: 'transparent',
                            color: '#7c3aed',
                            border: '1.5px solid #7c3aed',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 700,
                            fontSize: 13
                        }}
                    >
                        🏠 HOME
                    </button>
                    <button
                        onClick={() => {
                            logout();
                            if (onGoHome) onGoHome();
                        }}
                        style={{
                            padding: '8px 20px',
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 700,
                            fontSize: 13
                        }}
                    >
                        LOGOUT
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div style={{
                background: 'white',
                borderBottom: '1px solid #e9d5ff',
                padding: '0 32px',
                display: 'flex',
                gap: 4,
                overflowX: 'auto'
            }}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                            padding: '12px 20px',
                            border: 'none',
                            background: activeTab === tab.id ? '#7c3aed' : 'transparent',
                            color: activeTab === tab.id ? 'white' : '#6b7280',
                            borderRadius: '8px 8px 0 0',
                            cursor: 'pointer',
                            fontWeight: 700,
                            fontSize: 14,
                            transition: 'all 0.2s',
                            borderBottom: activeTab === tab.id ? '3px solid #7c3aed' : '3px solid transparent'
                        }}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div style={{ padding: '24px 32px' }}>
                {activeTab === 'dashboard' && stats && (
                    <div>
                        {/* Stats Cards */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: 16,
                            marginBottom: 32
                        }}>
                            <div style={{
                                background: 'white',
                                borderRadius: 12,
                                padding: '20px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                            }}>
                                <div style={{ color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>
                                    TOTAL USERS
                                </div>
                                <div style={{ fontSize: 32, fontWeight: 900, color: '#7c3aed', marginTop: 4 }}>
                                    {stats.totalUsers}
                                </div>
                            </div>

                            <div style={{
                                background: 'white',
                                borderRadius: 12,
                                padding: '20px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                            }}>
                                <div style={{ color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>
                                    TOTAL PRODUCTS
                                </div>
                                <div style={{ fontSize: 32, fontWeight: 900, color: '#06b6d4', marginTop: 4 }}>
                                    {stats.totalProducts}
                                </div>
                            </div>

                            <div style={{
                                background: 'white',
                                borderRadius: 12,
                                padding: '20px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                            }}>
                                <div style={{ color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>
                                    TOTAL ORDERS
                                </div>
                                <div style={{ fontSize: 32, fontWeight: 900, color: '#f97316', marginTop: 4 }}>
                                    {stats.totalOrders}
                                </div>
                            </div>

                            <div style={{
                                background: 'white',
                                borderRadius: 12,
                                padding: '20px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                            }}>
                                <div style={{ color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>
                                    TOTAL REVENUE
                                </div>
                                <div style={{ fontSize: 32, fontWeight: 900, color: '#10b981', marginTop: 4 }}>
                                    {formatNPR(stats.totalRevenue)}
                                </div>
                            </div>
                        </div>

                        {/* Order Status */}
                        <div style={{
                            background: 'white',
                            borderRadius: 12,
                            padding: '20px',
                            marginBottom: 24,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                        }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: 18, fontWeight: 700, color: '#1a0533' }}>
                                Order Status Distribution
                            </h3>
                            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                                {stats.orderStatus.map(item => (
                                    <div key={item.status} style={{
                                        background: '#f5f0ff',
                                        padding: '12px 20px',
                                        borderRadius: 8,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8
                                    }}>
                                        <span style={{ fontWeight: 700, color: '#1a0533' }}>
                                            {item.status.toUpperCase()}:
                                        </span>
                                        <span style={{ fontWeight: 800, color: '#7c3aed' }}>
                                            {item.count}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Orders */}
                        <div style={{
                            background: 'white',
                            borderRadius: 12,
                            padding: '20px',
                            marginBottom: 24,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                        }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: 18, fontWeight: 700, color: '#1a0533' }}>
                                Recent Orders
                            </h3>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '2px solid #e9d5ff' }}>
                                            <th style={{ padding: '10px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Order ID</th>
                                            <th style={{ padding: '10px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Customer</th>
                                            <th style={{ padding: '10px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Total</th>
                                            <th style={{ padding: '10px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Status</th>
                                            <th style={{ padding: '10px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stats.recentOrders.map(order => (
                                            <tr key={order.id} style={{ borderBottom: '1px solid #f5f0ff' }}>
                                                <td style={{ padding: '10px', fontWeight: 700 }}>#{order.id}</td>
                                                <td style={{ padding: '10px' }}>{order.customer_name}</td>
                                                <td style={{ padding: '10px', fontWeight: 700 }}>{formatNPR(order.total_amount)}</td>
                                                <td style={{ padding: '10px' }}>
                                                    <span style={{
                                                        padding: '4px 12px',
                                                        borderRadius: 20,
                                                        fontSize: 12,
                                                        fontWeight: 700,
                                                        background: order.status === 'pending' ? '#fef3c7' :
                                                                   order.status === 'processing' ? '#dbeafe' :
                                                                   order.status === 'shipped' ? '#d1fae5' :
                                                                   order.status === 'delivered' ? '#d1fae5' :
                                                                   '#fee2e2',
                                                        color: order.status === 'pending' ? '#92400e' :
                                                               order.status === 'processing' ? '#1e40af' :
                                                               order.status === 'shipped' ? '#065f46' :
                                                               order.status === 'delivered' ? '#065f46' :
                                                               '#991b1b'
                                                    }}>
                                                        {order.status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '10px', color: '#6b7280' }}>
                                                    {new Date(order.created_at).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Top Products */}
                        <div style={{
                            background: 'white',
                            borderRadius: 12,
                            padding: '20px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                        }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: 18, fontWeight: 700, color: '#1a0533' }}>
                                Top Selling Products
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
                                {stats.topProducts.map(product => (
                                    <div key={product.id} style={{
                                        background: '#f5f0ff',
                                        borderRadius: 8,
                                        padding: '12px',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ fontSize: 32, marginBottom: 4, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 6 }}>
                                            <ProductThumb src={product.image_url} fallbackFontSize={32} />
                                        </div>
                                        <div style={{ fontWeight: 700, fontSize: 14, color: '#1a0533' }}>
                                            {product.name}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#7c3aed', fontWeight: 700 }}>
                                            {product.total_sold} sold
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'users' && <UsersManagement />}
                {activeTab === 'products' && <ProductsManagement />}
                {activeTab === 'orders' && <OrdersManagement />}
            </div>
        </div>
    );
};

export default AdminDashboard;