import { Client, Pool } from "pg";
import { hashPassword } from "./password";
import { prisma } from "./prisma";
import type { Prisma } from "./generated/prisma/client";
import type {
  Department,
  Reagent,
  Sample,
  SampleStatus,
  SafeUser,
  User,
  UserRole,
} from "./types";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured");
}
const dbUrl = DATABASE_URL;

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
    await prisma.$connect();
    await seedIfEmpty();
  })();

  await initPromise;
  initialized = true;
}

async function seedIfEmpty() {
  const sampleCount = await prisma.sample.count();
  if (sampleCount === 0) await seedSamples();

  const reagentCount = await prisma.reagent.count();
  if (reagentCount === 0) await seedReagents();

  const userCount = await prisma.user.count();
  if (userCount === 0) await seedUsers();
}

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

async function seedSamples() {
  const rows: {
    sampleId: string;
    test: string;
    department: Department;
    receivedAt: Date;
    completedAt: Date | null;
    status: SampleStatus;
    rejectionReason: string | null;
  }[] = [
    { sampleId: "S-1001", test: "Lipid Panel", department: "Chemistry", receivedAt: new Date(isoAt(0, 8)), completedAt: new Date(isoAt(0, 11)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1002", test: "Fasting Blood Sugar", department: "Chemistry", receivedAt: new Date(isoAt(0, 8)), completedAt: new Date(isoAt(0, 10)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1003", test: "Liver Function Test", department: "Chemistry", receivedAt: new Date(isoAt(0, 9)), completedAt: new Date(isoAt(0, 13)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1004", test: "Complete Blood Count", department: "Hematology", receivedAt: new Date(isoAt(0, 10)), completedAt: new Date(isoAt(0, 12)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1005", test: "Malaria Parasite", department: "Hematology", receivedAt: new Date(isoAt(0, 11)), completedAt: null, status: "Rejected", rejectionReason: "Clotted sample" },
    { sampleId: "S-1006", test: "Serum Electrolytes", department: "Chemistry", receivedAt: new Date(isoAt(1, 7)), completedAt: new Date(isoAt(1, 10)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1007", test: "ESR", department: "Hematology", receivedAt: new Date(isoAt(1, 8)), completedAt: new Date(isoAt(1, 13)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1008", test: "Histopathology Biopsy", department: "Histopathology", receivedAt: new Date(isoAt(1, 9)), completedAt: null, status: "Processing", rejectionReason: null },
    { sampleId: "S-1009", test: "Gram Stain & Culture", department: "Microbiology", receivedAt: new Date(isoAt(1, 12)), completedAt: new Date(isoAt(1, 18)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1010", test: "Creatinine", department: "Chemistry", receivedAt: new Date(isoAt(2, 6)), completedAt: new Date(isoAt(2, 9)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1011", test: "Blood Group & Rh", department: "Hematology", receivedAt: new Date(isoAt(2, 8)), completedAt: new Date(isoAt(2, 9)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1012", test: "Widal Test", department: "Microbiology", receivedAt: new Date(isoAt(2, 10)), completedAt: null, status: "Rejected", rejectionReason: "Hemolyzed sample" },
    { sampleId: "S-1013", test: "Pap Smear", department: "Histopathology", receivedAt: new Date(isoAt(2, 11)), completedAt: null, status: "Processing", rejectionReason: null },
    { sampleId: "S-1014", test: "Urea & Electrolytes", department: "Chemistry", receivedAt: new Date(isoAt(3, 9)), completedAt: new Date(isoAt(3, 13)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1015", test: "Reticulocyte Count", department: "Hematology", receivedAt: new Date(isoAt(3, 10)), completedAt: new Date(isoAt(3, 13)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1016", test: "Tuberculosis Culture", department: "Microbiology", receivedAt: new Date(isoAt(3, 13)), completedAt: null, status: "Processing", rejectionReason: null },
    { sampleId: "S-1017", test: "Coagulation Profile", department: "Hematology", receivedAt: new Date(isoAt(4, 8)), completedAt: new Date(isoAt(4, 10)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1018", test: "Prostate Biopsy", department: "Histopathology", receivedAt: new Date(isoAt(4, 10)), completedAt: null, status: "Rejected", rejectionReason: "Insufficient sample" },
    { sampleId: "S-1019", test: "Total Protein", department: "Chemistry", receivedAt: new Date(isoAt(4, 11)), completedAt: new Date(isoAt(4, 14)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1020", test: "Stool Culture", department: "Microbiology", receivedAt: new Date(isoAt(5, 9)), completedAt: null, status: "Processing", rejectionReason: null },
    { sampleId: "S-1021", test: "Throat Swab Culture", department: "Microbiology", receivedAt: new Date(isoAt(5, 10)), completedAt: new Date(isoAt(5, 17)), status: "Completed", rejectionReason: null },
    { sampleId: "S-1022", test: "Frozen Section", department: "Histopathology", receivedAt: new Date(isoAt(6, 9)), completedAt: new Date(isoAt(6, 11)), status: "Completed", rejectionReason: null },
  ];

  for (const row of rows) {
    await prisma.sample.create({ data: row });
  }
}

async function seedReagents() {
  const rows: {
    reagent: string;
    brand: string;
    quantity: number;
    minStock: number;
    expiryDate: Date;
  }[] = [
    { reagent: "Sodium Chloride 0.9%", brand: "Roche", quantity: 12, minStock: 20, expiryDate: new Date(isoDaysFromNow(120)) },
    { reagent: "CBC Diluent", brand: "Sysmex", quantity: 8, minStock: 10, expiryDate: new Date(isoDaysFromNow(90)) },
    { reagent: "Glucose Reagent", brand: "Beckman", quantity: 40, minStock: 25, expiryDate: new Date(isoDaysFromNow(200)) },
    { reagent: "Hematoxylin Stain", brand: "Thermo Fisher", quantity: 3, minStock: 5, expiryDate: new Date(isoDaysFromNow(160)) },
    { reagent: "Gram Stain Set", brand: "BD", quantity: 15, minStock: 8, expiryDate: new Date(isoDaysFromNow(60)) },
    { reagent: "Creatinine Kit", brand: "Abbott", quantity: 2, minStock: 10, expiryDate: new Date(isoDaysFromNow(45)) },
    { reagent: "Blood Agar Plates", brand: "Oxoid", quantity: 30, minStock: 20, expiryDate: new Date(isoDaysFromNow(10)) },
    { reagent: "Wright's Stain", brand: "Merck", quantity: 18, minStock: 10, expiryDate: new Date(isoDaysFromNow(90)) },
    { reagent: "Electrolyte Calibrator", brand: "Siemens", quantity: 5, minStock: 6, expiryDate: new Date(isoDaysFromNow(25)) },
    { reagent: "EDTA Tubes", brand: "Greiner", quantity: 60, minStock: 50, expiryDate: new Date(isoDaysFromNow(400)) },
  ];

  for (const row of rows) {
    await prisma.reagent.create({ data: row });
  }
}

async function seedUsers() {
  const hashed = await hashPassword("admin123");
  const user = await prisma.user.upsert({
    where: { email: "admin@labflow.local" },
    update: {},
    create: {
      name: "Dr. Ada Okoye",
      email: "admin@labflow.local",
      rank: "Lab Manager",
      role: "admin",
    },
  });
  await prisma.account.upsert({
    where: { providerId_accountId: { providerId: "credential", accountId: user.id } },
    update: { password: hashed },
    create: {
      accountId: user.id,
      providerId: "credential",
      issuer: "local:credential",
      userId: user.id,
      password: hashed,
    },
  });
}

function mapSample(row: Prisma.SampleGetPayload<Prisma.SampleDefaultArgs>): Sample {
  return {
    id: row.id,
    sampleId: row.sampleId,
    test: row.test,
    department: row.department as Department,
    receivedAt: row.receivedAt.toISOString(),
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    status: row.status as SampleStatus,
    rejectionReason: row.rejectionReason,
  };
}

function mapReagent(row: Prisma.ReagentGetPayload<Prisma.ReagentDefaultArgs>): Reagent {
  return {
    id: row.id,
    reagent: row.reagent,
    brand: row.brand,
    quantity: row.quantity,
    minStock: row.minStock,
    expiryDate: row.expiryDate.toISOString().slice(0, 10),
  };
}

function mapUser(row: Prisma.UserGetPayload<Prisma.UserDefaultArgs>): User {
  return {
    id: row.id,
    name: row.name ?? "",
    rank: row.rank ?? "",
    email: row.email,
    passwordHash: "",
    createdAt: row.createdAt.toISOString(),
    role: (row.role as UserRole) ?? "user",
  };
}

/* ------------------------------ Query helpers ------------------------------ */

export async function getSamples(): Promise<Sample[]> {
  await ensureInitialized();
  const rows = await prisma.sample.findMany({ orderBy: { receivedAt: "desc" } });
  return rows.map(mapSample);
}

export async function getReagents(): Promise<Reagent[]> {
  await ensureInitialized();
  const rows = await prisma.reagent.findMany({ orderBy: { reagent: "asc" } });
  return rows.map(mapReagent);
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  await ensureInitialized();
  const row = await prisma.user.findFirst({
    where: { email },
    include: { accounts: { where: { providerId: "credential" } } },
  });
  if (!row) return undefined;
  return mapUser(row);
}

export async function getUserById(id: string): Promise<User | undefined> {
  await ensureInitialized();
  const row = await prisma.user.findUnique({
    where: { id },
    include: { accounts: { where: { providerId: "credential" } } },
  });
  if (!row) return undefined;
  return mapUser(row);
}

export async function createUser(input: {
  name: string;
  rank: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<User> {
  await ensureInitialized();
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      rank: input.rank,
      role: input.role ?? "user",
    },
  });
  await prisma.account.create({
    data: {
      accountId: user.id,
      providerId: "credential",
      issuer: "local:credential",
      userId: user.id,
      password: input.passwordHash,
    },
  });
  const row = await prisma.user.findFirst({
    where: { email: input.email },
    include: { accounts: { where: { providerId: "credential" } } },
  });
  if (!row) throw new Error("Failed to load created user");
  return mapUser(row);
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
  await ensureInitialized();
  const row = await prisma.sample.create({
    data: {
      sampleId: input.sampleId,
      test: input.test,
      department: input.department,
      receivedAt: new Date(input.receivedAt),
      completedAt: input.completedAt ? new Date(input.completedAt) : null,
      status: input.status,
      rejectionReason: input.rejectionReason ?? null,
    },
  });
  return mapSample(row);
}

export async function updateSample(
  id: number,
  patch: Partial<Pick<Sample, "status" | "completedAt" | "rejectionReason">>
): Promise<Sample | undefined> {
  await ensureInitialized();
  const current = await prisma.sample.findUnique({ where: { id } });
  if (!current) return undefined;

  const row = await prisma.sample.update({
    where: { id },
    data: {
      status: patch.status ?? current.status,
      completedAt: patch.completedAt !== undefined ? (patch.completedAt ? new Date(patch.completedAt) : null) : current.completedAt,
      rejectionReason: patch.rejectionReason !== undefined ? patch.rejectionReason : current.rejectionReason,
    },
  });
  return mapSample(row);
}

export async function deleteSample(id: number): Promise<boolean> {
  await ensureInitialized();
  const result = await prisma.sample.delete({ where: { id } });
  return result !== null;
}

export async function createReagent(input: {
  reagent: string;
  brand: string;
  quantity: number;
  minStock: number;
  expiryDate: string;
}): Promise<Reagent> {
  await ensureInitialized();
  const row = await prisma.reagent.create({
    data: {
      reagent: input.reagent,
      brand: input.brand,
      quantity: input.quantity,
      minStock: input.minStock,
      expiryDate: new Date(input.expiryDate),
    },
  });
  return mapReagent(row);
}

export async function deleteReagent(id: number): Promise<boolean> {
  await ensureInitialized();
  const result = await prisma.reagent.delete({ where: { id } });
  return result !== null;
}

export async function updateReagent(
  id: number,
  patch: Partial<Pick<Reagent, "reagent" | "brand" | "quantity" | "minStock" | "expiryDate">>
): Promise<Reagent | undefined> {
  await ensureInitialized();
  const current = await prisma.reagent.findUnique({ where: { id } });
  if (!current) return undefined;

  const row = await prisma.reagent.update({
    where: { id },
    data: {
      reagent: patch.reagent ?? current.reagent,
      brand: patch.brand ?? current.brand,
      quantity: patch.quantity ?? current.quantity,
      minStock: patch.minStock ?? current.minStock,
      expiryDate: patch.expiryDate ? new Date(patch.expiryDate) : current.expiryDate,
    },
  });
  return mapReagent(row);
}

export async function listUsers(): Promise<SafeUser[]> {
  await ensureInitialized();
  const rows = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      name: true,
      rank: true,
      email: true,
      createdAt: true,
      role: true,
    },
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name ?? "",
    rank: r.rank ?? "",
    email: r.email,
    createdAt: r.createdAt.toISOString(),
    role: (r.role as UserRole) ?? "user",
  }));
}

export async function deleteUser(id: string): Promise<boolean> {
  await ensureInitialized();
  const result = await prisma.user.delete({ where: { id } });
  return result !== null;
}

/* Fail-fast initialization on module load */
ensureInitialized().catch((e) => {
  console.error("LabFlow initialization failed:", e);
});
