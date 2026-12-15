import { db } from '@/lib/db';

/** The rooms in the order they were added: the database is the one place their names, prices and guest limits
 *  live. */
export function listRooms() {
  return db.room.findMany({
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
  });
}

export type RoomSummary = Awaited<ReturnType<typeof listRooms>>[number];
