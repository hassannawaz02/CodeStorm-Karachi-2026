import { neon } from "@neondatabase/serverless";

export type UserRole = "VOLUNTEER" | "DONOR" | "ORGANIZATION" | "BENEFICIARY" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  city: string;
  area: string;
  phone: string;
  createdAt: string;
}

export interface Donation {
  id: string;
  donorId?: string;
  donor: string;
  item: string;
  category: string;
  quantity: number;
  unit: string;
  city: string;
  area: string;
  availableUntil: string;
  notes: string;
  status: "Available" | "Reserved" | "Completed";
  createdAt?: string;
}

export interface Need {
  id: string;
  orgId?: string;
  organization: string;
  item: string;
  category: string;
  quantity: number;
  unit: string;
  city: string;
  area: string;
  urgency: "Urgent" | "High" | "Normal";
  neededBy: string;
  notes: string;
  status: "Open" | "Fulfilled";
  createdAt?: string;
}

export interface Match {
  id: string;
  donationId: string;
  needId: string;
  score: number;
  reason: string;
  status: "Suggested" | "Accepted" | "In Transit" | "Completed" | "Declined";
  createdAt?: string;
}

export function isNeonConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith("postgres"));
}

export function getDb() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl || !dbUrl.startsWith("postgres")) {
    return null;
  }
  return neon(dbUrl);
}

// In-Memory Fallback Store (when DATABASE_URL is not set)
const memoryStore: { users: User[]; donations: Donation[]; needs: Need[]; matches: Match[] } = {
  users: [
    {
      id: "usr_donor_1",
      name: "Ayesha Community Donor",
      email: "donor@aidmatch.org",
      passwordHash: "$2a$10$wT0X1K7Y1j8a3.w.0y1k2.8e4c7d6e5f4g3h2i1j0k9l8m7n6o5p4", // demo password: "password123"
      role: "DONOR" as UserRole,
      city: "Karachi",
      area: "Gulshan-e-Iqbal",
      phone: "+92 300 1234567",
      createdAt: new Date().toISOString(),
    },
    {
      id: "usr_org_1",
      name: "Rahmat Welfare Foundation",
      email: "ngo@aidmatch.org",
      passwordHash: "$2a$10$wT0X1K7Y1j8a3.w.0y1k2.8e4c7d6e5f4g3h2i1j0k9l8m7n6o5p4", // demo password: "password123"
      role: "ORGANIZATION" as UserRole,
      city: "Karachi",
      area: "Gulshan-e-Iqbal",
      phone: "+92 321 9876543",
      createdAt: new Date().toISOString(),
    },
    {
      id: "usr_admin_1",
      name: "AidMatch Admin",
      email: "admin@aidmatch.org",
      passwordHash: "$2a$10$wT0X1K7Y1j8a3.w.0y1k2.8e4c7d6e5f4g3h2i1j0k9l8m7n6o5p4", // demo password: "password123"
      role: "ADMIN" as UserRole,
      city: "Karachi",
      area: "PECHS",
      phone: "+92 333 5551212",
      createdAt: new Date().toISOString(),
    }
  ],
  donations: [
    {
      id: "D-1001",
      donorId: "usr_donor_1",
      donor: "Ayesha Community Donor",
      item: "Ration bags",
      category: "Food",
      quantity: 30,
      unit: "bags",
      city: "Karachi",
      area: "Gulshan-e-Iqbal",
      availableUntil: "2026-12-31",
      notes: "Packed basic grocery items including flour, rice, and cooking oil.",
      status: "Available" as const,
      createdAt: new Date().toISOString(),
    },
    {
      id: "D-1002",
      donorId: "usr_donor_1",
      donor: "Hope Supplies",
      item: "Winter blankets",
      category: "Clothing",
      quantity: 45,
      unit: "blankets",
      city: "Karachi",
      area: "North Nazimabad",
      availableUntil: "2027-01-05",
      notes: "New, heavy warm winter blankets.",
      status: "Available" as const,
      createdAt: new Date().toISOString(),
    },
    {
      id: "D-1003",
      donorId: "usr_donor_1",
      donor: "Community Pharmacy",
      item: "First-aid kits",
      category: "Health",
      quantity: 20,
      unit: "kits",
      city: "Karachi",
      area: "PECHS",
      availableUntil: "2027-01-10",
      notes: "Sealed emergency medical first-aid kits.",
      status: "Available" as const,
      createdAt: new Date().toISOString(),
    }
  ],
  needs: [
    {
      id: "N-2001",
      orgId: "usr_org_1",
      organization: "Rahmat Welfare Foundation",
      item: "Ration bags",
      category: "Food",
      quantity: 50,
      unit: "bags",
      city: "Karachi",
      area: "Gulshan-e-Iqbal",
      urgency: "Urgent" as const,
      neededBy: "2026-12-28",
      notes: "For families registered by field volunteers.",
      status: "Open" as const,
      createdAt: new Date().toISOString(),
    },
    {
      id: "N-2002",
      orgId: "usr_org_1",
      organization: "Umeed Community Center",
      item: "Blankets",
      category: "Clothing",
      quantity: 60,
      unit: "blankets",
      city: "Karachi",
      area: "North Nazimabad",
      urgency: "High" as const,
      neededBy: "2027-01-02",
      notes: "Winter support for elderly residents.",
      status: "Open" as const,
      createdAt: new Date().toISOString(),
    },
    {
      id: "N-2003",
      orgId: "usr_org_1",
      organization: "Sehat Support Network",
      item: "First-aid kits",
      category: "Health",
      quantity: 15,
      unit: "kits",
      city: "Karachi",
      area: "PECHS",
      urgency: "Normal" as const,
      neededBy: "2027-01-08",
      notes: "For community first-aid desks.",
      status: "Open" as const,
      createdAt: new Date().toISOString(),
    }
  ],
  matches: [
    {
      id: "M-3001",
      donationId: "D-1001",
      needId: "N-2001",
      score: 95,
      reason: "Same donation category; same area; 30 bags can help meet the request.",
      status: "Suggested" as const,
      createdAt: new Date().toISOString(),
    }
  ]
};

