import { useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const T = {
    primary: "#7c3aed",
    primaryDark: "#5b21b6",
    accent: "#a855f7",
    text: "#1a0533",
    muted: "#6b7280",
    border: "#e9d5ff",
    fieldBg: "#faf9ff",
    danger: "#dc2626",
};

// Small inline icon set (no external deps)
const Icon = ({ name, size = 17, color = T.muted }) => {
    const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
    switch (name) {
        case 'user':
            return <svg {...common}><path d="M20 21a8 8 0 0 0-16 0" /><circle cx="12" cy="7" r="4" /></svg>;
        case 'mail':
            return <svg {...common}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" /></svg>;
        case 'lock':
            return <svg {...common}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>;
        case 'phone':
            return <svg {...common}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" /></svg>;
        case 'map':
            return <svg {...common}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>;
        case 'eye':
            return <svg {...common}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>;
        case 'eyeOff':
            return <svg {...common}><path d="M9.9 4.24A10.4 10.4 0 0 1 12 4c6.5 0 10 7 10 7a17.3 17.3 0 0 1-2.68 3.94M6.6 6.6C3.9 8.3 2 12 2 12s3.5 7 10 7a10.3 10.3 0 0 0 4.85-1.2M2 2l20 20" /><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" /></svg>;
        case 'x':
            return <svg {...common}><path d="M18 6 6 18" /><path d="M6 6l12 12" /></svg>;
        case 'check':
            return <svg {...common}><path d="M20 6 9 17l-5-5" /></svg>;
        case 'alert':
            return <svg {...common}><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>;
        default:
            return null;
    }
};

const Field = ({ icon, label, required, children }) => (
    <div style={{ marginBottom: '1.1rem' }}>
        <label style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 11.5,
            fontWeight: 800,
            color: T.muted,
            letterSpacing: 1.4,
            marginBottom: 7,
            textTransform: 'uppercase',
        }}>
            {label} {required && <span style={{ color: T.accent }}>*</span>}
        </label>
        {children}
    </div>
);

const inputWrapStyle = {
    position: "relative",
    display: "flex",
    alignItems: "center",
};

const iconWrapStyle = {
    position: "absolute",
    left: 14,
    display: "flex",
    alignItems: "center",
    pointerEvents: "none",
};

const baseInputStyle = {
    width: "100%",
    padding: "12px 14px 12px 40px",
    border: `1.5px solid ${T.border}`,
    borderRadius: 12,
    fontSize: 14,
    fontFamily: "inherit",
    outline: "none",
    color: T.text,
    background: T.fieldBg,
    boxSizing: "border-box",
    transition: "border-color 0.15s, box-shadow 0.15s",
};

const focusIn = (e) => {
    e.target.style.borderColor = T.primary;
    e.target.style.boxShadow = `0 0 0 4px rgba(124,58,237,0.12)`;
};
const focusOut = (e) => {
    e.target.style.borderColor = T.border;
    e.target.style.boxShadow = "none";
};

