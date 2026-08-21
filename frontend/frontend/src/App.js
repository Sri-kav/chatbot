import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ChatProvider } from './context/ChatContext';
import ChatInterface from './components/ChatInterface';
import APITest from './components/APITest';
import { Button, Box } from '@mui/material';
import './App.css';

// Create theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
});

function App() {
  const [showTest, setShowTest] = useState(false);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ChatProvider>
        <div className="App">
          {/* Toggle button for API test */}
          {/* <Box sx={{ position: 'fixed', top: 10, right: 10, zIndex: 9999 }}>
            <Button 
              variant="outlined" 
              size="small"
              onClick={() => setShowTest(!showTest)}
              sx={{ bgcolor: 'white' }}
            >
              {showTest ? 'Hide API Test' : 'Show API Test'}
            </Button>
          </Box> */}
          
          {showTest ? <APITest /> : <ChatInterface />}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
                borderRadius: '8px',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#4caf50',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#f44336',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </ChatProvider>
    </ThemeProvider>
  );
}

export default App;