// Database Initialization helper
export async function initDb() {
  const sql = getDb();
  if (!sql) return { status: "local", message: "Using local memory store (No DATABASE_URL set)" };

  try {
    // Create Users Table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(100) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(50) NOT NULL,
        city VARCHAR(100) NOT NULL,
        area VARCHAR(100) NOT NULL,
        phone VARCHAR(50),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create Donations Table
    await sql`
      CREATE TABLE IF NOT EXISTS donations (
        id VARCHAR(100) PRIMARY KEY,
        donor_id VARCHAR(100) REFERENCES users(id) ON DELETE SET NULL,
        donor VARCHAR(255) NOT NULL,
        item VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        quantity INTEGER NOT NULL,
        unit VARCHAR(50) NOT NULL,
        city VARCHAR(100) NOT NULL,
        area VARCHAR(100) NOT NULL,
        available_until VARCHAR(50) NOT NULL,
        notes TEXT,
        status VARCHAR(50) DEFAULT 'Available',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create Needs Table
    await sql`
      CREATE TABLE IF NOT EXISTS needs (
        id VARCHAR(100) PRIMARY KEY,
        org_id VARCHAR(100) REFERENCES users(id) ON DELETE SET NULL,
        organization VARCHAR(255) NOT NULL,
        item VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        quantity INTEGER NOT NULL,
        unit VARCHAR(50) NOT NULL,
        city VARCHAR(100) NOT NULL,
        area VARCHAR(100) NOT NULL,
        urgency VARCHAR(50) NOT NULL,
        needed_by VARCHAR(50) NOT NULL,
        notes TEXT,
        status VARCHAR(50) DEFAULT 'Open',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create Matches Table
    await sql`
      CREATE TABLE IF NOT EXISTS matches (
        id VARCHAR(100) PRIMARY KEY,
        donation_id VARCHAR(100) REFERENCES donations(id) ON DELETE CASCADE,
        need_id VARCHAR(100) REFERENCES needs(id) ON DELETE CASCADE,
        score INTEGER NOT NULL,
        reason TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'Suggested',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // KhidmatLink Phase 3 tables
    await sql`CREATE TABLE IF NOT EXISTS categories (id VARCHAR(50) PRIMARY KEY, name VARCHAR(100) NOT NULL, description TEXT, parent_category_id VARCHAR(50), created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP)`;
    await sql`CREATE TABLE IF NOT EXISTS volunteer_profiles (id VARCHAR(100) PRIMARY KEY, user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE, skills JSONB DEFAULT '[]', availability JSONB DEFAULT '[]', preferred_categories JSONB DEFAULT '[]', bio TEXT, experience TEXT, created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP)`;
    await sql`CREATE TABLE IF NOT EXISTS organization_profiles (id VARCHAR(100) PRIMARY KEY, user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE, name VARCHAR(255) NOT NULL, description TEXT, contact_info JSONB DEFAULT '{}', verification_status VARCHAR(50) DEFAULT 'pending', verification_documents JSONB DEFAULT '[]', created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP)`;
    await sql`CREATE TABLE IF NOT EXISTS volunteer_opportunities (id VARCHAR(100) PRIMARY KEY, organization_id VARCHAR(100) NOT NULL REFERENCES organization_profiles(id) ON DELETE CASCADE, title VARCHAR(255) NOT NULL, description TEXT, required_skills JSONB DEFAULT '[]', location VARCHAR(255), date VARCHAR(50), required_volunteers INTEGER NOT NULL DEFAULT 1, max_volunteers INTEGER, created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP)`;
    await sql`CREATE TABLE IF NOT EXISTS volunteer_applications (id VARCHAR(100) PRIMARY KEY, volunteer_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE, opportunity_id VARCHAR(100) NOT NULL REFERENCES volunteer_opportunities(id) ON DELETE CASCADE, status VARCHAR(50) DEFAULT 'pending', applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP)`;
    await sql`CREATE TABLE IF NOT EXISTS donation_allocations (id VARCHAR(100) PRIMARY KEY, donation_id VARCHAR(100) NOT NULL REFERENCES donations(id) ON DELETE CASCADE, allocated_to_organization_id VARCHAR(100) NOT NULL REFERENCES organization_profiles(id) ON DELETE CASCADE, quantity INTEGER NOT NULL, status VARCHAR(50) DEFAULT 'suggested', allocated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP)`;
    await sql`CREATE TABLE IF NOT EXISTS beneficiaries (id VARCHAR(100) PRIMARY KEY, organization_id VARCHAR(100) REFERENCES organization_profiles(id) ON DELETE SET NULL, name VARCHAR(255) NOT NULL, contact_info JSONB DEFAULT '{}', location VARCHAR(255), people_count INTEGER NOT NULL DEFAULT 1, assistance_needed VARCHAR(255), urgency VARCHAR(50) DEFAULT 'Normal', consent TEXT DEFAULT 'unknown', registration_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP, status VARCHAR(50) DEFAULT 'pending')`;
    await sql`CREATE TABLE IF NOT EXISTS activity_logs (id VARCHAR(100) PRIMARY KEY, user_id VARCHAR(100), action VARCHAR(255) NOT NULL, target_type VARCHAR(50), target_id VARCHAR(100), details JSONB DEFAULT '{}', ip_address VARCHAR(50), created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP)`;

    return { status: "neon", message: "Neon PostgreSQL database schema initialized successfully (including KhidmatLink tables)." };
  } catch (error: any) {
    console.error("Neon DB Init error:", error);
    return { status: "error", error: error.message };
  }
}

// User Queries
export async function dbGetUserByEmail(email: string): Promise<User | null> {
  const sql = getDb();
  if (!sql) {
    const user = memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    return user ? (user as User) : null;
  }

  try {
    const rows = await sql`SELECT * FROM users WHERE LOWER(email) = LOWER(${email}) LIMIT 1`;
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      id: r.id,
      name: r.name,
      email: r.email,
      passwordHash: r.password_hash,
      role: r.role as UserRole,
      city: r.city,
      area: r.area,
      phone: r.phone,
      createdAt: r.created_at,
    };
  } catch (err) {
    console.error("dbGetUserByEmail error:", err);
    return null;
  }
}

export async function dbCreateUser(user: Omit<User, "createdAt">): Promise<User> {
  const sql = getDb();
  const createdAt = new Date().toISOString();
  const newUser: User = { ...user, createdAt };

  if (!sql) {
    memoryStore.users.push(newUser);
    return newUser;
  }

  await sql`
    INSERT INTO users (id, name, email, password_hash, role, city, area, phone, created_at)
    VALUES (${newUser.id}, ${newUser.name}, ${newUser.email}, ${newUser.passwordHash}, ${newUser.role}, ${newUser.city}, ${newUser.area}, ${newUser.phone || null}, ${createdAt})
  `;
  return newUser;
}

// Donations Queries
export async function dbGetDonations(): Promise<Donation[]> {
  const sql = getDb();
  if (!sql) return memoryStore.donations as Donation[];

  try {
    const rows = await sql`SELECT * FROM donations ORDER BY created_at DESC`;
    return rows.map(r => ({
      id: r.id,
      donorId: r.donor_id,
      donor: r.donor,
      item: r.item,
      category: r.category,
      quantity: r.quantity,
      unit: r.unit,
      city: r.city,
      area: r.area,
      availableUntil: r.available_until,
      notes: r.notes || "",
      status: r.status as Donation["status"],
      createdAt: r.created_at,
    }));
  } catch (err) {
    console.error("dbGetDonations error:", err);
    return memoryStore.donations as Donation[];
  }
}

export async function dbCreateDonation(d: Donation): Promise<Donation> {
  const sql = getDb();
  const createdAt = new Date().toISOString();
  const item: Donation = { ...d, createdAt };

  if (!sql) {
    memoryStore.donations.unshift(item);
    return item;
  }

  await sql`
    INSERT INTO donations (id, donor_id, donor, item, category, quantity, unit, city, area, available_until, notes, status, created_at)
    VALUES (${item.id}, ${item.donorId || null}, ${item.donor}, ${item.item}, ${item.category}, ${item.quantity}, ${item.unit}, ${item.city}, ${item.area}, ${item.availableUntil}, ${item.notes}, ${item.status || "Available"}, ${createdAt})
  `;
  return item;
}

export async function dbDeleteDonation(id: string): Promise<boolean> {
  const sql = getDb();
  if (!sql) {
    const index = memoryStore.donations.findIndex(d => d.id === id);
    if (index !== -1) {
      memoryStore.donations.splice(index, 1);
      return true;
    }
    return false;
  }
  await sql`DELETE FROM donations WHERE id = ${id}`;
  return true;
}

// Needs Queries
export async function dbGetNeeds(): Promise<Need[]> {
  const sql = getDb();
  if (!sql) return memoryStore.needs as Need[];

  try {
    const rows = await sql`SELECT * FROM needs ORDER BY created_at DESC`;
    return rows.map(r => ({
      id: r.id,
      orgId: r.org_id,
      organization: r.organization,
      item: r.item,
      category: r.category,
      quantity: r.quantity,
      unit: r.unit,
      city: r.city,
      area: r.area,
      urgency: r.urgency as Need["urgency"],
      neededBy: r.needed_by,
      notes: r.notes || "",
      status: r.status as Need["status"],
      createdAt: r.created_at,
    }));
  } catch (err) {
    console.error("dbGetNeeds error:", err);
    return memoryStore.needs as Need[];
  }
}

export async function dbCreateNeed(n: Need): Promise<Need> {
  const sql = getDb();
  const createdAt = new Date().toISOString();
  const item: Need = { ...n, createdAt };

  if (!sql) {
    memoryStore.needs.unshift(item);
    return item;
  }

  await sql`
    INSERT INTO needs (id, org_id, organization, item, category, quantity, unit, city, area, urgency, needed_by, notes, status, created_at)
    VALUES (${item.id}, ${item.orgId || null}, ${item.organization}, ${item.item}, ${item.category}, ${item.quantity}, ${item.unit}, ${item.city}, ${item.area}, ${item.urgency}, ${item.neededBy}, ${item.notes}, ${item.status || "Open"}, ${createdAt})
  `;
  return item;
}

export async function dbDeleteNeed(id: string): Promise<boolean> {
  const sql = getDb();
  if (!sql) {
    const index = memoryStore.needs.findIndex(n => n.id === id);
    if (index !== -1) {
      memoryStore.needs.splice(index, 1);
      return true;
    }
    return false;
  }
  await sql`DELETE FROM needs WHERE id = ${id}`;
  return true;
}

// Matches Queries
export async function dbGetMatches(): Promise<Match[]> {
  const sql = getDb();
  if (!sql) return memoryStore.matches as Match[];

  try {
    const rows = await sql`SELECT * FROM matches ORDER BY score DESC, created_at DESC`;
    return rows.map(r => ({
      id: r.id,
      donationId: r.donation_id,
      needId: r.need_id,
      score: r.score,
      reason: r.reason,
      status: r.status as Match["status"],
      createdAt: r.created_at,
    }));
  } catch (err) {
    console.error("dbGetMatches error:", err);
    return memoryStore.matches as Match[];
  }
}

export async function dbSaveMatches(matches: Match[]): Promise<Match[]> {
  const sql = getDb();
  if (!sql) {
    memoryStore.matches = matches;
    return matches;
  }

  for (const m of matches) {
    await sql`
      INSERT INTO matches (id, donation_id, need_id, score, reason, status, created_at)
      VALUES (${m.id}, ${m.donationId}, ${m.needId}, ${m.score}, ${m.reason}, ${m.status}, ${new Date().toISOString()})
      ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, score = EXCLUDED.score, reason = EXCLUDED.reason
    `;
  }
  return matches;
}

export async function dbUpdateMatchStatus(id: string, status: Match["status"]): Promise<boolean> {
  const sql = getDb();
  if (!sql) {
    const m = memoryStore.matches.find(x => x.id === id);
    if (m) {
      m.status = status;
      return true;
    }
    return false;
  }

  await sql`UPDATE matches SET status = ${status} WHERE id = ${id}`;
  return true;
}

// ===== Phase 3: New Tables for KhidmatLink =====

// Volunteer Profiles
export async function dbGetVolunteerProfiles(): Promise<any[]> {
  const sql = getDb();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM volunteer_profiles`;
    return rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      skills: r.skills || [],
      availability: r.availability || [],
      preferredCategories: r.preferred_categories || [],
      bio: r.bio || "",
      experience: r.experience || "",
      createdAt: r.created_at,
    }));
  } catch (err) {
    console.error("dbGetVolunteerProfiles error:", err);
    return [];
  }
}

