import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Register = ({ onClose, onSwitchToLogin }) => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        full_name: '',
        phone: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);
    const [localError, setLocalError] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);
    const { register, error: authError } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');
        
        if (formData.password.length < 6) {
            setLocalError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        const result = await register(formData);
        
        if (result.success) {
            setShowSuccess(true);
        } else {
            setLocalError(result.error || authError || 'Registration failed');
        }
        setLoading(false);
    };

    const handleContinueToLogin = () => {
        setShowSuccess(false);
        onSwitchToLogin?.();
    };

    if (showSuccess) {
        return (
            <div style={{
                maxWidth: 420,
                margin: "2rem auto",
                padding: "2.75rem 2.5rem",
                background: "#fff",
                borderRadius: 20,
                border: `1.5px solid #e9d5ff`,
                boxShadow: "0 8px 32px rgba(124,58,237,0.12)",
                textAlign: "center"
            }}>
                <div style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg,#10b981,#34d399)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 36,
                    color: "#fff",
                    margin: "0 auto 18px",
                    boxShadow: "0 8px 24px rgba(16,185,129,0.35)"
                }}>
                    ✓
                </div>
                <h1 style={{ fontSize: 22, fontWeight: 900, color: "#1a0533", margin: "0 0 8px" }}>
                    Account Created!
                </h1>
                <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.6, margin: "0 0 26px" }}>
                    Your GameGear Hub account has been created successfully.
                    Please log in with your new username and password to continue.
                </p>
                <button
                    onClick={handleContinueToLogin}
                    style={{
                        width: "100%",
                        padding: "13px",
                        background: `linear-gradient(135deg,#7c3aed,#a855f7)`,
                        border: "none",
                        borderRadius: 10,
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: 14,
                        letterSpacing: 2,
                        cursor: "pointer",
                        fontFamily: "inherit",
                    }}
                >
                    GO TO LOGIN →
                </button>
            </div>
        );
    }

    return (
        <div style={{
            maxWidth: 460,
            margin: "2rem auto",
            padding: "2.5rem",
            background: "#fff",
            borderRadius: 20,
            border: `1.5px solid #e9d5ff`,
            boxShadow: "0 8px 32px rgba(124,58,237,0.12)"
        }}>
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <div style={{ fontSize: 48, marginBottom: 8 }}>🎮</div>
                <h1 style={{ fontSize: 24, fontWeight: 900, color: "#1a0533", margin: 0 }}>
                    Create Account
                </h1>
                <p style={{ color: "#6b7280", fontSize: 14, marginTop: 4 }}>
                    Join the GameGear Hub community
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
                        USERNAME *
                    </label>
                    <input
                        type="text"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        placeholder="Choose a username"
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

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#6b7280",
                        letterSpacing: 2,
                        marginBottom: 6
                    }}>
                        EMAIL ADDRESS *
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

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#6b7280",
                        letterSpacing: 2,
                        marginBottom: 6
                    }}>
                        PASSWORD * (min 6 characters)
                    </label>
                    <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="Create a strong password"
                        required
                        minLength="6"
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

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#6b7280",
                        letterSpacing: 2,
                        marginBottom: 6
                    }}>
                        FULL NAME
                    </label>
                    <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        placeholder="Your full name"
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

                <div style={{ marginBottom: "1rem" }}>
                    <label style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#6b7280",
                        letterSpacing: 2,
                        marginBottom: 6
                    }}>
                        PHONE NUMBER
                    </label>
                    <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+977 98XXXXXXXX"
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
                        ADDRESS
                    </label>
                    <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="Your shipping address"
                        rows="2"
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
                            resize: "vertical",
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
                    {loading ? "CREATING ACCOUNT..." : "SIGN UP →"}
                </button>
            </form>

            <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
                <span style={{ color: "#6b7280", fontSize: 13 }}>
                    Already have an account?{" "}
                    <span
                        onClick={onSwitchToLogin}
                        style={{
                            color: "#7c3aed",
                            fontWeight: 700,
                            cursor: "pointer",
                            textDecoration: "underline"
                        }}
                    >
                        Login
                    </span>
                </span>
            </div>
        </div>
    );
};

export default Register;