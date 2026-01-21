import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import axios from 'axios';

const Backgroundcolor = styled(Box)({
    backgroundColor: 'white',
    width: '100vw',
    minHeight: '100vh',
    margin: 0,
    padding: 0,
    position: 'absolute',
    top: 0,
    left: 0,
    boxSizing: 'border-box'
});

const DashboardPage = () => {
    const navigate = useNavigate();
    const [userEmail, setUserEmail] = useState<string>("");

    useEffect(() => {
        // 1. Get Token from Cookie
        const tokenRow = document.cookie.split('; ').find(row => row.startsWith('token='));
        const token = tokenRow ? tokenRow.split('=')[1] : null;

        if (!token) {
            handleLogout();
            return;
        }

        // 2. Fetch Protected Data
        axios.get('http://localhost:5000/me', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
            .then(response => {
                // Success! We have access
                setUserEmail(response.data.user.email);
            })
            .catch(error => {
                console.error("Access Denied:", error);
                // If token is invalid (403) or missing (401), force logout
                if (error.response && (error.response.status === 401 || error.response.status === 403)) {
                    handleLogout();
                }
            });
    }, []);

    const handleLogout = () => {
        // Destroy the cookie by setting it to expire immediately
        document.cookie = "token=; path=/; max-age=0";
        // Redirect to Login
        navigate('/');
    };

    return (
        <Backgroundcolor>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: 2 }}>
                <Typography variant="h3">Welcome to the Dashboard!</Typography>
                {userEmail && (
                    <Typography variant="h6" color="primary">
                        Logged in as: {userEmail}
                    </Typography>
                )}
                <Button variant="contained" color="error" onClick={handleLogout}>
                    Logout
                </Button>
            </Box>
        </Backgroundcolor>
    );
};

export default DashboardPage;
