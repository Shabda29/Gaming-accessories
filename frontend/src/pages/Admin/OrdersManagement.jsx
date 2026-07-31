import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../../api';
import ProductThumb from '../../components/ProductThumb';
import ConfirmModal from '../../components/ConfirmModal';

const OrdersManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showOrderDetails, setShowOrderDetails] = useState(false);
    const [filter, setFilter] = useState('');
    const [pendingStatusChange, setPendingStatusChange] = useState(null);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            const url = `/admin/orders?page=${pagination.page}&limit=${pagination.limit}${filter ? `&status=${filter}` : ''}`;
            const response = await api.get(url);
            if (response.data.success) {
                setOrders(response.data.orders);
                setPagination(prev => ({ ...prev, ...response.data.pagination }));
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
            toast.error('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, filter]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleUpdateStatus = async (orderId, status) => {
        try {
            const response = await api.put(`/admin/orders/${orderId}/status`, { status });
            if (response.data.success) {
                toast.success('Order status updated successfully!');
                fetchOrders();
                if (selectedOrder) {
                    setSelectedOrder({ ...selectedOrder, status });
                }
            }
        } catch (error) {
            console.error('Error updating order:', error);
            toast.error(error.response?.data?.error || 'Failed to update order');
        } finally {
            setPendingStatusChange(null);
        }
    };

    const viewOrderDetails = async (orderId) => {
        try {
            const response = await api.get(`/admin/orders/${orderId}`);
            if (response.data.success) {
                setSelectedOrder(response.data);
                setShowOrderDetails(true);
            }
        } catch (error) {
            console.error('Error fetching order details:', error);
            toast.error('Failed to fetch order details');
        }
    };

    const formatNPR = (n) => `NPR ${Number(n).toLocaleString("en-IN")}`;

    const statusColors = {
        pending: { bg: '#fef3c7', color: '#92400e' },
        processing: { bg: '#dbeafe', color: '#1e40af' },
        shipped: { bg: '#d1fae5', color: '#065f46' },
        delivered: { bg: '#d1fae5', color: '#065f46' },
        cancelled: { bg: '#fee2e2', color: '#991b1b' }
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '40px' }}>Loading orders...</div>;
    }

    return (
        <div>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
                flexWrap: 'wrap',
                gap: '12px'
            }}>
                <h2 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: '#1a0533' }}>
                    Order Management
                </h2>
                <div style={{ display: 'flex', gap: 8 }}>
                    <select
                        value={filter}
                        onChange={(e) => {
                            setFilter(e.target.value);
                            setPagination({ ...pagination, page: 1 });
                        }}
                        style={{
                            padding: '8px 16px',
                            border: '1px solid #e9d5ff',
                            borderRadius: 8,
                            fontSize: 14,
                            outline: 'none',
                            background: 'white'
                        }}
                    >
                        <option value="">All Orders</option>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                        onClick={fetchOrders}
                        style={{
                            padding: '8px 16px',
                            background: '#7c3aed',
                            color: 'white',
                            border: 'none',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 700
                        }}
                    >
                        Refresh
                    </button>
                </div>
            </div>

            <div style={{
                background: 'white',
                borderRadius: 12,
                padding: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                overflowX: 'auto'
            }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid #e9d5ff' }}>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Order ID</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Customer</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Total</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Status</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Date</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.id} style={{ borderBottom: '1px solid #f5f0ff' }}>
                                <td style={{ padding: '12px', fontWeight: 700 }}>#{order.id}</td>
                                <td style={{ padding: '12px' }}>{order.customer_name}</td>
                                <td style={{ padding: '12px', fontWeight: 700, color: '#7c3aed' }}>
                                    {formatNPR(order.total_amount)}
                                </td>
                                <td style={{ padding: '12px' }}>
                                    <span style={{
                                        padding: '4px 12px',
                                        borderRadius: 20,
                                        fontSize: 12,
                                        fontWeight: 700,
                                        background: statusColors[order.status]?.bg || '#e5e7eb',
                                        color: statusColors[order.status]?.color || '#6b7280'
                                    }}>
                                        {order.status.toUpperCase()}
                                    </span>
                                </td>
                                <td style={{ padding: '12px', color: '#6b7280' }}>
                                    {new Date(order.created_at).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '12px' }}>
                                    <button
                                        onClick={() => viewOrderDetails(order.id)}
                                        style={{
                                            padding: '6px 14px',
                                            marginRight: 8,
                                            background: '#06b6d4',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: 6,
                                            cursor: 'pointer',
                                            fontWeight: 700,
                                            fontSize: 12
                                        }}
                                    >
                                        View
                                    </button>
                                    <select
                                        value={order.status}
                                        onChange={(e) => setPendingStatusChange({ orderId: order.id, status: e.target.value })}
                                        style={{
                                            padding: '6px 10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 6,
                                            fontSize: 12,
                                            outline: 'none'
                                        }}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="processing">Processing</option>
                                        <option value="shipped">Shipped</option>
                                        <option value="delivered">Delivered</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {orders.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                        No orders found
                    </div>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: 8,
                        marginTop: '20px',
                        paddingTop: '20px',
                        borderTop: '1px solid #e9d5ff'
                    }}>
                        <button
                            onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                            disabled={pagination.page === 1}
                            style={{
                                padding: '6px 14px',
                                background: pagination.page === 1 ? '#e5e7eb' : '#7c3aed',
                                color: pagination.page === 1 ? '#6b7280' : 'white',
                                border: 'none',
                                borderRadius: 6,
                                cursor: pagination.page === 1 ? 'not-allowed' : 'pointer'
                            }}
                        >
                            Previous
                        </button>
                        <span style={{ padding: '6px 14px', fontWeight: 700 }}>
                            Page {pagination.page} of {pagination.totalPages}
                        </span>
                        <button
                            onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                            disabled={pagination.page === pagination.totalPages}
                            style={{
                                padding: '6px 14px',
                                background: pagination.page === pagination.totalPages ? '#e5e7eb' : '#7c3aed',
                                color: pagination.page === pagination.totalPages ? '#6b7280' : 'white',
                                border: 'none',
                                borderRadius: 6,
                                cursor: pagination.page === pagination.totalPages ? 'not-allowed' : 'pointer'
                            }}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>

            {/* Order Details Modal */}
            {showOrderDetails && selectedOrder && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(4px)'
                }} onClick={() => {
                    setShowOrderDetails(false);
                    setSelectedOrder(null);
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: 16,
                        padding: '30px',
                        maxWidth: '700px',
                        width: '90%',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '20px'
                        }}>
                            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: '#1a0533' }}>
                                Order #{selectedOrder.order.id}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowOrderDetails(false);
                                    setSelectedOrder(null);
                                }}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: 24,
                                    cursor: 'pointer',
                                    color: '#6b7280'
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '16px',
                            marginBottom: '20px',
                            padding: '16px',
                            background: '#f5f0ff',
                            borderRadius: 8
                        }}>
                            <div>
                                <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 700, letterSpacing: 1 }}>
                                    Customer
                                </div>
                                <div style={{ fontWeight: 700, color: '#1a0533' }}>
                                    {selectedOrder.order.customer_name}
                                </div>
                                <div style={{ fontSize: 13, color: '#6b7280' }}>
                                    {selectedOrder.order.customer_email}
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 700, letterSpacing: 1 }}>
                                    Status
                                </div>
                                <span style={{
                                    padding: '4px 12px',
                                    borderRadius: 20,
                                    fontSize: 12,
                                    fontWeight: 700,
                                    background: statusColors[selectedOrder.order.status]?.bg || '#e5e7eb',
                                    color: statusColors[selectedOrder.order.status]?.color || '#6b7280'
                                }}>
                                    {selectedOrder.order.status.toUpperCase()}
                                </span>
                            </div>
                            <div>
                                <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 700, letterSpacing: 1 }}>
                                    Total Amount
                                </div>
                                <div style={{ fontSize: 18, fontWeight: 900, color: '#7c3aed' }}>
                                    {formatNPR(selectedOrder.order.total_amount)}
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 700, letterSpacing: 1 }}>
                                    Date
                                </div>
                                <div style={{ color: '#1a0533' }}>
                                    {new Date(selectedOrder.order.created_at).toLocaleString()}
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>
                                Shipping Address
                            </div>
                            <div style={{ padding: '12px', background: '#f5f0ff', borderRadius: 8, color: '#1a0533' }}>
                                {selectedOrder.order.customer_address}
                            </div>
                            {selectedOrder.order.customer_phone && (
                                <div style={{ marginTop: 4, fontSize: 13, color: '#6b7280' }}>
                                    📞 {selectedOrder.order.customer_phone}
                                </div>
                            )}
                        </div>

                        <div>
                            <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>
                                Order Items
                            </div>
                            <div style={{ border: '1px solid #e9d5ff', borderRadius: 8, overflow: 'hidden' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead style={{ background: '#f5f0ff' }}>
                                        <tr>
                                            <th style={{ padding: '10px', textAlign: 'left', fontSize: 12, color: '#6b7280' }}>Product</th>
                                            <th style={{ padding: '10px', textAlign: 'center', fontSize: 12, color: '#6b7280' }}>Qty</th>
                                            <th style={{ padding: '10px', textAlign: 'right', fontSize: 12, color: '#6b7280' }}>Price</th>
                                            <th style={{ padding: '10px', textAlign: 'right', fontSize: 12, color: '#6b7280' }}>Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedOrder.items.map(item => (
                                            <tr key={item.id} style={{ borderTop: '1px solid #e9d5ff' }}>
                                                <td style={{ padding: '10px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                        <div style={{
                                                            width: 36,
                                                            height: 36,
                                                            minWidth: 36,
                                                            borderRadius: 8,
                                                            background: '#f5f0ff',
                                                            overflow: 'hidden',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}>
                                                            <ProductThumb src={item.image_url} fallbackFontSize={20} />
                                                        </div>
                                                        <span style={{ fontWeight: 600 }}>{item.name}</span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '10px', textAlign: 'center' }}>{item.quantity}</td>
                                                <td style={{ padding: '10px', textAlign: 'right' }}>{formatNPR(item.price)}</td>
                                                <td style={{ padding: '10px', textAlign: 'right', fontWeight: 700, color: '#7c3aed' }}>
                                                    {formatNPR(item.price * item.quantity)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot style={{ background: '#f5f0ff', borderTop: '2px solid #e9d5ff' }}>
                                        <tr>
                                            <td colSpan="3" style={{ padding: '10px', textAlign: 'right', fontWeight: 700 }}>
                                                Total:
                                            </td>
                                            <td style={{ padding: '10px', textAlign: 'right', fontWeight: 900, color: '#7c3aed' }}>
                                                {formatNPR(selectedOrder.order.total_amount)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>

                        <div style={{ marginTop: '20px', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => {
                                    setShowOrderDetails(false);
                                    setSelectedOrder(null);
                                }}
                                style={{
                                    padding: '8px 24px',
                                    background: '#e5e7eb',
                                    border: 'none',
                                    borderRadius: 8,
                                    cursor: 'pointer',
                                    fontWeight: 700
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={pendingStatusChange !== null}
                title="Update Order Status"
                message={pendingStatusChange ? `Update order #${pendingStatusChange.orderId} status to ${pendingStatusChange.status}?` : ''}
                confirmLabel="Update"
                onConfirm={() => handleUpdateStatus(pendingStatusChange.orderId, pendingStatusChange.status)}
                onCancel={() => setPendingStatusChange(null)}
            />
        </div>
    );
};

export default OrdersManagement;