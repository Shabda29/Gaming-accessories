import React from 'react';
import { Container, Typography, Grid, Paper, Box } from '@mui/material';

const Deals = () => {
    const deals = [
        { title: 'Gaming Bundle', discount: '40%', description: 'Keyboard + Mouse + Headset' },
        { title: 'Monitor Sale', discount: '25%', description: 'All gaming monitors' },
        { title: 'Chair Special', discount: '30%', description: 'Ergonomic gaming chairs' },
    ];

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" color="white" gutterBottom>
                Hot Deals 🔥
            </Typography>
            <Grid container spacing={3}>
                {deals.map((deal, index) => (
                    <Grid item xs={12} md={4} key={index}>
                        <Paper
                            sx={{
                                p: 4,
                                bgcolor: '#1a1a2e',
                                color: 'white',
                                textAlign: 'center',
                                border: '2px solid #00ff88'
                            }}
                        >
                            <Typography variant="h2" color="#00ff88">
                                {deal.discount}
                            </Typography>
                            <Typography variant="h6" sx={{ mt: 2 }}>
                                {deal.title}
                            </Typography>
                            <Typography color="#8888aa">
                                {deal.description}
                            </Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>
        </Container>
    );
};

export default Deals;