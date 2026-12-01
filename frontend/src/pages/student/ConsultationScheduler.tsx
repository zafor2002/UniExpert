import React, { useState } from 'react';
import { Calendar, Clock, Download, Video, CheckCircle2, AlertTriangle, FileText, Upload, UserCheck, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { LiveMeetingModal } from '../../components/meeting/LiveMeetingModal';
import type { OfficeHourSlot } from '../../types';

export const ConsultationScheduler: React.FC = () => {
  const { experts, currentUser } = useApp();
  const advisor = experts[0]; // Md. Shohel Arman

  const [selectedSlot, setSelectedSlot] = useState<OfficeHourSlot | null>(null);
  const [agenda, setAgenda] = useState('Review TinyML CMSIS-NN quantization benchmark and finalize BLE advertising packet structure.');
  const [attachedDoc, setAttachedDoc] = useState<string | null>(null);
  const [isBookedSuccess, setIsBookedSuccess] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [isLiveMeetingOpen, setIsLiveMeetingOpen] = useState(false);

  const slots = advisor.officeHours;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 25 MB max
    if (file.size > 25 * 1024 * 1024) {
      toast.error('Attachment exceeds 25 MB limit. Please use GitHub or Google Drive and paste the link.');
      return;
    }

    setAttachedDoc(file.name);
    toast.success(`Attached "${file.name}" for advisor review.`);
  };

  const handleBookConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) {
      toast.error('Please choose an available 30-minute consultation slot.');
      return;
    }

    if (!agenda.trim()) {
      toast.error('A mandatory agenda is required for faculty consultation.');
      return;
    }

    // Check if slot was booked
    if (selectedSlot.isBooked) {
      toast.error('Slot was just booked by another team. Please select a different time.');
      return;
    }

    setIsBooking(true);
    setTimeout(() => {
      setIsBooking(false);
      setIsBookedSuccess(true);
      toast.success('Consultation booked successfully. Calendar invitation generated.');
    }, 1200);
  };

  const triggerSlotConflictError = () => {
    toast.error('Slot was just booked by another team. Please select a different time.');
  };

  const downloadICS = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Daffodil International University//UniExpert//EN
