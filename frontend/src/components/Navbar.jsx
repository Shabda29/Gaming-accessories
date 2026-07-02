import React, { useState } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    IconButton,
    Badge,
    Box,
    Container
} from '@mui/material';
import { ShoppingCart, Store } from '@mui/icons-material';
import { Link } from 'react-router-dom';

const Navbar = ({ cartCount, onCartClick }) => {
    return (
        <AppBar position="sticky" color="primary" sx={{ bgcolor: '#0a0a1a' }}>
            <Container maxWidth="lg">
                <Toolbar>
                    <Store sx={{ mr: 1, color: '#00ff88' }} />
                    <Typography
                        variant="h6"
                        component={Link}
                        to="/"
                        sx={{
                            flexGrow: 1,
                            textDecoration: 'none',
                            color: 'white',
                            fontWeight: 'bold'
                        }}
                    >
                        GameGear Hub
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <Button color="inherit" component={Link} to="/">Home</Button>
                        <Button color="inherit" component={Link} to="/shop">Shop</Button>
                        <Button color="inherit" component={Link} to="/deals">Deals</Button>
                        <Button color="inherit" component={Link} to="/about">About</Button>
                        <Button color="inherit" component={Link} to="/contact">Contact</Button>
                    </Box>

                    <IconButton color="inherit" onClick={onCartClick}>
                        <Badge badgeContent={cartCount} color="error">
                            <ShoppingCart />
                        </Badge>
                    </IconButton>
                </Toolbar>
            </Container>
        </AppBar>
    );
};

export default Navbar;