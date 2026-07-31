import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { Container, Typography, Paper, TextField, Button, Box, Grid } from '@mui/material';
import { Email, Phone, LocationOn } from '@mui/icons-material';

const Contact = () => {
    const [form, setForm] = useState({ name: '', email: '', message: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        toast.success('Thank you for your message! We will get back to you soon.');
        setForm({ name: '', email: '', message: '' });
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Typography variant="h4" color="white" gutterBottom>
                Contact Us
            </Typography>

            <Grid container spacing={4}>
                <Grid item xs={12} md={5}>
                    <Paper sx={{ p: 3, bgcolor: '#1a1a2e', color: 'white', height: '100%' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                            <Email sx={{ mr: 2, color: '#00ff88' }} />
                            <Box>
                                <Typography variant="subtitle2" color="#8888aa">Email</Typography>
                                <Typography>support@gamegearhub.com</Typography>
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                            <Phone sx={{ mr: 2, color: '#00ff88' }} />
                            <Box>
                                <Typography variant="subtitle2" color="#8888aa">Phone</Typography>
                                <Typography>+1 (555) 123-4567</Typography>
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <LocationOn sx={{ mr: 2, color: '#00ff88' }} />
                            <Box>
                                <Typography variant="subtitle2" color="#8888aa">Address</Typography>
                                <Typography>123 Gaming Street, Game City, GC 12345</Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={7}>
                    <Paper sx={{ p: 3, bgcolor: '#1a1a2e' }}>
                        <form onSubmit={handleSubmit}>
                            <TextField
                                fullWidth
                                label="Your Name"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                sx={{ mb: 2, input: { color: 'white' }, label: { color: '#8888aa' } }}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Email Address"
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                sx={{ mb: 2, input: { color: 'white' }, label: { color: '#8888aa' } }}
                                required
                            />
                            <TextField
                                fullWidth
                                label="Message"
                                multiline
                                rows={4}
                                value={form.message}
                                onChange={(e) => setForm({ ...form, message: e.target.value })}
                                sx={{ mb: 2, input: { color: 'white' }, label: { color: '#8888aa' } }}
                                required
                            />
                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                sx={{
                                    bgcolor: '#00ff88',
                                    color: '#0a0a1a',
                                    '&:hover': { bgcolor: '#00cc6a' }
                                }}
                            >
                                Send Message
                            </Button>
                        </form>
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
};

export default Contact;