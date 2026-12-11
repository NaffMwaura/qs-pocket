# Platform Layer

Low-level infrastructure with zero construction or QS business rules:
- `db/`: Dexie IndexedDB instance, schema types, and migrations.
- `sync/`: Single Supabase client (`supabaseClient.ts`) and offline outbox/pull engine.
- `auth/`: Session state and sign-in/sign-out flows.
- `pwa/`: Service worker registration, install prompt, and persistent storage.
- `network/`: Online/offline connectivity state.