import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import bcrypt from 'bcryptjs';
import { config } from './config';
import fs from 'fs';
import path from 'path';

// Ensure uploads dir exists
if (!fs.existsSync(config.uploadsDir)) {
  fs.mkdirSync(config.uploadsDir, { recursive: true });
}

let rawDb: SqlJsDatabase;

function saveDb() {
  if (rawDb && config.dbPath) {
    try {
      const data = rawDb.export();
      const buffer = Buffer.from(data);
      fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
      fs.writeFileSync(config.dbPath, buffer);
    } catch (e) {
      console.error('[DB Save Error]', e);
    }
  }
}

class DBWrapper {
  exec(sql: string) {
    rawDb.exec(sql);
    saveDb();
  }

  pragma(_str: string) {
    // pragma no-op for sql.js
  }

  prepare(sql: string) {
    return {
      get: (...params: unknown[]) => {
        const flatParams = params.flat();
        const stmt = rawDb.prepare(sql);
        try {
          if (flatParams.length > 0) {
            stmt.bind(flatParams as any);
          }
          if (stmt.step()) {
            return stmt.getAsObject();
          }
          return undefined;
        } finally {
          stmt.free();
        }
      },
      all: (...params: unknown[]) => {
        const flatParams = params.flat();
        const stmt = rawDb.prepare(sql);
        try {
          if (flatParams.length > 0) {
            stmt.bind(flatParams as any);
          }
          const results: any[] = [];
          while (stmt.step()) {
            results.push(stmt.getAsObject());
          }
          return results;
        } finally {
          stmt.free();
        }
      },
      run: (...params: unknown[]) => {
        const flatParams = params.flat();
        const stmt = rawDb.prepare(sql);
        try {
          if (flatParams.length > 0) {
            stmt.run(flatParams as any);
          } else {
            stmt.run();
          }
          const lastIdResult = rawDb.exec('SELECT last_insert_rowid() as id');
          const lastInsertRowid = (lastIdResult[0]?.values[0]?.[0] as number) ?? 0;
          const changesResult = rawDb.exec('SELECT changes() as cnt');
          const changes = (changesResult[0]?.values[0]?.[0] as number) ?? 0;
          saveDb();
          return { lastInsertRowid, changes };
        } finally {
          stmt.free();
        }
      },
    };
  }
}

export const db = new DBWrapper();

// ─── INITIALIZATION ─────────────────────────────────────────────────────────

