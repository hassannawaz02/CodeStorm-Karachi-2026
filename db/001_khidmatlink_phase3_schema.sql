-- KhidmatLink Phase 3: Database Schema Extensions
-- Adds new tables for volunteer, organization, beneficiary, and admin functionality

-- 1. Categories table
CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  parent_category_id VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Volunteer profiles table
CREATE TABLE IF NOT EXISTS volunteer_profiles (
  id VARCHAR(100) PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skills TEXT[] DEFAULT '{}',
  availability TEXT DEFAULT '[]',
  preferred_categories VARCHAR(50)[],
  bio TEXT,
  experience TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Organization profiles table
CREATE TABLE IF NOT EXISTS organization_profiles (
  id VARCHAR(100) PRIMARY KEY,
  user_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  contact_info JSONB DEFAULT '{}',
  verification_status VARCHAR(50) DEFAULT 'pending',
  verification_documents JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Volunteer opportunities table
CREATE TABLE IF NOT EXISTS volunteer_opportunities (
  id VARCHAR(100) PRIMARY KEY,
  organization_id VARCHAR(100) NOT NULL REFERENCES organization_profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  required_skills VARCHAR(100)[],
  location VARCHAR(255),
  date VARCHAR(50),
  required_volunteers INTEGER NOT NULL DEFAULT 1,
  max_volunteers INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Volunteer applications table
CREATE TABLE IF NOT EXISTS volunteer_applications (
  id VARCHAR(100) PRIMARY KEY,
  volunteer_id VARCHAR(100) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id VARCHAR(100) NOT NULL REFERENCES volunteer_opportunities(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending',
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Donation allocations table
CREATE TABLE IF NOT EXISTS donation_allocations (
  id VARCHAR(100) PRIMARY KEY,
  donation_id VARCHAR(100) NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  allocated_to_organization_id VARCHAR(100) NOT NULL REFERENCES organization_profiles(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  status VARCHAR(50) DEFAULT 'suggested',
  allocated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Beneficiaries table (privacy-protected)
CREATE TABLE IF NOT EXISTS beneficiaries (
  id VARCHAR(100) PRIMARY KEY,
  organization_id VARCHAR(100) REFERENCES organization_profiles(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  contact_info JSONB DEFAULT '{}',
  location VARCHAR(255),
  people_count INTEGER NOT NULL DEFAULT 1,
  assistance_needed VARCHAR(255),
  urgency VARCHAR(50) DEFAULT 'Normal',
  consent TEXT DEFAULT 'unknown',
  registration_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) DEFAULT 'pending'
);

-- 8. Activity logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id VARCHAR(100) PRIMARY KEY,
  user_id VARCHAR(100),
  action VARCHAR(255) NOT NULL,
  target_type VARCHAR(50),
  target_id VARCHAR(100),
  details JSONB DEFAULT '{}',
  ip_address VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_volunteer_profiles_user_id ON volunteer_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_organization_profiles_user_id ON organization_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_volunteer_opportunities_organization_id ON volunteer_opportunities(organization_id);
CREATE INDEX IF NOT EXISTS idx_volunteer_applications_volunteer_id ON volunteer_applications(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_donation_allocations_donation_id ON donation_allocations(donation_id);
CREATE INDEX IF NOT EXISTS idx_beneficiaries_organization_id ON beneficiaries(organization_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);
