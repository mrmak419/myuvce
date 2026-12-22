// lib/supabase.ts
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

type MockResult = {
  data: unknown;
  error: { message: string } | null;
};

function createMockSupabaseClient(): SupabaseClient {
  console.warn('[AI Studio] Supabase env vars not configured — using mock client');

  const createQueryBuilder = (mode: 'select' | 'mutation' = 'select') => {
    let isSingle = false;
    let currentMode = mode;

    const getResult = (): MockResult => {
      if (currentMode === 'mutation') {
        return { data: null, error: { message: 'Database offline (Supabase not configured)' } };
      }
      return { data: isSingle ? null : [], error: null };
    };

    const builder: Record<string, unknown> = new Proxy(
      {},
      {
        get(_target, prop) {
          if (prop === 'then') {
            return (
              resolve: (val: MockResult) => unknown,
              reject?: (err: unknown) => unknown
            ) => Promise.resolve(getResult()).then(resolve, reject);
          }
          if (prop === 'catch') {
            return (reject: (err: unknown) => unknown) =>
              Promise.resolve(getResult()).catch(reject);
          }
          if (prop === 'finally') {
            return (cb: () => void) => Promise.resolve(getResult()).finally(cb);
          }
          if (prop === 'single' || prop === 'maybeSingle') {
            return () => {
              isSingle = true;
              return builder;
            };
          }
          if (prop === 'insert' || prop === 'update' || prop === 'upsert' || prop === 'delete') {
            return () => {
              currentMode = 'mutation';
              return builder;
            };
          }
          if (prop === 'select') {
            return () => builder;
          }
          return () => builder;
        },
      }
    );

    return builder;
  };

  return {
    from: () => createQueryBuilder('select'),
    rpc: async (fnName: string) => {
      if (fnName.startsWith('get_')) {
        return { data: [], error: null };
      }
      return { data: null, error: { message: 'Database offline (Supabase not configured)' } };
    },
  } as unknown as SupabaseClient;
}

const isValidSupabaseConfig =
  Boolean(supabaseUrl && supabaseAnonKey) &&
  (supabaseUrl!.startsWith('http://') || supabaseUrl!.startsWith('https://'));

export const supabase: SupabaseClient = isValidSupabaseConfig
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : createMockSupabaseClient();