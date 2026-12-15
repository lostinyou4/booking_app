import { NextResponse } from 'next/server';
import type { z } from 'zod';

export const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Wraps a route handler so an unexpected error (database down, bad data) answers with a JSON 500 the pages can
 *  show, instead of an HTML error page. */
export function route<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await handler(...args);
    } catch (error) {
      console.error(error);
      return fail('일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.', 500);
    }
  };
}

/** The request body parsed and checked against a schema; the first problem comes back as a Korean message. */
export async function readBody<S extends z.ZodType>(
  req: Request,
  schema: S,
): Promise<{ data: z.output<S> } | { error: string }> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { error: '요청 형식이 올바르지 않습니다.' };
  }
  const result = schema.safeParse(body);
  if (!result.success) return { error: result.error.issues[0]?.message ?? '입력 정보를 확인해 주세요.' };
  return { data: result.data };
}
