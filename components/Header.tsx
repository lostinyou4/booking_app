import HeaderBar from '@/components/HeaderBar';
import { getSession } from '@/lib/auth';

/** Reads the session on the server, so LOGIN / LOGOUT is right in the first HTML. */
export default async function Header({ light = false }: { light?: boolean }) {
  const session = await getSession();
  return <HeaderBar light={light} loggedIn={!!session} />;
}
