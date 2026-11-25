import { serverConfig } from '../../lib/aroundhome/server-config';
import type { APIRoute } from 'astro';
import { timingSafeEqual } from 'node:crypto';
import { json } from '../../lib/anfrage-validation';
import { canSend } from '../../lib/aroundhome/client';
import { dispatchLead } from '../../lib/aroundhome/dispatch';
import { deliveryStore, dispatchCandidates } from '../../lib/aroundhome/store';
import { PRODUCTS, type Category } from '../../lib/aroundhome/shared';
export const GET: APIRoute = async ({ request }) => {
  const secret = process.env.CRON_SECRET;
  const received = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret ?? ''}`);
  if (!secret || received.length !== expected.length || !timingSafeEqual(received, expected))
    return json({ error: 'Unauthorized' }, 401);
  try {
    const config = serverConfig();
    if (!canSend(config, 'live')) return json({ ok: true, disabled: true }, 200);
    // Reserve 40 seconds for the final request and bounded DB-only result retries.
    const deadline = Date.now() + 20000;
    const counts: Record<string, number> = {};
    const categories = Object.keys(PRODUCTS) as Category[];
    const candidates = await Promise.all(
      categories.map((category) => dispatchCandidates(category)),
    );
    for (let index = 0; index < 10; index++) {
      for (let product = 0; product < categories.length; product++) {
        const id = candidates[product][index];
        if (!id) continue;
        if (Date.now() > deadline) return json({ ok: true, counts, remaining: true }, 200);
        const result = await dispatchLead(categories[product], id, {
          store: deliveryStore,
          config,
        });
        counts[result] = (counts[result] ?? 0) + 1;
        if (result === 'auth') return json({ ok: true, counts, halted: true }, 200);
      }
    }
    return json({ ok: true, counts }, 200);
  } catch {
    return json({ error: 'Dispatch unavailable' }, 503);
  }
};