export async function dbCreateVolunteerProfile(userId: string, data: { skills?: string[]; availability?: string[]; preferredCategories?: string[]; bio?: string; experience?: string }): Promise<any> {
  const sql = getDb();
  if (!sql) {
    return { id: `vp_${Date.now()}`, ...data, createdAt: new Date().toISOString() };
  }
  const id = `vp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await sql`
    INSERT INTO volunteer_profiles (id, user_id, skills, availability, preferred_categories, bio, experience)
    VALUES (${id}, ${userId}, ${JSON.stringify(data.skills || [])}, ${JSON.stringify(data.availability || [])}, ${JSON.stringify(data.preferredCategories || [])}, ${data.bio || null}, ${data.experience || null})
  `;
  return { id, ...data };
}

// Organization Profiles
export async function dbGetOrganizationProfiles(): Promise<any[]> {
  const sql = getDb();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM organization_profiles`;
    return rows.map(r => ({
      id: r.id,
      userId: r.user_id,
      name: r.name,
      description: r.description || "",
      contactInfo: r.contact_info || {},
      verificationStatus: r.verification_status || "pending",
      verificationDocuments: r.verification_documents || [],
      createdAt: r.created_at,
    }));
  } catch (err) {
    console.error("dbGetOrganizationProfiles error:", err);
    return [];
  }
}

