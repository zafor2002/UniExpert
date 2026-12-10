export interface Slot {
  id: string;
  faculty_id: string;
  faculty_name: string;
  date: string;
  start_time: string;
  end_time: string;
  is_booked: boolean;
  booked_by_id: string | null;
  booked_by_name: string | null;
  agenda: string;
}

/** Save a booked consultation as a calendar file */
export function downloadIcs(slot: Slot, withName: string) {
  const stamp = (time: string) => `${slot.date.replace(/-/g, '')}T${time.replace(':', '')}00`;
  const clean = (text: string) => text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UniExpert//EN',
    'BEGIN:VEVENT',
    `UID:${slot.id}@uniexpert`,
    `SUMMARY:${clean(`Consultation with ${withName}`)}`,
    `DESCRIPTION:${clean(slot.agenda)}`,
    `DTSTART:${stamp(slot.start_time)}`,
    `DTEND:${stamp(slot.end_time)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `consultation-${slot.date}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
