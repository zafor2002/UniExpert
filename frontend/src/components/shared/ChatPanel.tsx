import React, { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { api, errorText, getWsUrl, formatMessageTime } from '../../api/client';
import LoadState from './LoadState';
import { cn } from '../../lib/utils';

interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  timestamp: string;
}

/** Live chat for one channel. Give it `key={channelId}` so switching channels starts clean. */
const ChatPanel: React.FC<{ channelId: string; className?: string }> = ({ channelId, className }) => {
  const { currentUser } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [live, setLive] = useState(false);
  const [typing, setTyping] = useState('');
  const [input, setInput] = useState('');
  const [clientId] = useState(() => crypto.randomUUID());
  const socket = useRef<WebSocket | null>(null);
  const list = useRef<HTMLDivElement>(null);

  const add = (m: Message) => setMessages((all) => (all.some((x) => x.id === m.id) ? all : [...all, m]));

  useEffect(() => {
    let closed = false;
    let retry = 0;
    let typingTimer = 0;

    const connect = () => {
      const ws = new WebSocket(getWsUrl(`chat/ws/${channelId}`));
      socket.current = ws;
      ws.onopen = () => {
        setLive(true);
        // Fetch after connecting, so nothing sent meanwhile is missed
        api.getChatHistory(channelId)
          .then((history: Message[]) => {
            if (closed) return;
            setMessages(history);
            setError('');
          })
          .catch((e) => !closed && setError(errorText(e)))
          .finally(() => !closed && setLoading(false));
      };
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'typing') {
          if (data.client_id === clientId) return;
          setTyping(data.sender_name);
          window.clearTimeout(typingTimer);
          typingTimer = window.setTimeout(() => setTyping(''), 2500);
        } else if (data.type === 'new_message') {
          setTyping('');
          add(data);
        }
      };
      ws.onclose = () => {
        if (closed) return;
        setLive(false);
        setLoading(false);
        retry = window.setTimeout(connect, 3000);
      };
    };
    connect();

    return () => {
      closed = true;
      window.clearTimeout(retry);
      window.clearTimeout(typingTimer);
      socket.current?.close();
    };
  }, [channelId, clientId]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = input.trim();
    if (!content) return;
    setInput('');
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ type: 'chat_message', content, client_id: clientId }));
      return;
    }
    try {
      add(await api.sendChatMessage(channelId, content, clientId));
    } catch (err) {
      setInput(content);
      toast.error(errorText(err));
    }
  };

  const type = (value: string) => {
    setInput(value);
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ type: 'typing', client_id: clientId }));
    }
  };

  return (
    <div className={cn('flex flex-col min-h-0', className)}>
      <div ref={list} className="flex-1 overflow-y-auto p-4 space-y-3">
        <LoadState loading={loading} error={error} />
        {!loading && !error && messages.length === 0 && (
          <p className="text-sm text-center text-[#64748B] py-8">No messages yet. Say hello.</p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === currentUser?.id;
          return (
            <div key={m.id} className={cn('flex flex-col', mine ? 'items-end' : 'items-start')}>
              <span className="text-[11px] text-[#64748B] mb-1">
                <strong className="text-[#0F172A]">{mine ? 'You' : m.sender_name}</strong> · {formatMessageTime(m.timestamp)}
              </span>
              <div
                className={cn(
                  'px-3.5 py-2 rounded-2xl max-w-[80%] text-sm whitespace-pre-wrap break-words',
                  mine ? 'bg-[#2563EB] text-white rounded-br-sm' : 'bg-[#F8FAFC] border border-[#E2E8F0] rounded-bl-sm'
                )}
              >
                {m.content}
              </div>
            </div>
          );
        })}
      </div>
      <div className="px-4 h-5 text-[11px] text-[#64748B] italic">
        {typing ? `${typing} is typing…` : !live && !loading ? 'Reconnecting…' : ''}
      </div>
      <form onSubmit={send} className="flex gap-2 p-3 border-t border-[#E2E8F0]">
        <input className="input" placeholder="Write a message" aria-label="Message" maxLength={2000} value={input} onChange={(e) => type(e.target.value)} />
        <button type="submit" disabled={!input.trim()} className="btn-primary text-xs">
          <Send size={14} /> Send
        </button>
      </form>
    </div>
  );
};

export default ChatPanel;