export async function initDb(): Promise<void> {
  const SQL = await initSqlJs();

  if (fs.existsSync(config.dbPath)) {
    const filebuffer = fs.readFileSync(config.dbPath);
    rawDb = new SQL.Database(filebuffer);
  } else {
    rawDb = new SQL.Database();
  }

  // Create Schema
  rawDb.exec(`
    CREATE TABLE IF NOT EXISTS organizations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      address TEXT,
      country TEXT DEFAULT 'India',
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      address TEXT,
      city TEXT,
      country TEXT DEFAULT 'India',
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      head TEXT,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      type TEXT DEFAULT 'Storage',
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      permissions TEXT DEFAULT '[]',
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      department_id INTEGER REFERENCES departments(id),
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      role_id INTEGER REFERENCES roles(id),
      roles TEXT DEFAULT '[]',
      employee_id TEXT,
      phone TEXT,
      status TEXT DEFAULT 'Active',
      last_login TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      material_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      type TEXT DEFAULT 'Raw Material',
      uom TEXT DEFAULT 'Kg',
      specification TEXT,
      supplier TEXT,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      asset_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      type TEXT DEFAULT 'Equipment',
      manufacturer TEXT,
      model TEXT,
      serial_number TEXT,
      location_id INTEGER REFERENCES locations(id),
      calibration_due TEXT,
      maintenance_due TEXT,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS processes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      process_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      owner_id INTEGER REFERENCES users(id),
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS deviations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      deviation_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      severity TEXT DEFAULT 'Medium',
      status TEXT DEFAULT 'Open',
      reported_by_id INTEGER REFERENCES users(id),
      reported_by_name TEXT,
      assigned_to_id INTEGER REFERENCES users(id),
      assigned_to_name TEXT,
      due_date TEXT,
      closed_date TEXT,
      root_cause TEXT,
      impact TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS capas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      capa_number TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      root_cause TEXT,
      corrective_action TEXT,
      preventive_action TEXT,
      source TEXT DEFAULT 'Deviation',
      source_ref TEXT,
      status TEXT DEFAULT 'Open',
      priority TEXT DEFAULT 'Medium',
      assigned_to_id INTEGER REFERENCES users(id),
      assigned_to_name TEXT,
      due_date TEXT,
      completed_date TEXT,
      effectiveness_check TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      audit_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      type TEXT DEFAULT 'Internal',
      scope TEXT,
      lead_auditor_id INTEGER REFERENCES users(id),
      lead_auditor_name TEXT,
      department_id INTEGER REFERENCES departments(id),
      scheduled_date TEXT,
      actual_date TEXT,
      status TEXT DEFAULT 'Planned',
      findings TEXT,
      observations TEXT,
      recommendations TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      complaint_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      complainant_name TEXT,
      complainant_email TEXT,
      product TEXT,
      batch_number TEXT,
      severity TEXT DEFAULT 'Medium',
      status TEXT DEFAULT 'Open',
      assigned_to_id INTEGER REFERENCES users(id),
      assigned_to_name TEXT,
      resolution TEXT,
      due_date TEXT,
      closed_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS changes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      change_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT DEFAULT 'Minor',
      reason TEXT,
      impact_assessment TEXT,
      status TEXT DEFAULT 'Draft',
      requested_by_id INTEGER REFERENCES users(id),
      requested_by_name TEXT,
      approved_by_id INTEGER REFERENCES users(id),
      approved_by_name TEXT,
      implementation_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS risks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      risk_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT DEFAULT 'Operational',
      likelihood INTEGER DEFAULT 3,
      impact INTEGER DEFAULT 3,
      risk_score INTEGER DEFAULT 9,
      risk_level TEXT DEFAULT 'Medium',
      mitigation TEXT,
      status TEXT DEFAULT 'Open',
      owner_id INTEGER REFERENCES users(id),
      review_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS risk_assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      assessment_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      scope TEXT,
      assessment_date TEXT,
      next_review TEXT,
      status TEXT DEFAULT 'Draft',
      owner_id INTEGER REFERENCES users(id),
      findings TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      sop_number TEXT NOT NULL,
      version TEXT NOT NULL DEFAULT '1.0',
      title TEXT NOT NULL,
      description TEXT,
      department_id INTEGER REFERENCES departments(id),
      category TEXT DEFAULT 'General',
      effective_date TEXT,
      review_date TEXT,
      status TEXT DEFAULT 'Draft',
      author_id INTEGER REFERENCES users(id),
      approved_by_id INTEGER REFERENCES users(id),
      content TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(sop_number, version)
    );

    CREATE TABLE IF NOT EXISTS sop_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sop_id INTEGER REFERENCES sops(id),
      sop_number TEXT NOT NULL,
      version TEXT NOT NULL,
      title TEXT NOT NULL,
      changed_by_id INTEGER REFERENCES users(id),
      change_summary TEXT,
      archived_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS controlled_copies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      sop_id INTEGER REFERENCES sops(id),
      copy_number TEXT UNIQUE NOT NULL,
      holder_name TEXT,
      holder_department_id INTEGER REFERENCES departments(id),
      location TEXT,
      issued_date TEXT,
      expiry_date TEXT,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS trainings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      training_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT DEFAULT 'On-the-Job',
      department_id INTEGER REFERENCES departments(id),
      scheduled_date TEXT,
      duration_hours REAL,
      trainer TEXT,
      status TEXT DEFAULT 'Planned',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS training_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      training_id INTEGER REFERENCES trainings(id),
      user_id INTEGER REFERENCES users(id),
      user_name TEXT,
      completion_date TEXT,
      score REAL,
      result TEXT DEFAULT 'Pass',
      remarks TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      training_id INTEGER REFERENCES trainings(id),
      title TEXT NOT NULL,
      questions TEXT DEFAULT '[]',
      pass_score REAL DEFAULT 70.0,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      course_code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      duration_hours REAL,
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS curricula (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      curriculum_code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      target_role TEXT,
      courses TEXT DEFAULT '[]',
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bmr_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      template_code TEXT UNIQUE NOT NULL,
      product_name TEXT NOT NULL,
      product_code TEXT,
      version TEXT NOT NULL DEFAULT '1.0',
      batch_size TEXT,
      uom TEXT DEFAULT 'Kg',
      sections TEXT DEFAULT '[]',
      status TEXT DEFAULT 'Draft',
      created_by_id INTEGER REFERENCES users(id),
      approved_by_id INTEGER REFERENCES users(id),
      effective_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bmr_execution (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      template_id INTEGER REFERENCES bmr_templates(id),
      batch_number TEXT UNIQUE NOT NULL,
      product_name TEXT,
      manufacturing_date TEXT,
      expiry_date TEXT,
      status TEXT DEFAULT 'In Progress',
      executed_by_id INTEGER REFERENCES users(id),
      data TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bpr_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      template_code TEXT UNIQUE NOT NULL,
      product_name TEXT NOT NULL,
      version TEXT NOT NULL DEFAULT '1.0',
      sections TEXT DEFAULT '[]',
      status TEXT DEFAULT 'Draft',
      created_by_id INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS mbr (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      mbr_number TEXT UNIQUE NOT NULL,
      period TEXT NOT NULL,
      review_date TEXT,
      chairperson_id INTEGER REFERENCES users(id),
      attendees TEXT DEFAULT '[]',
      agenda TEXT DEFAULT '[]',
      minutes TEXT,
      action_items TEXT DEFAULT '[]',
      status TEXT DEFAULT 'Draft',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS quality_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      event_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT DEFAULT 'Observation',
      severity TEXT DEFAULT 'Low',
      reported_by_id INTEGER REFERENCES users(id),
      status TEXT DEFAULT 'Open',
      investigation TEXT,
      resolution TEXT,
      due_date TEXT,
      closed_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS maintenance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      maintenance_number TEXT UNIQUE NOT NULL,
      asset_id INTEGER REFERENCES assets(id),
      type TEXT DEFAULT 'Preventive',
      title TEXT NOT NULL,
      description TEXT,
      scheduled_date TEXT,
      completed_date TEXT,
      performed_by TEXT,
      status TEXT DEFAULT 'Scheduled',
      findings TEXT,
      parts_replaced TEXT,
      cost REAL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS incidents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      incident_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT DEFAULT 'Near Miss',
      severity TEXT DEFAULT 'Low',
      incident_date TEXT,
      location TEXT,
      reported_by_id INTEGER REFERENCES users(id),
      investigation TEXT,
      root_cause TEXT,
      corrective_actions TEXT,
      status TEXT DEFAULT 'Open',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS oos_oot (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      site_id INTEGER REFERENCES sites(id),
      oos_number TEXT UNIQUE NOT NULL,
      type TEXT DEFAULT 'OOS',
      material_id INTEGER REFERENCES materials(id),
      material_name TEXT,
      batch_number TEXT,
      test_parameter TEXT,
      specification TEXT,
      actual_result TEXT,
      investigation TEXT,
      root_cause TEXT,
      disposition TEXT,
      status TEXT DEFAULT 'Open',
      reported_by_id INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS approval_chains (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      name TEXT NOT NULL,
      module TEXT NOT NULL,
      steps TEXT DEFAULT '[]',
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS email_sms_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_id INTEGER REFERENCES organizations(id),
      name TEXT NOT NULL,
      type TEXT DEFAULT 'Email',
      event TEXT,
      subject TEXT,
      body TEXT,
      recipients TEXT DEFAULT '[]',
      status TEXT DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_trail (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      user_email TEXT,
      action TEXT NOT NULL,
      module TEXT NOT NULL,
      record_id TEXT,
      changes TEXT,
      ip_address TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS e_signatures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id),
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      record_type TEXT NOT NULL,
      record_id TEXT NOT NULL,
      action TEXT NOT NULL,
      reason TEXT NOT NULL,
      hash_checksum TEXT NOT NULL,
      ip_address TEXT,
      signed_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS telemetry_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asset_id TEXT NOT NULL,
      asset_name TEXT NOT NULL,
      parameter TEXT NOT NULL,
      value REAL NOT NULL,
      uom TEXT NOT NULL,
      status TEXT DEFAULT 'Normal',
      is_breach INTEGER DEFAULT 0,
      timestamp TEXT DEFAULT (datetime('now'))
    );
  `);

  // Seed initial data if empty
  seed();
  saveDb();
  console.log('[DB] SQLite database initialized and saved.');
}

