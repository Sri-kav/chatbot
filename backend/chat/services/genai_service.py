import os
import logging
from typing import Dict, Any, Optional, List
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

logger = logging.getLogger(__name__)

class GenAIService:
    """Service to interact with various LLM providers"""
    
    def __init__(self, provider: Optional[str] = None, model: Optional[str] = None):
        self.provider = provider or settings.DEFAULT_LLM_PROVIDER
        self.model = model or settings.DEFAULT_MODEL
        self.client = self._initialize_client()
    
    def _initialize_client(self):
        """Initialize the appropriate LLM client based on provider"""
        try:
            if self.provider == 'openai':
                import openai
                openai.api_key = settings.OPENAI_API_KEY
                return openai
            elif self.provider == 'anthropic':
                import anthropic
                return anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
            elif self.provider == 'google':
                from google import genai
                return genai.Client(api_key=settings.GOOGLE_API_KEY)
            else:
                raise ValueError(f"Unsupported provider: {self.provider}")
        except ImportError as e:
            logger.error(f"Failed to import {self.provider} library: {e}")
            raise ImproperlyConfigured(f"Please install required package for {self.provider}")
        except Exception as e:
            logger.error(f"Failed to initialize {self.provider} client: {e}")
            raise
    
    def generate_response(self, messages, system_prompt, temperature, max_tokens):
        """Generate response using Google Gemini API"""
        try:
            from google.genai import types

            user_messages = [
                msg['content']
                for msg in messages
                if msg['role'] == 'user'
            ]

            last_message = user_messages[-1] if user_messages else ""

            context = "\n".join(user_messages[:-1]) if len(user_messages) > 1 else ""

            prompt = ""

            if system_prompt:
                prompt += f"{system_prompt}\n\n"

            if context:
                prompt += f"Previous conversation:\n{context}\n\n"

            prompt += f"User: {last_message}"

            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=temperature,
                    max_output_tokens=max_tokens,
                )
            )

            return {
                'content': response.text,
                'model': self.model,
                'provider': self.provider,
                'usage': {}
            }

        except Exception as e:
            logger.error(f"Google API error: {e}")
            raise
    
    def _generate_openai_response(self, messages, system_prompt, temperature, max_tokens):
        """Generate response using OpenAI API"""
        formatted_messages = []
        
        # Add system prompt if provided
        if system_prompt:
            formatted_messages.append({"role": "system", "content": system_prompt})
        
        # Add conversation history
        for msg in messages:
            formatted_messages.append(msg)
        
        try:
            response = self.client.ChatCompletion.create(
                model=self.model,
                messages=formatted_messages,
                temperature=temperature,
                max_tokens=max_tokens
            )
            
            return {
                'content': response.choices[0].message.content,
                'model': self.model,
                'provider': self.provider,
                'usage': {
                    'prompt_tokens': response.usage.prompt_tokens,
                    'completion_tokens': response.usage.completion_tokens,
                    'total_tokens': response.usage.total_tokens
                }
            }
        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            raise
    
    def _generate_anthropic_response(self, messages, system_prompt, temperature, max_tokens):
        """Generate response using Anthropic Claude API"""
        try:
            # Extract user messages
            user_messages = [msg['content'] for msg in messages if msg['role'] == 'user']
            last_message = user_messages[-1] if user_messages else ""
            
            # Prepare conversation context
            context = "\n".join(user_messages[:-1]) if len(user_messages) > 1 else ""
            
            if system_prompt:
                prompt = f"{system_prompt}\n\n"
            else:
                prompt = ""
            
            if context:
                prompt += f"Previous conversation:\n{context}\n\n"
            
            prompt += f"Human: {last_message}\n\nAssistant:"
            
            response = self.client.messages.create(
                model=self.model,
                max_tokens=max_tokens,
                temperature=temperature,
                messages=[{"role": "user", "content": prompt}]
            )
            
            return {
                'content': response.content[0].text,
                'model': self.model,
                'provider': self.provider,
                'usage': {
                    'input_tokens': response.usage.input_tokens,
                    'output_tokens': response.usage.output_tokens
                }
            }
        except Exception as e:
            logger.error(f"Anthropic API error: {e}")
            raise
    
    def _generate_google_response(self, messages, system_prompt, temperature, max_tokens):
        """Generate response using Google Gemini API"""
        try:
            model = self.client.GenerativeModel(self.model)
            
            # Extract user messages
            user_messages = [msg['content'] for msg in messages if msg['role'] == 'user']
            last_message = user_messages[-1] if user_messages else ""
            
            # Prepare context
            context = "\n".join(user_messages[:-1]) if len(user_messages) > 1 else ""
            
            if system_prompt:
                prompt = f"{system_prompt}\n\n"
            else:
                prompt = ""
            
            if context:
                prompt += f"Previous conversation:\n{context}\n\n"
            
            prompt += f"User: {last_message}"
            
            response = model.generate_content(
                prompt,
                generation_config={
                    'temperature': temperature,
                    'max_output_tokens': max_tokens,
                }
            )
            
            return {
                'content': response.text,
                'model': self.model,
                'provider': self.provider,
                'usage': {
                    'prompt_tokens': len(prompt.split()),
                    'completion_tokens': len(response.text.split()),
                    'total_tokens': len(prompt.split()) + len(response.text.split())
                }
            }
        except Exception as e:
            logger.error(f"Google API error: {e}")
            raise
    
    def get_available_models(self) -> List[str]:
        """Get list of available models for the configured provider"""
        if self.provider == 'openai':
            return ['gpt-4', 'gpt-4-turbo-preview', 'gpt-3.5-turbo', 'gpt-3.5-turbo-16k']
        elif self.provider == 'anthropic':
            return ['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-2.1', 'claude-2.0']
        elif self.provider == 'google':
            return [
                'gemini-3.6-flash',
            ]
        else:
            return []