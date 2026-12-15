import Image from 'next/image';
import type { RoomPhoto as Photo } from '@/lib/room-content';

/** A room photo that fills its box. `sizes` tells the browser how wide the box is, so it downloads a fitting
 *  size instead of the full file. */
export default function RoomPhoto({
  photo,
  sizes,
  priority = false,
  className = '',
}: {
  photo: Photo;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`room-photo ${className}`}>
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} />
    </div>
  );
}
