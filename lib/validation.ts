import { z } from 'zod';

const bytes = (s: string) => new TextEncoder().encode(s).length;

export const emailField = z
  .string('이메일을 입력해 주세요.')
  .trim()
  .toLowerCase()
  .max(254, '이메일이 너무 깁니다.')
  .pipe(z.email('이메일 형식을 확인해 주세요.'));

// bcrypt only reads the first 72 bytes; a Korean character takes 3
const passwordField = z
  .string('비밀번호를 입력해 주세요.')
  .min(8, '비밀번호는 8자 이상이어야 합니다.')
  .refine((s) => bytes(s) <= 72, '비밀번호가 너무 깁니다.');

export const loginSchema = z.object({
  email: emailField,
  password: z.string('비밀번호를 입력해 주세요.').min(1, '비밀번호를 입력해 주세요.').max(200),
});

const nameField = z
  .string('이름을 입력해 주세요.')
  .trim()
  .min(1, '이름을 입력해 주세요.')
  .max(30, '이름은 30자까지 입력할 수 있습니다.');

// required: with the name it is how a member finds their ID or sets a new password
const phoneField = z
  .string('연락처를 입력해 주세요.')
  .trim()
  .min(1, '연락처를 입력해 주세요.')
  .regex(/^0\d{1,2}-?\d{3,4}-?\d{4}$/, '연락처 형식을 확인해 주세요. (예: 010-0000-0000)');

export const signupSchema = z.object({
  email: emailField,
  name: nameField,
  phone: phoneField,
  password: passwordField,
});

export const findIdSchema = z.object({ name: nameField, phone: phoneField });

/** Without `password` it only checks that the ID, name and phone belong together; with it, it also sets it. */
export const resetPasswordSchema = z.object({
  email: emailField,
  name: nameField,
  phone: phoneField,
  password: passwordField.optional(),
});

export const FAQ_CATEGORIES = ['예약', '이용', '시설'] as const;

const faqTitle = z
  .string('질문을 입력해 주세요.')
  .trim()
  .min(2, '질문을 2자 이상 입력해 주세요.')
  .max(120, '질문은 120자까지 입력할 수 있습니다.');

export const faqCreateSchema = z.object({
  category: z.enum(FAQ_CATEGORIES, '분류를 선택해 주세요.'),
  title: faqTitle,
});

export const faqUpdateSchema = z.object({
  title: faqTitle,
  content: z
    .string()
    .trim()
    .min(1, '답변을 입력해 주세요.')
    .max(2000, '답변은 2000자까지 입력할 수 있습니다.')
    .optional(),
});

const stayDay = (missing: string) => z.string(missing).trim().min(1, missing);

/** Shape only: the dates and the guest count are checked against the calendar and the room in the route. */
export const bookingSchema = z.object({
  room: z.string('객실을 선택해 주세요.').trim().min(1, '객실을 선택해 주세요.').max(60),
  checkIn: stayDay('체크인 날짜를 선택해 주세요.'),
  checkOut: stayDay('체크아웃 날짜를 선택해 주세요.'),
  guests: z.coerce
    .number('인원을 선택해 주세요.')
    .int('인원을 다시 선택해 주세요.')
    .min(1, '인원을 다시 선택해 주세요.')
    .max(20, '인원을 다시 선택해 주세요.'),
});

export const bookingUpdateSchema = z.object({
  status: z.enum(['CONFIRMED', 'CANCELLED'], '바꿀 예약 상태를 확인해 주세요.'),
});
