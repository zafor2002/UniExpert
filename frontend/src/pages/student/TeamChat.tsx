import React, { useState } from 'react';
import { Hash, Video } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import ChatPanel from '@/components/shared/ChatPanel';
import { LiveMeetingModal } from '@/components/meeting/LiveMeetingModal';
import { cn } from '@/lib/utils';

export const TeamChat: React.FC = () => {
  const { currentUser, proposals } = useApp();
  const channels = [
    ...proposals
      .filter((p) => p.state === 'accepted')
      .map((p) => ({ id: `project-${p.id}`, name: p.projectTitle, about: `Private to this project · advisor ${p.expertName}` })),
    { id: 'ch-general', name: 'General', about: 'Open to everyone on UniExpert' },
  ];
  const [chosen, setChosen] = useState('');
  const [meeting, setMeeting] = useState(false);
  const channel = channels.find((c) => c.id === chosen) ?? channels[0];

  return (
    <div className="max-w-6xl mx-auto w-full h-[calc(100dvh-8.5rem)] min-h-[460px] flex flex-col lg:flex-row card overflow-hidden">
      <aside className="lg:w-64 shrink-0 bg-[#F8FAFC] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] p-2 lg:p-3 flex lg:flex-col gap-1 overflow-auto">
        <p className="hidden lg:block text-xs font-medium text-[#64748B] px-2 py-1">Channels</p>
        {channels.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setChosen(c.id)}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-left shrink-0 max-w-[220px] lg:max-w-none',
              c.id === channel.id ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold' : 'text-[#475569] hover:bg-white'
            )}
          >
            <Hash size={12} className="shrink-0" />
            <span className="truncate">{c.name}</span>
          </button>
        ))}
      </aside>

      <section className="flex-1 flex flex-col min-w-0 min-h-0">
        <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#E2E8F0]">
          <div className="min-w-0">
            <h1 className="text-sm truncate">{channel.name}</h1>
            <p className="text-xs text-[#64748B] truncate">{channel.about}</p>
          </div>
          <button type="button" onClick={() => setMeeting(true)} className="btn-primary text-xs shrink-0">
            <Video size={14} /> <span className="hidden sm:inline">Start meeting</span>
          </button>
        </header>
        <ChatPanel key={channel.id} channelId={channel.id} className="flex-1" />
      </section>

      {meeting && (
        <LiveMeetingModal
          isOpen
          onClose={() => setMeeting(false)}
          roomId={channel.id}
          roomTitle={channel.name}
          currentUser={currentUser}
        />
      )}
    </div>
  );
};

export default TeamChat;
