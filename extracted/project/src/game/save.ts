import { getSupabase } from './supabaseClient';
import type { SaveState } from './types';

export async function loadGame(): Promise<SaveState | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data: userData } = await sb.auth.getUser();
  if (!userData.user) return null;
  const { data, error } = await sb.from('game_saves').select('state').eq('user_id', userData.user.id).maybeSingle();
  if (error) {
    console.error('loadGame error', error.message);
    return null;
  }
  if (!data) return null;
  try {
    return data.state as SaveState;
  } catch {
    return null;
  }
}

export async function saveGame(state: SaveState): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { data: userData } = await sb.auth.getUser();
  const user = userData.user;
  if (!user) return false;
  const { error } = await sb
    .from('game_saves')
    .upsert({ user_id: user.id, state, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) {
    console.error('saveGame error', error.message);
    return false;
  }
  // refresh leaderboard coins
  await sb.from('profiles').update({ coins: Math.floor(state.player.coins), country: state.player.countryName }).eq('id', user.id);
  return true;
}

export interface LeaderRow {
  nickname: string;
  coins: number;
  country: string | null;
}

export async function fetchLeaderboard(): Promise<LeaderRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('profiles')
    .select('nickname, coins, country')
    .order('coins', { ascending: false })
    .limit(10);
  if (error) {
    console.error('leaderboard error', error.message);
    return [];
  }
  return (data ?? []) as LeaderRow[];
}
