import { Client, Pool } from "pg";
import { hashPassword } from "@/lib/password";
import type {
  Department,
  Reagent,
  Sample,
  SampleStatus,
  SafeUser,
  User,
  UserRole,
} from "@/lib/types";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured");
}
const dbUrl = DATABASE_URL;

const pool = new Pool({ connectionString: dbUrl });

async function ensureDatabase() {
  const url = new URL(dbUrl);
  const dbName = url.pathname.replace(/^\//, "");
  if (!dbName) return;

  url.pathname = "/postgres";
  const adminUrl = url.toString();

  const adminClient = new Client({ connectionString: adminUrl });
  try {
    await adminClient.connect();
    const { rows } = await adminClient.query(
      "SELECT datname FROM pg_database WHERE datname = $1",
      [dbName]
    );
    if (rows.length === 0) {
      await adminClient.query(`CREATE DATABASE "${dbName}"`);
    }
  } finally {
    await adminClient.end();
  }
}

let initialized = false;
let initPromise: Promise<void> | null = null;

async function ensureInitialized() {
  if (initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    await ensureDatabase();
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          rank TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          passwordHash TEXT NOT NULL,
          createdAt TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user'
        );

        CREATE TABLE IF NOT EXISTS samples (
          id SERIAL PRIMARY KEY,
          sampleId TEXT NOT NULL UNIQUE,
          test TEXT NOT NULL,
          department TEXT NOT NULL,
          receivedAt TEXT NOT NULL,
          completedAt TEXT,
          status TEXT NOT NULL,
          rejectionReason TEXT
        );

        CREATE TABLE IF NOT EXISTS reagents (
          id SERIAL PRIMARY KEY,
          reagent TEXT NOT NULL,
          brand TEXT NOT NULL,
          quantity REAL NOT NULL,
          minStock REAL NOT NULL,
          expiryDate TEXT NOT NULL
        );
      `);
      await seedIfEmpty(client);
    } finally {
      client.release();
    }
  })();

  await initPromise;
  initialized = true;
}

async function getDb() {
  await ensureInitialized();
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        rank TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        passwordHash TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user'
      );

      CREATE TABLE IF NOT EXISTS samples (
        id SERIAL PRIMARY KEY,
        sampleId TEXT NOT NULL UNIQUE,
        test TEXT NOT NULL,
        department TEXT NOT NULL,
        receivedAt TEXT NOT NULL,
        completedAt TEXT,
        status TEXT NOT NULL,
        rejectionReason TEXT
      );

      CREATE TABLE IF NOT EXISTS reagents (
        id SERIAL PRIMARY KEY,
        reagent TEXT NOT NULL,
        brand TEXT NOT NULL,
        quantity REAL NOT NULL,
        minStock REAL NOT NULL,
        expiryDate TEXT NOT NULL
      );
    `);
    return client;
  } catch (e) {
    client.release();
    throw e;
  }
}

function mapSample(row: Record<string, unknown>): Sample {
  return {
    id: Number(row.id),
    sampleId: String(row.sampleId),
    test: String(row.test),
    department: row.department as Department,
    receivedAt: String(row.receivedAt),
    completedAt: row.completedAt ? String(row.completedAt) : null,
    status: row.status as SampleStatus,
    rejectionReason: row.rejectionReason ? String(row.rejectionReason) : null,
  };
}

function mapReagent(row: Record<string, unknown>): Reagent {
  return {
    id: Number(row.id),
    reagent: String(row.reagent),
    brand: String(row.brand),
    quantity: Number(row.quantity),
    minStock: Number(row.minStock),
    expiryDate: String(row.expiryDate),
  };
}

function mapUser(row: Record<string, unknown>): User {
  return {
    id: Number(row.id),
    name: String(row.name),
    rank: String(row.rank),
    email: String(row.email),
    passwordHash: String(row.passwordHash),
    createdAt: String(row.createdAt),
    role: (row.role as UserRole) ?? "user",
  };
}

/* ---------------------------------- Seed ---------------------------------- */

