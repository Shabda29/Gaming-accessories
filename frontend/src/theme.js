import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        primary: {
            main: '#00ff88',
            dark: '#00cc6a',
        },
        background: {
            default: '#0a0a1a',
            paper: '#1a1a2e',
        },
        text: {
            primary: '#ffffff',
            secondary: '#8888aa',
        },
    },
    typography: {
        fontFamily: '"Segoe UI", "Roboto", sans-serif',
    },
});

export default theme;