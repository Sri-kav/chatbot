import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  IconButton,
  CircularProgress,
  AppBar,
  Toolbar,
  Chip,
  Button,
} from '@mui/material';
import {
  Send as SendIcon,
  Refresh as RefreshIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useChatContext } from '../context/ChatContext';
import Sidebar from './Sidebar';
import ModelSelector from './ModelSelector';
import './ChatInterface.css';

const ChatInterface = () => {
  const {
    sessions,
    currentSession,
    messages,
    isLoading,
    isRegenerating,
    error,
    provider,
    setProvider,
    model,
    setModel,
    availableModels,
    createNewSession,
    sendMessage,
    regenerateResponse,
    loadSession,
    deleteSession,
  } = useChatContext();

  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const message = inputMessage.trim();
    setInputMessage('');
    await sendMessage(message);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleRegenerate = async () => {
    if (!currentSession || isLoading || isRegenerating) return;
    await regenerateResponse();
  };

  const handleNewChat = async () => {
    await createNewSession();
    inputRef.current?.focus();
  };

  const handleSelectSession = (sessionId) => {
    loadSession(sessionId);
  };

  const handleDeleteSession = (sessionId) => {
    deleteSession(sessionId);
  };

  return (
    <Box className="chat-container">
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar className="chat-toolbar">
          <Typography variant="h6" className="chat-title">
            <BotIcon className="title-icon" />
            GenAI Chatbot
          </Typography>
          <Box className="toolbar-actions">
            <ModelSelector
              provider={provider}
              model={model}
              availableModels={availableModels}
              onProviderChange={setProvider}
              onModelChange={setModel}
            />
            <Button
              variant="contained"
              size="small"
              onClick={handleNewChat}
              sx={{ ml: 1 }}
            >
              New Chat
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Box className="chat-main">
        <Sidebar
          sessions={sessions}
          currentSessionId={currentSession?.id}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
          onNewChat={handleNewChat}
        />

        <Box className="chat-area">
          {/* Messages Container */}
          <Box className="messages-container">
            {messages.length === 0 ? (
              <Box className="empty-state">
                <BotIcon className="empty-icon" />
                <Typography variant="h5" gutterBottom>
                  Welcome to GenAI Chatbot
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Start a conversation by typing a message below.
                </Typography>
                {/* <Chip
                  label={`Using ${provider} - ${model}`}
                  color="primary"
                  variant="outlined"
                  className="model-chip"
                /> */}
              </Box>
            ) : (
              <>
                {messages.map((msg, index) => (
                  <Box
                    key={msg.id || index}
                    className={`message-wrapper ${msg.role === 'user' ? 'user' : 'assistant'}`}
                  >
                    <Paper
                      elevation={1}
                      className={`message-bubble ${msg.role === 'user' ? 'user-bubble' : 'assistant-bubble'}`}
                    >
                      <Box className="message-header">
                        {msg.role === 'assistant' ? (
                          <BotIcon className="message-icon" />
                        ) : (
                          <PersonIcon className="message-icon" />
                        )}
                        <Typography variant="caption" className="message-role">
                          {msg.role === 'assistant' ? 'AI Assistant' : 'You'}
                        </Typography>
                        {/* {msg.model && (
                          <Chip
                            label={msg.model}
                            size="small"
                            variant="outlined"
                            className="model-chip-small"
                          />
                        )} */}
                      </Box>
                      <Typography variant="body1" className="message-content">
                        {msg.content}
                      </Typography>
                      {msg.role === 'assistant' && index === messages.length - 1 && (
                        <Box className="message-actions">
                          <IconButton
                            size="small"
                            onClick={handleRegenerate}
                            disabled={isLoading || isRegenerating}
                            title="Regenerate response"
                          >
                            <RefreshIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Paper>
                  </Box>
                ))}
                {(isLoading || isRegenerating) && (
                  <Box className="message-wrapper assistant">
                    <Paper elevation={1} className="message-bubble assistant-bubble">
                      <Box className="loading-indicator">
                        <CircularProgress size={20} />
                        <Typography variant="caption" sx={{ ml: 1 }}>
                          {isRegenerating ? 'Regenerating...' : 'Thinking...'}
                        </Typography>
                      </Box>
                    </Paper>
                  </Box>
                )}
                {error && (
                  <Box className="error-message">
                    <Typography color="error" variant="body2">
                      Error: {error}
                    </Typography>
                  </Box>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </Box>

          {/* Input Area */}
          <Box component="form" onSubmit={handleSendMessage} className="input-area">
            <TextField
              fullWidth
              multiline
              maxRows={4}
              placeholder="Type your message..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              inputRef={inputRef}
              className="message-input"
              variant="outlined"
              size="small"
            />
            <IconButton
              type="submit"
              color="primary"
              disabled={!inputMessage.trim() || isLoading}
              className="send-button"
            >
              <SendIcon />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ChatInterface;