export async function dbCreateOrganizationProfile(userId: string, data: { name: string; description?: string; contactInfo?: object }): Promise<any> {
  const sql = getDb();
  if (!sql) {
    return { id: `op_${Date.now()}`, ...data, createdAt: new Date().toISOString() };
  }
  const id = `op_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await sql`
    INSERT INTO organization_profiles (id, user_id, name, description, contact_info)
    VALUES (${id}, ${userId}, ${data.name}, ${data.description || null}, ${JSON.stringify(data.contactInfo || {})})
  `;
  return { id, ...data };
}

// Volunteer Opportunities
export async function dbGetVolunteerOpportunities(): Promise<any[]> {
  const sql = getDb();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM volunteer_opportunities`;
    return rows.map(r => ({
      id: r.id,
      organizationId: r.organization_id,
      title: r.title,
      description: r.description || "",
      requiredSkills: r.required_skills || [],
      location: r.location || "",
      date: r.date || "",
      requiredVolunteers: r.required_volunteers,
      maxVolunteers: r.max_volunteers || null,
      createdAt: r.created_at,
    }));
  } catch (err) {
    console.error("dbGetVolunteerOpportunities error:", err);
    return [];
  }
}

export async function dbCreateVolunteerOpportunity(organizationId: string, data: { title: string; description?: string; requiredSkills?: string[]; location?: string; date?: string; requiredVolunteers: number; maxVolunteers?: number }): Promise<any> {
  const sql = getDb();
  if (!sql) {
    return { id: `vo_${Date.now()}`, ...data, createdAt: new Date().toISOString() };
  }
  const id = `vo_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await sql`
    INSERT INTO volunteer_opportunities (id, organization_id, title, description, required_skills, location, date, required_volunteers, max_volunteers)
    VALUES (${id}, ${organizationId}, ${data.title}, ${data.description || null}, ${JSON.stringify(data.requiredSkills || [])}, ${data.location || null}, ${data.date || null}, ${data.requiredVolunteers}, ${data.maxVolunteers || null})
  `;
  return { id, ...data };
}

// Volunteer Applications
export async function dbGetVolunteerApplications(): Promise<any[]> {
  const sql = getDb();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM volunteer_applications`;
    return rows.map(r => ({
      id: r.id,
      volunteerId: r.volunteer_id,
      opportunityId: r.opportunity_id,
      status: r.status || "pending",
      appliedAt: r.applied_at,
    }));
  } catch (err) {
    console.error("dbGetVolunteerApplications error:", err);
    return [];
  }
}

