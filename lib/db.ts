import "server-only";
import { Pool, type QueryResultRow } from "pg";
import type { ItemId } from "./plan.ts";
import type { Checks } from "./stats.ts";
import { NO_DIET, type Diet, type Meals } from "./diet.ts";
import type { Entries } from "./meals.ts";
import type { Lang } from "./i18n.ts";
import type { Estimate, Intake } from "./input.ts";
import { REMINDER_KINDS, type ReminderKind } from "./reminders.ts";

// Dikunci supaya dua permintaan pertama tidak membuat tabel bersamaan.
const SCHEMA = `
  SELECT pg_advisory_xact_lock(20270101);
  CREATE TABLE IF NOT EXISTS checks (
    date date NOT NULL,
    item text NOT NULL,
    checked_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (date, item)
  );
  CREATE TABLE IF NOT EXISTS meals (date date PRIMARY KEY, slots int[] NOT NULL);
  CREATE TABLE IF NOT EXISTS meal_entries (date date NOT NULL, slot int NOT NULL, amounts float8[] NOT NULL, PRIMARY KEY (date, slot));
  CREATE TABLE IF NOT EXISTS notes (date date PRIMARY KEY, body text NOT NULL);
  CREATE TABLE IF NOT EXISTS weigh_ins (date date PRIMARY KEY, kg numeric(5, 2) NOT NULL);
  CREATE TABLE IF NOT EXISTS tests (
    cycle int PRIMARY KEY,
    pushup_knee int,
    pushup int,
    squat int,
    plank int
  );
  CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value jsonb NOT NULL);
  CREATE TABLE IF NOT EXISTS login_failures (at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE IF NOT EXISTS push_subscriptions (endpoint text PRIMARY KEY, p256dh text NOT NULL, auth text NOT NULL, lang text NOT NULL);
  CREATE TABLE IF NOT EXISTS reminders_sent (date date NOT NULL, reminder text NOT NULL, endpoint text NOT NULL, PRIMARY KEY (date, reminder, endpoint));
`;

const store = globalThis as unknown as { trackerPool?: Pool; trackerReady?: Promise<unknown> };

async function query<T extends QueryResultRow>(sql: string, params: unknown[] = []) {
  if (!store.trackerPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL belum diisi");
    store.trackerPool = new Pool({ connectionString, max: 3, idleTimeoutMillis: 5_000 });
    // Koneksi menganggur yang diputus server tidak boleh mematikan proses.
    store.trackerPool.on("error", (error) => console.error("Koneksi database terputus:", error.message));
  }
  const pool = store.trackerPool;
  store.trackerReady ??= pool.query(SCHEMA).catch((error) => {
    store.trackerReady = undefined;
    throw error;
  });
  await store.trackerReady;
  return (await pool.query<T>(sql, params)).rows;
}

export async function getChecks(): Promise<Checks> {
  const rows = await query<{ date: string; item: ItemId }>("SELECT date::text, item FROM checks");
  const checks: Checks = {};
  for (const { date, item } of rows) (checks[date] ??= []).push(item);
  return checks;
}

export async function setCheck(date: string, item: ItemId, checked: boolean) {
  await query(
    checked
      ? "INSERT INTO checks (date, item) VALUES ($1, $2) ON CONFLICT DO NOTHING"
      : "DELETE FROM checks WHERE date = $1 AND item = $2",
    [date, item],
  );
}

export async function getMeals(): Promise<Meals> {
  const rows = await query<{ date: string; slots: number[] }>("SELECT date::text, slots FROM meals");
  return Object.fromEntries(rows.map((row) => [row.date, row.slots]));
}

export async function setMeals(date: string, slots: number[]) {
  await query(
    "INSERT INTO meals (date, slots) VALUES ($1, $2) ON CONFLICT (date) DO UPDATE SET slots = EXCLUDED.slots",
    [date, slots],
  );
}

export async function getEntries(): Promise<Entries> {
  const rows = await query<{ date: string; slot: number; amounts: number[] }>("SELECT date::text, slot, amounts FROM meal_entries");
  const entries: Entries = {};
  for (const { date, slot, amounts } of rows) (entries[date] ??= {})[slot] = amounts;
  return entries;
}

export async function setEntry(date: string, slot: number, amounts: number[] | null) {
  if (!amounts) return void (await query("DELETE FROM meal_entries WHERE date = $1 AND slot = $2", [date, slot]));
  await query(
    "INSERT INTO meal_entries (date, slot, amounts) VALUES ($1, $2, $3) ON CONFLICT (date, slot) DO UPDATE SET amounts = EXCLUDED.amounts",
    [date, slot, amounts],
  );
}

export async function getNotes(): Promise<Record<string, string>> {
  const rows = await query<{ date: string; body: string }>("SELECT date::text, body FROM notes");
  return Object.fromEntries(rows.map((row) => [row.date, row.body]));
}