BEGIN:VEVENT
SUMMARY:UniExpert Consultation: Md. Shohel Arman
DESCRIPTION:${agenda}
LOCATION:Zoom Conference Link (DIU Virtual Classroom)
DTSTART:20261117T140000Z
DTEND:20261117T143000Z
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'uniexpert_consultation.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Downloaded uniexpert_consultation.ics');
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-[#0F172A] flex items-center gap-2">
          <Calendar className="text-[#2563EB]" size={20} />
          Faculty Office Hours & Consultation Scheduler
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Atomic 30-minute calendar reservation synchronized with academic availability
        </p>
      </div>

      {/* Target Advisor Card */}
      <div className="card p-5 sm:p-6 bg-white border border-[#E2E8F0] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center font-bold text-base text-[#1D4ED8] shrink-0">
            {advisor.name.split(' ').slice(0, 2).map((n) => n[0]).join('')}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-semibold text-[#0F172A]">{advisor.name}</h2>
              <span className="status-badge-primary">
                Tier {advisor.tier} Verified
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">{advisor.title} · {advisor.department}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#334155] bg-[#F8FAFC] px-3.5 py-2 rounded-xl border border-[#E2E8F0] shrink-0">
          <Clock size={15} className="text-[#2563EB]" />
          <span>Max 3 Daily · 30-min Slots</span>
        </div>
      </div>

      {isBookedSuccess ? (
        <div className="card p-8 text-center space-y-5 border border-[#A7F3D0] bg-[#ECFDF5]/60 rounded-2xl animate-in fade-in">
          <div className="w-14 h-14 rounded-2xl bg-[#059669] text-white flex items-center justify-center mx-auto">
            <CheckCircle2 size={28} />
          </div>
          <h2 className="text-xl font-semibold text-[#0F172A]">Office Hour Booking Confirmed</h2>
          <p className="text-sm text-[#334155] max-w-md mx-auto">
            Your appointment with <strong>{advisor.name}</strong> has been confirmed for <strong>{selectedSlot?.day} at {selectedSlot?.startTime} – {selectedSlot?.endTime}</strong>.
          </p>

          <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] max-w-md mx-auto text-left space-y-2.5">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-[#F1F5F9]">
              <span className="text-[#64748B]">Virtual Room</span>
              <span className="font-mono font-medium text-[#0F172A] flex items-center gap-1">
                <Video size={13} className="text-[#2563EB]" /> meet.diu.edu/uex-9402
              </span>
            </div>
            <div className="text-xs">
              <span className="text-[#64748B] block mb-0.5">Submitted Agenda</span>
              <p className="text-[#0F172A] font-medium">{agenda}</p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsLiveMeetingOpen(true)}
              className="btn-accent text-xs px-5 py-2.5"
            >
              <Video size={14} /> Join Live Consultation Room
            </button>
            <button
              type="button"
              onClick={downloadICS}
              className="btn-secondary text-xs px-4 py-2.5"
            >
              <Download size={14} /> Download .ics Calendar
            </button>
            <button
              type="button"
              onClick={() => setIsBookedSuccess(false)}
              className="btn-secondary text-xs px-4 py-2.5"
            >
              Book Another Slot
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleBookConsultation} className="space-y-6">
          {/* Weekly Available Slots Grid */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  1. Select a 30-Minute Office Hour Window
                </h3>
                <p className="text-xs text-[#64748B]">
                  Recurring Fall 2026 availability authorized by department coordinator
                </p>
              </div>
              <button
                type="button"
                onClick={triggerSlotConflictError}
                className="text-xs text-[#92400E] border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-medium hover:bg-[#FEF3C7] transition-colors"
              >
                <AlertTriangle size={12} className="text-[#D97706]" /> Test Conflict Error
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {slots.map((slot) => {
                const isSelected = selectedSlot?.id === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={slot.isBooked}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      slot.isBooked
                        ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                        : isSelected
                        ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/15'
                        : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#334155]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-[#0F172A]">{slot.day}</span>
                      {slot.isBooked ? (
                        <span className="status-badge-neutral font-mono text-[11px]">Booked</span>
                      ) : (
                        <span className="status-badge-available font-mono text-[11px]">Open</span>
                      )}
                    </div>
                    <div className="text-xs font-mono text-[#64748B]">
                      {slot.startTime} – {slot.endTime}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Agenda Field */}
          <div className="card p-5 sm:p-6 space-y-4 bg-white border border-[#E2E8F0] rounded-2xl">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">
                2. Mandatory Consultation Agenda
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Department policy requires pre-formulated discussion topics for advising sessions
              </p>
            </div>
            <textarea
              rows={3}
              value={agenda}
              onChange={(e) => setAgenda(e.target.value)}
              placeholder="e.g. Discuss hardware pinout, review baseline INT8 quantization loss..."
              className="input text-xs leading-relaxed"
              required
            />

            <div className="pt-1">
              <label className="label">Attach Draft Documents / Slides (Optional, max 25 MB)</label>
              {attachedDoc ? (
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-xs font-medium text-[#0F172A] flex items-center gap-2">
                    <FileText size={14} className="text-[#2563EB]" />
                    {attachedDoc}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachedDoc(null)}
                    className="text-xs text-[#DC2626] font-medium hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-[#E2E8F0] rounded-xl p-5 text-center hover:border-[#2563EB] hover:bg-[#EFF6FF]/30 transition-colors relative cursor-pointer">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex items-center justify-center gap-2 text-xs text-[#64748B]">
                    <Upload size={14} className="text-[#2563EB]" /> Click to browse PDF, DOCX, ZIP (Max 25 MB)
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isBooking}
              className="btn-primary text-xs px-5 py-2.5"
            >
              <UserCheck size={14} />
              {isBooking ? 'Verifying Availability...' : 'Confirm Office Hour Slot'}
            </button>
          </div>
        </form>
      )}

      {/* Live Video Consultation Modal */}
      <LiveMeetingModal
        isOpen={isLiveMeetingOpen}
        onClose={() => setIsLiveMeetingOpen(false)}
        roomId="room-consultation-fr"
        roomTitle="Md. Shohel Arman · Live Office Hour Consultation"
        currentUser={currentUser}
      />
    </div>
  );
};

export default ConsultationScheduler;

