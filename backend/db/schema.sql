-- =====================================================
-- BƯỚC 4: Dán toàn bộ file này vào Supabase SQL Editor
-- Supabase Dashboard > SQL Editor > New query > Run
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'dietitian')),
  full_name VARCHAR(200),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS patients (
  id SERIAL PRIMARY KEY,
  patient_code VARCHAR(50) UNIQUE NOT NULL,
  patient_name VARCHAR(200) NOT NULL,
  department VARCHAR(200),
  height NUMERIC(5,2),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nutrition_records (
  id SERIAL PRIMARY KEY,
  patient_code VARCHAR(50) NOT NULL REFERENCES patients(patient_code) ON DELETE CASCADE,
  weight NUMERIC(6,2) NOT NULL,
  nutrition_route VARCHAR(10) NOT NULL CHECK (nutrition_route IN ('ONS', 'TF', 'PN')),
  intake NUMERIC(8,2) NOT NULL,
  visit_number INTEGER NOT NULL DEFAULT 1,
  evaluation_result VARCHAR(50),
  date_created TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_nutrition_records_patient_code ON nutrition_records(patient_code);
CREATE INDEX IF NOT EXISTS idx_nutrition_records_date ON nutrition_records(date_created);

-- Tài khoản mặc định: admin / admin123
INSERT INTO users (username, password_hash, role, full_name)
VALUES ('admin', '$2b$10$u5gLQHHAHm0mFoZzMGvUQumzERgeZP32KNLIJQzYVAtgekkz.hnL6', 'admin', 'Quản Trị Viên')
ON CONFLICT DO NOTHING;

-- Tài khoản mặc định: dietitian / dietitian123
INSERT INTO users (username, password_hash, role, full_name)
VALUES ('dietitian', '$2b$10$78XrxSnIc/pi6iDthcjZCOAwkd/lgqZtTN.WUDMOWAtSgJuHpUf6K', 'dietitian', 'Chuyên Viên Dinh Dưỡng')
ON CONFLICT DO NOTHING;
