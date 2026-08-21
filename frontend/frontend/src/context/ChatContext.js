// src/context/ChatContext.js
import React, { createContext, useContext } from 'react';
import { useChat } from '../hooks/useChat';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const chat = useChat();
  
  return (
    <ChatContext.Provider value={chat}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within ChatProvider');
  }
  return context;
};