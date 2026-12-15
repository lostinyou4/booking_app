import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import RoomPhoto from '@/components/RoomPhoto';
import { roomContent } from '@/lib/room-content';
import { roomNumber, type RoomSummary } from '@/lib/rooms';
import { won } from '@/lib/stay';

/** A room as a card that opens its page: used on the home page and under a room's page for the others. */
export default function RoomTile({
  room,
  index,
  sizes,
}: {
  room: RoomSummary;
  index: number;
  sizes: string;
}) {
  const cover = roomContent(room).photos[0];
  return (
    <Link href={`/rooms/${room.slug}`} className="room-tile">
      <RoomPhoto photo={cover} sizes={sizes} />
      <span className="room-tile-kicker">
        {roomNumber(index)} · {room.subtitle.toUpperCase()}
      </span>
      <h3>
        {room.name}
        <ArrowUpRight aria-hidden="true" />
      </h3>
      <p>{room.description}</p>
      <small>
        기준 {room.baseGuests}인 · 최대 {room.capacity}인 · <b>1박 {won(room.price)}~</b>
      </small>
    </Link>
  );
}
