import React, { useState, useRef, useEffect } from 'react';
import {
  Send, Paperclip, Smile, Users, Hash, Pin,
  Search, Phone, Video, MoreHorizontal, CheckCheck,
  ChevronDown, Plus, AtSign, Mic, ImageIcon, Wifi, Sparkles
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { api, getWsUrl, formatMessageTime } from '@/api/client';
import { toast } from 'react-hot-toast';
import { LiveMeetingModal } from '@/components/meeting/LiveMeetingModal';

/* ─── Types ─────────────────────────────────────────────────────────────── */
interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderInitials: string;
  senderColor: string;
  content: string;
  timestamp: string;
  type: 'text' | 'file' | 'system';
  reactions?: { emoji: string; count: number; byMe: boolean }[];
  pinned?: boolean;
}

interface Channel {
  id: string;
  name: string;
  description: string;
  unread: number;
}

/* ─── Mock Data ─────────────────────────────────────────────────────────── */
const MEMBERS = [
  { id: 'stu-1', name: 'Abu Zafor',      initials: 'AZ', color: '#4D90F0', role: 'Team Lead',    online: true  },
  { id: 'stu-2', name: 'Rafi Ahmed',     initials: 'RA', color: '#7C8FF5', role: 'Backend Dev',  online: true  },
  { id: 'stu-3', name: 'Lamia Sultana',  initials: 'LS', color: '#34C99A', role: 'ML Engineer',  online: true  },
  { id: 'stu-4', name: 'Tanvir Hassan',  initials: 'TH', color: '#F59E0B', role: 'Frontend Dev', online: true  },
  { id: 'exp-1', name: 'Md. Shohel Arman', initials: 'SA', color: '#EF4444', role: 'Supervisor', online: true },
];

const CHANNELS: Channel[] = [
  { id: 'ch-general',   name: 'general',   description: 'Team-wide announcements',   unread: 0 },
  { id: 'ch-dev',       name: 'dev',        description: 'Code & technical discussion', unread: 3 },
  { id: 'ch-ml',        name: 'ml-models',  description: 'ML experiments & results',  unread: 1 },
  { id: 'ch-meetings',  name: 'meetings',   description: 'Meeting notes & action items', unread: 0 },
];

const MOCK_MESSAGES: Record<string, ChatMessage[]> = {
  'ch-general': [
    {
      id: 'm1', senderId: 'adv-1', senderName: 'Md. Shohel Arman', senderInitials: 'SA', senderColor: '#EF4444',
      content: 'Good morning team! Reminder: Final defense is Dec 20. Please ensure all deliverables are submitted by Dec 15.',
      timestamp: '2026-11-13T09:00:00Z', type: 'text', pinned: true,
      reactions: [{ emoji: '👍', count: 3, byMe: true }],
    },
    {
      id: 'm2', senderId: 'stu-1', senderName: 'Abu Zafor', senderInitials: 'AZ', senderColor: '#4D90F0',
      content: "Understood, Md. Shohel Arman. We're on track. M2 (Prototype Demo) is ready for the Nov 15 deadline.",
      timestamp: '2026-11-13T09:15:00Z', type: 'text',
    },
    {
      id: 'm3', senderId: 'stu-3', senderName: 'Lamia Sultana', senderInitials: 'LS', senderColor: '#34C99A',
      content: "ML model hit 92.4% F1 score on the test set! 🎉 ONNX export is ready for edge deployment.",
      timestamp: '2026-11-13T10:30:00Z', type: 'text',
      reactions: [{ emoji: '🔥', count: 4, byMe: false }],
    },
    {
      id: 'm4', senderId: 'stu-2', senderName: 'Rafi Ahmed', senderInitials: 'RA', senderColor: '#7C8FF5',
      content: "Great work Lamia! I'll integrate the ONNX model with the REST endpoint today.",
      timestamp: '2026-11-13T10:45:00Z', type: 'text',
    },
  ],
  'ch-dev': [
    {
      id: 'd1', senderId: 'stu-2', senderName: 'Rafi Ahmed', senderInitials: 'RA', senderColor: '#7C8FF5',
      content: 'JWT middleware is merged. All endpoints are now protected with RBAC guards. PR #42 closed.',
      timestamp: '2026-11-13T11:00:00Z', type: 'text',
    },
    {
      id: 'd2', senderId: 'stu-4', senderName: 'Tanvir Hassan', senderInitials: 'TH', senderColor: '#F59E0B',
      content: 'Dashboard WebSocket hook is working. Live sensor telemetry updating at 100ms intervals.',
      timestamp: '2026-11-13T11:30:00Z', type: 'text',
    },
    {
      id: 'd3', senderId: 'stu-1', senderName: 'Abu Zafor', senderInitials: 'AZ', senderColor: '#4D90F0',
      content: "CI/CD pipeline deployed. GitHub Actions runs lint → test → build → deploy on every push to main.",
      timestamp: '2026-11-13T13:00:00Z', type: 'text',
      reactions: [{ emoji: '🚀', count: 2, byMe: true }],
    },
  ],
  'ch-ml': [
    {
      id: 'ml1', senderId: 'stu-3', senderName: 'Lamia Sultana', senderInitials: 'LS', senderColor: '#34C99A',
      content: "Confusion matrix uploaded. False positive rate < 2% on anomaly detection. Ready for Cortex-M4 deployment.",
      timestamp: '2026-11-12T14:00:00Z', type: 'text',
    },
  ],
  'ch-meetings': [
    {
      id: 'mt1', senderId: 'stu-1', senderName: 'Abu Zafor', senderInitials: 'AZ', senderColor: '#4D90F0',
      content: '📋 **Meeting Notes – Nov 7, 2026**\n\nPresent: All members + Md. Shohel Arman\n• Action: CMSIS-NN integration by Nov 10 ✅\n• Action: BLE driver testing by Nov 12 ✅\n• Next meeting: Nov 14, 15:00 (Room 602)',
      timestamp: '2026-11-07T16:00:00Z', type: 'text', pinned: true,
    },
  ],
};

