import { createClient } from '@supabase/supabase-js';

// Zugriff bewusst über process.env statt import.meta.env:
//
// Vite ersetzt import.meta.env.* beim Build durch Literale. Das hätte zwei
// Folgen — der Service-Role-Key läge als Klartext im Build-Artefakt, und
// Vercels "Sensitive"-Variablen könnten überhaupt nicht funktionieren, weil
// die absichtlich nur zur Laufzeit bereitstehen und nie beim Build. Der Wert
// wäre dort dauerhaft undefined.
//
// process.env wird dagegen zur Laufzeit gelesen. Lokal lädt Astro die .env
// allerdings nur nach import.meta.env — deshalb der Fallback. Er ist an
// import.meta.env.DEV gebunden und fällt aus dem Produktions-Build heraus
// (dort ist DEV statisch false), sodass kein Secret im Artefakt landet.
const supabaseUrl =
  process.env.SUPABASE_URL ??
  (import.meta.env.DEV ? import.meta.env.SUPABASE_URL : undefined);

const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  (import.meta.env.DEV ? import.meta.env.SUPABASE_SERVICE_ROLE_KEY : undefined);

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY müssen gesetzt sein — lokal in .env, auf Vercel als Environment Variable.',
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);