const passwordStrength = (pwd) => {
    if (!pwd) return { label: '', pct: 0, color: T.border };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    const levels = [
        { label: 'Too short', pct: 15, color: '#dc2626' },
        { label: 'Weak', pct: 35, color: '#f97316' },
        { label: 'Okay', pct: 60, color: '#eab308' },
        { label: 'Good', pct: 80, color: '#22c55e' },
        { label: 'Strong', pct: 100, color: '#16a34a' },
    ];
    return levels[Math.min(score, levels.length - 1)];
};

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
    const [showPassword, setShowPassword] = useState(false);
    const { register, error: authError } = useAuth();

    const strength = passwordStrength(formData.password);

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
            toast.success('Account created successfully!');
        } else {
            const message = result.error || authError || 'Registration failed';
            setLocalError(message);
            toast.error(message);
        }
        setLoading(false);
    };

    const handleContinueToLogin = () => {
        setShowSuccess(false);
        onSwitchToLogin?.();
    };

    const cardShellStyle = {
        maxWidth: 460,
        width: '92vw',
        margin: "0 auto",
        background: "#fff",
        borderRadius: 22,
        border: `1.5px solid ${T.border}`,
        boxShadow: "0 24px 60px rgba(124,58,237,0.22), 0 4px 12px rgba(0,0,0,0.08)",
        overflow: "hidden",
        animation: "gg-register-pop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)",
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
    };

    if (showSuccess) {
        return (
            <>
                <style>{keyframes}</style>
                <div style={{ ...cardShellStyle, maxWidth: 420 }}>
                    <div style={{ padding: "3rem 2.5rem 2.75rem", textAlign: "center" }}>
                        <div style={{
                            width: 76,
                            height: 76,
                            borderRadius: "50%",
                            background: "linear-gradient(135deg,#10b981,#34d399)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            margin: "0 auto 20px",
                            boxShadow: "0 10px 28px rgba(16,185,129,0.38)",
                            animation: "gg-check-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both",
                        }}>
                            <Icon name="check" size={34} color="#fff" />
                        </div>
                        <h1 style={{ fontSize: 22, fontWeight: 900, color: T.text, margin: "0 0 8px" }}>
                            Account Created!
                        </h1>
                        <p style={{ color: T.muted, fontSize: 14, lineHeight: 1.6, margin: "0 0 28px" }}>
                            Your GameGear Hub account is ready. Log in with your
                            new username and password to start shopping.
                        </p>
                        <button
                            onClick={handleContinueToLogin}
                            style={{
                                width: "100%",
                                padding: "13px",
                                background: `linear-gradient(135deg,${T.primary},${T.accent})`,
                                border: "none",
                                borderRadius: 12,
                                color: "#fff",
                                fontWeight: 700,
                                fontSize: 14,
                                letterSpacing: 1.5,
                                cursor: "pointer",
                                fontFamily: "inherit",
                                boxShadow: "0 8px 20px rgba(124,58,237,0.35)",
                            }}
                        >
                            GO TO LOGIN →
                        </button>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <style>{keyframes}</style>
            <div style={cardShellStyle}>
                {/* Gradient header */}
                <div style={{
                    position: "relative",
                    background: `linear-gradient(135deg,${T.primaryDark},${T.primary} 55%,${T.accent})`,
                    padding: "2.1rem 2.25rem 1.9rem",
                    flexShrink: 0,
                }}>
                    <div style={{
                        position: "absolute", inset: 0, opacity: 0.5,
                        background: "radial-gradient(circle at 15% 20%, rgba(255,255,255,0.25), transparent 40%), radial-gradient(circle at 85% 80%, rgba(255,255,255,0.15), transparent 45%)",
                    }} />
                    <button
                        onClick={onClose}
                        aria-label="Close sign up dialog"
                        style={{
                            position: "absolute",
                            top: 14,
                            right: 14,
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            border: "none",
                            background: "rgba(255,255,255,0.18)",
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            backdropFilter: "blur(4px)",
                            transition: "background 0.15s",
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.32)"}
                        onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.18)"}
                    >
                        <Icon name="x" size={16} color="#fff" />
                    </button>
                    <div style={{ position: "relative", textAlign: "center" }}>
                        <div style={{
                            width: 58, height: 58, borderRadius: 16,
                            background: "rgba(255,255,255,0.16)",
                            border: "1px solid rgba(255,255,255,0.35)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 28, margin: "0 auto 12px",
                            boxShadow: "0 6px 18px rgba(0,0,0,0.15)",
                        }}>
                            🎮
                        </div>
                        <h1 style={{ fontSize: 23, fontWeight: 900, color: "#fff", margin: 0, letterSpacing: 0.2 }}>
                            Create Your Account
                        </h1>
                        <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 13.5, marginTop: 5 }}>
                            Join the GameGear Hub community
                        </p>
                    </div>
                </div>

                {/* Scrollable body */}
                <div style={{ padding: "1.9rem 2.25rem 2.25rem", overflowY: "auto" }}>
                    {(localError || authError) && (
                        <div style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 8,
                            background: "#fef2f2",
                            color: "#991b1b",
                            padding: "11px 14px",
                            borderRadius: 10,
                            fontSize: 13,
                            marginBottom: "1.1rem",
                            border: "1px solid #fecaca",
                            animation: "gg-shake 0.35s",
                        }}>
                            <span style={{ marginTop: 1, flexShrink: 0 }}>
                                <Icon name="alert" size={15} color="#dc2626" />
                            </span>
                            <span>{localError || authError}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <Field icon="user" label="Username" required>
                            <div style={inputWrapStyle}>
                                <span style={iconWrapStyle}><Icon name="user" /></span>
                                <input
                                    type="text"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    placeholder="Choose a username"
                                    required
                                    style={baseInputStyle}
                                    onFocus={focusIn}
                                    onBlur={focusOut}
                                />
                            </div>
                        </Field>

                        <Field icon="mail" label="Email Address" required>
                            <div style={inputWrapStyle}>
                                <span style={iconWrapStyle}><Icon name="mail" /></span>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="you@example.com"
                                    required
                                    style={baseInputStyle}
                                    onFocus={focusIn}
                                    onBlur={focusOut}
                                />
                            </div>
                        </Field>

                        <Field icon="lock" label="Password" required>
                            <div style={inputWrapStyle}>
                                <span style={iconWrapStyle}><Icon name="lock" /></span>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="Create a strong password"
                                    required
                                    minLength="6"
                                    style={{ ...baseInputStyle, paddingRight: 42 }}
                                    onFocus={focusIn}
                                    onBlur={focusOut}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(s => !s)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    style={{
                                        position: "absolute",
                                        right: 12,
                                        background: "none",
                                        border: "none",
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        padding: 4,
                                    }}
                                >
                                    <Icon name={showPassword ? "eyeOff" : "eye"} />
                                </button>
                            </div>
                            {formData.password && (
                                <div style={{ marginTop: 8 }}>
                                    <div style={{ height: 5, borderRadius: 4, background: "#f1eefc", overflow: "hidden" }}>
                                        <div style={{
                                            height: "100%",
                                            width: `${strength.pct}%`,
                                            background: strength.color,
                                            borderRadius: 4,
                                            transition: "width 0.25s, background 0.25s",
                                        }} />
                                    </div>
                                    <div style={{ fontSize: 11.5, color: strength.color, fontWeight: 700, marginTop: 4 }}>
                                        {strength.label}
                                    </div>
                                </div>
                            )}
                        </Field>

                        <div style={{ display: "flex", gap: 12 }}>
                            <div style={{ flex: 1 }}>
                                <Field icon="user" label="Full Name">
                                    <div style={inputWrapStyle}>
                                        <span style={iconWrapStyle}><Icon name="user" /></span>
                                        <input
                                            type="text"
                                            value={formData.full_name}
                                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                            placeholder="Your full name"
                                            style={baseInputStyle}
                                            onFocus={focusIn}
                                            onBlur={focusOut}
                                        />
                                    </div>
                                </Field>
                            </div>
                            <div style={{ flex: 1 }}>
                                <Field icon="phone" label="Phone">
                                    <div style={inputWrapStyle}>
                                        <span style={iconWrapStyle}><Icon name="phone" /></span>
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            placeholder="+977 98XXXXXXXX"
                                            style={baseInputStyle}
                                            onFocus={focusIn}
                                            onBlur={focusOut}
                                        />
                                    </div>
                                </Field>
                            </div>
                        </div>

                        <Field icon="map" label="Address">
                            <div style={{ position: "relative" }}>
                                <span style={{ ...iconWrapStyle, top: 13 }}><Icon name="map" /></span>
                                <textarea
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="Your shipping address"
                                    rows="2"
                                    style={{
                                        ...baseInputStyle,
                                        resize: "vertical",
                                        paddingTop: 12,
                                    }}
                                    onFocus={focusIn}
                                    onBlur={focusOut}
                                />
                            </div>
                        </Field>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: "100%",
                                padding: "14px",
                                marginTop: 6,
                                background: loading ? "#a89bc2" : `linear-gradient(135deg,${T.primary},${T.accent})`,
                                border: "none",
                                borderRadius: 12,
                                color: "#fff",
                                fontWeight: 700,
                                fontSize: 14,
                                letterSpacing: 1.5,
                                cursor: loading ? "not-allowed" : "pointer",
                                fontFamily: "inherit",
                                transition: "transform 0.15s, box-shadow 0.15s",
                                boxShadow: loading ? "none" : "0 10px 24px rgba(124,58,237,0.35)",
                            }}
                            onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = "translateY(-1px)"; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}
                        >
                            {loading ? "CREATING ACCOUNT..." : "SIGN UP →"}
                        </button>
                    </form>

                    <div style={{ textAlign: "center", marginTop: "1.4rem" }}>
                        <span style={{ color: T.muted, fontSize: 13 }}>
                            Already have an account?{" "}
                            <span
                                onClick={onSwitchToLogin}
                                style={{
                                    color: T.primary,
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
            </div>
        </>
    );
};

const keyframes = `
@keyframes gg-register-pop {
    from { opacity: 0; transform: scale(0.94) translateY(10px); }
    to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes gg-check-pop {
    from { opacity: 0; transform: scale(0.5); }
    to { opacity: 1; transform: scale(1); }
}
@keyframes gg-shake {
    10%, 90% { transform: translateX(-1px); }
    20%, 80% { transform: translateX(2px); }
    30%, 50%, 70% { transform: translateX(-4px); }
    40%, 60% { transform: translateX(4px); }
}
`;

export default Register;
