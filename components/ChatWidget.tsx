import React, { useState, useEffect, useRef } from 'react';
import { User, Message, UserRole } from '../types';
import { db } from '../services/db';
import { Send, User as UserIcon } from 'lucide-react';

interface ChatWidgetProps {
  currentUser: User;
  targetUser?: User;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ currentUser, targetUser }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const effectivePartnerId = currentUser.role === UserRole.ADMIN
    ? targetUser?.id
    : 'admin-1';

  const loadMessages = async () => {
    const allMsgs = await db.getMessages(currentUser.id, currentUser.role);

    let conversation = allMsgs;
    if (currentUser.role === UserRole.ADMIN && targetUser) {
        conversation = allMsgs.filter(m =>
            m.senderId === targetUser.id || m.receiverId === targetUser.id
        );
    }

    setMessages(conversation);
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 3000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.id, effectivePartnerId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, effectivePartnerId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const receiver = currentUser.role === UserRole.ADMIN ? targetUser?.id : 'admin-1';

    if (!receiver) return;

    await db.sendMessage({
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      receiverId: receiver,
      text: inputText.trim()
    });

    setInputText('');
    loadMessages();
  };

  if (currentUser.role === UserRole.ADMIN && !targetUser) {
    return (
      <div className="h-[500px] empty-state flex items-center justify-center">
        Select a user to start chatting
      </div>
    );
  }

  return (
    <div className="panel flex flex-col h-[500px] overflow-hidden motion-panel">
      <div className="panel-header flex justify-between items-center">
        <h3 className="font-display text-lg font-semibold uppercase tracking-wide text-steel-800 flex items-center gap-2">
          <UserIcon className="w-4 h-4 text-amber-600" />
          Chat with {currentUser.role === UserRole.ADMIN ? targetUser?.name : 'Admin'}
        </h3>
      </div>

      <div className="flex-grow p-4 overflow-y-auto space-y-3 bg-steel-50/50">
        {messages.length === 0 ? (
          <p className="text-center text-steel-400 text-sm font-mono mt-10">No messages yet. Say hello!</p>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUser.id;
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-control px-3.5 py-2 text-sm border ${
                    isMe
                      ? 'bg-steel-800 text-white border-steel-900'
                      : 'bg-white text-steel-800 border-steel-200'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span
                    className={`text-[10px] font-mono block mt-1 ${
                      isMe ? 'text-amber-400/90' : 'text-steel-400'
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-steel-200 bg-white flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type a message..."
          className="input-field flex-grow"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="btn-primary px-3"
          aria-label="Send message"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};