export async function dbCreateVolunteerApplication(volunteerId: string, opportunityId: string): Promise<any> {
  const sql = getDb();
  if (!sql) {
    return { id: `va_${Date.now()}`, volunteerId, opportunityId, status: "pending", appliedAt: new Date().toISOString() };
  }
  const id = `va_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await sql`
    INSERT INTO volunteer_applications (id, volunteer_id, opportunity_id, status)
    VALUES (${id}, ${volunteerId}, ${opportunityId}, 'pending')
  `;
  return { id, volunteerId, opportunityId, status: "pending" };
}

// Donation Allocations
export async function dbGetDonationAllocations(): Promise<any[]> {
  const sql = getDb();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM donation_allocations`;
    return rows.map(r => ({
      id: r.id,
      donationId: r.donation_id,
      allocatedToOrganizationId: r.allocated_to_organization_id,
      quantity: r.quantity,
      status: r.status || "suggested",
      allocatedAt: r.allocated_at,
    }));
  } catch (err) {
    console.error("dbGetDonationAllocations error:", err);
    return [];
  }
}

export async function dbCreateDonationAllocation(donationId: string, allocatedToOrganizationId: string, quantity: number): Promise<any> {
  const sql = getDb();
  if (!sql) {
    return { id: `da_${Date.now()}`, donationId, allocatedToOrganizationId, quantity, status: "suggested" };
  }
  const id = `da_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await sql`
    INSERT INTO donation_allocations (id, donation_id, allocated_to_organization_id, quantity, status)
    VALUES (${id}, ${donationId}, ${allocatedToOrganizationId}, ${quantity}, 'suggested')
  `;
  return { id, donationId, allocatedToOrganizationId, quantity, status: "suggested" };
}

// Beneficiaries
export async function dbGetBeneficiaries(): Promise<any[]> {
  const sql = getDb();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM beneficiaries`;
    return rows.map(r => ({
      id: r.id,
      organizationId: r.organization_id,
      name: r.name,
      contactInfo: r.contact_info || {},
      location: r.location || "",
      peopleCount: r.people_count,
      assistanceNeeded: r.assistance_needed || "",
      urgency: r.urgency || "Normal",
      consent: r.consent || "unknown",
      status: r.status || "pending",
      registrationDate: r.registration_date,
    }));
  } catch (err) {
    console.error("dbGetBeneficiaries error:", err);
    return [];
  }
}

