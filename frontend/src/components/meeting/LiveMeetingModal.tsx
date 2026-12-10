import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic, MicOff, Video, VideoOff, Monitor, MonitorOff,
  Hand, MessageSquare, ListTodo, PhoneOff, Users,
  Send, X, Clock, RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { api, getWsUrl, formatMessageTime } from '@/api/client';

interface Participant {
  peer_id: string;
  name: string;
  role: string;
  audio_muted?: boolean;
  video_off?: boolean;
  screen_sharing?: boolean;
  hand_raised?: boolean;
}

interface InMeetingMessage {
  id: string;
  sender_name: string;
  sender_role: string;
  content: string;
  timestamp: string;
}

interface AgendaItem {
  id: string;
  text: string;
  completed: boolean;
}

interface LiveMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: string;
  roomTitle: string;
  currentUser?: { id: string; name: string; role: string } | null;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

// Gentle Web Audio API synthesizer for join chime (0 external files needed)
function playJoinChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880.0, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Ignore audio autoplay restrictions
  }
}

function getInitials(name: string): string {
  return (name || 'U')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
}

interface RemoteParticipantTileProps {
  participant: Participant;
  stream?: MediaStream;
}

const RemoteParticipantTile: React.FC<RemoteParticipantTileProps> = ({ participant, stream }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasLiveVideo, setHasLiveVideo] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !stream) {
      setHasLiveVideo(false);
      return;
    }

    el.srcObject = stream;
    el.play().catch(() => {});

    const updateVideoState = () => {
      const vTracks = stream.getVideoTracks();
      const live = vTracks.some((t) => t.readyState === 'live' && t.enabled && !t.muted);
      setHasLiveVideo(live || vTracks.some((t) => t.readyState === 'live' && t.enabled));
    };

    updateVideoState();
    const tracks = stream.getTracks();
    tracks.forEach((t) => {
      t.addEventListener('unmute', updateVideoState);
      t.addEventListener('mute', updateVideoState);
      t.addEventListener('ended', updateVideoState);
    });
    stream.addEventListener('addtrack', updateVideoState);
    stream.addEventListener('removetrack', updateVideoState);

    return () => {
      tracks.forEach((t) => {
        t.removeEventListener('unmute', updateVideoState);
        t.removeEventListener('mute', updateVideoState);
        t.removeEventListener('ended', updateVideoState);
      });
      stream.removeEventListener('addtrack', updateVideoState);
      stream.removeEventListener('removetrack', updateVideoState);
    };
  }, [stream, participant.video_off]);

  const showVideo = Boolean(stream) && hasLiveVideo && !participant.video_off;

  return (
    <div
      className={`relative rounded-2xl bg-slate-900 border-2 overflow-hidden flex flex-col items-center justify-center shadow-lg transition-all min-h-[240px] ${
        !participant.audio_muted ? 'border-emerald-500/60 ring-2 ring-emerald-500/20' : 'border-slate-800'
      }`}
    >
      {/* Keep video element actively laid out (opacity-0 when off) so remote audio never pauses */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className={`w-full h-full object-cover bg-slate-950 transition-opacity duration-200 ${
          showVideo ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {!showVideo && (
        <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
          <div
            className={`w-24 h-24 rounded-full border-4 ${
              participant.video_off ? 'border-slate-600' : 'border-blue-500/80'
            } bg-slate-800 flex items-center justify-center shadow-xl`}
          >
            <span className="text-3xl font-extrabold text-white">
              {getInitials(participant.name)}
            </span>
          </div>
          <span className="mt-3 text-xs font-semibold text-slate-300 bg-slate-800/80 px-2.5 py-0.5 rounded-full border border-slate-700">
            {participant.video_off ? 'Camera Off' : stream ? `${participant.role} · Connecting Video...` : participant.role}
          </span>
        </div>
      )}

      {/* Info badge */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
        <span className="text-[11px] font-bold bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-xl text-white border border-white/10">
          {participant.name}
        </span>
        {participant.screen_sharing && (
          <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">
            Sharing Screen
          </span>
        )}
        {participant.hand_raised && (
          <span className="bg-amber-500 text-black text-xs font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
            ✋ Raised Hand
          </span>
        )}
      </div>

      <div className="absolute bottom-3 right-3 flex items-center gap-2 z-10">
        <div className={`p-1.5 rounded-lg ${participant.audio_muted ? 'bg-red-500/80 text-white' : 'bg-black/60 text-emerald-400'}`}>
          {participant.audio_muted ? <MicOff size={14} /> : <Mic size={14} />}
        </div>
      </div>
    </div>
  );
};

export const LiveMeetingModal: React.FC<LiveMeetingModalProps> = ({
  isOpen,
  onClose,
  roomId,
  roomTitle,
  currentUser
}) => {
  const [fallbackId] = useState(() => `stu-${Math.floor(Math.random() * 900 + 100)}`);
  const myId = currentUser?.id || fallbackId;
  const myName = currentUser?.name || 'Guest';
  const myRole = currentUser?.role || 'Participant';
  const storageKey = `uniexpert_meeting_chat_${roomId}`;

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'agenda' | 'chat' | null>('agenda');

  const [chatMessages, setChatMessages] = useState<InMeetingMessage[]>(() => {
    try {
      const saved = localStorage.getItem(`uniexpert_meeting_chat_${roomId}`);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });
  const [chatInput, setChatInput] = useState('');

  const [agenda, setAgenda] = useState<AgendaItem[]>([]);
  const [agendaInput, setAgendaInput] = useState('');

  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [wsConnected, setWsConnected] = useState(false);
  const [sessionPeerId] = useState(() => `${myId}-${Math.random().toString(36).substring(2, 7)}`);

  // Media & WebRTC References
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Record<string, RTCPeerConnection>>({});
  const pendingIceRef = useRef<Record<string, RTCIceCandidateInit[]>>({});

  const [hasMediaPermission, setHasMediaPermission] = useState<boolean | null>(null);
  const [hasVideoTrack, setHasVideoTrack] = useState(false);
  const [mediaStatusMsg, setMediaStatusMsg] = useState<string | null>(null);

  const [joinNotification, setJoinNotification] = useState<{ name: string; role: string } | null>(null);
  const joinNotificationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Mirror state refs for async WebRTC / WS handlers
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const isVideoOffRef = useRef(isVideoOff);
  isVideoOffRef.current = isVideoOff;
  const isScreenSharingRef = useRef(isScreenSharing);
  isScreenSharingRef.current = isScreenSharing;

  const sendWs = useCallback((payload: Record<string, any>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  const attachLocalPreview = useCallback((stream: MediaStream | null) => {
    const el = localVideoRef.current;
    if (!el) return;
    if (el.srcObject !== stream) {
      el.srcObject = stream;
    }
    if (stream) {
      el.play().catch(() => {});
    }
  }, []);

  const closePeerConnection = useCallback((remotePeerId: string) => {
    const pc = peerConnectionsRef.current[remotePeerId];
    if (pc) {
      try {
        pc.close();
      } catch {
        // ignore
      }
      delete peerConnectionsRef.current[remotePeerId];
    }
    delete pendingIceRef.current[remotePeerId];
    setRemoteStreams((prev) => {
      if (!(remotePeerId in prev)) return prev;
      const next = { ...prev };
      delete next[remotePeerId];
      return next;
    });
  }, []);

  const attachTracksToPeer = useCallback((pc: RTCPeerConnection) => {
    const camStream = localStreamRef.current;
    const scrStream = screenStreamRef.current;

    const desiredVideoTrack = scrStream?.getVideoTracks()[0] || camStream?.getVideoTracks()[0] || null;
    const desiredAudioTrack = camStream?.getAudioTracks()[0] || null;

    let changed = false;

    const handleKind = (kind: 'video' | 'audio', track: MediaStreamTrack | null, ownerStream: MediaStream | null) => {
      const existingSender = pc.getSenders().find((s) => s.track?.kind === kind)
        || pc.getTransceivers().find((t) => t.receiver.track?.kind === kind)?.sender;

      if (track && ownerStream) {
        if (existingSender) {
          if (existingSender.track !== track) {
            existingSender.replaceTrack(track).catch(() => {});
          }
          const trans = pc.getTransceivers().find((t) => t.sender === existingSender);
          if (trans && trans.direction !== 'sendrecv' && trans.direction !== 'sendonly') {
            trans.direction = 'sendrecv';
            changed = true;
          }
        } else {
          pc.addTrack(track, ownerStream);
          changed = true;
        }
      } else if (!existingSender) {
        // Ensure browser negotiates receiving remote media even when local user has no camera/mic
        pc.addTransceiver(kind, { direction: 'recvonly' });
        changed = true;
      }
    };

    handleKind('video', desiredVideoTrack, scrStream || camStream);
    handleKind('audio', desiredAudioTrack, camStream);

    return changed;
  }, []);

  const createOfferForPeer = useCallback(async (pc: RTCPeerConnection, remotePeerId: string) => {
    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      sendWs({
        type: 'webrtc_offer',
        target_peer_id: remotePeerId,
        sdp: pc.localDescription,
      });
    } catch (err) {
      console.warn(`WebRTC createOffer failed for ${remotePeerId}:`, err);
    }
  }, [sendWs]);

  const getOrCreatePeerConnection = useCallback((remotePeerId: string): RTCPeerConnection => {
    const existing = peerConnectionsRef.current[remotePeerId];
    if (existing && existing.signalingState !== 'closed') {
      return existing;
    }

    const pc = new RTCPeerConnection(RTC_CONFIG);
    peerConnectionsRef.current[remotePeerId] = pc;

    attachTracksToPeer(pc);

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendWs({
          type: 'ice_candidate',
          target_peer_id: remotePeerId,
          candidate: ev.candidate.toJSON(),
        });
      }
    };

    pc.ontrack = (ev) => {
      const incomingStream = ev.streams?.[0] || new MediaStream([ev.track]);
      setRemoteStreams((prev) => ({
        ...prev,
        [remotePeerId]: incomingStream,
      }));
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        if (pc.connectionState === 'failed') {
          pc.restartIce();
        }
      }
    };

    return pc;
  }, [attachTracksToPeer, sendWs]);

  const syncLocalTracksToAllPeers = useCallback(async () => {
    for (const [remotePeerId, pc] of Object.entries(peerConnectionsRef.current)) {
      if (pc.signalingState === 'closed') continue;
      const needsRenegotiation = attachTracksToPeer(pc);
      if (needsRenegotiation && pc.signalingState === 'stable') {
        await createOfferForPeer(pc, remotePeerId);
      }
    }
  }, [attachTracksToPeer, createOfferForPeer]);

  const acquireUserMedia = useCallback(async (isCancelledCheck?: () => boolean) => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasMediaPermission(false);
      setHasVideoTrack(false);
      setIsVideoOff(true);
      setIsMuted(true);
      setMediaStatusMsg('Browser blocks camera access on insecure origins. Use http://localhost:5173 or HTTPS.');
      return;
    }

    let stream: MediaStream | null = null;
    let failureReason: string | null = null;

    // Attempt 1: Camera + Microphone (ideal 720p)
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: true,
      });
    } catch (err1: any) {
      failureReason = err1?.name || err1?.message || 'Camera/Mic unavailable';
      // Attempt 2: Video-only (handles desktops with webcam but no mic!)
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        setIsMuted(true);
        failureReason = null;
      } catch (err2: any) {
        failureReason = err2?.name || err2?.message || failureReason;
        // Attempt 3: Audio-only (handles camera busy in another tab/app or no webcam)
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          failureReason = `Camera unavailable (${err2?.name || 'in use or not found'})`;
        } catch (err3: any) {
          failureReason = err3?.name || err2?.name || failureReason || 'Permission denied';
        }
      }
    }

    if (isCancelledCheck?.()) {
      stream?.getTracks().forEach((t) => t.stop());
      return;
    }

    if (stream) {
      // Stop any stale tracks before replacing
      if (localStreamRef.current && localStreamRef.current !== stream) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      localStreamRef.current = stream;

      const videoTracks = stream.getVideoTracks();
      const audioTracks = stream.getAudioTracks();
      const gotVideo = videoTracks.length > 0;
      const gotAudio = audioTracks.length > 0;

      setHasMediaPermission(true);
      setHasVideoTrack(gotVideo);
      setMediaStatusMsg(gotVideo ? null : failureReason);

      const nextVideoOff = !gotVideo;
      const nextMuted = !gotAudio;
      setIsVideoOff(nextVideoOff);
      setIsMuted(nextMuted);

      videoTracks.forEach((t) => { t.enabled = true; });
      audioTracks.forEach((t) => { t.enabled = true; });

      if (!isScreenSharingRef.current) {
        attachLocalPreview(stream);
      }

      sendWs({
        type: 'media_state',
        audio_muted: nextMuted,
        video_off: nextVideoOff,
        screen_sharing: isScreenSharingRef.current,
      });

      await syncLocalTracksToAllPeers();
    } else {
      setHasMediaPermission(false);
      setHasVideoTrack(false);
      setIsVideoOff(true);
      setIsMuted(true);
      setMediaStatusMsg(
        failureReason === 'NotAllowedError'
          ? 'Camera & microphone permission denied in browser.'
          : failureReason === 'NotReadableError'
            ? 'Camera is currently occupied by another tab or application.'
            : `No active camera/mic (${failureReason || 'Unavailable'}).`
      );
      sendWs({
        type: 'media_state',
        audio_muted: true,
        video_off: true,
        screen_sharing: isScreenSharingRef.current,
      });
    }
  }, [attachLocalPreview, sendWs, syncLocalTracksToAllPeers]);

  // Meeting timer
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const secs = (totalSec % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  // 1. Camera & Microphone Acquisition
  useEffect(() => {
    if (!isOpen) return;
    let isCancelled = false;

    acquireUserMedia(() => isCancelled);

    return () => {
      isCancelled = true;
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
        screenStreamRef.current = null;
      }
      Object.keys(peerConnectionsRef.current).forEach((pid) => {
        try {
          peerConnectionsRef.current[pid].close();
        } catch {
          // ignore
        }
      });
      peerConnectionsRef.current = {};
      pendingIceRef.current = {};
      setRemoteStreams({});
      if (joinNotificationTimerRef.current) {
        clearTimeout(joinNotificationTimerRef.current);
      }
    };
  }, [isOpen, acquireUserMedia]);

  // Re-attach local stream whenever video visibility toggles
  useEffect(() => {
    if (isScreenSharing && screenStreamRef.current) {
      attachLocalPreview(screenStreamRef.current);
    } else if (!isVideoOff && localStreamRef.current) {
      attachLocalPreview(localStreamRef.current);
    }
  }, [isVideoOff, isScreenSharing, hasMediaPermission, attachLocalPreview]);

  // 2. Fetch Chat History from REST Backend on modal open
  useEffect(() => {
    if (!isOpen) return;
    api.getMeetingMessages(roomId)
      .then((history) => {
        if (history && Array.isArray(history) && history.length > 0) {
          setChatMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const newOnes: InMeetingMessage[] = [];
            for (const h of history) {
              if (!existingIds.has(h.id)) {
                newOnes.push({
                  id: h.id,
                  sender_name: h.sender_name || 'Participant',
                  sender_role: h.sender_role || 'Student',
                  content: h.content,
                  timestamp: formatMessageTime(h.timestamp),
                });
              }
            }
            if (newOnes.length === 0) return prev;
            const merged = [...prev, ...newOnes];
            try {
              localStorage.setItem(storageKey, JSON.stringify(merged));
            } catch {
              // ignore
            }
            return merged;
          });
        }
      })
      .catch(() => {});
  }, [isOpen, roomId, storageKey]);

  // 3. WebSocket Connection for Presence + WebRTC Signaling + Collaboration
  useEffect(() => {
    if (!isOpen) return;

    let ws: WebSocket | null = null;
    try {
      const url = getWsUrl(`meeting/ws/${roomId}?peer_id=${encodeURIComponent(sessionPeerId)}&name=${encodeURIComponent(myName)}&role=${encodeURIComponent(myRole)}`);
      ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        // Announce our current media state immediately upon connect
        ws?.send(JSON.stringify({
          type: 'media_state',
          audio_muted: isMutedRef.current,
          video_off: isVideoOffRef.current,
          screen_sharing: isScreenSharingRef.current,
        }));
      };

      ws.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'room_state') {
            if (data.participants && data.participants.length > 0) {
              const remotes = data.participants.filter((p: any) => p.peer_id !== sessionPeerId);
              setParticipants(remotes);
            } else {
              setParticipants([]);
            }
            if (Array.isArray(data.agenda)) {
              setAgenda(data.agenda);
            }
            if (data.chat_messages && Array.isArray(data.chat_messages) && data.chat_messages.length > 0) {
              setChatMessages((prev) => {
                const existingIds = new Set(prev.map((m) => m.id));
                const incoming = data.chat_messages
                  .filter((h: any) => !existingIds.has(h.id))
                  .map((h: any) => ({
                    id: h.id,
                    sender_name: h.sender_name,
                    sender_role: h.sender_role,
                    content: h.content,
                    timestamp: formatMessageTime(h.timestamp),
                  }));
                if (incoming.length === 0) return prev;
                const merged = [...prev, ...incoming];
                try {
                  localStorage.setItem(storageKey, JSON.stringify(merged));
                } catch {
                  // ignore
                }
                return merged;
              });
            }

          } else if (data.type === 'peer_joined') {
            if (data.peer_id !== sessionPeerId) {
              setParticipants((prev) => {
                if (prev.some((p) => p.peer_id === data.peer_id)) return prev;
                return [...prev, { peer_id: data.peer_id, ...data.user }];
              });

              // Existing peer initiates WebRTC SDP Offer to the newcomer
              const pc = getOrCreatePeerConnection(data.peer_id);
              await createOfferForPeer(pc, data.peer_id);

              playJoinChime();

              const joinerName = data.user?.name || 'A team member';
              const joinerRole = data.user?.role || 'Participant';
              setJoinNotification({ name: joinerName, role: joinerRole });
              if (joinNotificationTimerRef.current) clearTimeout(joinNotificationTimerRef.current);
              joinNotificationTimerRef.current = setTimeout(() => {
                setJoinNotification(null);
              }, 4500);

              const sysMsg: InMeetingMessage = {
                id: `sys-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                sender_name: 'Meeting System',
                sender_role: 'system',
                content: `👋 ${joinerName} (${joinerRole}) joined the call`,
                timestamp: formatMessageTime(new Date().toISOString()),
              };
              setChatMessages((prev) => {
                const updated = [...prev, sysMsg];
                try {
                  localStorage.setItem(storageKey, JSON.stringify(updated));
                } catch {
                  // ignore
                }
                return updated;
              });

              toast.success(`👋 ${joinerName} joined the meeting.`, { duration: 3500 });
            }

          } else if (data.type === 'webrtc_offer' && data.from_peer_id && data.sdp) {
            const pc = getOrCreatePeerConnection(data.from_peer_id);
            await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));

            // Drain buffered ICE candidates
            const buffered = pendingIceRef.current[data.from_peer_id] || [];
            delete pendingIceRef.current[data.from_peer_id];
            for (const cand of buffered) {
              await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
            }

            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendWs({
              type: 'webrtc_answer',
              target_peer_id: data.from_peer_id,
              sdp: pc.localDescription,
            });

          } else if (data.type === 'webrtc_answer' && data.from_peer_id && data.sdp) {
            const pc = peerConnectionsRef.current[data.from_peer_id];
            if (pc && pc.signalingState !== 'closed') {
              await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
              const buffered = pendingIceRef.current[data.from_peer_id] || [];
              delete pendingIceRef.current[data.from_peer_id];
              for (const cand of buffered) {
                await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
              }
            }

          } else if (data.type === 'ice_candidate' && data.from_peer_id && data.candidate) {
            const pc = peerConnectionsRef.current[data.from_peer_id];
            if (pc && pc.remoteDescription && pc.signalingState !== 'closed') {
              await pc.addIceCandidate(new RTCIceCandidate(data.candidate)).catch(() => {});
            } else {
              if (!pendingIceRef.current[data.from_peer_id]) {
                pendingIceRef.current[data.from_peer_id] = [];
              }
              pendingIceRef.current[data.from_peer_id].push(data.candidate);
            }

          } else if (data.type === 'peer_left') {
            closePeerConnection(data.peer_id);
            setParticipants((prev) => prev.filter((p) => p.peer_id !== data.peer_id));
            if (data.user?.name) {
              const leftName = data.user.name;
              const sysMsg: InMeetingMessage = {
                id: `sys-left-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                sender_name: 'Meeting System',
                sender_role: 'system',
                content: `${leftName} left the room`,
                timestamp: formatMessageTime(new Date().toISOString()),
              };
              setChatMessages((prev) => {
                const updated = [...prev, sysMsg];
                try {
                  localStorage.setItem(storageKey, JSON.stringify(updated));
                } catch {
                  // ignore
                }
                return updated;
              });
              toast(`${leftName} left the room.`);
            }

          } else if (data.type === 'peer_media_updated') {
            setParticipants((prev) =>
              prev.map((p) =>
                p.peer_id === data.peer_id
                  ? { ...p, ...data.media_state }
                  : p
              )
            );

          } else if (data.type === 'hand_raised') {
            setParticipants((prev) =>
              prev.map((p) =>
                p.peer_id === data.peer_id
                  ? { ...p, hand_raised: data.hand_raised }
                  : p
              )
            );
            if (data.hand_raised) {
              toast(`${data.sender_name} raised their hand ✋`);
            }

          } else if (data.type === 'meeting_chat_message') {
            setChatMessages((prev) => {
              if (data.id && prev.some((m) => m.id === data.id)) return prev;
              const incoming: InMeetingMessage = {
                id: data.id || `mc-${Date.now()}`,
                sender_name: data.sender_name || 'Participant',
                sender_role: data.sender_role || 'Student',
                content: data.content,
                timestamp: formatMessageTime(data.timestamp || new Date().toISOString()),
              };
              const updated = [...prev, incoming];
              try {
                localStorage.setItem(storageKey, JSON.stringify(updated));
              } catch {
                // ignore
              }
              return updated;
            });

          } else if (data.type === 'agenda_updated') {
            setAgenda(data.agenda);
          } else if (data.type === 'agenda_item_toggled') {
            setAgenda((prev) =>
              prev.map((item) =>
                item.id === data.item_id ? { ...item, completed: data.completed } : item
              )
            );
          }
        } catch (e) {
          console.debug('Meeting WS parse error:', e);
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
      };
    } catch (e) {
      console.warn('Meeting WS failed to initialize:', e);
    }

    return () => {
      if (ws) {
        ws.close();
      }
      wsRef.current = null;
    };
  }, [
    isOpen, roomId, myId, myName, myRole, sessionPeerId, storageKey,
    getOrCreatePeerConnection, createOfferForPeer, closePeerConnection, sendWs
  ]);

  // Auto-scroll chat to latest message
  useEffect(() => {
    if (sidebarTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, sidebarTab]);

  // 4. Media Controls
  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !next;
      });
    }
    sendWs({ type: 'media_state', audio_muted: next });
  };

  const toggleVideo = async () => {
    const next = !isVideoOff;
    setIsVideoOff(next);

    if (localStreamRef.current && localStreamRef.current.getVideoTracks().length > 0) {
      localStreamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = !next;
      });
      if (!next && !isScreenSharing) {
        attachLocalPreview(localStreamRef.current);
      }
      sendWs({ type: 'media_state', video_off: next });
      return;
    }

    if (!next) {
      // Re-request camera stream (with video-only fallback if mic unavailable)
      let camStream: MediaStream | null = null;
      let errName = '';
      try {
        camStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: !localStreamRef.current?.getAudioTracks().length,
        });
      } catch {
        try {
          camStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } catch (err2: any) {
          errName = err2?.name || 'permission/device error';
        }
      }

      if (camStream) {
        const merged = new MediaStream([
          ...camStream.getVideoTracks(),
          ...(localStreamRef.current?.getAudioTracks() || camStream.getAudioTracks()),
        ]);
        localStreamRef.current = merged;
        setHasMediaPermission(true);
        setHasVideoTrack(true);
        setMediaStatusMsg(null);
        attachLocalPreview(merged);
        await syncLocalTracksToAllPeers();
        sendWs({ type: 'media_state', video_off: false });
      } else {
        toast.error(`Unable to access camera (${errName || 'permission/device error'}).`);
        setIsVideoOff(true);
        sendWs({ type: 'media_state', video_off: true });
      }
    } else {
      sendWs({ type: 'media_state', video_off: true });
    }
  };

  const stopScreenShare = useCallback(async () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    setIsScreenSharing(false);
    if (localStreamRef.current && !isVideoOffRef.current) {
      attachLocalPreview(localStreamRef.current);
    }
    await syncLocalTracksToAllPeers();
    sendWs({ type: 'media_state', screen_sharing: false });
    toast('Screen sharing stopped');
  }, [attachLocalPreview, syncLocalTracksToAllPeers, sendWs]);

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        if (!navigator.mediaDevices?.getDisplayMedia) {
          throw new Error('Screen sharing not supported on this browser/platform');
        }
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        screenStreamRef.current = screenStream;
        setIsScreenSharing(true);
        attachLocalPreview(screenStream);

        screenStream.getVideoTracks()[0].onended = () => {
          stopScreenShare();
        };

        await syncLocalTracksToAllPeers();
        sendWs({ type: 'media_state', screen_sharing: true, video_off: false });
        toast.success('Screen sharing active');
      } catch (err: any) {
        if (err.name !== 'NotAllowedError') {
          toast.error('Screen sharing was cancelled or unavailable.');
        }
      }
    } else {
      await stopScreenShare();
    }
  };

  const toggleHandRaise = () => {
    const next = !isHandRaised;
    setIsHandRaised(next);
    sendWs({ type: 'raise_hand', hand_raised: next });
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const content = chatInput.trim();
    const clientMsgId = `mc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    sendWs({
      type: 'meeting_chat',
      content,
      client_msg_id: clientMsgId,
    });

    const localMsg: InMeetingMessage = {
      id: clientMsgId,
      sender_name: myName,
      sender_role: myRole,
      content,
      timestamp: formatMessageTime(new Date().toISOString()),
    };

    setChatMessages((prev) => {
      const updated = [...prev, localMsg];
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    setChatInput('');
  };

  const addAgendaItem = (e: React.FormEvent) => {
    e.preventDefault();
    const text = agendaInput.trim();
    if (!text) return;
    const next = [...agenda, { id: `ag-${Date.now()}`, text, completed: false }];
    setAgenda(next);
    setAgendaInput('');
    api.updateMeetingAgenda(roomId, next).catch(() => toast.error('Could not share the agenda item'));
  };

  const toggleAgendaItem = (itemId: string, currentVal: boolean) => {
    const next = !currentVal;
    setAgenda((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, completed: next } : item))
    );
    sendWs({
      type: 'agenda_item_toggle',
      item_id: itemId,
      completed: next,
    });
  };

  if (!isOpen) return null;

  const showLocalFeed = isScreenSharing || (hasMediaPermission && hasVideoTrack && !isVideoOff);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-[#0F172A] border border-slate-700 w-full max-w-7xl h-[94vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden text-white">

        {/* ─── Top Bar ────────────────────────────────────────────────────────── */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-[#0F172A]/90">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white">{roomTitle}</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800 font-semibold">
                  {wsConnected ? '● LIVE WEBSOCKET' : 'CONNECTING...'}
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <Clock size={12} className="text-[#8AB4F8]" /> {formatTimer(secondsElapsed)} · Room ID: <code className="text-slate-300 font-mono">{roomId}</code>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
              <Users size={14} className="text-[#8AB4F8]" />
              {participants.length + 1} Attendees in Call
            </span>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Close View"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ─── Center Video Grid & Sidebar ───────────────────────────────────── */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden relative">

          {joinNotification && (
            <div className="absolute top-5 left-1/2 -translate-x-1/2 z-30 animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-none">
              <div className="bg-emerald-600/95 text-white text-xs font-medium px-4 py-2 rounded-full shadow-xl flex items-center gap-2 border border-emerald-400/40 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span><strong>{joinNotification.name}</strong> ({joinNotification.role}) joined the meeting</span>
              </div>
            </div>
          )}

          {/* Video Grid */}
          <div className="flex-1 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 overflow-y-auto">

            {/* Local Participant (You) */}
            <div className="relative rounded-2xl bg-slate-900 border-2 border-slate-700 overflow-hidden flex flex-col items-center justify-center group shadow-lg min-h-[240px]">
              {/* Always keep local video mounted & laid out so preview resumes cleanly */}
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover bg-slate-950 transition-opacity duration-200 ${
                  isScreenSharing ? '' : 'transform -scale-x-100'
                } ${showLocalFeed ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
              />

              {!showLocalFeed && (
                <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-6 text-center gap-3">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-2xl font-bold shadow-md">
                    {getInitials(myName)}
                  </div>
                  <span className="text-xs text-slate-300 font-semibold">
                    {isVideoOff && hasVideoTrack ? 'Camera Turned Off' : mediaStatusMsg || 'Camera Unavailable'}
                  </span>
                  {(!hasVideoTrack || !hasMediaPermission) && (
                    <button
                      onClick={() => acquireUserMedia()}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-600 flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw size={13} /> Retry Camera / Mic
                    </button>
                  )}
                </div>
              )}

              {/* Status badges */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
                <span className="text-[11px] font-bold bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-xl text-white border border-white/10 flex items-center gap-1.5">
                  {myName} (You · {myRole})
                </span>
                {isHandRaised && (
                  <span className="bg-amber-500 text-black text-xs font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1">
                    <Hand size={12} /> Raised Hand
                  </span>
                )}
              </div>

              {showLocalFeed && (
                <div className="absolute top-3 right-3 z-10">
                  <span className="text-[10px] font-mono bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {isScreenSharing ? 'Screen Feed' : 'HD Feed'}
                  </span>
                </div>
              )}

              <div className="absolute bottom-3 right-3 flex items-center gap-2 z-10">
                <div className={`p-1.5 rounded-lg ${isMuted ? 'bg-red-500/80 text-white' : 'bg-black/60 text-emerald-400'}`}>
                  {isMuted ? <MicOff size={14} /> : <Mic size={14} />}
                </div>
              </div>
            </div>

            {/* Empty waiting card */}
            {participants.length === 0 && (
              <div className="relative rounded-2xl bg-slate-900/60 border-2 border-dashed border-slate-700/80 flex flex-col items-center justify-center p-8 text-center min-h-[240px]">
                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 mb-3 animate-pulse">
                  <Users size={28} className="text-[#8AB4F8]" />
                </div>
                <h4 className="text-sm font-bold text-slate-200">Waiting for others to join...</h4>
                <p className="text-xs text-slate-400 max-w-xs mt-1">
                  Open this meeting in a second browser window or tab to stream real-time peer-to-peer WebRTC video & audio.
                </p>
                <div className="mt-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-[11px] text-emerald-400 font-mono">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Live Room: {roomId}
                </div>
              </div>
            )}

            {/* Remote Participants (Live WebRTC Streams!) */}
            {participants.map((p) => (
              <RemoteParticipantTile
                key={p.peer_id}
                participant={p}
                stream={remoteStreams[p.peer_id]}
              />
            ))}

          </div>

          {/* ─── Expandable Sidebar (Agenda or Chat) ─────────────────────────── */}
          {sidebarTab && (
            <div className="w-full md:w-96 h-2/5 md:h-auto border-t md:border-t-0 md:border-l border-slate-800 bg-[#0F172A] flex flex-col shrink-0 min-h-0">

              {/* Sidebar Tabs */}
              <div className="p-3 border-b border-slate-800 flex items-center gap-2 bg-slate-900/50">
                <button
                  onClick={() => setSidebarTab('agenda')}
                  className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    sidebarTab === 'agenda'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <ListTodo size={14} /> Live Agenda
                </button>
                <button
                  onClick={() => setSidebarTab('chat')}
                  className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors relative ${
                    sidebarTab === 'chat'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <MessageSquare size={14} /> Meeting Chat
                  {chatMessages.length > 0 && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-blue-400/20 text-blue-300 font-mono">
                      {chatMessages.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Sidebar Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {sidebarTab === 'agenda' ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Synchronized Agenda
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono">
                        {agenda.filter((a) => a.completed).length} / {agenda.length} Done
                      </span>
                    </div>

                    <div className="space-y-2">
                      {agenda.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => toggleAgendaItem(item.id, item.completed)}
                          className={`p-3 rounded-xl border text-xs cursor-pointer transition-colors flex items-start gap-2.5 ${
                            item.completed
                              ? 'bg-emerald-950/30 border-emerald-800/80 text-emerald-200 line-through'
                              : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => {}}
                            className="mt-0.5 rounded accent-emerald-500"
                          />
                          <span className="leading-relaxed">{item.text}</span>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={addAgendaItem} className="flex gap-2">
                      <input
                        value={agendaInput}
                        onChange={(e) => setAgendaInput(e.target.value)}
                        placeholder="Add a topic"
                        aria-label="New agenda topic"
                        className="flex-1 min-w-0 rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-200 placeholder-slate-500"
                      />
                      <button type="submit" className="btn-primary text-xs px-3">Add</button>
                    </form>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col h-full">
                    <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
                      {chatMessages.length === 0 ? (
                        <div className="text-center py-8 text-xs text-slate-500">
                          <MessageSquare size={24} className="mx-auto mb-2 opacity-40 text-blue-400" />
                          No messages yet. Send a note to call attendees!
                        </div>
                      ) : (
                        chatMessages.map((msg) => {
                          if (msg.sender_role === 'system') {
                            return (
                              <div
                                key={msg.id}
                                className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 text-[11px] text-slate-400 italic flex items-center justify-between"
                              >
                                <span>{msg.content}</span>
                                <span className="text-[10px] text-slate-500 font-mono ml-2 shrink-0">{msg.timestamp}</span>
                              </div>
                            );
                          }

                          const isMe = msg.sender_name === myName;
                          return (
                            <div
                              key={msg.id}
                              className={`p-2.5 rounded-xl border text-xs ${
                                isMe
                                  ? 'bg-blue-950/40 border-blue-800/80'
                                  : 'bg-slate-900 border-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className={`font-bold flex items-center gap-1.5 ${isMe ? 'text-blue-300' : 'text-blue-400'}`}>
                                  {msg.sender_name}
                                  {msg.sender_role && (
                                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-normal">
                                      {msg.sender_role}
                                    </span>
                                  )}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">{msg.timestamp}</span>
                              </div>
                              <p className="text-slate-100 leading-relaxed break-words">{msg.content}</p>
                            </div>
                          );
                        })
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    <form onSubmit={handleSendChatMessage} className="mt-3 flex gap-2 pt-2 border-t border-slate-800">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Type a message to attendees..."
                        className="input flex-1 text-xs bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus:border-blue-500"
                      />
                      <button
                        type="submit"
                        className="btn-primary text-xs px-3.5 rounded-xl bg-blue-600 hover:bg-blue-500"
                        title="Send message"
                      >
                        <Send size={14} />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* ─── Bottom Call Controls Bar ───────────────────────────────────────── */}
        <div className="px-2 sm:px-6 py-3 sm:py-4 border-t border-slate-800 bg-[#0F172A] flex items-center justify-center md:justify-between shrink-0">

          <div className="hidden md:flex items-center gap-2">
            <span className="text-xs text-slate-400 hidden sm:inline">
              Secure WebRTC & WebSocket Stream
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={toggleMute}
              className={`p-2.5 sm:p-3.5 rounded-2xl font-bold transition-all ${
                isMuted
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
              title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
            >
              {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <button
              onClick={toggleVideo}
              className={`p-2.5 sm:p-3.5 rounded-2xl font-bold transition-all ${
                isVideoOff
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
              title={isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
            >
              {isVideoOff ? <VideoOff size={18} /> : <Video size={18} />}
            </button>

            <button
              onClick={toggleScreenShare}
              className={`p-2.5 sm:p-3.5 rounded-2xl font-bold transition-all ${
                isScreenSharing
                  ? 'bg-blue-600 text-white border border-blue-500 shadow-md'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
              title="Share Screen"
            >
              {isScreenSharing ? <MonitorOff size={18} /> : <Monitor size={18} />}
            </button>

            <button
              onClick={toggleHandRaise}
              className={`p-2.5 sm:p-3.5 rounded-2xl font-bold transition-all ${
                isHandRaised
                  ? 'bg-amber-500 text-black border border-amber-400 shadow-md'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
              title="Raise Hand"
            >
              <Hand size={18} />
            </button>

            <button
              onClick={() => setSidebarTab(sidebarTab ? null : 'agenda')}
              className={`p-2.5 sm:p-3.5 rounded-2xl font-bold transition-all ${
                sidebarTab
                  ? 'bg-slate-700 text-white border border-slate-600'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
              title="Toggle Agenda / Chat Sidebar"
            >
              <ListTodo size={18} />
            </button>

            <button
              onClick={onClose}
              className="px-3 sm:px-5 py-2.5 sm:py-3.5 rounded-2xl font-bold bg-red-600 hover:bg-red-500 text-white flex items-center gap-2 shadow-lg shadow-red-900/40 transition-all sm:ml-2"
            >
              <PhoneOff size={18} />
              <span className="hidden sm:inline text-xs">Leave Meeting</span>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-500 hidden md:inline">
              P2P WebRTC Mesh
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};

export default LiveMeetingModal;
