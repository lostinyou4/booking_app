import { cache } from 'react';
import { db } from '@/lib/db';

/** The rooms in the order they were added: the database is the one place their names, prices and guest limits
 *  live. Cached per request, so a page and its metadata share one query. */
export const listRooms = cache(() =>
  db.room.findMany({
    select: {
      slug: true,
      name: true,
      subtitle: true,
      description: true,
      capacity: true,
      baseGuests: true,
      price: true,
      features: true,
    },
    orderBy: { createdAt: 'asc' },
  }),
);

export type RoomSummary = Awaited<ReturnType<typeof listRooms>>[number];

/** 'ROOM 01' style number: a room's place in the list. */
export const roomNumber = (index: number) => String(index + 1).padStart(2, '0');
