import React, { useState, useEffect } from 'react';
import { Button, Paper, Typography, Box, CircularProgress } from '@mui/material';
import { chatService } from '../services/api';

const APITest = () => {
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState(null);

  const testAPI = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await chatService.getSessions();
      setSessions(response.data);
      console.log('API Response:', response.data);
    } catch (err) {
      setError(err.message);
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testAPI();
  }, []);

  return (
    <Paper sx={{ p: 3, m: 2 }}>
      <Typography variant="h6" gutterBottom>
        API Connection Test
      </Typography>
      <Button 
        variant="contained" 
        onClick={testAPI}
        disabled={loading}
        sx={{ mb: 2 }}
      >
        {loading ? <CircularProgress size={24} /> : 'Test API Connection'}
      </Button>
      
      {error && (
        <Typography color="error" sx={{ mt: 2 }}>
          Error: {error}
        </Typography>
      )}
      
      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2">Sessions Found: {sessions.length}</Typography>
        {sessions.map((session) => (
          <Paper key={session.id} sx={{ p: 1, m: 1, bgcolor: '#f5f5f5' }}>
            <Typography variant="body2">
              ID: {session.id} - {session.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Created: {new Date(session.created_at).toLocaleString()}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Paper>
  );
};

export default APITest;