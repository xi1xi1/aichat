import { Conversation } from '../lib/storage';
import { Trash2 } from 'lucide-react';

interface SidebarProps {
  conversations: Conversation[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function Sidebar({ conversations, selectedId, onSelect, onDelete }: SidebarProps) {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return '昨天';
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  };

  const getPreview = (conv: Conversation) => {
    if (conv.messages.length === 0) return '无消息';
    const lastMessage = conv.messages[conv.messages.length - 1];
    return lastMessage.content.slice(0, 20) + (lastMessage.content.length > 20 ? '...' : '');
  };

  return (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col">
      <div className="p-4 border-b border-slate-200">
        <h2 className="text-lg font-bold text-slate-800">历史对话</h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="p-4 text-center text-slate-500 text-sm">暂无对话记录</div>
        ) : (
          <div className="space-y-2 p-2">
            {conversations
              .sort((a, b) => (b.endedAt || b.createdAt) - (a.endedAt || a.createdAt))
              .map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => onSelect(conv.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors group ${
                    selectedId === conv.id
                      ? 'bg-blue-100 border border-blue-300'
                      : 'hover:bg-slate-100 border border-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">
                        对话 {conv.roomId}
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-1">{getPreview(conv)}</div>
                      <div className="text-xs text-slate-400 mt-1">
                        {formatDate(conv.endedAt || conv.createdAt)}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(conv.id);
                      }}
                      className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-100 rounded"
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </button>
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
