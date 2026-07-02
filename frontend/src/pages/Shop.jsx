import React, { useEffect, useState } from 'react';
import { Container, Typography, Grid, TextField, MenuItem } from '@mui/material';
import ProductCard from '../components/ProductCard';
import api from '../api';

const Shop = ({ onAddToCart }) => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get('/products');
                setProducts(response.data);
                setFilteredProducts(response.data);
            } catch (error) {
                console.error('Error fetching products:', error);
            }
        };
        fetchProducts();
    }, []);

    useEffect(() => {
        let filtered = products;
        if (search) {
            filtered = filtered.filter(p => 
                p.name.toLowerCase().includes(search.toLowerCase())
            );
        }
        if (category) {
            filtered = filtered.filter(p => p.category === category);
        }
        setFilteredProducts(filtered);
    }, [search, category, products]);

    const categories = [...new Set(products.map(p => p.category))];

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" color="white" gutterBottom>
                Shop All Products
            </Typography>

            <Grid container spacing={2} sx={{ mb: 4 }}>
                <Grid item xs={12} md={6}>
                    <TextField
                        fullWidth
                        label="Search Products"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        sx={{
                            input: { color: 'white' },
                            label: { color: '#8888aa' }
                        }}
                    />
                </Grid>
                <Grid item xs={12} md={6}>
                    <TextField
                        fullWidth
                        select
                        label="Category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        sx={{
                            input: { color: 'white' },
                            label: { color: '#8888aa' }
                        }}
                    >
                        <MenuItem value="">All Categories</MenuItem>
                        {categories.map((cat) => (
                            <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                        ))}
                    </TextField>
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                {filteredProducts.map((product) => (
                    <Grid item xs={12} sm={6} md={4} key={product.id}>
                        <ProductCard
                            product={product}
                            onAddToCart={onAddToCart}
                        />
                    </Grid>
                ))}
            </Grid>
        </Container>
    );
};

export default Shop;