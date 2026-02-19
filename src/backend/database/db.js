/* ========================================
   SMFinancial - Database Connection Module
   SQLite Database Management
   ======================================== */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const log = require('electron-log');

let db = null;

/**
 * Initialize the database
 * @param {string} dbPath - Path to the SQLite database file
 */
function initDatabase(dbPath) {
    log.info('Initializing database at:', dbPath);
    
    try {
        // Ensure directory exists
        const dbDir = path.dirname(dbPath);
        if (!fs.existsSync(dbDir)) {
            fs.mkdirSync(dbDir, { recursive: true });
            log.info('Created database directory:', dbDir);
        }
        
        // Create database connection
        db = new Database(dbPath, { verbose: log.debug });
        
        // Enable foreign keys
        db.pragma('foreign_keys = ON');
        
        log.info('Database connection established');
        
        // Create tables
        createTables();
        
        // Insert sample data
        insertSampleData();
        
        return db;
    } catch (error) {
        log.error('Database initialization error:', error);
        throw error;
    }
}

/**
 * Get the database instance
 */
function getDatabase() {
    if (!db) {
        throw new Error('Database not initialized');
    }
    return db;
}

/**
 * Close the database connection
 */
function closeDatabase() {
    if (db) {
        db.close();
        db = null;
        log.info('Database connection closed');
    }
}

/**
 * Create all database tables
 */
