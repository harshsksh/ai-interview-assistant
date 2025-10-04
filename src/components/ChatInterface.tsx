import React, { useState, useEffect, useRef } from 'react';
import { Card, Input, Button, Typography, Space, Avatar } from 'antd';
import { UserOutlined, RobotOutlined, SendOutlined } from '@ant-design/icons';

type ChatMessageType = 'user' | 'ai';

interface ChatMessage {
  id: string;
  type: ChatMessageType;
  content: string;
  timestamp: number;
  isTyping?: boolean;
}

const { Text } = Typography;

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isDisabled?: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  onSendMessage, 
  isDisabled = false 
}) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (inputValue.trim() && !isDisabled) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card style={{ height: 400, display: 'flex', flexDirection: 'column' }}>
      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        padding: '16px 0',
        borderBottom: '1px solid #f0f0f0',
        marginBottom: 16
      }}>
        {messages.map((message) => (
          <div
            key={message.id}
            style={{
              display: 'flex',
              justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                maxWidth: '70%',
                flexDirection: message.type === 'user' ? 'row-reverse' : 'row',
              }}
            >
              <Avatar
                icon={message.type === 'user' ? <UserOutlined /> : <RobotOutlined />}
                style={{
                  backgroundColor: message.type === 'user' ? '#1890ff' : '#52c41a',
                  margin: message.type === 'user' ? '0 0 0 8px' : '0 8px 0 0',
                }}
              />
              <div
                style={{
                  background: message.type === 'user' ? '#1890ff' : '#f5f5f5',
                  color: message.type === 'user' ? 'white' : 'black',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  wordBreak: 'break-word',
                }}
              >
                <Text style={{ color: message.type === 'user' ? 'white' : 'black' }}>
                  {message.content}
                </Text>
                <div style={{ 
                  fontSize: '11px', 
                  opacity: 0.7, 
                  marginTop: 4,
                  color: message.type === 'user' ? 'white' : 'rgba(0,0,0,0.45)'
                }}>
                  {new Date(message.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>
        ))}
        {messages.some(m => m.isTyping) && (
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
            <Avatar icon={<RobotOutlined />} style={{ backgroundColor: '#52c41a', marginRight: 8 }} />
            <div style={{ 
              background: '#f5f5f5', 
              padding: '8px 12px', 
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center'
            }}>
              <Text>AI is typing</Text>
              <span style={{ marginLeft: 8 }}>
                <span style={{ animation: 'blink 1s infinite' }}>.</span>
                <span style={{ animation: 'blink 1s infinite 0.2s' }}>.</span>
                <span style={{ animation: 'blink 1s infinite 0.4s' }}>.</span>
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          disabled={isDisabled}
          style={{ flex: 1 }}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSend}
          disabled={!inputValue.trim() || isDisabled}
        >
          Send
        </Button>
      </div>
    </Card>
  );
};

export default ChatInterface;
