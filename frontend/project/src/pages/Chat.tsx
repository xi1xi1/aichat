import { useState, useEffect, useRef } from 'react';
import { api } from '../lib/api';
import { storageManager, Conversation } from '../lib/storage';
import { Bot, User } from 'lucide-react';

interface Message {
  sender: 'user' | 'ai';
  content: string;
}

export default function Chat() {
  const [roomId, setRoomId] = useState<number>(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isGameEnded, setIsGameEnded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const generatedRoomId = Math.floor(100000 + Math.random() * 900000);
    setRoomId(generatedRoomId);
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = () => {
    setConversations(storageManager.getAllConversations());
  };

  const handleSelectConversation = (id: string) => {
    setSelectedConversationId(id);
    const conv = storageManager.getConversation(id);
    if (conv) {
      setMessages(conv.messages);
      setRoomId(conv.roomId);
      setIsGameEnded(!!conv.endedAt);
      setIsGameStarted(true);
    }
  };

  const handleDeleteConversation = (id: string) => {
    storageManager.deleteConversation(id);
    loadConversations();
    if (selectedConversationId === id) {
      setSelectedConversationId(undefined);
      setMessages([]);
      setIsGameEnded(false);
      setIsGameStarted(false);
      const generatedRoomId = Math.floor(100000 + Math.random() * 900000);
      setRoomId(generatedRoomId);
    }
  };

  const handleStart = async () => {
  if (isLoading) return;

  setIsLoading(true);
  try {
    // 如果游戏已结束，生成新的房间号重新开始，但不清空消息
    let currentRoomId = roomId;
    if (isGameEnded) {
      currentRoomId = Math.floor(100000 + Math.random() * 900000);
      setRoomId(currentRoomId);
      // 不清空消息，保留历史对话
    } else {
      // 如果是第一次开始，清空消息
      setMessages([]);
    }

    const response = await api.sendMessage(currentRoomId, '开始');
    // 将新的开始消息添加到现有消息后面
    setMessages(prev => [...prev, { sender: 'ai', content: response }]);
    setIsGameStarted(true);
    setIsGameEnded(false);

    if (response.includes('游戏结束') || response.includes('游戏已结束')) {
      setIsGameEnded(true);
    }
  } catch (error) {
    console.error('Failed to start game:', error);
    alert('启动游戏失败，请重试');
  } finally {
    setIsLoading(false);
  }
  };

  const handleEnd = async () => {
    if (isGameEnded || isLoading || !isGameStarted) return;

    setIsLoading(true);
    try {
      const response = await api.sendMessage(roomId, '结束');
      const newMessages = [
        ...messages,
        { sender: 'user', content: '结束' },
        { sender: 'ai', content: response }
      ];
      setMessages(newMessages);
      setIsGameEnded(true);

      // 保存结束的对话到历史记录
      const conversationId = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
      const conversation: Conversation = {
        id: conversationId,
        roomId,
        messages: newMessages,
        createdAt: Date.now(),
        endedAt: Date.now(),
      };
      storageManager.saveConversation(conversation);
      loadConversations();
    } catch (error) {
      console.error('Failed to end game:', error);
      alert('结束游戏失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading || !isGameStarted || isGameEnded) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    
    // 先更新用户消息
    const userMessageObj = { sender: 'user' as const, content: userMessage };
    const updatedMessages = [...messages, userMessageObj];
    setMessages(updatedMessages);

    setIsLoading(true);
    try {
      const response = await api.sendMessage(roomId, userMessage);
      const aiMessageObj = { sender: 'ai' as const, content: response };
      const finalMessages = [...updatedMessages, aiMessageObj];
      setMessages(finalMessages);

      // 检查AI回复是否包含游戏结束的关键词
      if (response.includes('游戏结束') || response.includes('游戏已结束')) {
        setIsGameEnded(true);
        
        // 保存结束的对话到历史记录
        const conversationId = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
        const conversation: Conversation = {
          id: conversationId,
          roomId,
          messages: finalMessages,
          createdAt: Date.now(),
          endedAt: Date.now(),
        };
        storageManager.saveConversation(conversation);
        loadConversations();
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('发送消息失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col h-screen">
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧历史对话侧边栏 */}
        <div className="w-80 bg-white border-r border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800">历史对话</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-4 text-center text-slate-500">
                暂无历史对话
              </div>
            ) : (
              <div className="p-2">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`p-3 mb-2 rounded-lg cursor-pointer transition-colors ${
                      selectedConversationId === conv.id
                        ? 'bg-blue-50 border border-blue-200'
                        : 'bg-slate-50 hover:bg-slate-100 border border-transparent'
                    }`}
                    onClick={() => handleSelectConversation(conv.id)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium text-slate-800">
                          房间号: <span className="font-mono">{conv.roomId}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {new Date(conv.createdAt).toLocaleString('zh-CN', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteConversation(conv.id);
                        }}
                        className="text-slate-400 hover:text-red-500 transition-colors ml-2"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 右侧聊天区域 */}
        <div className="flex-1 flex flex-col">
          {/* 右侧顶部 - 包含标题和房间信息 */}
          <div className="bg-white border-b border-slate-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-slate-800">AI 脑筋急转弯</h1>
              <div className="flex items-center gap-4">
                <div className="text-sm text-slate-600">
                  房间号: <span className="font-mono font-semibold text-slate-800">{roomId}</span>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isGameEnded ? 'bg-red-100 text-red-800' : 
                  isGameStarted ? 'bg-green-100 text-green-800' : 
                  'bg-slate-100 text-slate-800'
                }`}>
                  {isGameEnded ? '游戏已结束' : isGameStarted ? '游戏中' : '等待开始'}
                </div>
              </div>
            </div>
          </div>

          {/* 聊天内容区域 */}
          <div className="flex-1 px-4 sm:px-6 py-4 sm:py-8 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <div className="text-6xl mb-4">🤔</div>
                <h3 className="text-xl font-semibold mb-2">AI 脑筋急转弯</h3>
                <p className="text-slate-600">点击"开始"按钮开始游戏</p>
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-6 mb-6">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 sm:gap-4 ${
                      message.sender === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center ${
                        message.sender === 'ai'
                          ? 'bg-blue-500 text-white'
                          : 'bg-slate-700 text-white'
                      }`}
                    >
                      {message.sender === 'ai' ? <Bot size={16} className="sm:w-5" /> : <User size={16} className="sm:w-5" />}
                    </div>

                    <div
                      className={`max-w-[85%] sm:max-w-[70%] lg:max-w-2xl px-4 py-3 rounded-2xl shadow-sm break-words ${
                        message.sender === 'ai'
                          ? 'bg-white border border-slate-200'
                          : 'bg-slate-700 text-white'
                      }`}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed text-sm sm:text-base">
                        {message.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* 底部输入区域 */}
          <div className="bg-white border-t border-slate-200 px-6 py-4 shadow-lg">
            <div className="space-y-3">
              <div className="flex gap-3">
                <button
                  onClick={handleStart}
                  disabled={isLoading || (isGameStarted && !isGameEnded)}
                  className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  {isGameEnded ? '重新开始' : '开始'}
                </button>
                <button
                  onClick={handleEnd}
                  disabled={isGameEnded || isLoading || !isGameStarted}
                  className="px-6 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  结束游戏
                </button>
              </div>

              <div className="flex gap-3">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading || !isGameStarted || isGameEnded}
                  placeholder="请输入内容"
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-100 disabled:cursor-not-allowed"
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !isGameStarted || isGameEnded || !inputValue.trim()}
                  className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  发送
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}