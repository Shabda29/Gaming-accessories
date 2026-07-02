import React from 'react';
import { Container, Typography, Box, Paper, Grid } from '@mui/material';

const About = () => {
    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" color="white" gutterBottom>
                About GameGear Hub
            </Typography>
            
            <Paper sx={{ p: 4, bgcolor: '#1a1a2e', color: 'white', mb: 4 }}>
                <Typography paragraph>
                    Welcome to GameGear Hub, your premier destination for high-quality gaming gear and accessories. 
                    We're passionate about gaming and dedicated to providing gamers with the best equipment to enhance 
                    their gaming experience.
                </Typography>
                <Typography paragraph>
                    Our mission is to offer top-tier gaming products at competitive prices, ensuring that every gamer 
                    can access the gear they need to level up their gameplay.
                </Typography>
            </Paper>

            <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, bgcolor: '#1a1a2e', color: 'white', textAlign: 'center' }}>
                        <Typography variant="h2">🎯</Typography>
                        <Typography variant="h6" sx={{ mt: 2 }}>Quality Products</Typography>
                        <Typography color="#8888aa">Curated selection of premium gaming gear</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, bgcolor: '#1a1a2e', color: 'white', textAlign: 'center' }}>
                        <Typography variant="h2">💯</Typography>
                        <Typography variant="h6" sx={{ mt: 2 }}>Satisfaction Guaranteed</Typography>
                        <Typography color="#8888aa">We stand behind every product we sell</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, bgcolor: '#1a1a2e', color: 'white', textAlign: 'center' }}>
                        <Typography variant="h2">🚀</Typography>
                        <Typography variant="h6" sx={{ mt: 2 }}>Fast Shipping</Typography>
                        <Typography color="#8888aa">Quick delivery to get you gaming faster</Typography>
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
};

export default About;