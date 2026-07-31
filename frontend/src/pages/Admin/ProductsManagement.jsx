import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../../api';
import ProductThumb from '../../components/ProductThumb';
import ConfirmModal from '../../components/ConfirmModal';

const ProductsManagement = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        brand: '',
        image_url: '',
        stock: '',
        original_price: '',
        badge: '',
        specs: ''
    });
    const [editSpecsText, setEditSpecsText] = useState('');
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });

    // specs are stored as a JSON array in the DB, but edited here as a
    // simple comma-separated string for a friendlier admin UX.
    const parseSpecs = (specs) => {
        if (!specs) return [];
        if (Array.isArray(specs)) return specs;
        try {
            const parsed = JSON.parse(specs);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    };
    const specsToText = (specs) => parseSpecs(specs).join(', ');
    const textToSpecs = (text) =>
        text.split(',').map(s => s.trim()).filter(Boolean);

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get(`/admin/products?page=${pagination.page}&limit=${pagination.limit}`);
            if (response.data.success) {
                setProducts(response.data.products);
                setPagination(prev => ({ ...prev, ...response.data.pagination }));
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            toast.error('Failed to fetch products');
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/admin/products', {
                ...newProduct,
                price: parseFloat(newProduct.price),
                stock: parseInt(newProduct.stock) || 10,
                original_price: newProduct.original_price ? parseFloat(newProduct.original_price) : null,
                specs: textToSpecs(newProduct.specs)
            });
            if (response.data.success) {
                toast.success('Product added successfully!');
                setShowAddModal(false);
                setNewProduct({
                    name: '',
                    description: '',
                    price: '',
                    category: '',
                    brand: '',
                    image_url: '',
                    stock: '',
                    original_price: '',
                    badge: '',
                    specs: ''
                });
                fetchProducts();
            }
        } catch (error) {
            console.error('Error adding product:', error);
            toast.error(error.response?.data?.error || 'Failed to add product');
        }
    };

    const handleUpdateProduct = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put(`/admin/products/${editingProduct.id}`, {
                ...editingProduct,
                price: parseFloat(editingProduct.price),
                stock: parseInt(editingProduct.stock) || 10,
                original_price: editingProduct.original_price ? parseFloat(editingProduct.original_price) : null,
                specs: textToSpecs(editSpecsText)
            });
            if (response.data.success) {
                toast.success('Product updated successfully!');
                setShowEditModal(false);
                setEditingProduct(null);
                fetchProducts();
            }
        } catch (error) {
            console.error('Error updating product:', error);
            toast.error(error.response?.data?.error || 'Failed to update product');
        }
    };

    const handleDeleteProduct = async (productId) => {
        try {
            const response = await api.delete(`/admin/products/${productId}`);
            if (response.data.success) {
                toast.success('Product deleted successfully!');
                fetchProducts();
            }
        } catch (error) {
            console.error('Error deleting product:', error);
            toast.error(error.response?.data?.error || 'Failed to delete product');
        } finally {
            setConfirmDeleteId(null);
        }
    };

    const formatNPR = (n) => `NPR ${Number(n).toLocaleString("en-IN")}`;

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '40px' }}>Loading products...</div>;
    }

    return (
        <div>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px'
            }}>
                <h2 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: '#1a0533' }}>
                    Product Management
                </h2>
                <button
                    onClick={() => setShowAddModal(true)}
                    style={{
                        padding: '10px 24px',
                        background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
                        color: 'white',
                        border: 'none',
                        borderRadius: 8,
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: 14
                    }}
                >
                    + Add Product
                </button>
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
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>ID</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Image</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Name</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Brand</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Price</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Stock</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(product => (
                            <tr key={product.id} style={{ borderBottom: '1px solid #f5f0ff' }}>
                                <td style={{ padding: '12px', fontWeight: 700 }}>#{product.id}</td>
                                <td style={{ padding: '12px' }}>
                                    <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, overflow: 'hidden', borderRadius: 6 }}>
                                        <ProductThumb src={product.image_url} fallbackFontSize={32} />
                                    </div>
                                </td>
                                <td style={{ padding: '12px', fontWeight: 600 }}>{product.name}</td>
                                <td style={{ padding: '12px' }}>{product.brand || '-'}</td>
                                <td style={{ padding: '12px', fontWeight: 700, color: '#7c3aed' }}>
                                    {formatNPR(product.price)}
                                </td>
                                <td style={{ padding: '12px' }}>
                                    <span style={{
                                        padding: '4px 12px',
                                        borderRadius: 20,
                                        fontSize: 12,
                                        fontWeight: 700,
                                        background: product.stock > 10 ? '#d1fae5' : '#fef3c7',
                                        color: product.stock > 10 ? '#065f46' : '#92400e'
                                    }}>
                                        {product.stock}
                                    </span>
                                </td>
                                <td style={{ padding: '12px' }}>
                                    <button
                                        onClick={() => {
                                            setEditingProduct(product);
                                            setEditSpecsText(specsToText(product.specs));
                                            setShowEditModal(true);
                                        }}
                                        style={{
                                            padding: '6px 14px',
                                            marginRight: 8,
                                            background: '#7c3aed',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: 6,
                                            cursor: 'pointer',
                                            fontWeight: 700,
                                            fontSize: 12
                                        }}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => setConfirmDeleteId(product.id)}
                                        style={{
                                            padding: '6px 14px',
                                            background: '#ef4444',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: 6,
                                            cursor: 'pointer',
                                            fontWeight: 700,
                                            fontSize: 12
                                        }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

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

            {/* Add Product Modal */}
            {showAddModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backdropFilter: 'blur(4px)'
                }} onClick={() => setShowAddModal(false)}>
                    <div style={{
                        background: 'white',
                        borderRadius: 16,
                        padding: '30px',
                        maxWidth: '600px',
                        width: '90%',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
                    }} onClick={e => e.stopPropagation()}>
                        <h3 style={{ margin: '0 0 20px 0', fontSize: 20, fontWeight: 900, color: '#1a0533' }}>
                            Add New Product
                        </h3>

                        <form onSubmit={handleAddProduct}>
                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Product Name *
                                </label>
                                <input
                                    type="text"
                                    value={newProduct.name}
                                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #e9d5ff',
                                        borderRadius: 8,
                                        fontSize: 14,
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Description
                                </label>
                                <textarea
                                    value={newProduct.description}
                                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                                    rows="2"
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #e9d5ff',
                                        borderRadius: 8,
                                        fontSize: 14,
                                        outline: 'none',
                                        boxSizing: 'border-box',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Price (NPR) *
                                    </label>
                                    <input
                                        type="number"
                                        value={newProduct.price}
                                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Original Price (NPR)
                                    </label>
                                    <input
                                        type="number"
                                        value={newProduct.original_price}
                                        onChange={(e) => setNewProduct({ ...newProduct, original_price: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        value={newProduct.category}
                                        onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Brand
                                    </label>
                                    <input
                                        type="text"
                                        value={newProduct.brand}
                                        onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Stock
                                    </label>
                                    <input
                                        type="number"
                                        value={newProduct.stock}
                                        onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Badge
                                    </label>
                                    <select
                                        value={newProduct.badge}
                                        onChange={(e) => setNewProduct({ ...newProduct, badge: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    >
                                        <option value="">None</option>
                                        <option value="Best Seller">Best Seller</option>
                                        <option value="New">New</option>
                                        <option value="Hot Deal">Hot Deal</option>
                                        <option value="Premium">Premium</option>
                                        <option value="Top Rated">Top Rated</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Image URL (Emoji or URL)
                                </label>
                                <input
                                    type="text"
                                    value={newProduct.image_url}
                                    onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                                    placeholder="🎮 or https://example.com/image.jpg"
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #e9d5ff',
                                        borderRadius: 8,
                                        fontSize: 14,
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Specs (comma separated)
                                </label>
                                <input
                                    type="text"
                                    value={newProduct.specs}
                                    onChange={(e) => setNewProduct({ ...newProduct, specs: e.target.value })}
                                    placeholder="7.1 Surround, Wireless, 16hr Battery"
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #e9d5ff',
                                        borderRadius: 8,
                                        fontSize: 14,
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
                                    These show up as the small tags on the product card, e.g. "30K DPI, Wireless, 63g".
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 10 }}>
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    style={{
                                        flex: 1,
                                        padding: '10px',
                                        background: '#e5e7eb',
                                        border: 'none',
                                        borderRadius: 8,
                                        cursor: 'pointer',
                                        fontWeight: 700
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{
                                        flex: 2,
                                        padding: '10px',
                                        background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: 8,
                                        cursor: 'pointer',
                                        fontWeight: 700
                                    }}
                                >
                                    Add Product
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Product Modal */}
            {showEditModal && editingProduct && (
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
                    setShowEditModal(false);
                    setEditingProduct(null);
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: 16,
                        padding: '30px',
                        maxWidth: '600px',
                        width: '90%',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
                    }} onClick={e => e.stopPropagation()}>
                        <h3 style={{ margin: '0 0 20px 0', fontSize: 20, fontWeight: 900, color: '#1a0533' }}>
                            Edit Product
                        </h3>

                        <form onSubmit={handleUpdateProduct}>
                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Product Name *
                                </label>
                                <input
                                    type="text"
                                    value={editingProduct.name}
                                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #e9d5ff',
                                        borderRadius: 8,
                                        fontSize: 14,
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Description
                                </label>
                                <textarea
                                    value={editingProduct.description || ''}
                                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                                    rows="2"
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #e9d5ff',
                                        borderRadius: 8,
                                        fontSize: 14,
                                        outline: 'none',
                                        boxSizing: 'border-box',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Price (NPR) *
                                    </label>
                                    <input
                                        type="number"
                                        value={editingProduct.price}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Original Price (NPR)
                                    </label>
                                    <input
                                        type="number"
                                        value={editingProduct.original_price || ''}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, original_price: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        value={editingProduct.category || ''}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Brand
                                    </label>
                                    <input
                                        type="text"
                                        value={editingProduct.brand || ''}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Stock
                                    </label>
                                    <input
                                        type="number"
                                        value={editingProduct.stock}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                        Badge
                                    </label>
                                    <select
                                        value={editingProduct.badge || ''}
                                        onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            border: '1px solid #e9d5ff',
                                            borderRadius: 8,
                                            fontSize: 14,
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    >
                                        <option value="">None</option>
                                        <option value="Best Seller">Best Seller</option>
                                        <option value="New">New</option>
                                        <option value="Hot Deal">Hot Deal</option>
                                        <option value="Premium">Premium</option>
                                        <option value="Top Rated">Top Rated</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Image URL (Emoji or URL)
                                </label>
                                <input
                                    type="text"
                                    value={editingProduct.image_url || ''}
                                    onChange={(e) => setEditingProduct({ ...editingProduct, image_url: e.target.value })}
                                    placeholder="🎮 or https://example.com/image.jpg"
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #e9d5ff',
                                        borderRadius: 8,
                                        fontSize: 14,
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Specs (comma separated)
                                </label>
                                <input
                                    type="text"
                                    value={editSpecsText}
                                    onChange={(e) => setEditSpecsText(e.target.value)}
                                    placeholder="7.1 Surround, Wireless, 16hr Battery"
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #e9d5ff',
                                        borderRadius: 8,
                                        fontSize: 14,
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
                                    These show up as the small tags on the product card, e.g. "30K DPI, Wireless, 63g".
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 10 }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setEditingProduct(null);
                                    }}
                                    style={{
                                        flex: 1,
                                        padding: '10px',
                                        background: '#e5e7eb',
                                        border: 'none',
                                        borderRadius: 8,
                                        cursor: 'pointer',
                                        fontWeight: 700
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{
                                        flex: 2,
                                        padding: '10px',
                                        background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: 8,
                                        cursor: 'pointer',
                                        fontWeight: 700
                                    }}
                                >
                                    Update Product
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={confirmDeleteId !== null}
                title="Delete Product"
                message="Are you sure you want to delete this product? This action cannot be undone."
                confirmLabel="Delete"
                danger
                onConfirm={() => handleDeleteProduct(confirmDeleteId)}
                onCancel={() => setConfirmDeleteId(null)}
            />
        </div>
    );
};

export default ProductsManagement;