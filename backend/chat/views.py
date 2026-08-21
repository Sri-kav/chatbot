from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.contrib.auth.models import User
import logging
from django.conf import settings

from .models import ChatSession, ChatMessage
from .serializers import (
    ChatSessionSerializer, 
    ChatMessageSerializer,
    ChatRequestSerializer,
    ChatResponseSerializer
)
from .services.genai_service import GenAIService

logger = logging.getLogger(__name__)

class ChatViewSet(viewsets.ViewSet):
    """ViewSet for handling chat interactions"""
    permission_classes = [AllowAny]
    
    def list(self, request):
        """List all chat sessions"""
        sessions = ChatSession.objects.filter(is_active=True)
        serializer = ChatSessionSerializer(sessions, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new chat session"""
        serializer = ChatSessionSerializer(data=request.data)
        if serializer.is_valid():
            session = serializer.save()
            return Response(ChatSessionSerializer(session).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def retrieve(self, request, pk=None):
        """Get a specific chat session with messages"""
        session = get_object_or_404(ChatSession, pk=pk, is_active=True)
        serializer = ChatSessionSerializer(session)
        return Response(serializer.data)
    
    def update(self, request, pk=None):
        """Update a chat session (e.g., title)"""
        session = get_object_or_404(ChatSession, pk=pk, is_active=True)
        serializer = ChatSessionSerializer(session, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def destroy(self, request, pk=None):
        """Delete (soft delete) a chat session"""
        session = get_object_or_404(ChatSession, pk=pk, is_active=True)
        session.is_active = False
        session.save()
        return Response(status=status.HTTP_204_NO_CONTENT)
    
    @action(detail=False, methods=['post'])
    def chat(self, request):
        """Send a chat message and get AI response"""
        serializer = ChatRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        data = serializer.validated_data
        message = data['message']
        session_id = data.get('session_id')
        model = data.get('model', settings.DEFAULT_MODEL)
        provider = data.get('provider', settings.DEFAULT_LLM_PROVIDER)
        system_prompt = data.get('system_prompt', '')
        temperature = data.get('temperature', 0.7)
        max_tokens = data.get('max_tokens', 1000)
        
        try:
            # Get or create session
            if session_id:
                session = get_object_or_404(ChatSession, pk=session_id, is_active=True)
            else:
                session = ChatSession.objects.create()
            
            # Save user message
            user_message = ChatMessage.objects.create(
                session=session,
                role='user',
                content=message,
                model=model,
                provider=provider
            )
            
            # Get conversation history
            history = ChatMessage.objects.filter(session=session).order_by('created_at')
            messages = [
                {'role': msg.role, 'content': msg.content} 
                for msg in history if msg.role != 'system'
            ]
            
            # Generate AI response
            genai_service = GenAIService(provider=provider, model=model)
            response = genai_service.generate_response(
                messages=messages,
                system_prompt=system_prompt,
                temperature=temperature,
                max_tokens=max_tokens
            )
            
            # Save AI response
            assistant_message = ChatMessage.objects.create(
                session=session,
                role='assistant',
                content=response['content'],
                model=response['model'],
                provider=response['provider']
            )
            
            # Update session title if it's the first message
            if history.count() <= 2:
                session.title = message[:50] + ('...' if len(message) > 50 else '')
                session.save()
            
            response_data = {
                'message': response['content'],
                'session_id': session.id,
                'message_id': assistant_message.id,
                'model': response['model'],
                'provider': response['provider'],
                'usage': response.get('usage', {})
            }
            
            return Response(response_data)
            
        except Exception as e:
            logger.error(f"Chat error: {e}")
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=True, methods=['post'])
    def regenerate(self, request, pk=None):
        """Regenerate the last AI response"""
        
        session = get_object_or_404(
            ChatSession,
            pk=pk,
            is_active=True
        )

        # Get the last user message
        last_user_message = ChatMessage.objects.filter(
            session=session,
            role='user'
        ).last()

        if not last_user_message:
            return Response(
                {'error': 'No user message found to regenerate'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Delete the latest assistant response
        last_assistant_message = ChatMessage.objects.filter(
            session=session,
            role='assistant'
        ).last()

        if last_assistant_message:
            last_assistant_message.delete()

        try:
            # Get conversation history
            history = ChatMessage.objects.filter(
                session=session
            ).order_by('created_at')

            messages = [
                {
                    'role': msg.role,
                    'content': msg.content
                }
                for msg in history
                if msg.role != 'system'
            ]

            # Generate AI response
            genai_service = GenAIService(
                provider=last_user_message.provider,
                model=last_user_message.model
            )

            response = genai_service.generate_response(
                messages=messages,
                system_prompt='',
                temperature=0.7,
                max_tokens=1000
            )

            # Save regenerated response
            assistant_message = ChatMessage.objects.create(
                session=session,
                role='assistant',
                content=response['content'],
                model=response['model'],
                provider=response['provider']
            )

            return Response({
                'message': response['content'],
                'session_id': session.id,
                'message_id': assistant_message.id,
                'model': response['model'],
                'provider': response['provider'],
                'usage': response.get('usage', {})
            })

        except Exception as e:
            logger.error(f"Regenerate error: {e}")

            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def models(self, request):
        """Get available models for the configured provider"""
        provider = request.GET.get('provider', settings.DEFAULT_LLM_PROVIDER)
        try:
            genai_service = GenAIService(provider=provider)
            models = genai_service.get_available_models()
            return Response({
                'provider': provider,
                'models': models
            })
        except Exception as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )