const PaymentFailure = ({ onRetry, onBackToCart }) => {
    return (
        <div style={{
            maxWidth: 480,
            margin: '4rem auto',
            padding: '2.5rem',
            background: '#fff',
            borderRadius: 20,
            border: '1.5px solid #e9d5ff',
            boxShadow: '0 8px 32px rgba(124,58,237,0.12)',
            textAlign: 'center'
        }}>
            <div style={{ fontSize: 64, marginBottom: 12 }}>❌</div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: '#1a0533', margin: '0 0 8px' }}>
                Payment Failed
            </h1>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 24 }}>
                Something went wrong processing your payment. Please try again or return to your cart.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button
                    onClick={onBackToCart}
                    style={{
                        padding: '12px 22px',
                        background: 'transparent',
                        color: '#7c3aed',
                        border: '1.5px solid #7c3aed',
                        borderRadius: 10,
                        fontWeight: 700,
                        fontSize: 14,
                        cursor: 'pointer'
                    }}
                >
                    BACK TO CART
                </button>
                <button
                    onClick={onRetry}
                    style={{
                        padding: '12px 22px',
                        background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 10,
                        fontWeight: 700,
                        fontSize: 14,
                        cursor: 'pointer'
                    }}
                >
                    TRY AGAIN
                </button>
            </div>
        </div>
    );
};

export default PaymentFailure;
