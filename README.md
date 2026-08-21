# 🤖 GenAI Chatbot

A full-stack AI chatbot application built with **Django REST Framework**, **React.js**, and **Google Gemini**.

The application provides a ChatGPT-style interface where users can create multiple chat sessions, send messages to Gemini, view conversation history, regenerate responses, and select different AI providers/models.

---

## 🚀 Features

- 💬 AI-powered conversational chatbot
- 🧠 Google Gemini integration
- 🔄 Regenerate AI responses
- 💾 Persistent chat sessions
- 📝 Conversation history
- 📌 Automatic chat session titles
- 🤖 Provider and model selection
- 🌐 RESTful API using Django REST Framework
- ⚡ React-based responsive frontend
- 📚 API documentation with Swagger / ReDoc
- 🗄️ MySQL database support
- 🔐 Environment-based configuration
- 🛡️ API error handling and logging

---

## 🏗️ Project Architecture

```text
genai-chatbot/
│
├── backend/
│   ├── backend/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   │
│   ├── chat/
│   │   ├── migrations/
│   │   ├── services/
│   │   │   └── genai_service.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── admin.py
│   │
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   └── frontend/
│       ├── public/
│       ├── src/
│       │   ├── components/
│       │   ├── context/
│       │   ├── hooks/
│       │   └── services/
│       ├── package.json
│       └── package-lock.json
│
├── .gitignore
└── README.md
