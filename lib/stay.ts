/** Stay rules shared by the reservation form and the bookings API, so the price a guest sees is the price that is
 *  stored. Stay days are calendar days written 'yyyy-MM-dd' and stored as UTC midnight. */

export const EXTRA_GUEST_FEE = 30_000; // per guest over the room's base guests, per night
export const MAX_NIGHTS = 14;
export const MAX_DAYS_AHEAD = 365;

const DAY = 86_400_000;
const KOREA_OFFSET = 9 * 3_600_000; // Korea has no daylight saving time

/** A 'yyyy-MM-dd' day as UTC midnight, or null when it is not a real calendar day (2026-02-30). */
export function parseDay(day: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(`${day}T00:00:00.000Z`);
  return !Number.isNaN(+date) && date.toISOString().startsWith(day) ? date : null;
}

/** The 'yyyy-MM-dd' day a stored stay date stands for. */
export const toDay = (date: Date) => date.toISOString().slice(0, 10);

/** Today's date in Korea, where the stay is, whatever time zone the server runs in. */
export const todayInKorea = (now = new Date()) => toDay(new Date(+now + KOREA_OFFSET));

export function addDays(day: string, days: number): string {
  const date = parseDay(day);
  if (!date) throw new Error(`not a day: ${day}`);
  return toDay(new Date(+date + days * DAY));
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const from = parseDay(checkIn);
  const to = parseDay(checkOut);
  return from && to ? Math.round((+to - +from) / DAY) : 0;
}

/** Why these dates cannot be booked, or null when they can. */
export function stayProblem(checkIn: string, checkOut: string, today: string): string | null {
  if (!parseDay(checkIn) || !parseDay(checkOut)) return '날짜를 다시 선택해 주세요.';
  if (checkIn < today) return '지난 날짜는 예약할 수 없습니다.';
  if (checkIn > addDays(today, MAX_DAYS_AHEAD))
    return `오늘부터 ${MAX_DAYS_AHEAD}일 이내의 날짜만 예약할 수 있습니다.`;
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) return '체크아웃은 체크인 다음 날 이후로 선택해 주세요.';
  if (nights > MAX_NIGHTS) return `한 번에 최대 ${MAX_NIGHTS}박까지 예약할 수 있습니다.`;
  return null;
}

export type PricedRoom = { price: number; baseGuests: number };

export function quote(room: PricedRoom, guests: number, nights: number) {
  const extraGuests = Math.max(0, guests - room.baseGuests);
  const roomTotal = room.price * nights;
  const extraTotal = extraGuests * EXTRA_GUEST_FEE * nights;
  return { nights, roomTotal, extraGuests, extraTotal, total: roomTotal + extraTotal };
}

export type StayChoice = { checkIn?: string; checkOut?: string; guests?: number };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Dates and guest count carried in a page address (back from login, or a shared link), each kept only when it
 *  can still be booked for a room of this capacity: anything else starts empty. */
export function readChoice(
  params: Record<string, string | string[] | undefined>,
  capacity: number,
  today: string,
): StayChoice {
  const choice: StayChoice = {};
  const checkIn = first(params.checkIn) ?? '';
  const checkOut = first(params.checkOut) ?? '';
  if (checkIn && checkOut && !stayProblem(checkIn, checkOut, today))
    Object.assign(choice, { checkIn, checkOut });
  const guests = Number(first(params.guests));
  if (Number.isInteger(guests) && guests >= 1 && guests <= capacity) choice.guests = guests;
  return choice;
}

/** Guests may cancel online until the day before check-in; after that they call. */
export const guestCanCancel = (checkIn: Date, today: string) => toDay(checkIn) > today;

export const won = (amount: number) => `${amount.toLocaleString('ko-KR')}원`;

/** '2026. 12. 24.' for a stored stay date, read in UTC so the server's time zone cannot move it a day. */
export function formatDay(date: Date): string {
  const [y, m, d] = toDay(date).split('-');
  return `${y}. ${m}. ${d}.`;
}
