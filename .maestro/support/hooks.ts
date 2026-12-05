/**
 * Test hooks for the Maestro suite (see .maestro/README.md).
 *
 * Seeds the e2e accounts on start, then serves a few endpoints that flows call
 * through `runScript` to reset state, plant password-reset codes and read
 * state back for assertions. It talks straight to the Neon `e2e` branch, so it
 * refuses to start against any other branch, and every endpoint only touches
 * `e2e-mobile-*@example.com` accounts.
 *
 * Run (after the API server is up, since the seed calls it):
 *   MAESTRO_E2E_PASSWORD=... npm run e2e:hooks
 *
 * Bun built-ins only: no npm dependencies.
 */

import { SQL } from "bun";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "../..");
const SERVER_DIR = resolve(ROOT, "../domicoop-server");
const ENV_FILE = resolve(SERVER_DIR, ".env.e2e");
const API = process.env.E2E_API_URL ?? "http://localhost:3200/v1";
const HOST = "127.0.0.1";
const PORT = 3299;

/** The code /plant-reset-code installs. */
const PLANTED_CODE = "424242";
const E2E_MOBILE_EMAIL = /^e2e-mobile-[a-z0-9-]+@example\.com$/;

// ─── Config ──────────────────────────────────────────────────────────────────

function parseEnvFile(text: string): Record<string, string> {
  const env: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2];
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    env[match[1]] = value;
  }
  return env;
}

function fail(message: string): never {
  console.error(`✗ ${message}`);
  process.exit(1);
}

const envFile = Bun.file(ENV_FILE);
if (!(await envFile.exists())) {
  fail(`${ENV_FILE} is missing. Run \`neon env pull --branch e2e --file .env.e2e\` in ../domicoop-server.`);
}
const env = parseEnvFile(await envFile.text());
if (env.NEON_BRANCH !== "e2e") {
  fail(`${ENV_FILE} points at Neon branch "${env.NEON_BRANCH ?? "?"}", not "e2e". Refusing to touch it.`);
}
if (!env.DATABASE_URL_UNPOOLED) fail(`${ENV_FILE} has no DATABASE_URL_UNPOOLED.`);

const PASSWORD = process.env.MAESTRO_E2E_PASSWORD;
if (!PASSWORD || PASSWORD.length < 8) {
  fail("Set MAESTRO_E2E_PASSWORD (8+ characters). Every e2e account uses it.");
}

const sql = new SQL(env.DATABASE_URL_UNPOOLED);

// ─── Accounts ────────────────────────────────────────────────────────────────

interface MemberSpec {
  email: string;
  full_name: string;
  phone: string;
  address: string;
  bank_name: string | null;
  bank_account: string | null;
  bank_code: string | null;
  /** Gets the three seeded `success` contributions (E2E-SEED-1..3). */
  seeded: boolean;
}

const ADMIN = { email: "e2e-mobile-admin@example.com", full_name: "E2E Mobile Admin" };

const MEMBERS: MemberSpec[] = [
  {
    email: "e2e-mobile-member@example.com",
    full_name: "E2E Mobile Member",
    phone: "08031230001",
    address: "12 Test Close",
    bank_name: "Test Bank",
    bank_account: "0123456789",
    bank_code: "999",
    seeded: true,
  },
  {
    email: "e2e-mobile-newbie@example.com",
    full_name: "E2E Mobile Newbie",
    phone: "08031230002",
    address: "14 Test Close, Effurun",
    // A loan form needs a bank account on the profile.
    bank_name: "Test Bank",
    bank_account: "0123456780",
    bank_code: "999",
    seeded: false,
  },
  {
    email: "e2e-mobile-reset@example.com",
    full_name: "E2E Mobile Reset",
    phone: "08031230003",
    address: "16 Test Close, Effurun",
    bank_name: null,
    bank_account: null,
    bank_code: null,
    seeded: false,
  },
];

/** ₦10,000 each: shares 4,000 + social 1,000 + savings 5,000 (contributionAllocation.ts). */
const SEED_CONTRIBUTIONS = [
  { ref: "E2E-SEED-1", month: "2026-01" },
  { ref: "E2E-SEED-2", month: "2026-02" },
  { ref: "E2E-SEED-3", month: "2026-03" },
];

// ─── API helpers ─────────────────────────────────────────────────────────────

