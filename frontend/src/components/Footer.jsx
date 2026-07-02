import React from 'react';
import { Box, Container, Typography, Grid, Link } from '@mui/material';

const Footer = () => {
    return (
        <Box sx={{ bgcolor: '#0a0a1a', color: 'white', py: 4, mt: 4 }}>
            <Container maxWidth="lg">
                <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                        <Typography variant="h6" color="#00ff88" gutterBottom>
                            GameGear Hub
                        </Typography>
                        <Typography variant="body2" color="#8888aa">
                            Your one-stop shop for all gaming gear and accessories.
                        </Typography>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Typography variant="h6" gutterBottom>Quick Links</Typography>
                        <Link href="/" color="#8888aa" display="block">Home</Link>
                        <Link href="/shop" color="#8888aa" display="block">Shop</Link>
                        <Link href="/deals" color="#8888aa" display="block">Deals</Link>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Typography variant="h6" gutterBottom>Contact</Typography>
                        <Typography variant="body2" color="#8888aa">
                            Email: support@gamegearhub.com
                        </Typography>
                        <Typography variant="body2" color="#8888aa">
                            Phone: +1 (555) 123-4567
                        </Typography>
                    </Grid>
                </Grid>
                <Typography variant="body2" color="#8888aa" sx={{ mt: 3, textAlign: 'center' }}>
                    © 2024 GameGear Hub. All rights reserved.
                </Typography>
            </Container>
        </Box>
    );
};

export default Footer;