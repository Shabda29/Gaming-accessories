import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import CartDrawer from './components/CartDrawer';
import ProductCard from './pages/ProductCard';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/Admin/AdminDashboard'; // ADD THIS IMPORT
import api from './api';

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
    const [page, setPage] = useState('home');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [wishlist, setWishlist] = useState([]);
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

    const toggleWishlist = (id) => {
        setWishlist(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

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
            {page !== 'admin' && <div style={{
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
                    {["home", "shop", "deals", "about"].map((id) => (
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
                            <span style={{ fontSize: 13, color: T.primary, fontWeight: 700 }}>
                                👋 {user?.username}
                            </span>
                            <button
                                onClick={logout}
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
                            onClose={() => setShowLogin(false)}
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
                            onClose={() => setShowRegister(false)}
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
                {page === "home" && <HomePage products={products} setPage={nav} toggleWishlist={toggleWishlist} wishlist={wishlist} />}
                {page === "shop" && <ShopPage products={products} toggleWishlist={toggleWishlist} wishlist={wishlist} />}
                {page === "deals" && <DealsPage products={products} toggleWishlist={toggleWishlist} wishlist={wishlist} />}
                {page === "about" && <AboutPage />}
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
                                    <div style={{ fontSize: 13.5, color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>support@gamegearhub.com</div>
                                </div>
                            </div>
                            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                                <span style={{ fontSize: 15 }}>📞</span>
                                <div>
                                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: 1 }}>PHONE</div>
                                    <div style={{ fontSize: 13.5, color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>+977 1-4123456</div>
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
                        <span>© 2025 GAMEGEAR HUB · ALL RIGHTS RESERVED</span>
                        <span>KATHMANDU, NEPAL · ALL PRICES IN NPR</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

// ==================== HOME PAGE ====================
function HomePage({ products, setPage, toggleWishlist, wishlist }) {
    const featured = products.slice(0, 4);
    const deals = products.filter(p => p.original_price && p.original_price > p.price).slice(0, 4);

    const stats = [
        { icon: '📦', value: '500+', label: 'Products' },
        { icon: '🎮', value: '10K+', label: 'Happy Gamers' },
        { icon: '🚚', value: '24H', label: 'Fast Delivery' },
        { icon: '⭐', value: '4.9/5', label: 'Avg Rating' },
    ];

    const perks = [
        { icon: '🎯', title: 'Curated Quality', desc: 'Every product hand-picked and tested by real gamers.' },
        { icon: '💳', title: 'Secure Checkout', desc: 'Encrypted payments with local delivery across Nepal.' },
        { icon: '🛠️', title: 'Trusted Support', desc: 'Real humans ready to help before and after your order.' },
    ];

    return (
        <div>
            {/* Hero */}
            <div style={{
                position: 'relative',
                overflow: 'hidden',
                background: `radial-gradient(120% 140% at 15% 15%, #a855f7 0%, ${T.primary} 45%, #5b21b6 100%)`,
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
                            🇳🇵 Kathmandu's #1 Gaming Store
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
                        <div style={{
                            width: 320,
                            height: 320,
                            borderRadius: 28,
                            background: 'rgba(255,255,255,0.12)',
                            border: '1.5px solid rgba(255,255,255,0.25)',
                            backdropFilter: 'blur(6px)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 130,
                            boxShadow: '0 30px 60px rgba(0,0,0,0.25)'
                        }}>
                            🎮
                        </div>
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
                                onToggleWishlist={toggleWishlist}
                                isWishlisted={wishlist.includes(product.id)}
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
                                    onToggleWishlist={toggleWishlist}
                                    isWishlisted={wishlist.includes(product.id)}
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
function ShopPage({ products, toggleWishlist, wishlist }) {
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
                            onToggleWishlist={toggleWishlist}
                            isWishlisted={wishlist.includes(product.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// ==================== DEALS PAGE ====================
function DealsPage({ products, toggleWishlist, wishlist }) {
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
                            onToggleWishlist={toggleWishlist}
                            isWishlisted={wishlist.includes(product.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// ==================== ABOUT PAGE ====================
function AboutPage() {
    const features = [
        { icon: '🎯', title: 'Quality Products', desc: 'Curated selection of premium gaming gear' },
        { icon: '💯', title: 'Satisfaction Guaranteed', desc: 'We stand behind every product we sell' },
        { icon: '🚀', title: 'Fast Shipping', desc: 'Quick delivery across Nepal to get you gaming faster' },
    ];

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2.5rem' }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: T.text, marginBottom: 20 }}>
                About GameGear Hub
            </h1>
            <div style={{
                background: '#fff',
                border: `1.5px solid ${T.border}`,
                borderRadius: 16,
                padding: '2rem',
                marginBottom: 24,
                color: T.text,
                lineHeight: 1.7
            }}>
                <p>
                    Welcome to GameGear Hub, Kathmandu's destination for high-quality gaming gear and
                    accessories. We're passionate about gaming and dedicated to giving gamers the best
                    equipment to level up their experience.
                </p>
                <p style={{ marginBottom: 0 }}>
                    Our mission is to offer top-tier gaming products at competitive prices, so every
                    gamer can get the gear they need — from headsets and keyboards to monitors and chairs.
                </p>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 20
            }}>
                {features.map(f => (
                    <div key={f.title} style={{
                        background: '#fff',
                        border: `1.5px solid ${T.border}`,
                        borderRadius: 14,
                        padding: '1.5rem',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: 36 }}>{f.icon}</div>
                        <div style={{ fontWeight: 800, fontSize: 16, color: T.text, marginTop: 8 }}>{f.title}</div>
                        <div style={{ color: T.muted, fontSize: 13, marginTop: 4 }}>{f.desc}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ==================== CONTACT PAGE ====================
function ContactPage() {
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [sent, setSent] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSent(true);
        setForm({ name: '', email: '', message: '' });
        setTimeout(() => setSent(false), 4000);
    };

    const inputStyle = {
        width: '100%',
        padding: '11px 14px',
        borderRadius: 10,
        border: `1.5px solid ${T.border}`,
        fontSize: 14,
        outline: 'none',
        fontFamily: 'inherit',
        boxSizing: 'border-box',
        marginBottom: 14
    };

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '2.5rem' }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: T.text, marginBottom: 20 }}>
                Contact Us
            </h1>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                <div style={{
                    flex: '1 1 260px',
                    background: '#fff',
                    border: `1.5px solid ${T.border}`,
                    borderRadius: 16,
                    padding: '1.75rem'
                }}>
                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, letterSpacing: 1 }}>EMAIL</div>
                        <div style={{ color: T.text, fontWeight: 600 }}>support@gamegearhub.com</div>
                    </div>
                    <div style={{ marginBottom: 18 }}>
                        <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, letterSpacing: 1 }}>PHONE</div>
                        <div style={{ color: T.text, fontWeight: 600 }}>+977 1-4123456</div>
                    </div>
                    <div>
                        <div style={{ fontSize: 11, color: T.muted, fontWeight: 700, letterSpacing: 1 }}>ADDRESS</div>
                        <div style={{ color: T.text, fontWeight: 600 }}>Kathmandu, Nepal</div>
                    </div>
                </div>

                <div style={{
                    flex: '2 1 360px',
                    background: '#fff',
                    border: `1.5px solid ${T.border}`,
                    borderRadius: 16,
                    padding: '1.75rem'
                }}>
                    {sent && (
                        <div style={{
                            background: '#dcfce7',
                            color: '#166534',
                            padding: '10px 14px',
                            borderRadius: 8,
                            marginBottom: 14,
                            fontSize: 13
                        }}>
                            Thanks for your message! We'll get back to you soon.
                        </div>
                    )}
                    <form onSubmit={handleSubmit}>
                        <input
                            type="text"
                            placeholder="Your Name"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            style={inputStyle}
                            required
                        />
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            style={inputStyle}
                            required
                        />
                        <textarea
                            placeholder="Message"
                            rows={4}
                            value={form.message}
                            onChange={(e) => setForm({ ...form, message: e.target.value })}
                            style={{ ...inputStyle, resize: 'vertical' }}
                            required
                        />
                        <button
                            type="submit"
                            style={{
                                width: '100%',
                                padding: '13px',
                                background: `linear-gradient(135deg,${T.primary},#a855f7)`,
                                color: '#fff',
                                border: 'none',
                                borderRadius: 10,
                                fontWeight: 700,
                                fontSize: 14,
                                letterSpacing: 1,
                                cursor: 'pointer'
                            }}
                        >
                            SEND MESSAGE
                        </button>
                    </form>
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