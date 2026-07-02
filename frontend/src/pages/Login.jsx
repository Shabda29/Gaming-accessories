import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Login = ({ onClose, onSwitchToRegister }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [localError, setLocalError] = useState('');
    const { login, error: authError } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');
        setLoading(true);

        const result = await login(formData.email, formData.password);
        
        if (result.success) {
            onClose?.();
        } else {
            setLocalError(result.error || authError || 'Login failed');
        }
        setLoading(false);
    };

    return (
        <div style={{
            maxWidth: 420,
            margin: "2rem auto",
            padding: "2.5rem",
            background: "#fff",
            borderRadius: 20,
            border: `1.5px solid #e9d5ff`,
            boxShadow: "0 8px 32px rgba(124,58,237,0.12)"
        }}>
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <div style={{ fontSize: 48, marginBottom: 8 }}>🔐</div>
                <h1 style={{ fontSize: 24, fontWeight: 900, color: "#1a0533", margin: 0 }}>
                    Welcome Back
                </h1>
                <p style={{ color: "#6b7280", fontSize: 14, marginTop: 4 }}>
                    Login to your GameGear Hub account
                </p>
            </div>

            {(localError || authError) && (
                <div style={{
                    background: "#fee2e2",
                    color: "#991b1b",
                    padding: "10px 14px",
                    borderRadius: 8,
                    fontSize: 13,
                    marginBottom: "1rem",
                    border: "1px solid #fecaca"
                }}>
                    {localError || authError}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#6b7280",
                        letterSpacing: 2,
                        marginBottom: 6
                    }}>
                        EMAIL ADDRESS
                    </label>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@example.com"
                        required
                        style={{
                            width: "100%",
                            padding: "11px 14px",
                            border: `1.5px solid #e9d5ff`,
                            borderRadius: 10,
                            fontSize: 14,
                            fontFamily: "inherit",
                            outline: "none",
                            color: "#1a0533",
                            background: "#faf9ff",
                            boxSizing: "border-box",
                            transition: "border-color 0.15s",
                        }}
                        onFocus={e => e.target.style.borderColor = "#7c3aed"}
                        onBlur={e => e.target.style.borderColor = "#e9d5ff"}
                    />
                </div>

                <div style={{ marginBottom: "1.5rem" }}>
                    <label style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#6b7280",
                        letterSpacing: 2,
                        marginBottom: 6
                    }}>
                        PASSWORD
                    </label>
                    <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="Enter your password"
                        required
                        style={{
                            width: "100%",
                            padding: "11px 14px",
                            border: `1.5px solid #e9d5ff`,
                            borderRadius: 10,
                            fontSize: 14,
                            fontFamily: "inherit",
                            outline: "none",
                            color: "#1a0533",
                            background: "#faf9ff",
                            boxSizing: "border-box",
                            transition: "border-color 0.15s",
                        }}
                        onFocus={e => e.target.style.borderColor = "#7c3aed"}
                        onBlur={e => e.target.style.borderColor = "#e9d5ff"}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        padding: "13px",
                        background: loading ? "#999" : `linear-gradient(135deg,#7c3aed,#a855f7)`,
                        border: "none",
                        borderRadius: 10,
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: 14,
                        letterSpacing: 2,
                        cursor: loading ? "not-allowed" : "pointer",
                        fontFamily: "inherit",
                        transition: "all 0.2s",
                    }}
                >
                    {loading ? "LOGGING IN..." : "LOGIN →"}
                </button>
            </form>

            <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
                <span style={{ color: "#6b7280", fontSize: 13 }}>
                    Don't have an account?{" "}
                    <span
                        onClick={onSwitchToRegister}
                        style={{
                            color: "#7c3aed",
                            fontWeight: 700,
                            cursor: "pointer",
                            textDecoration: "underline"
                        }}
                    >
                        Sign Up
                    </span>
                </span>
            </div>
        </div>
    );
};

export default Login;