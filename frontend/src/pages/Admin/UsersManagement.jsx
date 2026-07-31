import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../../api';
import ConfirmModal from '../../components/ConfirmModal';

const UsersManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/users');
            if (response.data.success) {
                setUsers(response.data.users);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleUpdateUser = async (userData) => {
        try {
            const response = await api.put(`/admin/users/${userData.id}`, userData);
            if (response.data.success) {
                setUsers(users.map(u => u.id === userData.id ? response.data.user : u));
                setShowEditModal(false);
                setEditingUser(null);
                toast.success('User updated successfully!');
            }
        } catch (error) {
            console.error('Error updating user:', error);
            toast.error(error.response?.data?.error || 'Failed to update user');
        }
    };

    const handleDeleteUser = async (userId) => {
        try {
            const response = await api.delete(`/admin/users/${userId}`);
            if (response.data.success) {
                setUsers(users.filter(u => u.id !== userId));
                toast.success('User deleted successfully!');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            toast.error(error.response?.data?.error || 'Failed to delete user');
        } finally {
            setConfirmDeleteId(null);
        }
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '40px' }}>Loading users...</div>;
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
                    User Management
                </h2>
                <div style={{ fontSize: 14, color: '#6b7280' }}>
                    Total Users: {users.length}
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
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>ID</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Username</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Email</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Full Name</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Role</th>
                            <th style={{ padding: '12px', textAlign: 'left', color: '#6b7280', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} style={{ borderBottom: '1px solid #f5f0ff' }}>
                                <td style={{ padding: '12px', fontWeight: 700 }}>#{user.id}</td>
                                <td style={{ padding: '12px' }}>{user.username}</td>
                                <td style={{ padding: '12px' }}>{user.email}</td>
                                <td style={{ padding: '12px' }}>{user.full_name || '-'}</td>
                                <td style={{ padding: '12px' }}>
                                    <span style={{
                                        padding: '4px 12px',
                                        borderRadius: 20,
                                        fontSize: 12,
                                        fontWeight: 700,
                                        background: user.role === 'admin' ? '#ede9fe' : '#e5e7eb',
                                        color: user.role === 'admin' ? '#7c3aed' : '#6b7280'
                                    }}>
                                        {user.role.toUpperCase()}
                                    </span>
                                </td>
                                <td style={{ padding: '12px' }}>
                                    <button
                                        onClick={() => {
                                            setEditingUser(user);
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
                                        onClick={() => setConfirmDeleteId(user.id)}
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
            </div>

            {/* Edit Modal */}
            {showEditModal && editingUser && (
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
                    setEditingUser(null);
                }}>
                    <div style={{
                        background: 'white',
                        borderRadius: 16,
                        padding: '30px',
                        maxWidth: '500px',
                        width: '90%',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
                    }} onClick={e => e.stopPropagation()}>
                        <h3 style={{ margin: '0 0 20px 0', fontSize: 20, fontWeight: 900, color: '#1a0533' }}>
                            Edit User
                        </h3>

                        <form onSubmit={(e) => {
                            e.preventDefault();
                            handleUpdateUser(editingUser);
                        }}>
                            <div style={{ marginBottom: '12px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    value={editingUser.full_name || ''}
                                    onChange={(e) => setEditingUser({ ...editingUser, full_name: e.target.value })}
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
                                    Phone
                                </label>
                                <input
                                    type="text"
                                    value={editingUser.phone || ''}
                                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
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
                                    Address
                                </label>
                                <textarea
                                    value={editingUser.address || ''}
                                    onChange={(e) => setEditingUser({ ...editingUser, address: e.target.value })}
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

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                                    Role
                                </label>
                                <select
                                    value={editingUser.role}
                                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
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
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>

                            <div style={{ display: 'flex', gap: 10 }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setEditingUser(null);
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
                                    Update User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={confirmDeleteId !== null}
                title="Delete User"
                message="Are you sure you want to delete this user? This action cannot be undone."
                confirmLabel="Delete"
                danger
                onConfirm={() => handleDeleteUser(confirmDeleteId)}
                onCancel={() => setConfirmDeleteId(null)}
            />
        </div>
    );
};

export default UsersManagement;