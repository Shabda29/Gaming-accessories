const PaymentSuccess = ({ onContinueShopping }) => {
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
            <div style={{ fontSize: 64, marginBottom: 12 }}>✅</div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: '#1a0533', margin: '0 0 8px' }}>
                Payment Successful
            </h1>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 24 }}>
                Thank you! Your order has been placed and is being processed.
            </p>
            <button
                onClick={onContinueShopping}
                style={{
                    padding: '12px 28px',
                    background: 'linear-gradient(135deg,#7c3aed,#a855f7)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 10,
                    fontWeight: 700,
                    fontSize: 14,
                    letterSpacing: 1,
                    cursor: 'pointer'
                }}
            >
                CONTINUE SHOPPING
            </button>
        </div>
    );
};

export default PaymentSuccess;
