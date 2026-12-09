# Project memory

## Product intent & audience

- Incremental/idle logistics game (Russian-speaking players): buy units, upgrades, build railways, send goods, rent (аренда), earn coins.
- Progress tied to user accounts; expected to persist permanently in cloud DB, survive logout/exit.

## Brand personality & voice

- UI copy in Russian, friendly player-facing tone ("автосохранение" indicator, «Продолжить» button).

## Visual design & UX direction

- Manual "save game" button replaced by an always-on "автосохранение" status indicator.
- Auth/entry screens with login and a «Продолжить» (continue) flow restoring saved state; header screen exists.

## Decisions, constraints & rationale

- Save system: save after every player action + interval timer (15s) + on page close/unload; manual save button removed.
- Saves queued (serial queue in `save.ts`) so concurrent writes don't overwrite each other; interval bug fixed (timer was reset every second and never fired).
- Persistence in Supabase-style DB: saves table, profiles table, leaderboard table — migrations from project archive applied by assistant after DB was found empty.
- Key files: `save.ts` (save queue), `App.tsx` (game logic, save triggers).
- Rationale: players lost all progress (coins, army, production, goods) on exit; per-action DB writes under the account prevent any reset.

## Open questions & assumptions

- Offline/conflict handling beyond the unload flush (e.g., long offline sessions) not yet specified.
- Leaderboard/profile sync behavior and update frequency not yet detailed.
- Assumed account auth is already in place; save keying per user account.