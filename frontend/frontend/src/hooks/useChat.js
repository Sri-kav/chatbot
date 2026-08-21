// src/hooks/useChat.js
import { useState, useEffect, useCallback } from 'react';
import { chatService } from '../services/api';
import toast from 'react-hot-toast';

export const useChat = () => {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState(null);
  const [provider, setProvider] = useState(
    process.env.REACT_APP_DEFAULT_PROVIDER || 'google'
  );
  const [model, setModel] = useState(
    process.env.REACT_APP_DEFAULT_MODEL || 'gemini-3.6-flash'
  );
  const [availableModels, setAvailableModels] = useState([]);

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, []);

  // Load models when provider changes
  useEffect(() => {
    loadModels(provider);
  }, [provider]);

  // Load sessions
  const loadSessions = useCallback(async () => {
    try {
      const response = await chatService.getSessions();
      setSessions(response.data);
      
      // If no current session and sessions exist, load first session
      if (!currentSession && response.data.length > 0) {
        loadSession(response.data[0].id);
      }
    } catch (error) {
      console.error('Failed to load sessions:', error);
      toast.error('Failed to load chat sessions');
    }
  }, [currentSession]);

  // Load specific session
  const loadSession = useCallback(async (sessionId) => {
    try {
      setIsLoading(true);
      const response = await chatService.getSession(sessionId);
      const session = response.data;
      
      setCurrentSession(session);
      setMessages(session.messages || []);
      setError(null);
      
      // Update session in list
      setSessions(prev => 
        prev.map(s => s.id === sessionId ? session : s)
      );
    } catch (error) {
      console.error('Failed to load session:', error);
      toast.error('Failed to load chat session');
      setError('Failed to load chat session');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load available models
  const loadModels = useCallback(async (providerName) => {
    try {
      const response = await chatService.getModels(providerName);
      setAvailableModels(response.data.models || []);
      
      // Set default model if available
      if (response.data.models && response.data.models.length > 0) {
        setModel(response.data.models[0]);
      }
    } catch (error) {
      console.error('Failed to load models:', error);
      toast.error('Failed to load available models');
    }
  }, []);

  // Create new session
  const createNewSession = useCallback(async () => {
    try {
      const response = await chatService.createSession();
      const newSession = response.data;
      
      setSessions(prev => [newSession, ...prev]);
      setCurrentSession(newSession);
      setMessages([]);
      setError(null);
      
      toast.success('New chat created');
      return newSession;
    } catch (error) {
      console.error('Failed to create session:', error);
      toast.error('Failed to create new chat session');
      throw error;
    }
  }, []);

  // Send message
  const sendMessage = useCallback(async (message) => {
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setIsLoading(true);
    setError(null);

    // Optimistically add user message
    const userMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: message,
      created_at: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await chatService.sendMessage({
        message: message.trim(),
        session_id: currentSession?.id,
        provider,
        model,
        temperature: 0.7,
        max_tokens: 1000,
      });

      // Update session if it's new
      if (!currentSession) {
        await loadSessions();
        setCurrentSession({ id: response.data.session_id });
      }

      // Add AI response
      const assistantMessage = {
        id: response.data.message_id || `ai-${Date.now()}`,
        role: 'assistant',
        content: response.data.message,
        model: response.data.model,
        provider: response.data.provider,
        created_at: new Date().toISOString(),
      };

      setMessages(prev => {
        // Remove optimistic user message if it exists
        const filtered = prev.filter(msg => msg.id !== userMessage.id);
        return [...filtered, assistantMessage];
      });

      // Update session title in sidebar
      if (response.data.session_id) {
        loadSessions();
      }

      return response.data;

    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Remove optimistic message
      setMessages(prev => prev.filter(msg => msg.id !== userMessage.id));
      
      const errorMsg = error.response?.data?.error || 'Failed to get response from AI';
      setError(errorMsg);
      toast.error(errorMsg);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [currentSession, provider, model, loadSessions]);

  // Regenerate response
  const regenerateResponse = useCallback(async () => {
    if (!currentSession) {
      toast.error('No session to regenerate');
      return;
    }

    setIsRegenerating(true);
    setError(null);

    try {
      // Remove last assistant message
      const lastAssistantIndex = messages.length - 1;
      if (messages[lastAssistantIndex]?.role === 'assistant') {
        setMessages(prev => prev.slice(0, -1));
      }

      const response = await chatService.regenerateResponse(currentSession.id);

      // Add new assistant message
      const assistantMessage = {
        id: response.data.message_id || `ai-${Date.now()}`,
        role: 'assistant',
        content: response.data.message,
        model: response.data.model,
        provider: response.data.provider,
        created_at: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      toast.success('Response regenerated');

    } catch (error) {
      console.error('Failed to regenerate:', error);
      const errorMsg = error.response?.data?.error || 'Failed to regenerate response';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsRegenerating(false);
    }
  }, [currentSession, messages]);

  // Delete session
  const deleteSession = useCallback(async (sessionId) => {
    try {
      await chatService.deleteSession(sessionId);
      
      const updatedSessions = sessions.filter(s => s.id !== sessionId);
      setSessions(updatedSessions);
      
      if (currentSession?.id === sessionId) {
        if (updatedSessions.length > 0) {
          loadSession(updatedSessions[0].id);
        } else {
          setCurrentSession(null);
          setMessages([]);
        }
      }
      
      toast.success('Chat deleted');
    } catch (error) {
      console.error('Failed to delete session:', error);
      toast.error('Failed to delete chat session');
    }
  }, [sessions, currentSession, loadSession]);

  // Update session title
  const updateSessionTitle = useCallback(async (sessionId, title) => {
    try {
      await chatService.updateSession(sessionId, { title });
      
      // Update in sessions list
      setSessions(prev => 
        prev.map(s => s.id === sessionId ? { ...s, title } : s)
      );
      
      // Update current session
      if (currentSession?.id === sessionId) {
        setCurrentSession(prev => ({ ...prev, title }));
      }
    } catch (error) {
      console.error('Failed to update session title:', error);
      toast.error('Failed to update chat title');
    }
  }, [currentSession]);

  return {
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
    loadSessions,
    loadSession,
    createNewSession,
    sendMessage,
    regenerateResponse,
    deleteSession,
    updateSessionTitle,
  };
};