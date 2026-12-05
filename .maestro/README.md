# End-to-end tests (Maestro)

These flows drive the debug build on the Android emulator against a local API
server on the Neon `e2e` branch. That branch holds a copy of real member data,
so the flows only ever touch `e2e-mobile-*@example.com` accounts, and the hooks
server scrubs every other member's push tokens on start.

## Run

You need five processes, started in this order:

```bash
# 0. Emulator, without a window and at low priority so it doesn't slow the PC.
#    Stop it with `adb emu kill` when you finish.
npm run e2e:emulator

# 1. API server on :3200 (needs ../domicoop-server on git `dev`, with .env and .env.e2e)
npm run e2e:server

# 2. Hooks server on 127.0.0.1:3299. It seeds the accounts, so start it after the API.
MAESTRO_E2E_PASSWORD=... npm run e2e:hooks

# 3. Metro on :8090. The script sets the API address to http://10.0.2.2:3200/v1,
#    which overrides your .env files, so there is nothing to edit.
npm run e2e:metro

# 4. The suite (debug build installed with `npx expo run:android`)
MAESTRO_E2E_PASSWORD=... npm run test:e2e
```

Every e2e account uses the password in `MAESTRO_E2E_PASSWORD`. Use the same
value for the hooks server and the suite.

Screenshots and logs land in `.maestro/output/<timestamp>/`.

The `paystack` flows pay through Paystack's real test checkout, so the
emulator needs internet access. To skip them, run
`maestro test --exclude-tags paystack .maestro`.

## Neon branch

If `neon branches list` (in `../domicoop-server`) has no `e2e`:

```bash
neon branches create --name e2e --parent dev
neon config apply --branch e2e --no-env-pull
neon env pull --branch e2e --file .env.e2e
```

## Layout

- Top-level `*.yaml`: the tests. Each one calls `support/reset.js` first, so
  they run in any order.
- `subflows/`: shared steps. Maestro doesn't run this folder on its own.
- `support/hooks.ts`: the hooks server (Bun built-ins only).
- `support/*.js`: `runScript` helpers that call the hooks server.

| Hook | Does |
|---|---|
| `POST /reset { scenario? }` | Clears auth rate limits, deletes the e2e members' payments, loans, ledger lines and unseeded contributions, restores their profiles. `scenario: "disbursed-loan"` then adds a ₦10,000 disbursed loan. `scenario: "owed-back"` adds ₦2,500.50 owed back to the first member and turns `ledger_reads` on; every reset turns it off first |
| `POST /plant-reset-code { email }` | Sets that account's reset code to `424242` |
| `GET /state?email=` | `{ profile, contributions, loans }` |

The debug build is an Expo dev client, so `subflows/launch.yaml` deep-links it
to Metro at `10.0.2.2:8090` after launching.
