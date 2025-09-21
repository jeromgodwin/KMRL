import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Send, FileText } from 'lucide-react';
import { documentProcessor } from '@/lib/documentProcessor';
import { translations, Language } from '@/lib/translations';

interface AIAssistantProps {
  language: Language;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  message: string;
  timestamp: Date;
  sources?: string[];
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ language }) => {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const t = translations[language];

  const handleAsk = async () => {
    if (!question.trim()) return;

    const userMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'user',
      message: question,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setQuestion('');
    setIsThinking(true);

    // Simulate AI processing
    setTimeout(() => {
      const aiResponse = documentProcessor.askAI(question);
      const aiMessage: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'ai',
        message: aiResponse,
        timestamp: new Date(),
        sources: ['Contract_Agreement_2024.pdf', 'Technical_Specification.pdf']
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsThinking(false);
    }, 1500);
  };

  return (
    <Card className="h-96">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          {t.aiAssistant}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col h-full">
        <div className="text-sm text-gray-600 mb-4">
          {t.askQuestion}
        </div>
        
        <ScrollArea className="flex-1 mb-4 border rounded-lg p-3">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              Start a conversation by asking about your documents...
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-lg p-3 ${
                    msg.type === 'user' 
                      ? 'bg-red-800 text-white' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    <div className="text-sm">{msg.message}</div>
                    {msg.sources && (
                      <div className="mt-2 text-xs opacity-75">
                        <div className="font-semibold mb-1">Sources:</div>
                        {msg.sources.map((source, idx) => (
                          <div key={idx} className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {source}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isThinking && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-gray-600"></div>
                      AI is analyzing documents...
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
        
        <div className="flex gap-2">
          <Input
            placeholder={t.askPlaceholder}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAsk()}
            className="flex-1"
          />
          <Button onClick={handleAsk} disabled={!question.trim() || isThinking}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};