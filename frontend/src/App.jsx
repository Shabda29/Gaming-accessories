import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import CartDrawer from './components/CartDrawer';
import ProductCard from './pages/ProductCard';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/Admin/AdminDashboard'; // ADD THIS IMPORT
import Profile from './pages/Profile';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailure from './pages/PaymentFailure';
import api from './api';
import heroBg from './assets/hero-bg.jpg';

// Theme
const T = {
    bg: "#f5f0ff",
    surface: "#ffffff",
    primary: "#7c3aed",
    accent: "#f97316",
    text: "#1a0533",
    muted: "#6b7280",
    border: "#e9d5ff",
};

// Main App Content
function AppContent() {
    const { user, logout, isAuthenticated } = useAuth();
    const { getCartCount } = useCart();
    const [page, setPage] = useState('home');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cartOpen, setCartOpen] = useState(false);
    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false); // ADD THIS STATE

    // Check if user is admin
    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (userData?.role === 'admin') {
            setIsAdmin(true);
        } else {
            setIsAdmin(false);
        }
    }, [user]);

    // Handle Khalti payment callback (return_url redirect lands here)
    useEffect(() => {
        const isCallback = window.location.pathname === '/payment/callback';
        if (!isCallback) return;

        const params = new URLSearchParams(window.location.search);
        const pidx = params.get('pidx');
        const khaltiStatus = params.get('status');

        const cleanUrl = () => {
            window.history.replaceState({}, '', '/');
        };

        if (!pidx) {
            setPage('home');
            cleanUrl();
            return;
        }

        // A user-cancelled transaction has no pidx to verify server-side either,
        // but Khalti still sends one back — either way, ask the backend to confirm.
        if (khaltiStatus === 'User canceled') {
            setPage('payment-failure');
            cleanUrl();
            return;
        }

        api.post('/payment/khalti/verify', { pidx })
            .then((response) => {
                setPage(response.data.success ? 'payment-success' : 'payment-failure');
            })
            .catch(() => {
                setPage('payment-failure');
            })
            .finally(cleanUrl);
    }, []);

    // Fetch products
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                const response = await api.get('/products');
                setProducts(response.data);
            } catch (err) {
                console.error('Error fetching products:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const nav = (p) => { setPage(p); window.scrollTo(0, 0); };

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: T.bg,
                flexDirection: 'column'
            }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>⏳</div>
                <div style={{ color: T.primary, fontWeight: 700, fontSize: 18 }}>
                    Loading GameGear Hub...
                </div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: "100vh",
            background: T.bg,
            color: T.text,
            fontFamily: "'Rajdhani', sans-serif",
            display: "flex",
            flexDirection: "column"
        }}>
            {/* Navbar */}
            {page !== 'admin' && page !== 'payment-success' && page !== 'payment-failure' && <div style={{
                background: "rgba(255,255,255,0.92)",
                backdropFilter: "blur(16px)",
                borderBottom: `2px solid ${T.primary}22`,
                padding: "0 2.5rem",
                height: 66,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 2px 24px rgba(124,58,237,0.08)",
                position: "sticky",
                top: 0,
                zIndex: 100,
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => nav("home")}>
                    <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: `linear-gradient(135deg,${T.primary},${T.accent})`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 20,
                    }}>⚡</div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 22, color: T.primary, letterSpacing: 3, lineHeight: 1 }}>
                            GAMEGEAR HUB
                        </div>
                        <div style={{ fontSize: 8, letterSpacing: 5, color: T.muted }}>GAMING STORE</div>
                    </div>
                </div>

                <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                    {["home", "shop", "deals", "about", "contact"].map((id) => (
                        <button
                            key={id}
                            onClick={() => nav(id)}
                            style={{
                                padding: "8px 16px",
                                borderRadius: 8,
                                border: "none",
                                cursor: "pointer",
                                fontFamily: "inherit",
                                fontWeight: 700,
                                fontSize: 13,
                                letterSpacing: 1.5,
                                background: page === id ? `linear-gradient(135deg,${T.primary},#a855f7)` : "transparent",
                                color: page === id ? "#fff" : T.muted,
                                transition: "all 0.15s",
                                textTransform: "uppercase",
                            }}
                        >
                            {id}
                        </button>
                    ))}
                    
                    {/* ============================================================ */}
                    {/* ADD THIS ADMIN BUTTON SECTION - Place it here, before the Auth Buttons */}
                    {/* ============================================================ */}
                    {isAdmin && (
                        <button
                            onClick={() => nav('admin')}
                            style={{
                                padding: "8px 16px",
                                borderRadius: 8,
                                border: "none",
                                cursor: "pointer",
                                fontFamily: "inherit",
                                fontWeight: 700,
                                fontSize: 13,
                                letterSpacing: 1.5,
                                background: page === 'admin' ? `linear-gradient(135deg,#7c3aed,#a855f7)` : "transparent",
                                color: page === 'admin' ? "#fff" : "#7c3aed",
                                transition: "all 0.15s",
                            }}
                        >
                            ⚡ ADMIN
                        </button>
                    )}
                    {/* ============================================================ */}
                    
                    {/* Auth Buttons */}
                    {isAuthenticated ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 8 }}>
                            <span
                                onClick={() => nav('profile')}
                                style={{
                                    fontSize: 13,
                                    color: T.primary,
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    padding: "6px 12px",
                                    borderRadius: 8,
                                    background: page === 'profile' ? `${T.primary}15` : 'transparent'
                                }}
                            >
                                👋 {user?.full_name}
                            </span>
                            <button
                                onClick={() => {
                                    nav('home');
                                    logout();
                                }}
                                style={{
                                    padding: "6px 14px",
                                    borderRadius: 8,
                                    border: `1.5px solid #ef4444`,
                                    background: "transparent",
                                    color: "#ef4444",
                                    cursor: "pointer",
                                    fontWeight: 700,
                                    fontSize: 12,
                                    fontFamily: "inherit",
                                }}
                            >
                                LOGOUT
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: "flex", gap: 4, marginLeft: 8 }}>
                            <button
                                onClick={() => setShowLogin(true)}
                                style={{
                                    padding: "6px 14px",
                                    borderRadius: 8,
                                    border: `1.5px solid ${T.primary}`,
                                    background: "transparent",
                                    color: T.primary,
                                    cursor: "pointer",
                                    fontWeight: 700,
                                    fontSize: 12,
                                    fontFamily: "inherit",
                                }}
                            >
                                LOGIN
                            </button>
                            <button
                                onClick={() => setShowRegister(true)}
                                style={{
                                    padding: "6px 14px",
                                    borderRadius: 8,
                                    border: "none",
                                    background: `linear-gradient(135deg,${T.primary},#a855f7)`,
                                    color: "#fff",
                                    cursor: "pointer",
                                    fontWeight: 700,
                                    fontSize: 12,
                                    fontFamily: "inherit",
                                }}
                            >
                                SIGN UP
                            </button>
                        </div>
                    )}
                </div>

                <button
                    onClick={() => setCartOpen(true)}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "9px 18px",
                        background: `linear-gradient(135deg,${T.accent},#fb923c)`,
                        border: "none",
                        borderRadius: 8,
                        cursor: "pointer",
                        fontFamily: "inherit",
                        fontWeight: 700,
                        fontSize: 13,
                        color: "#fff",
                        letterSpacing: 1,
                        position: "relative",
                    }}
                >
                    🛒 CART
                    {getCartCount() > 0 && (
                        <span style={{
                            position: "absolute",
                            top: -8,
                            right: -8,
                            minWidth: 20,
                            height: 20,
                            padding: "0 5px",
                            borderRadius: 10,
                            background: T.primary,
                            color: "#fff",
                            fontSize: 11,
                            fontWeight: 800,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: "2px solid #fff",
                            boxShadow: "0 2px 6px rgba(124,58,237,0.5)",
                            lineHeight: 1,
                        }}>
                            {getCartCount() > 99 ? "99+" : getCartCount()}
                        </span>
                    )}
                </button>
            </div>}

            {/* Auth Modals */}
            {showLogin && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    background: "rgba(0,0,0,0.5)",
                    zIndex: 1000,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(4px)"
                }} onClick={() => setShowLogin(false)}>
                    <div onClick={e => e.stopPropagation()}>
                        <Login 
                            onClose={() => {
                                setShowLogin(false);
                                nav('home');
                            }}
                            onSwitchToRegister={() => {
                                setShowLogin(false);
                                setShowRegister(true);
                            }}
                        />
                    </div>
                </div>
            )}

            {showRegister && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    background: "rgba(0,0,0,0.5)",
                    zIndex: 1000,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(4px)"
                }} onClick={() => setShowRegister(false)}>
                    <div onClick={e => e.stopPropagation()}>
                        <Register 
                            onClose={() => {
                                setShowRegister(false);
                                nav('home');
                            }}
                            onSwitchToLogin={() => {
                                setShowRegister(false);
                                setShowLogin(true);
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Cart Drawer */}
            <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

            {/* ============================================================ */}
            {/* ADD THIS ADMIN PAGE RENDERING - Place it before the regular pages */}
            {/* ============================================================ */}
            <div style={{ flex: 1 }}>
                {page === 'admin' && <AdminDashboard onGoHome={() => nav('home')} />}
                {page === 'payment-success' && <PaymentSuccess onContinueShopping={() => nav('home')} />}
                {page === 'payment-failure' && (
                    <PaymentFailure
                        onRetry={() => nav('home')}
                        onBackToCart={() => { nav('home'); setCartOpen(true); }}
                    />
                )}
                {page === 'profile' && isAuthenticated && <Profile />}
                {page === "home" && <HomePage products={products} setPage={nav} />}
                {page === "shop" && <ShopPage products={products} />}
                {page === "deals" && <DealsPage products={products} />}
                {page === "about" && <AboutPage setPage={nav} />}
                {page === "contact" && <ContactPage />}
            </div>
            {/* ============================================================ */}

            {/* Footer */}
            <footer style={{ background: T.text, color: "rgba(255,255,255,0.6)", marginTop: "auto" }}>
                <div style={{
                    maxWidth: 1300,
                    margin: "0 auto",
                    padding: "3.5rem 2.5rem 2rem",
                    display: "grid",
                    gridTemplateColumns: "1.4fr 1fr 1.2fr",
                    gap: 32,
                }}>
                    {/* Brand */}
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                            <div style={{
                                width: 36,
                                height: 36,
                                borderRadius: 9,
                                background: `linear-gradient(135deg,${T.primary},${T.accent})`,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 18,
                            }}>⚡</div>
                            <div style={{ fontWeight: 900, fontSize: 17, color: "#fff", letterSpacing: 2 }}>
                                GAMEGEAR HUB
                            </div>
                        </div>
                        <p style={{ fontSize: 13.5, lineHeight: 1.7, maxWidth: 320, margin: 0 }}>
                            Kathmandu's destination for premium gaming gear — headsets, keyboards,
                            monitors, and more, curated for gamers who play to win.
                        </p>
                        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                            {["𝕏", "IG", "YT", "DC"].map((s) => (
                                <div key={s} style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 8,
                                    background: "rgba(255,255,255,0.08)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 11,
                                    fontWeight: 700,
                                    color: "rgba(255,255,255,0.7)",
                                    cursor: "pointer",
                                    transition: "background 0.15s",
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = T.primary}
                                onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}
                                >
                                    {s}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#fff", letterSpacing: 1.5, marginBottom: 16, textTransform: "uppercase" }}>
                            Quick Links
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            {["home", "shop", "deals", "about", "contact"].map((id) => (
                                <span
                                    key={id}
                                    onClick={() => nav(id)}
                                    style={{
                                        fontSize: 13.5,
                                        cursor: "pointer",
                                        textTransform: "capitalize",
                                        color: "rgba(255,255,255,0.6)",
                                        width: "fit-content",
                                        transition: "color 0.15s",
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.color = T.primary}
                                    onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.6)"}
                                >
                                    {id}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Contact */}
                    <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: "#fff", letterSpacing: 1.5, marginBottom: 16, textTransform: "uppercase" }}>
                            Contact Us
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                                <span style={{ fontSize: 15 }}>✉️</span>
                                <div>
                                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: 1 }}>EMAIL</div>
                                    <div style={{ fontSize: 13.5, color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>Gamegearhub@gmail.com</div>
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                                <span style={{ fontSize: 15 }}>📞</span>
                                <div>
                                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: 1 }}>PHONE</div>
                                    <div style={{ fontSize: 13.5, color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>+977 9741831161</div>
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                                <span style={{ fontSize: 15 }}>📍</span>
                                <div>
                                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: 1 }}>ADDRESS</div>
                                    <div style={{ fontSize: 13.5, color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>Kathmandu, Nepal</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                    <div style={{
                        maxWidth: 1300,
                        margin: "0 auto",
                        padding: "1.25rem 2.5rem",
                        display: "flex",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 8,
                        fontSize: 12.5,
                    }}>
                        <span>© 2026 GAMEGEAR HUB · ALL RIGHTS RESERVED</span>
                        <span>KATHMANDU, NEPAL · ALL PRICES IN NPR</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

// ==================== HOME PAGE ====================
function HomePage({ products, setPage }) {
    const featured = products.slice(0, 4);
    const deals = products.filter(p => p.original_price && p.original_price > p.price).slice(0, 4);

    const stats = [
        { icon: '📦', value: '20+', label: 'Products' },
        { icon: '🎮', value: '7K+', label: 'Happy Gamers' },
        { icon: '🚚', value: '24/7', label: 'Fast Delivery' },
        { icon: '⭐', value: '4.5', label: 'Avg Rating' },
    ];

    const perks = [
        { icon: '🎯', title: 'Best Quality', desc: 'Every product hand-picked and tested by real gamers.' },
        { icon: '💳', title: 'Secure Checkout', desc: 'Encrypted payments with local delivery across Nepal.' },
        { icon: '🛠️', title: 'Trusted Support', desc: 'Real humans ready to help before and after your order.' },
    ];

    return (
        <div>
            {/* Hero */}
            <div style={{
                position: 'relative',
                overflow: 'hidden',
                background: `radial-gradient(120% 140% at 15% 15%, #a855f7 0%, ${T.primary} 45%, #5b21b6 100%), url(${heroBg})`,
                backgroundBlendMode: 'overlay',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: '#fff',
                padding: '5.5rem 2.5rem 5rem',
            }}>
                {/* decorative glow blobs */}
                <div style={{
                    position: 'absolute', top: -80, right: -60, width: 340, height: 340,
                    borderRadius: '50%', background: `${T.accent}55`, filter: 'blur(70px)', pointerEvents: 'none'
                }} />
                <div style={{
                    position: 'absolute', bottom: -100, left: -60, width: 300, height: 300,
                    borderRadius: '50%', background: '#ffffff22', filter: 'blur(80px)', pointerEvents: 'none'
                }} />

                <div style={{
                    maxWidth: 1300,
                    margin: '0 auto',
                    position: 'relative',
                    display: 'grid',
                    gridTemplateColumns: '1.15fr 0.85fr',
                    gap: 40,
                    alignItems: 'center'
                }}>
                    <div>
                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '6px 14px',
                            borderRadius: 999,
                            background: 'rgba(255,255,255,0.15)',
                            fontSize: 12,
                            fontWeight: 700,
                            letterSpacing: 1.5,
                            marginBottom: 20,
                            textTransform: 'uppercase'
                        }}>
                             GAMEGEAR HUB
                        </div>
                        <h1 style={{ fontSize: 48, fontWeight: 900, margin: '0 0 16px', letterSpacing: 0.5, lineHeight: 1.08 }}>
                            LEVEL UP YOUR<br />GAMING SETUP
                        </h1>
                        <p style={{ fontSize: 16.5, opacity: 0.92, maxWidth: 480, margin: '0 0 30px', lineHeight: 1.6 }}>
                            Premium headsets, keyboards, monitors, and more — curated for gamers
                            who play to win. Fast delivery across Nepal.
                        </p>
                        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                            <button
                                onClick={() => setPage('shop')}
                                style={{
                                    padding: '15px 34px',
                                    background: T.accent,
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 10,
                                    fontWeight: 800,
                                    fontSize: 15,
                                    letterSpacing: 1,
                                    cursor: 'pointer',
                                    boxShadow: '0 10px 30px rgba(249,115,22,0.35)'
                                }}
                            >
                                SHOP NOW →
                            </button>
                            <button
                                onClick={() => setPage('deals')}
                                style={{
                                    padding: '15px 34px',
                                    background: 'rgba(255,255,255,0.1)',
                                    color: '#fff',
                                    border: '1.5px solid rgba(255,255,255,0.5)',
                                    borderRadius: 10,
                                    fontWeight: 800,
                                    fontSize: 15,
                                    letterSpacing: 1,
                                    cursor: 'pointer'
                                }}
                            >
                                VIEW DEALS 🔥
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                     
                    </div>
                </div>

                {/* Stats bar */}
                <div style={{
                    maxWidth: 1100,
                    margin: '3.5rem auto 0',
                    position: 'relative',
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 18,
                    padding: '1.5rem 2rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: 12,
                    backdropFilter: 'blur(6px)'
                }}>
                    {stats.map(s => (
                        <div key={s.label} style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 22 }}>{s.icon}</div>
                            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 2 }}>{s.value}</div>
                            <div style={{ fontSize: 11.5, opacity: 0.8, letterSpacing: 0.5 }}>{s.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Perks strip */}
            <div style={{ maxWidth: 1300, margin: '0 auto', padding: '3.5rem 2.5rem 0' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 20
                }}>
                    {perks.map(p => (
                        <div key={p.title} style={{
                            background: '#fff',
                            border: `1.5px solid ${T.border}`,
                            borderRadius: 16,
                            padding: '1.5rem',
                            display: 'flex',
                            gap: 14,
                            alignItems: 'flex-start'
                        }}>
                            <div style={{
                                fontSize: 24,
                                width: 46,
                                height: 46,
                                minWidth: 46,
                                borderRadius: 12,
                                background: `${T.primary}15`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>{p.icon}</div>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: 15, color: T.text }}>{p.title}</div>
                                <div style={{ color: T.muted, fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>{p.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Featured Products */}
            <div style={{ maxWidth: 1300, margin: '0 auto', padding: '3.5rem 2.5rem 4rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <div>
                        <h2 style={{ fontSize: 26, fontWeight: 800, color: T.text, margin: 0 }}>
                            Featured Products
                        </h2>
                        <p style={{ color: T.muted, fontSize: 13.5, margin: '4px 0 0' }}>
                            Hand-picked gear our community loves right now.
                        </p>
                    </div>
                    <button
                        onClick={() => setPage('shop')}
                        style={{
                            padding: '10px 20px',
                            background: 'transparent',
                            color: T.primary,
                            border: `1.5px solid ${T.primary}`,
                            borderRadius: 10,
                            fontWeight: 700,
                            fontSize: 13,
                            letterSpacing: 0.5,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        View All →
                    </button>
                </div>
                {featured.length === 0 ? (
                    <div style={{ color: T.muted }}>No products available right now.</div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                        gap: 20
                    }}>
                        {featured.map(product => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Deals */}
            {deals.length > 0 && (
                <div style={{ maxWidth: 1300, margin: '0 auto', padding: '0 2.5rem 4rem' }}>
                    <div style={{
                        background: `linear-gradient(135deg, #fff7ed, #fff)`,
                        border: `1.5px solid ${T.accent}30`,
                        borderRadius: 20,
                        padding: '2rem 2rem 2.25rem',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
                            <div>
                                <h2 style={{ fontSize: 26, fontWeight: 800, color: T.text, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                                    Hot Deals <span>🔥</span>
                                </h2>
                                <p style={{ color: T.muted, fontSize: 13.5, margin: '4px 0 0' }}>
                                    Limited-time discounts — grab them before they're gone.
                                </p>
                            </div>
                            <button
                                onClick={() => setPage('deals')}
                                style={{
                                    padding: '10px 20px',
                                    background: T.accent,
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 10,
                                    fontWeight: 700,
                                    fontSize: 13,
                                    letterSpacing: 0.5,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                View All Deals →
                            </button>
                        </div>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                            gap: 20
                        }}>
                            {deals.map(product => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* CTA Banner */}
            <div style={{ maxWidth: 1300, margin: '0 auto 4rem', padding: '0 2.5rem' }}>
                <div style={{
                    background: `linear-gradient(135deg, ${T.text}, #2d1155)`,
                    borderRadius: 20,
                    padding: '2.5rem 3rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 20,
                    color: '#fff'
                }}>
                    <div>
                        <div style={{ fontSize: 20, fontWeight: 800 }}>Ready to gear up?</div>
                        <div style={{ fontSize: 13.5, opacity: 0.75, marginTop: 4 }}>
                            Browse the full catalog and find your next favorite piece of kit.
                        </div>
                    </div>
                    <button
                        onClick={() => setPage('shop')}
                        style={{
                            padding: '14px 30px',
                            background: `linear-gradient(135deg,${T.primary},${T.accent})`,
                            color: '#fff',
                            border: 'none',
                            borderRadius: 10,
                            fontWeight: 800,
                            fontSize: 14,
                            letterSpacing: 1,
                            cursor: 'pointer'
                        }}
                    >
                        EXPLORE SHOP →
                    </button>
                </div>
            </div>
        </div>
    );
}

// ==================== SHOP PAGE ====================
function ShopPage({ products }) {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');

    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

    const filtered = products.filter(p => {
        const matchesSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = !category || p.category === category;
        return matchesSearch && matchesCategory;
    });

    return (
        <div style={{ maxWidth: 1300, margin: '0 auto', padding: '2.5rem' }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: T.text, marginBottom: 20 }}>
                Shop All Products
            </h1>

            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        flex: '1 1 260px',
                        padding: '11px 16px',
                        borderRadius: 10,
                        border: `1.5px solid ${T.border}`,
                        fontSize: 14,
                        outline: 'none',
                        fontFamily: 'inherit'
                    }}
                />
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{
                        padding: '11px 16px',
                        borderRadius: 10,
                        border: `1.5px solid ${T.border}`,
                        fontSize: 14,
                        outline: 'none',
                        fontFamily: 'inherit',
                        background: '#fff',
                        color: T.text
                    }}
                >
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
            </div>

            {filtered.length === 0 ? (
                <div style={{ color: T.muted, textAlign: 'center', padding: '3rem 0' }}>
                    No products match your search.
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                    gap: 20
                }}>
                    {filtered.map(product => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// ==================== DEALS PAGE ====================
function DealsPage({ products }) {
    const deals = products.filter(p => p.original_price && p.original_price > p.price);

    return (
        <div style={{ maxWidth: 1300, margin: '0 auto', padding: '2.5rem' }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: T.text, marginBottom: 20 }}>
                Hot Deals 🔥
            </h1>

            {deals.length === 0 ? (
                <div style={{ color: T.muted, textAlign: 'center', padding: '3rem 0' }}>
                    No active deals right now — check back soon!
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                    gap: 20
                }}>
                    {deals.map(product => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// ==================== ABOUT PAGE ====================
function AboutPage({ setPage }) {
    const features = [
        { icon: '🎯', title: 'Quality Products', desc: 'Curated selection of premium gaming gear, tested by real gamers before it ever reaches our shelves.' },
        { icon: '💯', title: 'Satisfaction Guaranteed', desc: 'We stand behind every product we sell with honest support before and after your order.' },
        { icon: '🚀', title: 'Fast Shipping', desc: "Quick delivery across Nepal so you're back in the game, not waiting on a package." },
        { icon: '💳', title: 'Secure Checkout', desc: 'Encrypted payments and transparent pricing — no surprises at checkout.' },
    ];

    const stats = [
        { value: '20+', label: 'Products' },
        { value: '7K+', label: 'Happy Gamers' },
        { value: '4.5★', label: 'Avg Rating' },
        { value: '24/7', label: 'Support' },
    ];

    const values = [
        { icon: '🕹️', title: 'By Gamers, For Gamers', desc: "Every piece of gear is chosen because we'd want it on our own desk." },
        { icon: '🇳🇵', title: 'Proudly Nepali', desc: 'Based in Kathmandu and built to serve the local gaming community first.' },
        { icon: '🤝', title: 'Real Support', desc: 'A real person answers when something goes wrong — no chatbots hiding behind FAQs.' },
    ];

    return (
        <div>
            {/* Hero band */}
            <div style={{
                position: 'relative',
                overflow: 'hidden',
                background: `radial-gradient(120% 140% at 85% 20%, #a855f7 0%, ${T.primary} 50%, #4c1d95 100%)`,
                color: '#fff',
                padding: '4.5rem 2.5rem 3.5rem',
                textAlign: 'center'
            }}>
                <div style={{
                    position: 'absolute', top: -60, left: -60, width: 260, height: 260,
                    borderRadius: '50%', background: `${T.accent}45`, filter: 'blur(70px)', pointerEvents: 'none'
                }} />
                <div style={{
                    position: 'absolute', bottom: -80, right: -40, width: 260, height: 260,
                    borderRadius: '50%', background: '#ffffff22', filter: 'blur(70px)', pointerEvents: 'none'
                }} />
                <div style={{ position: 'relative', maxWidth: 700, margin: '0 auto' }}>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 16px',
                        borderRadius: 999,
                        background: 'rgba(255,255,255,0.15)',
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: 2,
                        marginBottom: 18,
                        textTransform: 'uppercase'
                    }}>
                        ⚡ Our Story
                    </div>
                    <h1 style={{ fontSize: 42, fontWeight: 900, margin: '0 0 14px', lineHeight: 1.15 }}>
                        Built for Gamers,<br />by Gamers
                    </h1>
                    <p style={{ fontSize: 15.5, opacity: 0.9, lineHeight: 1.7, margin: 0 }}>
                        GameGear Hub is Kathmandu's destination for premium gaming gear — headsets,
                        keyboards, monitors, and more, curated for gamers who play to win.
                    </p>
                </div>

                <div style={{
                    maxWidth: 900,
                    margin: '2.75rem auto 0',
                    position: 'relative',
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 18,
                    padding: '1.25rem 2rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: 12,
                    backdropFilter: 'blur(6px)'
                }}>
                    {stats.map(s => (
                        <div key={s.label} style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 22, fontWeight: 900 }}>{s.value}</div>
                            <div style={{ fontSize: 11.5, opacity: 0.8, letterSpacing: 0.5 }}>{s.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Story section */}
            <div style={{ maxWidth: 1100, margin: '0 auto', padding: '4rem 2.5rem' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 40,
                    alignItems: 'center'
                }}>
                    <div>
                        <div style={{ fontSize: 12, fontWeight: 800, color: T.primary, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 }}>
                            Our Mission
                        </div>
                        <h2 style={{ fontSize: 28, fontWeight: 800, color: T.text, margin: '0 0 16px', lineHeight: 1.25 }}>
                            Top-tier gear, without the top-tier markup
                        </h2>
                        <p style={{ color: T.muted, fontSize: 14.5, lineHeight: 1.8, margin: '0 0 14px' }}>
                            We're passionate about gaming and dedicated to giving gamers the best
                            equipment to level up their experience. From headsets and keyboards to
                            monitors and chairs, every product is hand-picked with one question in mind:
                            would we use this ourselves?
                        </p>
                        <p style={{ color: T.muted, fontSize: 14.5, lineHeight: 1.8, margin: 0 }}>
                            Our mission is to offer top-tier gaming products at competitive prices, so
                            every gamer in Nepal can get the gear they need to compete, create, and play
                            at their best.
                        </p>
                    </div>
                    <div style={{
                        background: `linear-gradient(135deg, ${T.primary}12, ${T.accent}12)`,
                        border: `1.5px solid ${T.border}`,
                        borderRadius: 24,
                        padding: '3rem 2rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 16,
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: 90 }}>🎮</div>
                        <div style={{ fontWeight: 800, fontSize: 17, color: T.text }}>
                            Kathmandu, Nepal
                        </div>
                        <div style={{ color: T.muted, fontSize: 13, maxWidth: 260 }}>
                            Serving the local gaming community with fast delivery and gear that's actually worth the hype.
                        </div>
                    </div>
                </div>
            </div>

            {/* What we value */}
            <div style={{ background: T.surface, borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}` }}>
                <div style={{ maxWidth: 1100, margin: '0 auto', padding: '3.5rem 2.5rem' }}>
                    <h2 style={{ fontSize: 24, fontWeight: 800, color: T.text, margin: '0 0 24px', textAlign: 'center' }}>
                        What We Value
                    </h2>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: 20
                    }}>
                        {values.map(v => (
                            <div key={v.title} style={{
                                background: T.bg,
                                borderRadius: 16,
                                padding: '1.75rem',
                                textAlign: 'center',
                                border: `1.5px solid ${T.border}`
                            }}>
                                <div style={{ fontSize: 32, marginBottom: 10 }}>{v.icon}</div>
                                <div style={{ fontWeight: 800, fontSize: 15, color: T.text, marginBottom: 6 }}>{v.title}</div>
                                <div style={{ color: T.muted, fontSize: 13, lineHeight: 1.6 }}>{v.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Why choose us */}
            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '4rem 2.5rem' }}>
                <h2 style={{ fontSize: 24, fontWeight: 800, color: T.text, margin: '0 0 24px', textAlign: 'center' }}>
                    Why Choose GameGear Hub
                </h2>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                    gap: 20
                }}>
                    {features.map(f => (
                        <div key={f.title} style={{
                            background: '#fff',
                            border: `1.5px solid ${T.border}`,
                            borderRadius: 16,
                            padding: '1.75rem',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.transform = 'translateY(-4px)';
                            e.currentTarget.style.boxShadow = `0 12px 30px ${T.primary}20`;
                            e.currentTarget.style.borderColor = T.primary;
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                            e.currentTarget.style.borderColor = T.border;
                        }}>
                            <div style={{
                                fontSize: 24,
                                width: 52,
                                height: 52,
                                borderRadius: 14,
                                background: `${T.primary}15`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: 14
                            }}>{f.icon}</div>
                            <div style={{ fontWeight: 800, fontSize: 15.5, color: T.text, marginBottom: 6 }}>{f.title}</div>
                            <div style={{ color: T.muted, fontSize: 13, lineHeight: 1.6 }}>{f.desc}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* CTA */}
            <div style={{ maxWidth: 1300, margin: '0 auto 4rem', padding: '0 2.5rem' }}>
                <div style={{
                    background: `linear-gradient(135deg, ${T.text}, #2d1155)`,
                    borderRadius: 20,
                    padding: '2.5rem 3rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 20,
                    color: '#fff'
                }}>
                    <div>
                        <div style={{ fontSize: 20, fontWeight: 800 }}>Ready to gear up?</div>
                        <div style={{ fontSize: 13.5, opacity: 0.75, marginTop: 4 }}>
                            Browse the full catalog and find your next favorite piece of kit.
                        </div>
                    </div>
                    <button
                        onClick={() => setPage && setPage('shop')}
                        style={{
                            padding: '14px 30px',
                            background: `linear-gradient(135deg,${T.primary},${T.accent})`,
                            color: '#fff',
                            border: 'none',
                            borderRadius: 10,
                            fontWeight: 800,
                            fontSize: 14,
                            letterSpacing: 1,
                            cursor: 'pointer'
                        }}
                    >
                        EXPLORE SHOP →
                    </button>
                </div>
            </div>
        </div>
    );
}

// ==================== CONTACT PAGE ====================
function ContactPage() {
    const [openFaq, setOpenFaq] = useState(0);
    const [copied, setCopied] = useState('');

    const quickActions = [
        {
            icon: '✉️',
            title: 'Email Us',
            desc: 'Gamegearhub@gmail.com',
            action: 'mailto:Gamegearhub@gmail.com',
            color: T.primary,
            cta: 'Send Email'
        },
        {
            icon: '📞',
            title: 'Call Us',
            desc: '+974 1831161',
            action: 'tel:+9741831161',
            color: T.accent,
            cta: 'Call Now'
        },
        {
            icon: '💬',
            title: 'WhatsApp Chat',
            desc: 'Quick replies, 9AM – 8PM',
            action: 'https://wa.me/9779741831161',
            color: '#22c55e',
            cta: 'Start Chat'
        },
        // {
        //     icon: '📍',
        //     title: 'Get Directions',
        //     desc: 'Kathmandu, Nepal',
        //     action: 'https://www.google.com/maps/search/?api=1&query=Kathmandu+Nepal',
        //     color: '#0ea5e9',
        //     cta: 'Open Map'
        // },
    ];

    const hours = [
        { day: 'Sunday – Friday', time: '9:00 AM – 8:00 PM' },
        { day: 'Saturday', time: '10:00 AM – 5:00 PM' },
    ];

    const faqs = [
        {
            q: 'How long does delivery take?',
            a: "Orders within Kathmandu Valley usually arrive within 1–2 business days. Outside the valley, delivery typically takes 3–5 business days depending on the destination."
        },
        {
            q: 'What payment methods do you accept?',
            a: 'We accept major digital wallets and cards through our secure checkout, along with cash on delivery in select areas.'
        },
        {
            q: 'Can I return or exchange a product?',
            a: 'Yes — unused items in original packaging can be returned or exchanged within 7 days of delivery. Reach out to our support team to start the process.'
        },
        {
            q: 'Do you offer warranty on gaming gear?',
            a: 'Most headsets, keyboards, and peripherals come with manufacturer warranty ranging from 6 months to 2 years. Warranty details are listed on each product page.'
        },
        {
            q: "What's the fastest way to reach support?",
            a: 'WhatsApp is usually the fastest way to get a response during business hours. For anything urgent outside those hours, email is best.'
        },
    ];

    const handleCopy = (text, label) => {
        navigator.clipboard?.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(''), 2000);
    };

    return (
        <div>
            {/* Hero */}
            <div style={{
                position: 'relative',
                overflow: 'hidden',
                background: `radial-gradient(120% 140% at 85% 20%, #a855f7 0%, ${T.primary} 50%, #4c1d95 100%)`,
                color: '#fff',
                padding: '4rem 2.5rem 3.25rem',
                textAlign: 'center'
            }}>
                <div style={{
                    position: 'absolute', top: -60, left: -60, width: 260, height: 260,
                    borderRadius: '50%', background: `${T.accent}45`, filter: 'blur(70px)', pointerEvents: 'none'
                }} />
                <div style={{
                    position: 'absolute', bottom: -80, right: -40, width: 260, height: 260,
                    borderRadius: '50%', background: '#ffffff22', filter: 'blur(70px)', pointerEvents: 'none'
                }} />
                <div style={{ position: 'relative', maxWidth: 640, margin: '0 auto' }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px',
                        borderRadius: 999, background: 'rgba(255,255,255,0.15)', fontSize: 12, fontWeight: 700,
                        letterSpacing: 2, marginBottom: 16, textTransform: 'uppercase'
                    }}>
                        💬 We're here to help
                    </div>
                    <h1 style={{ fontSize: 36, fontWeight: 900, margin: '0 0 12px', lineHeight: 1.15 }}>
                        Get in Touch
                    </h1>
                    <p style={{ fontSize: 15, opacity: 0.9, lineHeight: 1.7, margin: 0 }}>
                        Skip the forms — reach us directly through whichever channel is fastest for you.
                    </p>
                </div>
            </div>

            {/* Quick action cards */}
            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 2.5rem 0' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                    gap: 20
                }}>
                    {quickActions.map(action => (
                        <a
                            key={action.title}
                            href={action.action}
                            target={action.action.startsWith('http') ? '_blank' : undefined}
                            rel={action.action.startsWith('http') ? 'noopener noreferrer' : undefined}
                            style={{
                                background: '#fff',
                                border: `1.5px solid ${T.border}`,
                                borderRadius: 18,
                                padding: '1.75rem 1.5rem',
                                textDecoration: 'none',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                textAlign: 'center',
                                gap: 6,
                                transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-6px)';
                                e.currentTarget.style.boxShadow = `0 14px 32px ${action.color}25`;
                                e.currentTarget.style.borderColor = action.color;
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                                e.currentTarget.style.borderColor = T.border;
                            }}
                        >
                            <div style={{
                                width: 54, height: 54, borderRadius: 14,
                                background: `${action.color}15`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 26, marginBottom: 6
                            }}>
                                {action.icon}
                            </div>
                            <div style={{ fontWeight: 800, fontSize: 15.5, color: T.text }}>{action.title}</div>
                            <div style={{ color: T.muted, fontSize: 13 }}>{action.desc}</div>
                            <div style={{
                                marginTop: 10,
                                padding: '7px 18px',
                                borderRadius: 999,
                                background: action.color,
                                color: '#fff',
                                fontSize: 12,
                                fontWeight: 700,
                                letterSpacing: 0.5
                            }}>
                                {action.cta}
                            </div>
                        </a>
                    ))}
                </div>
            </div>

            {/* Business info + hours */}
            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 2.5rem 0' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(260px, 1fr) minmax(260px, 1fr)',
                    gap: 20
                }}>
                    {/* Store details */}
                    <div style={{
                        background: '#fff',
                        border: `1.5px solid ${T.border}`,
                        borderRadius: 18,
                        padding: '1.75rem'
                    }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800, color: T.text }}>
                            Store Details
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {[
                                { label: 'EMAIL', value: 'Gamegearhub@gmail.com' },
                                { label: 'PHONE', value: '9741831161' },
                                { label: 'ADDRESS', value: 'Kathmandu, Nepal' },
                            ].map(row => (
                                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                                    <div>
                                        <div style={{ fontSize: 10.5, color: T.muted, fontWeight: 700, letterSpacing: 1.5 }}>{row.label}</div>
                                        <div style={{ color: T.text, fontWeight: 600, fontSize: 14.5 }}>{row.value}</div>
                                    </div>
                                    <button
                                        onClick={() => handleCopy(row.value, row.label)}
                                        style={{
                                            padding: '6px 12px',
                                            borderRadius: 8,
                                            border: `1.5px solid ${T.border}`,
                                            background: copied === row.label ? '#dcfce7' : 'transparent',
                                            color: copied === row.label ? '#166534' : T.primary,
                                            fontWeight: 700,
                                            fontSize: 11.5,
                                            cursor: 'pointer',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        {copied === row.label ? '✓ Copied' : 'Copy'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Hours */}
                    <div style={{
                        background: '#fff',
                        border: `1.5px solid ${T.border}`,
                        borderRadius: 18,
                        padding: '1.75rem'
                    }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800, color: T.text }}>
                            🕐 Support Hours
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {hours.map(h => (
                                <div key={h.day} style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                    background: T.bg, borderRadius: 10, padding: '12px 16px'
                                }}>
                                    <span style={{ fontWeight: 700, fontSize: 13.5, color: T.text }}>{h.day}</span>
                                    <span style={{ fontWeight: 600, fontSize: 13, color: T.muted }}>{h.time}</span>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: 14, fontSize: 12.5, color: T.muted, lineHeight: 1.6 }}>
                            Messages sent outside these hours are answered first thing the next business day.
                        </div>
                    </div>
                </div>
            </div>

            {/* FAQ accordion */}
            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 2.5rem 4rem' }}>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: T.text, marginBottom: 4 }}>
                    Frequently Asked Questions
                </h2>
                <p style={{ color: T.muted, fontSize: 13.5, margin: '0 0 20px' }}>
                    Quick answers before you reach out — your question might already be covered here.
                </p>
                <div style={{
                    background: '#fff',
                    border: `1.5px solid ${T.border}`,
                    borderRadius: 18,
                    overflow: 'hidden'
                }}>
                    {faqs.map((faq, i) => (
                        <div key={faq.q} style={{ borderBottom: i < faqs.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                            <button
                                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                                style={{
                                    width: '100%',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: 12,
                                    padding: '18px 22px',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    fontFamily: 'inherit'
                                }}
                            >
                                <span style={{ fontWeight: 700, fontSize: 14.5, color: T.text }}>{faq.q}</span>
                                <span style={{
                                    width: 26, height: 26, borderRadius: '50%',
                                    background: openFaq === i ? T.primary : `${T.primary}15`,
                                    color: openFaq === i ? '#fff' : T.primary,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 15, fontWeight: 700, flexShrink: 0,
                                    transition: 'all 0.2s ease',
                                    transform: openFaq === i ? 'rotate(45deg)' : 'rotate(0deg)'
                                }}>
                                    +
                                </span>
                            </button>
                            {openFaq === i && (
                                <div style={{ padding: '0 22px 20px', color: T.muted, fontSize: 13.5, lineHeight: 1.7 }}>
                                    {faq.a}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// Main App with Providers
function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <AppContent />
            </CartProvider>
        </AuthProvider>
    );
}

export default App;