async function api<T>(path: string, init: { method?: string; token?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: {
      "content-type": "application/json",
      ...(init.token ? { authorization: `Bearer ${init.token}` } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${init.method ?? "GET"} ${path} → ${res.status}: ${text}`);
  return (text ? JSON.parse(text) : undefined) as T;
}

async function authUserId(email: string): Promise<string | null> {
  const [row] = await sql`SELECT id::text AS id FROM neon_auth."user" WHERE email = ${email}`;
  return row?.id ?? null;
}

// ─── Seed ────────────────────────────────────────────────────────────────────

async function ensureAdmin(): Promise<string> {
  if (!(await authUserId(ADMIN.email))) {
    console.log(`  creating ${ADMIN.email}`);
    const proc = Bun.spawn(
      [
        "bun",
        "--env-file=.env",
        "--env-file=.env.e2e",
        "scripts/create-admin.ts",
        ADMIN.email,
        PASSWORD!,
        ADMIN.full_name,
      ],
      { cwd: SERVER_DIR, stdout: "inherit", stderr: "inherit" },
    );
    if ((await proc.exited) !== 0) fail(`create-admin.ts failed for ${ADMIN.email}`);
  }
  const login = await api<{ access_token: string }>("/auth/login", {
    method: "POST",
    body: { email: ADMIN.email, password: PASSWORD },
  }).catch((err) => fail(`Can't sign in as ${ADMIN.email}. Was it made with another password? ${err}`));
  return login.access_token;
}

async function ensureMembers(adminToken: string): Promise<void> {
  for (const m of MEMBERS) {
    if (await authUserId(m.email)) continue;
    console.log(`  creating ${m.email}`);
    const created = await api<{ id: string }>("/members", {
      method: "POST",
      token: adminToken,
      body: {
        email: m.email,
        password: PASSWORD,
        full_name: m.full_name,
        phone: m.phone,
        address: m.address,
      },
    });
    // Approval needs the registration fee paid, or waived by two admins.
    await sql`UPDATE profiles SET registration_fee_waived_at = now() WHERE id = ${created.id}::uuid`;
    await api(`/members/${created.id}/approve`, { method: "POST", token: adminToken });
  }
}

/** Brings every e2e member to the fixed state in MEMBERS. Idempotent. */
async function restoreMembers(): Promise<void> {
  for (const m of MEMBERS) {
    await sql`
      UPDATE profiles
         SET status = 'active',
             full_name = ${m.full_name},
             phone = ${m.phone},
             address = ${m.address},
             bank_name = ${m.bank_name},
             bank_account = ${m.bank_account},
             bank_code = ${m.bank_code},
             bank_usable_from = NULL,
             updated_at = now()
       WHERE email = ${m.email}
    `;
    if (!m.seeded) continue;
    for (const c of SEED_CONTRIBUTIONS) {
      await sql`
        INSERT INTO contributions
          (member_id, amount, month, year, transaction_ref, payment_status, payment_method,
           member_no, member_email, shares, social, savings, deposit, notes)
        SELECT p.id, 10000, ${c.month}, ${Number(c.month.slice(0, 4))}, ${c.ref}, 'success', 'card',
               p.member_no, p.email, 4000, 1000, 5000, 0, 'Seeded by .maestro/support/hooks.ts'
          FROM profiles p
         WHERE p.email = ${m.email}
           AND NOT EXISTS (SELECT 1 FROM contributions WHERE transaction_ref = ${c.ref})
      `;
    }
  }
}

/** The branch is a copy of real member data: never push to real devices. */
async function scrubPushTargets(): Promise<void> {
  const e2eUserIds = () =>
    sql`SELECT id::text FROM neon_auth."user" WHERE email LIKE 'e2e-%@example.com'`;
  const devices = await sql`
    DELETE FROM notification_devices WHERE member_id::text NOT IN (${e2eUserIds()})
  `;
  const tokens = await sql`
    UPDATE profiles SET expo_push_token = NULL
     WHERE expo_push_token IS NOT NULL AND id::text NOT IN (${e2eUserIds()})
  `;
  console.log(`  scrubbed ${devices.count} device(s) and ${tokens.count} profile push token(s)`);
}

// ─── Hooks ───────────────────────────────────────────────────────────────────

const SCENARIOS = ["disbursed-loan", "owed-back"] as const;
type Scenario = (typeof SCENARIOS)[number];

/**
 * Everything the e2e members' money touched, children first. Money records are
 * never deleted in normal use: `domicoop.maintenance` is an owner-only switch
 * that lasts for this transaction.
 */
async function deleteMoney(): Promise<void> {
  await sql.begin(async (tx) => {
    await tx`SET LOCAL domicoop.maintenance = 'on'`;
    await tx`
      CREATE TEMP TABLE e2e_members ON COMMIT DROP AS
      SELECT id FROM profiles WHERE email LIKE 'e2e-mobile-%@example.com'
    `;
    await tx`
      CREATE TEMP TABLE e2e_refs ON COMMIT DROP AS
      SELECT reference AS ref FROM payment_intents
       WHERE member_id IN (SELECT id FROM e2e_members)
       UNION
      SELECT paystack_ref FROM transactions
       WHERE member_id IN (SELECT id FROM e2e_members) AND paystack_ref IS NOT NULL
    `;
    await tx`
      CREATE TEMP TABLE e2e_entries ON COMMIT DROP AS
      SELECT DISTINCT e.id
        FROM ledger_entries e
        JOIN ledger_lines l ON l.entry_id = e.id
        JOIN ledger_accounts a ON a.id = l.account_id
        LEFT JOIN loans o ON o.id = a.loan_id
       WHERE a.member_id IN (SELECT id FROM e2e_members)
          OR o.member_id IN (SELECT id FROM e2e_members)
          OR e.details->>'reference' IN (SELECT ref FROM e2e_refs)
    `;
    await tx`DELETE FROM ledger_lines WHERE entry_id IN (SELECT id FROM e2e_entries)`;
    await tx`DELETE FROM ledger_entries WHERE id IN (SELECT id FROM e2e_entries)`;
    await tx`
      DELETE FROM ledger_accounts
       WHERE member_id IN (SELECT id FROM e2e_members)
          OR loan_id IN (SELECT id FROM loans WHERE member_id IN (SELECT id FROM e2e_members))
    `;
    await tx`
      DELETE FROM payment_cases
       WHERE member_id IN (SELECT id FROM e2e_members)
          OR reference IN (SELECT ref FROM e2e_refs)
    `;
    await tx`DELETE FROM payouts WHERE member_id IN (SELECT id FROM e2e_members)`;
    await tx`DELETE FROM bank_account_changes WHERE member_id IN (SELECT id FROM e2e_members)`;
    await tx`DELETE FROM transactions WHERE member_id IN (SELECT id FROM e2e_members)`;
    await tx`DELETE FROM payment_intents WHERE member_id IN (SELECT id FROM e2e_members)`;
    // Guarantors, installments and approvals cascade with their loan.
    await tx`DELETE FROM loans WHERE member_id IN (SELECT id FROM e2e_members)`;
    await tx`
      DELETE FROM contributions
       WHERE member_id IN (SELECT id FROM e2e_members)
         AND (transaction_ref IS NULL OR transaction_ref NOT LIKE 'E2E-SEED-%')
    `;
    await tx`DELETE FROM money_requests WHERE member_id IN (SELECT id FROM e2e_members)`;
  });
}

async function reset(scenario?: Scenario): Promise<Record<string, unknown>> {
  await sql`UPDATE money_settings SET ledger_reads = false`;
  await sql`DELETE FROM rate_limits WHERE key LIKE 'auth:%'`;
  await deleteMoney();
  await restoreMembers();

  const result: Record<string, unknown> = { ok: true, scenario: scenario ?? null };
  if (scenario === "disbursed-loan") result.loan_id = await insertDisbursedLoan();
  if (scenario === "owed-back") await insertOwedBack();
  return result;
}

/** ₦10,000 balance, repaid as two ₦5,000 installments. */
async function insertDisbursedLoan(): Promise<string> {
  const member = MEMBERS[0];
  return await sql.begin(async (tx) => {
    const [loan] = await tx`
      INSERT INTO loans
        (member_id, amount_requested, amount_approved, amount_in_words, purpose, type, status,
         interest_rate, tenure_months, monthly_repayment, balance, grace_months,
         approved_at, disbursed_at, first_installment_on, due_date,
         applicant_address, applicant_bank_name, applicant_bank_account, applicant_phone)
      SELECT p.id, 10000, 10000, 'Ten Thousand Naira', 'Seeded e2e loan for repayment', 'personal',
             'disbursed', 0, 2, 5000, 10000, 0,
             now() - interval '1 day', now() - interval '1 day',
             (now() + interval '1 month')::date, now() + interval '2 months',
             p.address, p.bank_name, p.bank_account, p.phone
        FROM profiles p
       WHERE p.email = ${member.email}
      RETURNING id::text AS id
    `;
    await tx`
      INSERT INTO loan_installments (loan_id, installment_no, due_on, amount)
      VALUES (${loan.id}, 1, (now() + interval '1 month')::date, 5000),
             (${loan.id}, 2, (now() + interval '2 months')::date, 5000)
    `;
    return loan.id as string;
  });
}

/** ₦2,500.50 owed back to the first member. */
async function insertOwedBack(): Promise<void> {
  await sql.begin(async (tx) => {
    const [m] = await tx`SELECT id::text AS id FROM profiles WHERE email = ${MEMBERS[0].email}`;
    const code = `2110:${m.id}`;
    const lines = JSON.stringify([
      { account: "1010", debit: 250050 },
      { account: code, credit: 250050 },
    ]);
    await tx`
      INSERT INTO ledger_accounts (code, name, kind, member_id)
      VALUES (${code}, 'Money owed back', 'liability', ${m.id}::uuid)
      ON CONFLICT (code) DO NOTHING
    `;
    await tx`
      SELECT ledger_post(${`e2e-owed-back:${m.id}`}, 'correction', now(), 'job',
                         ${lines}::text::jsonb, NULL, '{}'::jsonb, NULL, NULL)
    `;
    await tx`UPDATE money_settings SET ledger_reads = true`;
  });
}

/** Replaces the email's reset code with PLANTED_CODE (Better Auth stores a SHA-256, base64url). */
async function plantResetCode(email: string): Promise<void> {
  const identifier = `forget-password-otp-${email}`;
  await sql.begin(async (tx) => {
    await tx`DELETE FROM neon_auth.verification WHERE identifier = ${identifier}`;
    await tx`
      INSERT INTO neon_auth.verification (identifier, value, "expiresAt")
      VALUES (${identifier},
              rtrim(translate(encode(sha256(${PLANTED_CODE}::bytea), 'base64'), '+/', '-_'), '=') || ':0',
              now() + interval '5 minutes')
    `;
  });
}

async function readState(email: string): Promise<Record<string, unknown>> {
  const [profile] = await sql`
    SELECT id::text AS id, email, full_name, phone, address, status,
           bank_name, bank_account, bank_code, member_no
      FROM profiles WHERE email = ${email}
  `;
  if (!profile) return { profile: null, contributions: [], loans: [] };
  const contributions = await sql`
    SELECT id::text AS id, amount::float8 AS amount, month, year, transaction_ref,
           payment_status, created_at
      FROM contributions WHERE member_id = ${profile.id}::uuid
     ORDER BY created_at DESC
  `;
  const loans = await sql`
    SELECT l.id::text AS id, l.status, l.type, l.purpose,
           l.amount_requested::float8 AS amount_requested,
           l.amount_approved::float8 AS amount_approved,
           l.balance::float8 AS balance, l.tenure_months, l.created_at,
           (SELECT count(*)::int FROM loan_guarantors g WHERE g.loan_id = l.id) AS guarantor_count,
           COALESCE((
             SELECT json_agg(json_build_object(
                      'installment_no', i.installment_no,
                      'amount', i.amount::float8,
                      'paid_amount', i.paid_amount::float8,
                      'status', i.status) ORDER BY i.installment_no)
               FROM loan_installments i WHERE i.loan_id = l.id), '[]'::json) AS installments
      FROM loans l WHERE l.member_id = ${profile.id}::uuid
     ORDER BY l.created_at DESC
  `;
  return { profile, contributions: [...contributions], loans: [...loans] };
}

// ─── Server ──────────────────────────────────────────────────────────────────

const json = (body: unknown, status = 200) => Response.json(body, { status });

function e2eEmail(value: unknown): string {
  if (typeof value !== "string" || !E2E_MOBILE_EMAIL.test(value)) {
    throw new HookError(400, "email must be an e2e-mobile-*@example.com address");
  }
  return value;
}

class HookError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function readBody(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new HookError(400, "body must be JSON");
  }
}

console.log(`Seeding Neon branch e2e through ${API}`);
await scrubPushTargets();
await ensureMembers(await ensureAdmin());
await reset();
console.log("✓ Seeded");

Bun.serve({
  hostname: HOST,
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const route = `${req.method} ${url.pathname}`;
    try {
      switch (route) {
        case "GET /health":
          return json({ ok: true });
        case "POST /reset": {
          const { scenario } = await readBody(req);
          if (scenario !== undefined && !SCENARIOS.includes(scenario as Scenario)) {
            throw new HookError(400, `unknown scenario; use one of ${SCENARIOS.join(", ")}`);
          }
          return json(await reset(scenario as Scenario | undefined));
        }
        case "POST /plant-reset-code": {
          const email = e2eEmail((await readBody(req)).email);
          await plantResetCode(email);
          return json({ ok: true, code: PLANTED_CODE });
        }
        case "GET /state":
          return json(await readState(e2eEmail(url.searchParams.get("email"))));
        default:
          return json({ error: `no route ${route}` }, 404);
      }
    } catch (err) {
      const status = err instanceof HookError ? err.status : 500;
      console.error(`${route} → ${status}:`, err);
      return json({ error: err instanceof Error ? err.message : String(err) }, status);
    } finally {
      console.log(`${route}`);
    }
  },
});

console.log(`✓ Hooks on http://${HOST}:${PORT}`);