// ─── SEED FUNCTION ──────────────────────────────────────────────────────────

function seedIfEmpty(tableName: string, seedFn: () => void) {
  const res = db.prepare(`SELECT COUNT(*) as cnt FROM ${tableName}`).get() as { cnt: number };
  if (!res || res.cnt === 0) {
    seedFn();
  }
}

function seed() {
  seedIfEmpty('organizations', () => {
    db.prepare(`INSERT INTO organizations (name, code, address, country) VALUES (?,?,?,?)`).run('PharmaCorp India Pvt Ltd', 'PCI-001', '123 Industrial Area, Pune, Maharashtra', 'India');
    db.prepare(`INSERT INTO organizations (name, code, address, country) VALUES (?,?,?,?)`).run('BioSynth Labs', 'BSL-001', '45 Science Park, Hyderabad, Telangana', 'India');
  });

  seedIfEmpty('sites', () => {
    db.prepare(`INSERT INTO sites (organization_id, name, code, address, city) VALUES (?,?,?,?,?)`).run(1, 'Pune Manufacturing Plant', 'PMP-01', 'Plot 12, MIDC, Pune', 'Pune');
    db.prepare(`INSERT INTO sites (organization_id, name, code, address, city) VALUES (?,?,?,?,?)`).run(1, 'Mumbai Packaging Unit', 'MPU-02', 'Unit 5, BKC, Mumbai', 'Mumbai');
    db.prepare(`INSERT INTO sites (organization_id, name, code, address, city) VALUES (?,?,?,?,?)`).run(2, 'Hyderabad R&D Centre', 'HRC-01', 'Phase 2, Genome Valley, Hyderabad', 'Hyderabad');
  });

  seedIfEmpty('departments', () => {
    const depts = [
      [1, 1, 'Quality Assurance', 'QA-001', 'Dr. Priya Sharma'],
      [1, 1, 'Quality Control', 'QC-001', 'Mr. Ramesh Iyer'],
      [1, 1, 'Production', 'PRD-001', 'Ms. Anita Desai'],
      [1, 1, 'Regulatory Affairs', 'RA-001', 'Dr. Sunita Kapoor'],
      [1, 1, 'Warehouse', 'WH-001', 'Mr. Vijay Kumar'],
      [1, 2, 'Packaging', 'PKG-001', 'Ms. Rekha Menon'],
      [2, 3, 'Research & Development', 'RD-001', 'Dr. Arun Nair'],
    ];
    depts.forEach(d => db.prepare(`INSERT INTO departments (organization_id, site_id, name, code, head) VALUES (?,?,?,?,?)`).run(...d));
  });

  seedIfEmpty('locations', () => {
    const locs = [
      [1, 1, 'Raw Material Store', 'RMS-01', 'Storage'],
      [1, 1, 'Finished Goods Store', 'FGS-01', 'Storage'],
      [1, 1, 'Quarantine Area', 'QA-AREA-01', 'Quarantine'],
      [1, 1, 'Production Floor A', 'PFA-01', 'Production'],
      [1, 1, 'QC Laboratory', 'QCL-01', 'Laboratory'],
      [1, 2, 'Packaging Line 1', 'PL-01', 'Production'],
    ];
    locs.forEach(l => db.prepare(`INSERT INTO locations (organization_id, site_id, name, code, type) VALUES (?,?,?,?,?)`).run(...l));
  });

  seedIfEmpty('roles', () => {
    const roles = [
      ['Administrator', 'Full system access', '["all"]'],
      ['Manager', 'Department-level access', '["read","write","approve"]'],
      ['Author', 'Create and edit records', '["read","write"]'],
      ['Reviewer', 'Review and comment on records', '["read","comment"]'],
      ['Viewer', 'Read-only access', '["read"]'],
    ];
    roles.forEach(r => db.prepare(`INSERT INTO roles (name, description, permissions) VALUES (?,?,?)`).run(...r));
  });

  seedIfEmpty('users', () => {
    const hash = bcrypt.hashSync('Admin@123', 10);
    const users = [
      [1, 1, 1, 'admin@qms.com', hash, 'System', 'Admin', 1, '["Administrator"]', 'EMP-001'],
      [1, 1, 1, 'qa.manager@qms.com', bcrypt.hashSync('Manager@123', 10), 'Priya', 'Sharma', 2, '["Manager"]', 'EMP-002'],
      [1, 1, 2, 'qc.analyst@qms.com', bcrypt.hashSync('Analyst@123', 10), 'Ramesh', 'Iyer', 3, '["Author"]', 'EMP-003'],
      [1, 1, 3, 'production.head@qms.com', bcrypt.hashSync('Manager@123', 10), 'Anita', 'Desai', 2, '["Manager"]', 'EMP-004'],
      [1, 1, 4, 'ra.specialist@qms.com', bcrypt.hashSync('Specialist@123', 10), 'Sunita', 'Kapoor', 3, '["Author","Reviewer"]', 'EMP-005'],
    ];
    users.forEach(u => db.prepare(`INSERT INTO users (organization_id, site_id, department_id, email, password_hash, first_name, last_name, role_id, roles, employee_id) VALUES (?,?,?,?,?,?,?,?,?,?)`).run(...u));
  });

  seedIfEmpty('materials', () => {
    const mats = [
      [1, 1, 'MAT-001', 'Paracetamol API', 'Active Pharmaceutical Ingredient', 'Kg'],
      [1, 1, 'MAT-002', 'Microcrystalline Cellulose', 'Excipient', 'Kg'],
      [1, 1, 'MAT-003', 'Magnesium Stearate', 'Excipient', 'Kg'],
      [1, 1, 'MAT-004', 'Hydroxypropyl Methylcellulose', 'Excipient', 'Kg'],
      [1, 1, 'MAT-005', 'Distilled Water', 'Solvent', 'Litre'],
      [1, 2, 'MAT-006', 'Primary Packaging (Blister)', 'Packaging', 'Units'],
    ];
    mats.forEach(m => db.prepare(`INSERT INTO materials (organization_id, site_id, material_code, name, type, uom) VALUES (?,?,?,?,?,?)`).run(...m));
  });

  seedIfEmpty('assets', () => {
    const assets = [
      [1, 1, 'AST-001', 'Tablet Compression Machine', 'Equipment', 'Fette', 'P3100', 'SN-TC-001', 1],
      [1, 1, 'AST-002', 'HPLC System', 'Instrument', 'Agilent', '1260 Infinity', 'SN-HPLC-001', 5],
      [1, 1, 'AST-003', 'Fluid Bed Dryer', 'Equipment', 'Glatt', 'GPCG-5', 'SN-FBD-001', 4],
      [1, 1, 'AST-004', 'Balance (Analytical)', 'Instrument', 'Mettler Toledo', 'XPE205', 'SN-BAL-001', 5],
      [1, 2, 'AST-005', 'Blister Packaging Machine', 'Equipment', 'Uhlmann', 'UPS 4', 'SN-BPM-001', 6],
    ];
    assets.forEach(a => db.prepare(`INSERT INTO assets (organization_id, site_id, asset_code, name, type, manufacturer, model, serial_number, location_id) VALUES (?,?,?,?,?,?,?,?,?)`).run(...a));
  });

  seedIfEmpty('deviations', () => {
    const devs = [
      [1, 1, 'DEV-2026-001', 'Temperature Excursion in Cold Store', 'Cold storage temperature exceeded 2-8°C range by 2°C for 3 hours', 'High', 'Open', 2, 'Priya Sharma', 3, 'Ramesh Iyer'],
      [1, 1, 'DEV-2026-002', 'Tablet Weight Out of Specification', 'Batch B-2026-012 tablets showed weight deviation of ±3.2% against spec ±2.5%', 'Critical', 'In Progress', 3, 'Ramesh Iyer', 4, 'Anita Desai'],
      [1, 1, 'DEV-2026-003', 'Documentation Error on BPR', 'Line clearance signature missing on BPR for batch B-2026-010', 'Low', 'Closed', 4, 'Anita Desai', 2, 'Priya Sharma'],
      [1, 1, 'DEV-2026-004', 'Moisture Content Failure', 'Granules moisture content 2.8% vs spec NMT 2.0%', 'Medium', 'Open', 3, 'Ramesh Iyer', null, null],
    ];
    devs.forEach(d => db.prepare(`INSERT INTO deviations (organization_id, site_id, deviation_number, title, description, severity, status, reported_by_id, reported_by_name, assigned_to_id, assigned_to_name) VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(...d));
  });

  seedIfEmpty('capas', () => {
    const capas = [
      [1, 1, 'CAPA-2026-001', 'Install temperature alarm system and backup cooling unit: Inadequate monitoring and backup system for cold storage', 'Preventive maintenance failure', 'Install IoT temperature sensors with SMS alerts', 'Monthly preventive maintenance schedule for cooling units', 'Deviation', 'DEV-2026-001', 'Open', 'High', 2, 'Priya Sharma'],
      [1, 1, 'CAPA-2026-002', 'Review and recalibrate tablet compression parameters: Compression force settings drifted from validated parameters', 'Equipment parameter drift post-maintenance', 'Recalibrate compression force and re-validate batch', 'Add compression force check in daily equipment log', 'Deviation', 'DEV-2026-002', 'In Progress', 'Critical', 4, 'Anita Desai'],
      [1, 1, 'CAPA-2026-003', 'SOP revision for BPR documentation control: Existing SOP did not emphasize mandatory line clearance signature', 'Gap in SOP coverage', 'Revise SOP-QA-012 to include mandatory signatures checklist', 'Training on revised SOP for all production staff', 'Deviation', 'DEV-2026-003', 'Closed', 'Low', 2, 'Priya Sharma'],
    ];
    capas.forEach(c => db.prepare(`INSERT INTO capas (organization_id, site_id, capa_number, description, root_cause, corrective_action, preventive_action, source, source_ref, status, priority, assigned_to_id, assigned_to_name) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(...c));
  });

  seedIfEmpty('audits', () => {
    const audits = [
      [1, 1, 'AUD-2026-001', 'Q1 Internal Quality Audit — Production', 'Internal', 'Production processes and documentation compliance', 2, 'Priya Sharma', 3, '2026-03-15', '2026-03-15', 'Completed'],
      [1, 1, 'AUD-2026-002', 'Supplier Audit — API Manufacturer', 'Supplier', 'GMP compliance of API supplier', 2, 'Priya Sharma', null, '2026-04-20', null, 'Planned'],
      [1, 1, 'AUD-2026-003', 'QC Laboratory Systems Audit', 'Internal', 'QC analytical systems and data integrity', 2, 'Priya Sharma', 2, '2026-05-10', null, 'In Progress'],
    ];
    audits.forEach(a => db.prepare(`INSERT INTO audits (organization_id, site_id, audit_number, title, type, scope, lead_auditor_id, lead_auditor_name, department_id, scheduled_date, actual_date, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`).run(...a));
  });

  seedIfEmpty('complaints', () => {
    const comps = [
      [1, 1, 'COMP-2026-001', 'Tablet Discoloration Reported', 'Customer reports discoloration on tablets from batch B-2025-198', 'Retail Customer', 'customer@pharmacy.com', 'Paracetamol 500mg', 'B-2025-198', 'Medium', 'Open', 2, 'Priya Sharma'],
      [1, 1, 'COMP-2026-002', 'Broken Tablet in Blister Pack', 'Fragmented tablet found in sealed blister pack', 'Distributor XYZ', 'dist@xyz.com', 'Paracetamol 500mg', 'B-2025-201', 'High', 'In Progress', 3, 'Ramesh Iyer'],
    ];
    comps.forEach(c => db.prepare(`INSERT INTO complaints (organization_id, site_id, complaint_number, title, description, complainant_name, complainant_email, product, batch_number, severity, status, assigned_to_id, assigned_to_name) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(...c));
  });

  seedIfEmpty('sops', () => {
    const sops = [
      [1, 1, 'SOP-QA-001', '2.0', 'Deviation Reporting and Investigation', 'Procedure for reporting, investigating and closing quality deviations', 1, 'General', '2026-01-01', '2027-01-01', 'Approved', 2, 2],
      [1, 1, 'SOP-QA-002', '1.0', 'CAPA Management Procedure', 'Corrective and Preventive Action management lifecycle', 1, 'General', '2026-01-01', '2027-01-01', 'Approved', 2, 2],
      [1, 1, 'SOP-PRD-001', '1.5', 'Tablet Manufacturing Process', 'Standard operating procedure for tablet manufacturing', 3, 'Manufacturing', '2026-02-01', '2027-02-01', 'Approved', 4, 2],
      [1, 1, 'SOP-QC-001', '1.0', 'HPLC Method for Assay Testing', 'Analytical procedure using HPLC for assay determination', 2, 'Analytical', '2026-01-15', '2027-01-15', 'Draft', 3, null],
    ];
    sops.forEach(s => db.prepare(`INSERT INTO sops (organization_id, site_id, sop_number, version, title, description, department_id, category, effective_date, review_date, status, author_id, approved_by_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(...s));
  });

  seedIfEmpty('trainings', () => {
    const trainings = [
      [1, 1, 'TRN-2026-001', 'GMP Refresher Training', 'Annual GMP awareness and refresher for all staff', 'Classroom', 1, '2026-02-10', 8, 'Dr. Priya Sharma', 'Completed'],
      [1, 1, 'TRN-2026-002', 'Equipment Operation — Tablet Compression', 'Hands-on training for tablet compression machine operation', 'On-the-Job', 3, '2026-03-05', 4, 'Anita Desai', 'Completed'],
      [1, 1, 'TRN-2026-003', 'Data Integrity Awareness', 'Training on ALCOA+ principles and data integrity requirements', 'Classroom', null, '2026-06-15', 4, 'External Trainer', 'Planned'],
    ];
    trainings.forEach(t => db.prepare(`INSERT INTO trainings (organization_id, site_id, training_number, title, description, type, department_id, scheduled_date, duration_hours, trainer, status) VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(...t));
  });

  seedIfEmpty('quality_events', () => {
    const qe = [
      [1, 1, 'QE-2026-001', 'Foreign Particle Observation', 'Black particle observed in batch during in-process inspection', 'Observation', 'High', 3, 'Open'],
      [1, 1, 'QE-2026-002', 'Equipment Breakdown During Production', 'Fluid bed dryer stopped mid-process due to motor failure', 'Equipment Failure', 'Medium', 4, 'Closed'],
    ];
    qe.forEach(q => db.prepare(`INSERT INTO quality_events (organization_id, site_id, event_number, title, description, type, severity, reported_by_id, status) VALUES (?,?,?,?,?,?,?,?,?)`).run(...q));
  });

  seedIfEmpty('maintenance', () => {
    const maint = [
      [1, 1, 'MAINT-2026-001', 1, 'Preventive', 'Quarterly PM — Tablet Compression Machine', 'Quarterly preventive maintenance as per schedule', '2026-03-31', '2026-03-31', 'Engineering Team', 'Completed'],
      [1, 1, 'MAINT-2026-002', 2, 'Calibration', 'Annual Calibration — HPLC System', 'Annual calibration by OEM', '2026-04-15', null, 'Agilent Service', 'Scheduled'],
    ];
    maint.forEach(m => db.prepare(`INSERT INTO maintenance (organization_id, site_id, maintenance_number, asset_id, type, title, description, scheduled_date, completed_date, performed_by, status) VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(...m));
  });

  seedIfEmpty('changes', () => {
    const changes = [
      [1, 1, 'CHG-2026-001', 'Change of Tablet Compression Machine Operating Speed', 'Increase compression speed from 60k to 80k tablets/hour after validation', 'Major', 'Capacity enhancement requirement', 'Minor', 2, 'Priya Sharma'],
      [1, 1, 'CHG-2026-002', 'Supplier Change — MCC Grade', 'Change MCC supplier from Supplier A to Supplier B due to supply constraints', 'Supplier Change', 'Primary supplier discontinuation', 'High', 2, 'Priya Sharma'],
    ];
    changes.forEach(c => db.prepare(`INSERT INTO changes (organization_id, site_id, change_number, title, description, type, reason, status, requested_by_id, requested_by_name) VALUES (?,?,?,?,?,?,?,?,?,?)`).run(...c));
  });

  seedIfEmpty('bmr_templates', () => {
    db.prepare(`INSERT INTO bmr_templates (organization_id, template_code, product_name, product_code, version, batch_size, uom, status, created_by_id) VALUES (?,?,?,?,?,?,?,?,?)`).run(1, 'BMR-PAR-500-001', 'Paracetamol 500mg Tablets', 'PAR-500', '2.0', '200000', 'Tablets', 'Approved', 2);
    db.prepare(`INSERT INTO bmr_templates (organization_id, template_code, product_name, product_code, version, batch_size, uom, status, created_by_id) VALUES (?,?,?,?,?,?,?,?,?)`).run(1, 'BMR-PAR-250-001', 'Paracetamol 250mg Tablets', 'PAR-250', '1.0', '300000', 'Tablets', 'Draft', 4);
  });

  seedIfEmpty('oos_oot', () => {
    db.prepare(`INSERT INTO oos_oot (organization_id, site_id, oos_number, type, material_name, batch_number, test_parameter, specification, actual_result, status, reported_by_id) VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(1, 1, 'OOS-2026-001', 'OOS', 'Paracetamol API', 'API-B-2026-015', 'Assay', '98.0-102.0%', '97.1%', 'Open', 3);
  });

  seedIfEmpty('approval_chains', () => {
    const chains = [
      [1, 'Deviation Approval Chain', 'Deviations', JSON.stringify([{step:1,role:'Author',action:'Submit'},{step:2,role:'Reviewer',action:'Review'},{step:3,role:'Manager',action:'Approve'}])],
      [1, 'CAPA Approval Chain', 'CAPAs', JSON.stringify([{step:1,role:'Author',action:'Submit'},{step:2,role:'Manager',action:'Approve'}])],
      [1, 'SOP Approval Chain', 'SOPs', JSON.stringify([{step:1,role:'Author',action:'Draft'},{step:2,role:'Reviewer',action:'Review'},{step:3,role:'Manager',action:'Approve'},{step:4,role:'Administrator',action:'Release'}])],
    ];
    chains.forEach(c => db.prepare(`INSERT INTO approval_chains (organization_id, name, module, steps) VALUES (?,?,?,?)`).run(...c));
  });

  seedIfEmpty('email_sms_templates', () => {
    const tmpl = [
      [1, 'Deviation Opened Alert', 'Email', 'DEVIATION_OPENED', 'New Deviation Reported: {{deviation_number}}', 'A new deviation {{deviation_number}} has been reported by {{reported_by}}. Please review and take action.', '["qa.manager@qms.com"]'],
      [1, 'CAPA Due Reminder', 'Email', 'CAPA_DUE', 'CAPA Due Soon: {{capa_number}}', 'CAPA {{capa_number}} is due on {{due_date}}. Please ensure timely closure.', '["assigned_to"]'],
    ];
    tmpl.forEach(t => db.prepare(`INSERT INTO email_sms_templates (organization_id, name, type, event, subject, body, recipients) VALUES (?,?,?,?,?,?,?)`).run(...t));
  });

  seedIfEmpty('courses', () => {
    const courses = [
      [1, 'CRS-001', 'GMP Fundamentals', 'Introduction to Good Manufacturing Practices', 'Compliance', 8.0],
      [1, 'CRS-002', 'Data Integrity Essentials', 'ALCOA+ principles and data integrity in pharmaceutical manufacturing', 'Compliance', 4.0],
      [1, 'CRS-003', 'Root Cause Analysis Techniques', 'Fishbone, 5-Why, and Fault Tree analysis methods', 'Quality', 6.0],
    ];
    courses.forEach(c => db.prepare(`INSERT INTO courses (organization_id, course_code, title, description, category, duration_hours) VALUES (?,?,?,?,?,?)`).run(...c));
  });
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

export function logAuditTrail(
  userId: number | null,
  userEmail: string,
  action: string,
  module: string,
  recordId: string | number,
  changes?: object
) {
  db.prepare(`
    INSERT INTO audit_trail (user_id, user_email, action, module, record_id, changes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(userId, userEmail, action, module, String(recordId), changes ? JSON.stringify(changes) : null);
}

export default db;
