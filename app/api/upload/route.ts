import { supabaseAdmin, DRAWINGS_BUCKET } from '@/lib/supabase';
import { drawingCount, bad } from '@/lib/validate';
import { allow, clientIp } from '@/lib/ratelimit';

export const runtime = 'nodejs';

// Vrátí podepsané adresy, na které prohlížeč nahraje fotky kreseb přímo do úložiště.
export async function POST(req: Request) {
  if (!allow('upload:' + clientIp(req), 20, 60 * 60 * 1000)) return bad('Příliš mnoho pokusů, zkuste to za chvíli.', 429);
  const body = await req.json().catch(() => ({}));
  const count = drawingCount(body.count);
  if (!count) return bad('Neplatný počet kreseb.');
  const draftId = crypto.randomUUID();
  const sb = supabaseAdmin();
  const uploads = [];
  for (let i = 1; i <= count; i++) {
    const path = `objednavky/${draftId}/kresba-${i}.jpg`;
    const { data, error } = await sb.storage.from(DRAWINGS_BUCKET).createSignedUploadUrl(path);
    if (error || !data) return bad('Nahrávání se nepodařilo připravit.', 500);
    uploads.push({ path, url: data.signedUrl });
  }
  return Response.json({ draftId, uploads });
}
