import React, { useEffect, useState } from 'react';
import {
    Container,
    Typography,
    Grid,
    Box,
    Button,
    Paper
} from '@mui/material';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import api from '../api';

const Home = ({ onAddToCart }) => {
    const [featuredProducts, setFeaturedProducts] = useState([]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get('/products');
                setFeaturedProducts(response.data.slice(0, 4));
            } catch (error) {
                console.error('Error fetching products:', error);
            }
        };
        fetchProducts();
    }, []);

    return (
        <Box>
            {/* Hero Section */}
            <Box
                sx={{
                    bgcolor: '#0a0a1a',
                    color: 'white',
                    py: 8,
                    mb: 4,
                    backgroundImage: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 100%)',
                    borderBottom: '2px solid #00ff88'
                }}
            >
                <Container maxWidth="lg">
                    <Grid container spacing={4} alignItems="center">
                        <Grid item xs={12} md={6}>
                            <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
                                Level Up Your Gaming
                            </Typography>
                            <Typography variant="h5" color="#8888aa" paragraph>
                                Premium gaming gear for the ultimate gaming experience
                            </Typography>
                            <Button
                                component={Link}
                                to="/shop"
                                variant="contained"
                                size="large"
                                sx={{
                                    bgcolor: '#00ff88',
                                    color: '#0a0a1a',
                                    '&:hover': { bgcolor: '#00cc6a' }
                                }}
                            >
                                Shop Now
                            </Button>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Paper
                                sx={{
                                    p: 3,
                                    bgcolor: 'transparent',
                                    boxShadow: 'none',
                                    textAlign: 'center'
                                }}
                            >
                                <Typography variant="h1" sx={{ fontSize: '6rem' }}>
                                    🎮
                                </Typography>
                            </Paper>
                        </Grid>
                    </Grid>
                </Container>
            </Box>

            {/* Featured Products */}
            <Container maxWidth="lg">
                <Typography variant="h4" color="white" gutterBottom>
                    Featured Products
                </Typography>
                <Grid container spacing={3}>
                    {featuredProducts.map((product) => (
                        <Grid item xs={12} sm={6} md={3} key={product.id}>
                            <ProductCard
                                product={product}
                                onAddToCart={onAddToCart}
                            />
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default Home;