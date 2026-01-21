// import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
// import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
// import IconButton from '@mui/material/IconButton';
import styled from '@emotion/styled';
import { useState } from 'react';
import { authenticateLogin } from '../service/api';
import { useNavigate } from 'react-router-dom';
// import { Grid } from '@mui/material';
// import MenuIcon from '@mui/icons-material/Menu';

const CenteredContainer = styled(Box)({
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
});

const LoginCover = styled(Box)({
    backgroundColor: `white`,
    color: 'black',
    padding: '60px',
    borderRadius: '8px',
});

const StyledBox2 = styled(Box)({
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '16px',
});

const initialvaluesLogin = {
    email: '',
    password: ''
}


const LoginPage2 = () => {
    const navigate = useNavigate();
    const [login, setlogin] = useState(initialvaluesLogin)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onvaluechange = (e: any) => {
        setlogin({ ...login, [e.target.name]: e.target.value })
    }
    const loginuser = async () => {
        if (login.email === "" || login.password === "") {
            alert("Please fill all the fields")
            return
        }

        try {
            const response = await authenticateLogin(login)
            console.log("Login response:", response);

            // Store the token
            if (response.token) {
                // Store in cookie instead of localStorage
                document.cookie = `token=${response.token}; path=/; max-age=3600; SameSite=Strict`;
                navigate('/dashboard');
                alert("Login Successful! Redirecting to Dashboard.");
            }

        } catch (error) {
            console.error("Login failed:", error);
            alert("Login failed. Check console for details.");
        }
    }

    return (
        <CenteredContainer>
            <LoginCover>
                <Typography variant="h5" sx={{ textAlign: 'center', fontWeight: 'bold', mb: 2 }}>
                    Login
                </Typography>

                <StyledBox2>
                    <Typography sx={{ minWidth: '80px' }}>
                        Email
                    </Typography>
                    <TextField placeholder="Email" name="email" type="email" fullWidth variant="outlined" size="small" onChange={(e) => onvaluechange(e)} />
                </StyledBox2>
                <StyledBox2>
                    <Typography sx={{ minWidth: '80px' }} >
                        Password
                    </Typography>
                    <TextField placeholder="Password" name="password" type="password" fullWidth variant="outlined" size="small" onChange={(e) => onvaluechange(e)} />
                </StyledBox2>
                <Button variant="contained" color="primary" fullWidth onClick={() => loginuser()}>
                    Login
                </Button>
            </LoginCover>
        </CenteredContainer>
    )
}

export default LoginPage2;