const EMOJIS = ['👍', '🔥', '✅', '🎉', '👀', '🚀'];

/* ─── Component ─────────────────────────────────────────────────────────── */
export const TeamChat: React.FC = () => {
  const { currentUser } = useApp();
  const myId = currentUser?.id || 'stu-1';

  const [clientId] = useState(() => `client-${Math.random().toString(36).substring(2, 9)}`);
  const [selectedMemberId, setSelectedMemberId] = useState<string>(myId);
  const [activeChannel, setActiveChannel] = useState('ch-general');
  const [messagesByChannel, setMessagesByChannel] = useState(MOCK_MESSAGES);
  const [input, setInput] = useState('');
  const [showEmoji, setShowEmoji] = useState<string | null>(null);
  const [channels, setChannels] = useState(CHANNELS);
  const [isMeetingOpen, setIsMeetingOpen] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [wsStatus, setWsStatus] = useState<'connected' | 'connecting' | 'offline'>('connecting');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const typingTimeoutRef = useRef<any>(null);

  const myMember = MEMBERS.find(m => m.id === selectedMemberId) || MEMBERS.find(m => m.id === myId) || MEMBERS[0];
  const messages = messagesByChannel[activeChannel] || [];

  // Update selected member when user changes role in demo
  useEffect(() => {
    if (currentUser?.role === 'faculty' || currentUser?.id === 'exp-1') {
      setSelectedMemberId('exp-1');
      return;
    }
    if (currentUser?.id) {
      const match = MEMBERS.find(m => m.id === currentUser.id);
      if (match) setSelectedMemberId(match.id);
    }
  }, [currentUser?.id, currentUser?.role]);

  useEffect(() => {
    const list = messagesEndRef.current?.parentElement;
    list?.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  // Load chat history from backend if available
  useEffect(() => {
    api.getChatHistory(activeChannel)
      .then((history) => {
        if (history && history.length > 0) {
          const seen = new Set<string>();
          const deduped: any[] = [];
          for (const h of history) {
            const key = `${h.sender_id || h.sender_name}-${h.content}-${Math.floor(new Date(h.timestamp).getTime() / 4000)}`;
            if (!seen.has(key)) {
              seen.add(key);
              const senderMember = MEMBERS.find(m => m.id === h.sender_id);
              deduped.push({
                id: h.id,
                senderId: h.sender_id,
                senderName: h.sender_name,
                senderInitials: senderMember?.initials || (h.sender_name ? h.sender_name.slice(0, 2).toUpperCase() : 'TM'),
                senderColor: senderMember?.color || '#7C8FF5',
                content: h.content,
                timestamp: h.timestamp,
                type: 'text',
                pinned: h.pinned,
              });
            }
          }
          setMessagesByChannel(prev => ({
            ...prev,
            [activeChannel]: deduped
          }));
        }
      })
      .catch((err) => {
        console.warn('Backend chat history offline:', err.message);
      });
  }, [activeChannel]);

  // Live WebSocket connection for real-time team collaboration with auto-reconnect
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: any = null;
    let isDisposed = false;

    const connectWs = () => {
      if (isDisposed) return;
      try {
        setWsStatus('connecting');
        const wsUrl = getWsUrl(`chat/ws/${activeChannel}`);
        ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isDisposed) {
            setWsStatus('connected');
          }
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);

            if (data.type === 'typing') {
              // Show typing indicator if from another browser tab or client
              if (data.client_id !== clientId) {
                setTypingUser(data.sender_name || 'A team member');
                if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = setTimeout(() => {
                  setTypingUser(null);
                }, 2500);
              }
            } else if (data.type === 'new_message' || data.content) {
              // Ignore messages broadcast by our own browser tab
              if (data.client_id && data.client_id === clientId) return;

              setTypingUser(null);
              const targetChannel = data.channel_id || activeChannel;
              const senderMember = MEMBERS.find(m => m.id === data.sender_id);
              setMessagesByChannel(prev => {
                const currentList = prev[targetChannel] || [];
                // Deduplicate by ID, client_msg_id, or identical content+sender within 5s
                const isDuplicate = currentList.some(m => {
                  if (data.id && m.id === data.id) return true;
                  if (data.client_msg_id && m.id === data.client_msg_id) return true;
                  if (m.content === data.content && (m.senderId === data.sender_id || m.senderName === data.sender_name)) {
                    const msgTime = new Date(m.timestamp).getTime();
                    const incomingTime = new Date(data.timestamp || Date.now()).getTime();
                    if (Math.abs(msgTime - incomingTime) < 5000) return true;
                  }
                  return false;
                });
                if (isDuplicate) return prev;

                return {
                  ...prev,
                  [targetChannel]: [...currentList, {
                    id: data.id || `ws-${Date.now()}`,
                    senderId: data.sender_id,
                    senderName: data.sender_name || 'Team Member',
                    senderInitials: senderMember?.initials || (data.sender_name ? data.sender_name.slice(0, 2).toUpperCase() : 'TM'),
                    senderColor: senderMember?.color || '#7C8FF5',
                    content: data.content,
                    timestamp: data.timestamp || new Date().toISOString(),
                    type: 'text'
                  }]
                };
              });
            }
          } catch (e) {
            // ignore
          }
        };

        ws.onclose = () => {
          if (!isDisposed) {
            setWsStatus('offline');
            // Auto-reconnect after 3s (useful when backend is waking up on Render)
            reconnectTimer = setTimeout(connectWs, 3000);
          }
        };

        ws.onerror = () => {
          if (!isDisposed) {
            setWsStatus('offline');
          }
        };
      } catch (e) {
        if (!isDisposed) {
          setWsStatus('offline');
          reconnectTimer = setTimeout(connectWs, 4000);
        }
      }
    };

    connectWs();

    return () => {
      isDisposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
      wsRef.current = null;
    };
  }, [activeChannel, clientId]);

  // Mark channel as read when switching
  useEffect(() => {
    setChannels(prev => prev.map(ch => ch.id === activeChannel ? { ...ch, unread: 0 } : ch));
  }, [activeChannel]);

  const handleInputChange = (val: string) => {
    setInput(val);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'typing',
        sender_id: myMember.id,
        sender_name: myMember.name,
        client_id: clientId,
        is_typing: true
      }));
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const content = input.trim();
    const clientMsgId = `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const msg: ChatMessage = {
      id: clientMsgId,
      senderId: myMember.id,
      senderName: myMember.name,
      senderInitials: myMember.initials,
      senderColor: myMember.color,
      content,
      timestamp: new Date().toISOString(),
      type: 'text',
    };
    setMessagesByChannel(prev => ({
      ...prev,
      [activeChannel]: [...(prev[activeChannel] || []), msg],
    }));
    setInput('');
    inputRef.current?.focus();

    // Broadcast over WebSocket
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'chat_message',
        content,
        sender_id: myMember.id,
        sender_name: myMember.name,
        client_id: clientId,
        client_msg_id: clientMsgId
      }));
    } else {
      // Fallback to REST API
      api.sendChatMessage(activeChannel, content).catch((err) => {
        console.warn('Message saved locally (backend offline):', err.message);
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleReaction = (msgId: string, emoji: string) => {
    setMessagesByChannel(prev => ({
      ...prev,
      [activeChannel]: prev[activeChannel].map(m => {
        if (m.id !== msgId) return m;
        const existing = m.reactions?.find(r => r.emoji === emoji);
        const reactions = existing
          ? m.reactions!.map(r => r.emoji === emoji
              ? { ...r, count: r.byMe ? r.count - 1 : r.count + 1, byMe: !r.byMe }
              : r).filter(r => r.count > 0)
          : [...(m.reactions || []), { emoji, count: 1, byMe: true }];
        return { ...m, reactions };
      }),
    }));
    setShowEmoji(null);
  };

  const formatTime = (iso: string) => formatMessageTime(iso);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const activeChannelData = channels.find(c => c.id === activeChannel);
  const pinnedMessages = messages.filter(m => m.pinned);

  return (
    <div className="max-w-6xl mx-auto w-full h-[calc(100dvh-8.5rem)] min-h-[460px] flex gap-0 bg-white border border-[#E2E8F0] rounded-2xl shadow-card overflow-hidden">

      {/* ── Sidebar ───────────────────────────────────────────────────────── */}
      <aside className="w-56 shrink-0 bg-[#F8FAFC] border-r border-[#E2E8F0] hidden lg:flex flex-col">
        {/* Team Name */}
        <div className="p-4 border-b border-[#E2E8F0]">
          <h2 className="text-sm font-semibold text-[#0F172A]">EdgeShield AI</h2>
          <p className="text-xs text-[#64748B] mt-0.5">Capstone Group #32</p>
        </div>

        {/* Channels */}
        <div className="flex-1 overflow-y-auto p-3 space-y-0.5">
          <p className="text-xs font-medium text-[#64748B] px-2 pb-1.5 pt-1">Channels</p>
          {channels.map(ch => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveChannel(ch.id)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                activeChannel === ch.id
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                  : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Hash size={12} className="shrink-0" />
                {ch.name}
              </span>
              {ch.unread > 0 && (
                <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#2563EB] text-white text-[10px] flex items-center justify-center font-semibold">
                  {ch.unread}
                </span>
              )}
            </button>
          ))}

          {/* Members */}
          <p className="text-xs font-medium text-[#64748B] px-2 pb-1.5 pt-4">Members</p>
          {MEMBERS.map(m => (
            <div key={m.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs text-[#334155]">
              <div className="relative shrink-0">
                <div
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-semibold text-white"
                  style={{ backgroundColor: m.color }}
                >
                  {m.initials}
                </div>
                <span className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-[#F8FAFC] ${m.online ? 'bg-[#10B981]' : 'bg-[#CBD5E1]'}`} />
              </div>
              <div className="min-w-0">
                <p className={`truncate font-medium leading-none ${m.id === myId ? 'text-[#0F172A]' : 'text-[#334155]'}`}>
                  {m.name} {m.id === myId && <span className="text-[10px] text-[#64748B]">(you)</span>}
                </p>
                <p className="text-[10px] text-[#64748B] mt-0.5">{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* ── Main Chat Area ────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Channel Header */}
        <div className="flex items-center justify-between gap-2 px-3 sm:px-5 py-3 border-b border-[#E2E8F0] bg-white shrink-0">
          <div className="flex items-center gap-2">
            <Hash size={15} className="text-[#64748B]" />
            <span className="text-sm font-semibold text-[#0F172A]">{activeChannelData?.name}</span>
            <span className="text-xs text-[#64748B] hidden xl:block">· {activeChannelData?.description}</span>
            <span className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded-full flex items-center gap-1 border ${
              wsStatus === 'connected'
                ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                : wsStatus === 'connecting'
                ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                : 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${
                wsStatus === 'connected' ? 'bg-[#10B981]' : wsStatus === 'connecting' ? 'bg-amber-500 animate-spin' : 'bg-slate-400'
              }`} />
              {wsStatus === 'connected' ? 'Live' : wsStatus === 'connecting' ? 'Connecting...' : 'Offline'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" className="p-1.5 rounded-lg hover:bg-[#F1F5F9] text-[#475569] transition-colors" title="Search">
              <Search size={15} />
            </button>
            <button
              type="button"
              onClick={() => setIsMeetingOpen(true)}
              className="btn-primary text-xs px-3 py-1.5"
              title="Launch Live Advisory Meeting"
            >
              <Video size={14} />
              <span className="hidden sm:inline">Start Meeting</span>
            </button>
          </div>
        </div>

        {/* Channel chips (the side column is hidden on small screens) */}
        <div className="flex lg:hidden gap-1.5 overflow-x-auto px-3 py-2 border-b border-[#E2E8F0] bg-[#F8FAFC] shrink-0">
          {channels.map(ch => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveChannel(ch.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap border ${
                activeChannel === ch.id
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                  : 'bg-white text-[#475569] border-[#E2E8F0]'
              }`}
            >
              <Hash size={11} />
              {ch.name}
            </button>
          ))}
        </div>

        {/* Pinned Messages Banner */}
        {pinnedMessages.length > 0 && (
          <div className="px-5 py-2 bg-[#FFFBEB] border-b border-[#FDE68A] flex items-center gap-2">
            <Pin size={12} className="text-[#92400E] shrink-0" />
            <p className="text-xs text-[#92400E] font-medium truncate">
              {pinnedMessages[0].senderName}: {pinnedMessages[0].content.slice(0, 75)}…
            </p>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-1">
          {messages.map((msg, i) => {
            const isMe = msg.senderId === myId;
            const prevMsg = messages[i - 1];
            const isSameGroup = prevMsg && prevMsg.senderId === msg.senderId &&
              Math.abs(new Date(msg.timestamp).getTime() - new Date(prevMsg.timestamp).getTime()) < 5 * 60 * 1000;
            const showDate = !prevMsg || formatDate(msg.timestamp) !== formatDate(prevMsg.timestamp);

            return (
              <React.Fragment key={msg.id}>
                {showDate && (
                  <div className="flex items-center gap-3 py-3">
                    <div className="flex-1 h-px bg-[#CBD5E1]" />
                    <span className="text-[10px] font-bold text-[#334155] px-2">{formatDate(msg.timestamp)}</span>
                    <div className="flex-1 h-px bg-[#CBD5E1]" />
                  </div>
                )}
                <div className={`flex items-end gap-2 group ${isMe ? 'flex-row-reverse' : ''} ${isSameGroup ? 'mt-0.5' : 'mt-3'}`}>
                  {/* Avatar */}
                  {!isSameGroup ? (
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0 mb-0.5"
                      style={{ backgroundColor: msg.senderColor }}
                    >
                      {msg.senderInitials}
                    </div>
                  ) : <div className="w-7 shrink-0" />}

                  <div className={`flex flex-col max-w-[72%] ${isMe ? 'items-end' : 'items-start'}`}>
                    {!isSameGroup && (
                      <div className={`flex items-baseline gap-2 mb-0.5 ${isMe ? 'flex-row-reverse' : ''}`}>
                        <span className="text-[11px] font-bold text-[#0F172A]">{msg.senderName}</span>
                        <span className="text-[10px] text-[#94A3B8] font-mono">{formatTime(msg.timestamp)}</span>
                        {msg.pinned && <Pin size={10} className="text-[#F59E0B]" />}
                      </div>
                    )}

                    {/* Bubble */}
                    <div className="relative">
                      <div
                        className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                          isMe
                            ? 'bg-[#2563EB] text-white rounded-br-sm'
                            : 'bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] rounded-bl-sm'
                        }`}
                      >
                        {msg.content}
                      </div>

                      {/* Hover actions */}
                      <div className={`absolute top-1/2 -translate-y-1/2 ${isMe ? '-left-20' : '-right-20'} hidden group-hover:flex items-center gap-1 bg-white border border-[#CBD5E1] rounded-xl shadow-sm px-1.5 py-1`}>
                        <button
                          onClick={() => setShowEmoji(showEmoji === msg.id ? null : msg.id)}
                          className="p-1 rounded-lg hover:bg-[#EDF2FB] text-[#334155] transition-colors"
                        >
                          <Smile size={12} />
                        </button>
                        <button className="p-1 rounded-lg hover:bg-[#EDF2FB] text-[#334155] transition-colors">
                          <MoreHorizontal size={12} />
                        </button>
                      </div>

                      {/* Emoji picker */}
                      {showEmoji === msg.id && (
                        <div className={`absolute top-full mt-1 ${isMe ? 'right-0' : 'left-0'} flex items-center gap-1 bg-white border border-[#CBD5E1] rounded-xl shadow-md px-2 py-1.5 z-10`}>
                          {EMOJIS.map(e => (
                            <button
                              key={e}
                              onClick={() => toggleReaction(msg.id, e)}
                              className="text-base hover:scale-125 transition-transform"
                            >
                              {e}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Reactions */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className={`flex items-center gap-1 mt-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                        {msg.reactions.map(r => (
                          <button
                            key={r.emoji}
                            onClick={() => toggleReaction(msg.id, r.emoji)}
                            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                              r.byMe
                                ? 'bg-[#DDE8FA] border-[#4D90F0] text-[#1E3A8A]'
                                : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#4D90F0]'
                            }`}
                          >
                            {r.emoji} <span>{r.count}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Read receipt for my messages */}
                    {isMe && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <CheckCheck size={11} className="text-[#34C99A]" />
                        <span className="text-[9px] text-[#94A3B8]">{formatTime(msg.timestamp)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

          {/* Typing Indicator */}
          {typingUser && (
            <div className="px-5 py-1 text-[11px] text-[#64748B] italic flex items-center gap-1.5 animate-pulse bg-slate-50/80 border-t border-[#E2E8F0]">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
              <span>{typingUser} is typing...</span>
            </div>
          )}

          <div className="shrink-0 px-4 pb-4 pt-2 border-t border-[#E2E8F0]">
            {/* Live Persona Switcher for Instant Two-Tab Testing */}
            <div className="flex items-center justify-between pb-1.5 px-1 text-xs text-[#64748B]">
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-[#475569]">Send as:</span>
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="bg-white border border-[#E2E8F0] rounded-lg px-2 py-0.5 text-xs font-medium text-[#0F172A] focus:outline-none focus:border-[#2563EB] cursor-pointer"
                >
                  {MEMBERS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </select>
              </div>
              <span className="text-[11px] text-[#94A3B8] font-mono">Tab: #{clientId.slice(-4)}</span>
            </div>

            <div className="flex items-end gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2">
              <div className="flex items-center gap-1 pb-1 shrink-0">
                <button
                  type="button"
                  onClick={() => toast('File upload coming soon!')}
                  className="p-1 rounded-lg hover:bg-white text-[#475569] transition-colors"
                  title="Attach file"
                >
                  <Paperclip size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => toast('Image sharing coming soon!')}
                  className="p-1 rounded-lg hover:bg-white text-[#475569] transition-colors"
                  title="Share image"
                >
                  <ImageIcon size={15} />
                </button>
              </div>

              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={e => handleInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Message #${activeChannelData?.name}…`}
                className="flex-1 bg-transparent resize-none text-xs text-[#0F172A] placeholder-[#94A3B8] focus:outline-none py-1 max-h-28 leading-relaxed"
                style={{ minHeight: '1.5rem' }}
              />

              <div className="flex items-center gap-1 pb-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowEmoji(showEmoji ? null : 'input')}
                  className="p-1 rounded-lg hover:bg-white text-[#475569] transition-colors"
                >
                  <Smile size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="p-1.5 rounded-lg bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
            <p className="text-[11px] text-[#94A3B8] mt-1 px-1">
              Press <kbd className="font-mono bg-[#F8FAFC] border border-[#E2E8F0] px-1 py-0.5 rounded text-[10px]">Enter</kbd> to send · <kbd className="font-mono bg-[#F8FAFC] border border-[#E2E8F0] px-1 py-0.5 rounded text-[10px]">Shift+Enter</kbd> for new line
            </p>
          </div>
        </div>

        {/* Live Video Consultation & Meeting Modal */}
        <LiveMeetingModal
          isOpen={isMeetingOpen}
          onClose={() => setIsMeetingOpen(false)}
          roomId="room-edgeshield"
          roomTitle={`EdgeShield Sync · #${activeChannelData?.name}`}
          currentUser={myMember ? { id: myMember.id, name: myMember.name, role: myMember.role } : currentUser}
        />
      </div>
    );
  };

  export default TeamChat;
