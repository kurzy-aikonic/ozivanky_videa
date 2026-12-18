import { currentUser } from '@/lib/supabase-server';
import { supabaseAdmin } from '@/lib/supabase';
import { isUuid, bad } from '@/lib/validate';

export const runtime = 'nodejs';

// Stažení hotového videa: jen vlastník objednávky, krátce platný odkaz do úložiště.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return bad('Objednávka nenalezena.', 404);
  const user = await currentUser();
  if (!user) return bad('Přihlaste se prosím.', 401);
  const sb = supabaseAdmin();
  const { data: o } = await sb.from('orders').select('user_id, status, video_path').eq('id', id).maybeSingle();
  if (!o || o.user_id !== user.id) return bad('Objednávka nenalezena.', 404);
  if (!o.video_path || !['schvaleno', 'odeslano'].includes(o.status)) return bad('Video ještě není hotové.', 409);
  const { data, error } = await sb.storage.from('videa').createSignedUrl(o.video_path, 600, { download: `ozivanka-${id.slice(0, 8)}.mp4` });
  if (error || !data) return bad('Video se nepodařilo připravit, zkuste to prosím znovu.', 500);
  return Response.redirect(data.signedUrl, 302);
}
