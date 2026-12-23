import { describe, expect, it } from 'vitest';
import { OPEN_TABLES_EVENTS } from '../data/events';
import { deriveTableView, getSeatLabel } from './eventsState';

describe('deriveTableView', () => {
  const ramp = OPEN_TABLES_EVENTS[0];
  const stripe = OPEN_TABLES_EVENTS.find((e) => e.id === 'stripe-infra')!;

  it('rotates guests across rounds while keeping the same students seated', () => {
    const round1 = deriveTableView(ramp, 'intern');
    const round2 = deriveTableView(ramp, 'hiring');
    const round3 = deriveTableView(ramp, 'students');

    expect(round1.activeGuest?.name).toBe('Alex Chen');
    expect(round2.activeGuest?.name).toBe('Sarah Kim');
    expect(round3.activeGuest).toBeNull();

    const ids1 = round1.seatedStudents.map((s) => s.id);
    const ids2 = round2.seatedStudents.map((s) => s.id);
    const ids3 = round3.seatedStudents.map((s) => s.id);

    expect(ids1).toEqual(ids2);
    expect(ids2).toEqual(ids3);
  });

  it('updates seat count and includes current user when reserved', () => {
    const before = deriveTableView(ramp, 'intern');
    expect(before.seatsTaken).toBe(4);
    expect(before.seatsRemaining).toBe(2);
    expect(getSeatLabel(before)).toBe('2 seats left');

    const after = deriveTableView(ramp, 'intern', {
      eventId: ramp.id,
      status: 'reserved',
      reservedAt: '2026-12-22T00:00:00.000Z',
      walkInStatus: 'interested',
      connectedPeerIds: ['maya-patel'],
    });

    expect(after.isReserved).toBe(true);
    expect(after.seatsTaken).toBe(5);
    expect(after.seatsRemaining).toBe(1);
    expect(after.seatedStudents.some((s) => s.id === 'me-you')).toBe(true);
    expect(after.walkInBuddy?.firstName).toBe('Maya');
    expect(after.walkInStatus).toBe('interested');
    expect(getSeatLabel(after)).toBe("You're in · 1 seat left");
  });

  it('labels full waitlist tables honestly', () => {
    const view = deriveTableView(stripe, 'hiring');
    expect(view.seatsRemaining).toBe(0);
    expect(view.activeGuest?.roleLabel).toBe('University Recruiter');
    expect(getSeatLabel(view)).toBe('Waitlist');
  });
});