export async function dbCreateBeneficiary(data: { name: string; location?: string; peopleCount?: number; assistanceNeeded?: string; urgency?: string; consent?: string }): Promise<any> {
  const sql = getDb();
  if (!sql) {
    return { id: `ben_${Date.now()}`, ...data, status: "pending" };
  }
  const id = `ben_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await sql`
    INSERT INTO beneficiaries (id, name, location, people_count, assistance_needed, urgency, consent, status)
    VALUES (${id}, ${data.name}, ${data.location || null}, ${data.peopleCount || 1}, ${data.assistanceNeeded || null}, ${data.urgency || 'Normal'}, ${data.consent || 'unknown'}, 'pending')
  `;
  return { id, ...data, status: "pending" };
}

// Categories
export async function dbGetCategories(): Promise<any[]> {
  const sql = getDb();
  if (!sql) return [];
  try {
    const rows = await sql`SELECT * FROM categories`;
    return rows.map(r => ({ id: r.id, name: r.name, description: r.description || "", parentCategoryId: r.parent_category_id || null }));
  } catch (err) {
    console.error("dbGetCategories error:", err);
    return [];
  }
}

export async function dbCreateCategory(name: string, description?: string): Promise<any> {
  const sql = getDb();
  if (!sql) {
    return { id: name.toLowerCase().replace(/\s+/g, "-"), name, description: description || "" };
  }
  const id = name.toLowerCase().replace(/\s+/g, "-");
  await sql`INSERT INTO categories (id, name, description) VALUES (${id}, ${name}, ${description || null})`;
  return { id, name, description: description || "" };
}

// Activity Logs
export async function dbAddActivityLog(userId: string | null, action: string, targetType?: string, targetId?: string, details?: any): Promise<void> {
  const sql = getDb();
  if (!sql) return;
  await sql`
    INSERT INTO activity_logs (id, user_id, action, target_type, target_id, details)
    VALUES (${`log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`}, ${userId}, ${action}, ${targetType || null}, ${targetId || null}, ${JSON.stringify(details || {})})
  `;
}
