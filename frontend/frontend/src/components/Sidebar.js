// src/components/Sidebar.js
import React, { useState } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Button,
  Typography,
  Divider,
  Drawer,
  useTheme,
  useMediaQuery,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Chat as ChatIcon,
  Menu as MenuIcon,
} from '@mui/icons-material';

const Sidebar = ({
  sessions,
  currentSessionId,
  onSelectSession,
  onDeleteSession,
  onNewChat,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleSelect = (sessionId) => {
    onSelectSession(sessionId);
    if (isMobile) {
      setDrawerOpen(false);
    }
  };

  const sidebarContent = (
    <Box sx={{ 
      width: 280, 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      bgcolor: 'white',
    }}>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ChatIcon sx={{ color: '#1976d2' }} />
          Chats
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onNewChat}
          size="small"
        >
          New
        </Button>
      </Box>

      <Divider />

      <List sx={{ flex: 1, overflowY: 'auto', p: 1 }}>
        {sessions.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              No chats yet
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Click "New Chat" to start
            </Typography>
          </Box>
        ) : (
          sessions.map((session) => (
            <ListItem
              key={session.id}
              sx={{
                borderRadius: 1,
                mb: 0.5,
                cursor: 'pointer',
                bgcolor: currentSessionId === session.id ? '#e3f2fd' : 'transparent',
                '&:hover': {
                  bgcolor: currentSessionId === session.id ? '#bbdefb' : '#f5f5f5',
                },
              }}
              onClick={() => handleSelect(session.id)}
            >
              <ListItemText
                primary={session.title || `Chat ${session.id}`}
                secondary={
                  <Typography variant="caption" color="text.secondary">
                    {new Date(session.updated_at).toLocaleDateString()}
                  </Typography>
                }
                primaryTypographyProps={{
                  noWrap: true,
                  style: { fontSize: '0.9rem' },
                }}
              />
              <Tooltip title="Delete chat">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </ListItem>
          ))
        )}
      </List>
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <>
          <IconButton
            onClick={handleDrawerToggle}
            sx={{ 
              position: 'fixed', 
              top: 16, 
              left: 16, 
              zIndex: 1100,
              bgcolor: 'white',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              '&:hover': { bgcolor: '#f5f5f5' },
            }}
          >
            <MenuIcon />
          </IconButton>
          <Drawer
            anchor="left"
            open={drawerOpen}
            onClose={handleDrawerToggle}
          >
            {sidebarContent}
          </Drawer>
        </>
      ) : (
        <Box sx={{ 
          width: 280, 
          minWidth: 280, 
          height: '100%',
          borderRight: '1px solid #e0e0e0',
        }}>
          {sidebarContent}
        </Box>
      )}
    </>
  );
};

export default Sidebar;