export async function setNote(date: string, body: string) {
  if (body === "") return void (await query("DELETE FROM notes WHERE date = $1", [date]));
  await query(
    "INSERT INTO notes (date, body) VALUES ($1, $2) ON CONFLICT (date) DO UPDATE SET body = EXCLUDED.body",
    [date, body],
  );
}

export type Weight = { date: string; kg: number };

export const getWeights = () =>
  query<Weight>("SELECT date::text, kg::float8 AS kg FROM weigh_ins ORDER BY date");

export async function hasWeight(date: string): Promise<boolean> {
  return (await query("SELECT 1 FROM weigh_ins WHERE date = $1", [date])).length > 0;
}

export async function setWeight(date: string, kg: number) {
  await query(
    "INSERT INTO weigh_ins (date, kg) VALUES ($1, $2) ON CONFLICT (date) DO UPDATE SET kg = EXCLUDED.kg",
    [date, kg],
  );
}

export type CycleTest = {
  cycle: number;
  pushup_knee: number | null;
  pushup: number | null;
  squat: number | null;
  plank: number | null;
};

export const getTests = () =>
  query<CycleTest>("SELECT cycle, pushup_knee, pushup, squat, plank FROM tests ORDER BY cycle");

export async function hasTest(cycle: number): Promise<boolean> {
  return (await query("SELECT 1 FROM tests WHERE cycle = $1", [cycle])).length > 0;
}

export async function setTest(test: CycleTest) {
  await query(
    `INSERT INTO tests (cycle, pushup_knee, pushup, squat, plank) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (cycle) DO UPDATE SET pushup_knee = EXCLUDED.pushup_knee,
       pushup = EXCLUDED.pushup, squat = EXCLUDED.squat, plank = EXCLUDED.plank`,
    [test.cycle, test.pushup_knee, test.pushup, test.squat, test.plank],
  );
}

async function getSetting<T>(key: string): Promise<T | null> {
  const rows = await query<{ value: T }>("SELECT value FROM settings WHERE key = $1", [key]);
  return rows[0]?.value ?? null;
}

async function setSetting(key: string, value: unknown) {
  await query(
    "INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
    [key, JSON.stringify(value)],
  );
}

export const getEstimate = () => getSetting<Estimate>("estimate");
export const setEstimate = (estimate: Estimate) => setSetting("estimate", estimate);
export const getIntake = () => getSetting<Intake>("intake");
export const setIntake = (intake: Intake) => setSetting("intake", intake);

export const getDiet = async (): Promise<Diet> => (await getSetting<Diet>("diet")) ?? NO_DIET;
export const setDiet = (diet: Diet) => setSetting("diet", diet);

/** Perangkat yang menerima notifikasi. */
export type Subscription = { endpoint: string; p256dh: string; auth: string; lang: Lang };

export const getSubscriptions = () => query<Subscription>("SELECT endpoint, p256dh, auth, lang FROM push_subscriptions");

export async function saveSubscription({ endpoint, p256dh, auth, lang }: Subscription) {
  await query(
    `INSERT INTO push_subscriptions (endpoint, p256dh, auth, lang) VALUES ($1, $2, $3, $4)
     ON CONFLICT (endpoint) DO UPDATE SET p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, lang = EXCLUDED.lang`,
    [endpoint, p256dh, auth, lang],
  );
}

export async function deleteSubscription(endpoint: string) {
  await query("DELETE FROM push_subscriptions WHERE endpoint = $1", [endpoint]);
}

/** True hanya untuk yang pertama, jadi satu pengingat tidak terkirim dua kali. */
export async function claimReminder(date: string, reminder: string, endpoint: string): Promise<boolean> {
  await query("DELETE FROM reminders_sent WHERE date < $1", [date]);
  const rows = await query("INSERT INTO reminders_sent (date, reminder, endpoint) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING 1", [date, reminder, endpoint]);
  return rows.length > 0;
}

export const getReminderKinds = async () => (await getSetting<ReminderKind[]>("reminders")) ?? [...REMINDER_KINDS];
export const setReminderKinds = (kinds: ReminderKind[]) => setSetting("reminders", kinds);

type VapidKeys = { publicKey: string; privateKey: string };

/** Kunci pengirim notifikasi. Yang sudah ada tidak pernah diganti, karena langganan lama akan mati. */
export async function getVapid(create: () => VapidKeys): Promise<VapidKeys> {
  const saved = await getSetting<VapidKeys>("vapid");
  if (saved) return saved;
  await query("INSERT INTO settings (key, value) VALUES ('vapid', $1) ON CONFLICT DO NOTHING", [JSON.stringify(create())]);
  return (await getSetting<VapidKeys>("vapid"))!;
}

export async function countLoginFailures(): Promise<number> {
  const rows = await query<{ count: number }>(
    "SELECT count(*)::int AS count FROM login_failures WHERE at > now() - interval '15 minutes'",
  );
  return rows[0].count;
}

export async function addLoginFailure() {
  await query("DELETE FROM login_failures WHERE at < now() - interval '1 day'");
  await query("INSERT INTO login_failures DEFAULT VALUES");
}