function createTables() {
    log.info('Creating database tables...');
    
    // GL Accounts Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS accounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            account_code TEXT UNIQUE NOT NULL,
            account_name TEXT NOT NULL,
            account_type TEXT NOT NULL,
            balance REAL DEFAULT 0,
            description TEXT,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Transactions Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            transaction_date DATE NOT NULL,
            reference TEXT,
            description TEXT NOT NULL,
            account_id INTEGER,
            transaction_type TEXT NOT NULL,
            amount REAL NOT NULL,
            category TEXT,
            status TEXT DEFAULT 'completed',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (account_id) REFERENCES accounts(id)
        )
    `);
    
    // Properties Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS properties (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            property_code TEXT UNIQUE NOT NULL,
            property_name TEXT NOT NULL,
            property_type TEXT NOT NULL,
            address TEXT,
            units INTEGER DEFAULT 1,
            occupied_units INTEGER DEFAULT 0,
            monthly_rent REAL,
            status TEXT DEFAULT 'active',
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Tenants Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS tenants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tenant_code TEXT UNIQUE NOT NULL,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT,
            phone TEXT,
            property_id INTEGER,
            unit TEXT,
            lease_start DATE,
            lease_end DATE,
            monthly_rent REAL,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (property_id) REFERENCES properties(id)
        )
    `);
    
    // Employees Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_code TEXT UNIQUE NOT NULL,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT,
            phone TEXT,
            department TEXT,
            position TEXT,
            start_date DATE,
            salary REAL,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Invoices Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS invoices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            invoice_number TEXT UNIQUE NOT NULL,
            invoice_date DATE NOT NULL,
            due_date DATE,
            tenant_id INTEGER,
            property_id INTEGER,
            description TEXT,
            amount REAL NOT NULL,
            tax_amount REAL DEFAULT 0,
            total_amount REAL NOT NULL,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (tenant_id) REFERENCES tenants(id),
            FOREIGN KEY (property_id) REFERENCES properties(id)
        )
    `);
    
    // SACCO Members Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS sacco_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            member_number TEXT UNIQUE NOT NULL,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT,
            phone TEXT,
            id_number TEXT,
            date_of_birth DATE,
            address TEXT,
            membership_type TEXT DEFAULT 'regular',
            status TEXT DEFAULT 'active',
            join_date DATE DEFAULT CURRENT_DATE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // SACCO Loans Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS sacco_loans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            loan_number TEXT UNIQUE NOT NULL,
            member_id INTEGER NOT NULL,
            principal_amount REAL NOT NULL,
            interest_rate REAL,
            loan_amount REAL NOT NULL,
            monthly_payment REAL,
            duration_months INTEGER,
            start_date DATE,
            end_date DATE,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (member_id) REFERENCES sacco_members(id)
        )
    `);
    
    // Inventory Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item_code TEXT UNIQUE NOT NULL,
            item_name TEXT NOT NULL,
            category TEXT,
            quantity INTEGER DEFAULT 0,
            unit_price REAL DEFAULT 0,
            reorder_level INTEGER DEFAULT 10,
            status TEXT DEFAULT 'in_stock',
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Purchase Orders Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS purchase_orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            po_number TEXT UNIQUE NOT NULL,
            supplier TEXT,
            order_date DATE,
            expected_date DATE,
            total_amount REAL DEFAULT 0,
            status TEXT DEFAULT 'pending',
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Documents Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS documents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            document_name TEXT NOT NULL,
            document_type TEXT,
            category TEXT,
            file_path TEXT,
            file_size INTEGER,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Settings Table
    db.exec(`
        CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            setting_key TEXT UNIQUE NOT NULL,
            setting_value TEXT,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    log.info('Database tables created successfully');
}

/**
 * Insert sample data for demonstration
 */
function insertSampleData() {
    // Check if data already exists
    const accountCount = db.prepare('SELECT COUNT(*) as count FROM accounts').get();
    if (accountCount.count > 0) {
        log.info('Sample data already exists, skipping insertion');
        return;
    }
    
    log.info('Inserting sample data...');
    
    // Insert sample accounts
    const insertAccount = db.prepare(`
        INSERT INTO accounts (account_code, account_name, account_type, balance, description)
        VALUES (?, ?, ?, ?, ?)
    `);
    
    const accounts = [
        ['1000', 'Cash at Bank', 'Asset', 125000, 'Main bank account'],
        ['1100', 'Accounts Receivable', 'Asset', 45000, 'Money owed by customers'],
        ['1200', 'Petty Cash', 'Asset', 5000, 'Small cash holdings'],
        ['2000', 'Accounts Payable', 'Liability', 15000, 'Money owed to suppliers'],
        ['2100', 'Loans Payable', 'Liability', 50000, 'Bank loans'],
        ['3000', 'Owner Equity', 'Equity', 150000, 'Owner investment'],
        ['4000', 'Rent Revenue', 'Revenue', 850000, 'Rental income'],
        ['4100', 'Service Revenue', 'Revenue', 120000, 'Service charges'],
        ['5000', 'Salaries Expense', 'Expense', 320000, 'Employee salaries'],
        ['5100', 'Maintenance Expense', 'Expense', 85000, 'Property maintenance'],
        ['5200', 'Utilities Expense', 'Expense', 35000, 'Electricity, water, etc.']
    ];
    
    accounts.forEach(acc => insertAccount.run(...acc));
    
    // Insert sample properties
    const insertProperty = db.prepare(`
        INSERT INTO properties (property_code, property_name, property_type, address, units, occupied_units, monthly_rent, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const properties = [
        ['PRP-001', 'Downtown Apartments', 'Apartment', '123 Main Street, Downtown', 24, 22, 45000, 'Modern apartment complex in downtown'],
        ['PRP-002', 'Hillside Villas', 'House', '456 Hillside Ave, Residential', 12, 10, 32000, 'Luxury villas with garden'],
        ['PRP-003', 'Business Park Office', 'Commercial', '789 Business Park, CBD', 8, 6, 28000, 'Professional office spaces'],
        ['PRP-004', 'Sunset Beach Resort', 'Villa', '101 Beach Road, Coast', 6, 4, 55000, 'Beachfront vacation rentals'],
        ['PRP-005', 'Metro Shopping Center', 'Commercial', '202 Metro Ave, City Center', 20, 18, 75000, 'Retail and office space']
    ];
    
    properties.forEach(prop => insertProperty.run(...prop));
    
    // Insert sample tenants
    const insertTenant = db.prepare(`
        INSERT INTO tenants (tenant_code, first_name, last_name, email, phone, property_id, unit, lease_start, lease_end, monthly_rent)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const tenants = [
        ['TNT-001', 'John', 'Smith', 'john.smith@email.com', '+1234567890', 1, 'Unit 204', '2023-06-01', '2024-05-31', 1800],
        ['TNT-002', 'Sarah', 'Johnson', 'sarah.j@email.com', '+1234567891', 2, 'Villa 12', '2023-08-01', '2024-07-31', 3200],
        ['TNT-003', 'Mike', 'Williams', 'mike.w@email.com', '+1234567892', 3, 'Office 501', '2023-04-01', '2024-03-31', 5500],
        ['TNT-004', 'Emily', 'Brown', 'emily.b@email.com', '+1234567893', 1, 'Unit 108', '2023-09-01', '2024-08-31', 1650],
        ['TNT-005', 'David', 'Miller', 'david.m@email.com', '+1234567894', 4, 'Villa 3', '2023-07-01', '2024-06-30', 4200]
    ];
    
    tenants.forEach(tenant => insertTenant.run(...tenant));
    
    // Insert sample employees
    const insertEmployee = db.prepare(`
        INSERT INTO employees (employee_code, first_name, last_name, email, phone, department, position, start_date, salary)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const employees = [
        ['EMP-001', 'Robert', 'Chen', 'robert@smfinancial.com', '+1234567890', 'Property Management', 'Property Manager', '2022-01-15', 85000],
        ['EMP-002', 'Jennifer', 'Lee', 'jennifer@smfinancial.com', '+1234567891', 'Finance', 'Accountant', '2022-03-20', 65000],
        ['EMP-003', 'Michael', 'Davis', 'michael@smfinancial.com', '+1234567892', 'HR', 'HR Manager', '2021-11-01', 70000],
        ['EMP-004', 'Lisa', 'Anderson', 'lisa@smfinancial.com', '+1234567893', 'Operations', 'Operations Manager', '2022-06-10', 60000],
        ['EMP-005', 'James', 'Wilson', 'james@smfinancial.com', '+1234567894', 'IT', 'System Administrator', '2023-01-05', 55000]
    ];
    
    employees.forEach(emp => insertEmployee.run(...emp));
    
    // Insert sample SACCO members
    const insertSaccoMember = db.prepare(`
        INSERT INTO sacco_members (member_number, first_name, last_name, email, phone, id_number, membership_type)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const saccoMembers = [
        ['MEM-001', 'James', 'Wilson', 'james.w@email.com', '+1234567890', 'ID123456', 'regular'],
        ['MEM-002', 'Emily', 'Davis', 'emily.d@email.com', '+1234567891', 'ID123457', 'premium'],
        ['MEM-003', 'Robert', 'Taylor', 'robert.t@email.com', '+1234567892', 'ID123458', 'regular'],
        ['MEM-004', 'Sarah', 'Johnson', 'sarah.j@email.com', '+1234567893', 'ID123459', 'vip'],
        ['MEM-005', 'David', 'Martinez', 'david.m@email.com', '+1234567894', 'ID123460', 'regular']
    ];
    
    saccoMembers.forEach(member => insertSaccoMember.run(...member));
    
    // Insert sample inventory
    const insertInventory = db.prepare(`
        INSERT INTO inventory (item_code, item_name, category, quantity, unit_price, reorder_level, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const inventory = [
        ['ITM-001', 'Office Chairs', 'Furniture', 50, 250, 10, 'in_stock'],
        ['ITM-002', 'Office Desks', 'Furniture', 30, 450, 8, 'in_stock'],
        ['ITM-003', 'Cleaning Supplies', 'Maintenance', 5, 50, 20, 'low_stock'],
        ['ITM-004', 'Light Bulbs', 'Maintenance', 100, 5, 50, 'in_stock'],
        ['ITM-005', 'Air Conditioners', 'Electronics', 2, 1200, 3, 'low_stock']
    ];
    
    inventory.forEach(item => insertInventory.run(...item));
    
    // Insert sample transactions
    const insertTransaction = db.prepare(`
        INSERT INTO transactions (transaction_date, reference, description, account_id, transaction_type, amount, category)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const transactions = [
        ['2024-01-15', 'TRX-001', 'Rent Collection - Unit 204', 1, 'debit', 2500, 'Rent'],
        ['2024-01-14', 'TRX-002', 'Maintenance - Building A', 1, 'credit', 450, 'Maintenance'],
        ['2024-01-14', 'TRX-003', 'Invoice #INV-2024-0156', 2, 'debit', 1200, 'Invoice'],
        ['2024-01-13', 'TRX-004', 'Property Management Fee', 1, 'debit', 350, 'Fee'],
        ['2024-01-12', 'TRX-005', 'Utility Payment - Office', 1, 'credit', 280, 'Utilities']
    ];
    
    transactions.forEach(trx => insertTransaction.run(...trx));
    
    // Insert default settings
    const insertSetting = db.prepare(`
        INSERT OR REPLACE INTO settings (setting_key, setting_value) VALUES (?, ?)
    `);
    
    insertSetting.run('company_name', 'SMFinancial');
    insertSetting.run('currency', 'USD');
    insertSetting.run('timezone', 'UTC');
    insertSetting.run('backup_enabled', 'true');
    
    log.info('Sample data inserted successfully');
}

module.exports = {
    initDatabase,
    getDatabase,
    closeDatabase
};

