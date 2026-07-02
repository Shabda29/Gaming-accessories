import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const AdminLogin = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await login(email, password);
            if (result.success) {
                // Check if user is admin
                const user = JSON.parse(localStorage.getItem('user'));
                if (user?.role === 'admin') {
                    onLogin();
                } else {
                    setError('Access denied. Admin privileges required.');
                }
            } else {
                setError(result.error || 'Login failed');
            }
        } catch {
            setError('Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f5f0ff',
            padding: '20px'
        }}>
            <div style={{
                background: 'white',
                borderRadius: 20,
                padding: '40px',
                maxWidth: '400px',
                width: '100%',
                boxShadow: '0 8px 32px rgba(124,58,237,0.12)',
                border: '1.5px solid #e9d5ff'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ fontSize: 48, marginBottom: 8 }}>🔐</div>
                    <h1 style={{ fontSize: 24, fontWeight: 900, color: '#1a0533', margin: 0 }}>
                        Admin Login
                    </h1>
                    <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4 }}>
                        Access the admin dashboard
                    </p>
                </div>

                {error && (
                    <div style={{
                        background: '#fee2e2',
                        color: '#991b1b',
                        padding: '10px 14px',
                        borderRadius: 8,
                        fontSize: 13,
                        marginBottom: '16px',
                        border: '1px solid #fecaca'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: 12,
                            fontWeight: 700,
                            color: '#6b7280',
                            letterSpacing: 2,
                            marginBottom: 6
                        }}>
                            EMAIL ADDRESS
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@gamegearhub.com"
                            required
                            style={{
                                width: '100%',
                                padding: '11px 14px',
                                border: '1.5px solid #e9d5ff',
                                borderRadius: 10,
                                fontSize: 14,
                                outline: 'none',
                                boxSizing: 'border-box',
                                transition: 'border-color 0.15s'
                            }}
                            onFocus={e => e.target.style.borderColor = '#7c3aed'}
                            onBlur={e => e.target.style.borderColor = '#e9d5ff'}
                        />
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label style={{
                            display: 'block',
                            fontSize: 12,
                            fontWeight: 700,
                            color: '#6b7280',
                            letterSpacing: 2,
                            marginBottom: 6
                        }}>
                            PASSWORD
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            style={{
                                width: '100%',
                                padding: '11px 14px',
                                border: '1.5px solid #e9d5ff',
                                borderRadius: 10,
                                fontSize: 14,
                                outline: 'none',
                                boxSizing: 'border-box',
                                transition: 'border-color 0.15s'
                            }}
                            onFocus={e => e.target.style.borderColor = '#7c3aed'}
                            onBlur={e => e.target.style.borderColor = '#e9d5ff'}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '13px',
                            background: loading ? '#999' : 'linear-gradient(135deg,#7c3aed,#a855f7)',
                            border: 'none',
                            borderRadius: 10,
                            color: 'white',
                            fontWeight: 700,
                            fontSize: 14,
                            letterSpacing: 2,
                            cursor: loading ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        {loading ? 'LOGGING IN...' : 'LOGIN →'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;