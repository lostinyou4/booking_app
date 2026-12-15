/** Account recovery helpers: members find their ID (their email) and set a new password with the name and phone
 *  number they signed up with. */

export const phoneDigits = (phone: string) => phone.replace(/\D/g, '');

/** Whether the name and phone someone typed are the ones on the account; phone dashes do not matter. */
export function samePerson(user: { name: string; phone: string | null }, name: string, phone: string) {
  return user.name.trim() === name.trim() && !!user.phone && phoneDigits(user.phone) === phoneDigits(phone);
}

/** 'things8134@naver.com' as 'th******@naver.com': enough for its owner to recognise, not to log in with.
 *  3 to 6 stars, so the hidden part's length is not given away. */
export function maskEmail(email: string) {
  const at = email.lastIndexOf('@');
  const local = email.slice(0, at);
  const keep = local.length <= 3 ? 1 : 2;
  const stars = Math.min(6, Math.max(3, local.length - keep));
  return `${local.slice(0, keep)}${'*'.repeat(stars)}${email.slice(at)}`;
}