function startOfWeek(d = new Date()): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  const dow = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - dow);
  return copy;
}

function isoAt(dayOffset: number, hour: number, minute = 0): string {
  const base = startOfWeek();
  base.setDate(base.getDate() + dayOffset);
  base.setHours(hour, minute, 0, 0);
  return base.toISOString();
}

function isoDaysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(12, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

async function seedSamples(client: Client) {
  const rows: [string, string, string, string, string | null, string, string | null][] = [
    ["S-1001", "Lipid Panel", "Chemistry", isoAt(0, 8), isoAt(0, 11), "Completed", null],
    ["S-1002", "Fasting Blood Sugar", "Chemistry", isoAt(0, 8), isoAt(0, 10), "Completed", null],
    ["S-1003", "Liver Function Test", "Chemistry", isoAt(0, 9), isoAt(0, 13), "Completed", null],
    ["S-1004", "Complete Blood Count", "Hematology", isoAt(0, 10), isoAt(0, 12), "Completed", null],
    ["S-1005", "Malaria Parasite", "Hematology", isoAt(0, 11), null, "Rejected", "Clotted sample"],
    ["S-1006", "Serum Electrolytes", "Chemistry", isoAt(1, 7), isoAt(1, 10), "Completed", null],
    ["S-1007", "ESR", "Hematology", isoAt(1, 8), isoAt(1, 13), "Completed", null],
    ["S-1008", "Histopathology Biopsy", "Histopathology", isoAt(1, 9), null, "Processing", null],
    ["S-1009", "Gram Stain & Culture", "Microbiology", isoAt(1, 12), isoAt(1, 18), "Completed", null],
    ["S-1010", "Creatinine", "Chemistry", isoAt(2, 6), isoAt(2, 9), "Completed", null],
    ["S-1011", "Blood Group & Rh", "Hematology", isoAt(2, 8), isoAt(2, 9), "Completed", null],
    ["S-1012", "Widal Test", "Microbiology", isoAt(2, 10), null, "Rejected", "Hemolyzed sample"],
    ["S-1013", "Pap Smear", "Histopathology", isoAt(2, 11), null, "Processing", null],
    ["S-1014", "Urea & Electrolytes", "Chemistry", isoAt(3, 9), isoAt(3, 13), "Completed", null],
    ["S-1015", "Reticulocyte Count", "Hematology", isoAt(3, 10), isoAt(3, 13), "Completed", null],
    ["S-1016", "Tuberculosis Culture", "Microbiology", isoAt(3, 13), null, "Processing", null],
    ["S-1017", "Coagulation Profile", "Hematology", isoAt(4, 8), isoAt(4, 10), "Completed", null],
    ["S-1018", "Prostate Biopsy", "Histopathology", isoAt(4, 10), null, "Rejected", "Insufficient sample"],
    ["S-1019", "Total Protein", "Chemistry", isoAt(4, 11), isoAt(4, 14), "Completed", null],
    ["S-1020", "Stool Culture", "Microbiology", isoAt(5, 9), null, "Processing", null],
    ["S-1021", "Throat Swab Culture", "Microbiology", isoAt(5, 10), isoAt(5, 17), "Completed", null],
    ["S-1022", "Frozen Section", "Histopathology", isoAt(6, 9), isoAt(6, 11), "Completed", null],
  ];

  for (const [sampleId, test, department, receivedAt, completedAt, status, rejectionReason] of rows) {
    await client.query(
      `INSERT INTO samples (sampleId, test, department, receivedAt, completedAt, status, rejectionReason)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [sampleId, test, department, receivedAt, completedAt, status, rejectionReason]
    );
  }
}

async function seedReagents(client: Client) {
  const rows: [string, string, number, number, string][] = [
    ["Sodium Chloride 0.9%", "Roche", 12, 20, isoDaysFromNow(120)],
    ["CBC Diluent", "Sysmex", 8, 10, isoDaysFromNow(90)],
    ["Glucose Reagent", "Beckman", 40, 25, isoDaysFromNow(200)],
    ["Hematoxylin Stain", "Thermo Fisher", 3, 5, isoDaysFromNow(160)],
    ["Gram Stain Set", "BD", 15, 8, isoDaysFromNow(60)],
    ["Creatinine Kit", "Abbott", 2, 10, isoDaysFromNow(45)],
    ["Blood Agar Plates", "Oxoid", 30, 20, isoDaysFromNow(10)],
    ["Wright's Stain", "Merck", 18, 10, isoDaysFromNow(90)],
    ["Electrolyte Calibrator", "Siemens", 5, 6, isoDaysFromNow(25)],
    ["EDTA Tubes", "Greiner", 60, 50, isoDaysFromNow(400)],
  ];

  for (const [reagent, brand, quantity, minStock, expiryDate] of rows) {
    await client.query(
      `INSERT INTO reagents (reagent, brand, quantity, minStock, expiryDate)
       VALUES ($1, $2, $3, $4, $5)`,
      [reagent, brand, quantity, minStock, expiryDate]
    );
  }
}

async function seedUsers(client: Client) {
  await client.query(
    `INSERT INTO users (name, rank, email, passwordHash, createdAt, role)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      "Dr. Ada Okoye",
      "Lab Manager",
      "admin@labflow.local",
      hashPassword("admin123"),
      new Date().toISOString(),
      "admin",
    ]
  );
}

async function seedIfEmpty(client: Client) {
  const { rowCount: sampleCount } = await client.query("SELECT COUNT(*) FROM samples");
  if ((sampleCount ?? 0) === 0) await seedSamples(client);

  const { rowCount: reagentCount } = await client.query("SELECT COUNT(*) FROM reagents");
  if ((reagentCount ?? 0) === 0) await seedReagents(client);

  const { rowCount: userCount } = await client.query("SELECT COUNT(*) FROM users");
  if ((userCount ?? 0) === 0) await seedUsers(client);
}

/* ------------------------------ Query helpers ------------------------------ */

export async function getSamples(): Promise<Sample[]> {
  const client = await getDb();
  try {
    const { rows } = await client.query("SELECT * FROM samples ORDER BY receivedAt DESC");
    return rows.map(mapSample);
  } finally {
    client.release();
  }
}

export async function getReagents(): Promise<Reagent[]> {
  const client = await getDb();
  try {
    const { rows } = await client.query("SELECT * FROM reagents ORDER BY reagent");
    return rows.map(mapReagent);
  } finally {
    client.release();
  }
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const client = await getDb();
  try {
    const { rows } = await client.query("SELECT * FROM users WHERE email = $1", [email]);
    return rows[0] ? mapUser(rows[0]) : undefined;
  } finally {
    client.release();
  }
}

export async function getUserById(id: number): Promise<User | undefined> {
  const client = await getDb();
  try {
    const { rows } = await client.query("SELECT * FROM users WHERE id = $1", [id]);
    return rows[0] ? mapUser(rows[0]) : undefined;
  } finally {
    client.release();
  }
}

export async function createUser(input: {
  name: string;
  rank: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<User> {
  const client = await getDb();
  try {
    const { rows } = await client.query(
      `INSERT INTO users (name, rank, email, passwordHash, createdAt, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        input.name,
        input.rank,
        input.email,
        input.passwordHash,
        new Date().toISOString(),
        input.role ?? "user",
      ]
    );
    return mapUser(rows[0]);
  } finally {
    client.release();
  }
}

export async function createSample(input: {
  sampleId: string;
  test: string;
  department: Department;
  receivedAt: string;
  status: SampleStatus;
  completedAt?: string | null;
  rejectionReason?: string | null;
}): Promise<Sample> {
  const client = await getDb();
  try {
    const { rows } = await client.query(
      `INSERT INTO samples (sampleId, test, department, receivedAt, completedAt, status, rejectionReason)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        input.sampleId,
        input.test,
        input.department,
        input.receivedAt,
        input.completedAt ?? null,
        input.status,
        input.rejectionReason ?? null,
      ]
    );
    return mapSample(rows[0]);
  } finally {
    client.release();
  }
}

export async function updateSample(
  id: number,
  patch: Partial<Pick<Sample, "status" | "completedAt" | "rejectionReason">>
): Promise<Sample | undefined> {
  const client = await getDb();
  try {
    const { rows } = await client.query("SELECT * FROM samples WHERE id = $1", [id]);
    const current = rows[0];
    if (!current) return undefined;

    const status = patch.status ?? (current.status as SampleStatus);
    const completedAt =
      patch.completedAt !== undefined
        ? patch.completedAt
        : (current.completedAt as string | null);
    const rejectionReason =
      patch.rejectionReason !== undefined
        ? patch.rejectionReason
        : (current.rejectionReason as string | null);

    const { rows: updated } = await client.query(
      `UPDATE samples SET status = $1, completedAt = $2, rejectionReason = $3 WHERE id = $4 RETURNING *`,
      [status, completedAt, rejectionReason, id]
    );
    return mapSample(updated[0]);
  } finally {
    client.release();
  }
}

export async function deleteSample(id: number): Promise<boolean> {
  const client = await getDb();
  try {
    const { rowCount } = await client.query("DELETE FROM samples WHERE id = $1", [id]);
    return (rowCount ?? 0) > 0;
  } finally {
    client.release();
  }
}

export async function createReagent(input: {
  reagent: string;
  brand: string;
  quantity: number;
  minStock: number;
  expiryDate: string;
}): Promise<Reagent> {
  const client = await getDb();
  try {
    const { rows } = await client.query(
      `INSERT INTO reagents (reagent, brand, quantity, minStock, expiryDate)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [input.reagent, input.brand, input.quantity, input.minStock, input.expiryDate]
    );
    return mapReagent(rows[0]);
  } finally {
    client.release();
  }
}

export async function deleteReagent(id: number): Promise<boolean> {
  const client = await getDb();
  try {
    const { rowCount } = await client.query("DELETE FROM reagents WHERE id = $1", [id]);
    return (rowCount ?? 0) > 0;
  } finally {
    client.release();
  }
}

export async function updateReagent(
  id: number,
  patch: Partial<Pick<Reagent, "reagent" | "brand" | "quantity" | "minStock" | "expiryDate">>
): Promise<Reagent | undefined> {
  const client = await getDb();
  try {
    const { rows } = await client.query("SELECT * FROM reagents WHERE id = $1", [id]);
    const current = rows[0];
    if (!current) return undefined;

    const reagent = patch.reagent ?? (current.reagent as string);
    const brand = patch.brand ?? (current.brand as string);
    const quantity = patch.quantity ?? Number(current.quantity);
    const minStock = patch.minStock ?? Number(current.minStock);
    const expiryDate = patch.expiryDate ?? (current.expiryDate as string);

    const { rows: updated } = await client.query(
      `UPDATE reagents SET reagent = $1, brand = $2, quantity = $3, minStock = $4, expiryDate = $5 WHERE id = $6 RETURNING *`,
      [reagent, brand, quantity, minStock, expiryDate, id]
    );
    return mapReagent(updated[0]);
  } finally {
    client.release();
  }
}

export async function listUsers(): Promise<SafeUser[]> {
  const client = await getDb();
  try {
    const { rows } = await client.query("SELECT id, name, rank, email, createdAt, role FROM users ORDER BY id ASC");
    return rows.map((r: Record<string, unknown>) => ({
      id: Number(r.id),
      name: String(r.name),
      rank: String(r.rank),
      email: String(r.email),
      createdAt: String(r.createdAt),
      role: (r.role as UserRole) ?? "user",
    }));
  } finally {
    client.release();
  }
}

export async function deleteUser(id: number): Promise<boolean> {
  const client = await getDb();
  try {
    const { rowCount } = await client.query("DELETE FROM users WHERE id = $1", [id]);
    return (rowCount ?? 0) > 0;
  } finally {
    client.release();
  }
}

/* Fail-fast initialization on module load */
ensureInitialized().catch((e) => {
  console.error("LabFlow initialization failed:", e);
});
