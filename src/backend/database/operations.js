/* ========================================
   SMFinancial - Database Operations
   CRUD Operations for all modules
   ======================================== */

const { getDatabase, closeDatabase } = require('./db');
const path = require('path');
const fs = require('fs');
const log = require('electron-log');

// Helper function to get db with error handling
function getDb() {
    try {
        return getDatabase();
    } catch (error) {
        log.error('Database not initialized:', error);
        throw new Error('Database not initialized');
    }
}

// ========================================
// ACCOUNTS OPERATIONS
// ========================================

function getAllAccounts() {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM accounts ORDER BY account_code');
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting accounts:', error);
        return { success: false, error: error.message };
    }
}

function getAccountById(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM accounts WHERE id = ?');
        return { success: true, data: stmt.get(id) };
    } catch (error) {
        log.error('Error getting account:', error);
        return { success: false, error: error.message };
    }
}

function createAccount(account) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            INSERT INTO accounts (account_code, account_name, account_type, balance, description, status)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            account.account_code,
            account.account_name,
            account.account_type,
            account.balance || 0,
            account.description || '',
            account.status || 'active'
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating account:', error);
        return { success: false, error: error.message };
    }
}

function updateAccount(id, account) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            UPDATE accounts SET 
                account_code = ?, 
                account_name = ?, 
                account_type = ?, 
                balance = ?, 
                description = ?, 
                status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(
            account.account_code,
            account.account_name,
            account.account_type,
            account.balance,
            account.description,
            account.status,
            id
        );
        
        return { success: true };
    } catch (error) {
        log.error('Error updating account:', error);
        return { success: false, error: error.message };
    }
}

function deleteAccount(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM accounts WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting account:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// TRANSACTIONS OPERATIONS
// ========================================

function getAllTransactions() {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            SELECT t.*, a.account_name, a.account_code 
            FROM transactions t 
            LEFT JOIN accounts a ON t.account_id = a.id 
            ORDER BY t.transaction_date DESC
        `);
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting transactions:', error);
        return { success: false, error: error.message };
    }
}

function getTransactionById(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM transactions WHERE id = ?');
        return { success: true, data: stmt.get(id) };
    } catch (error) {
        log.error('Error getting transaction:', error);
        return { success: false, error: error.message };
    }
}

function createTransaction(transaction) {
    try {
        const db = getDb();
        
        // Start a transaction
        const insertTrans = db.prepare(`
            INSERT INTO transactions (transaction_date, reference, description, account_id, transaction_type, amount, category, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = insertTrans.run(
            transaction.transaction_date,
            transaction.reference || '',
            transaction.description,
            transaction.account_id || null,
            transaction.transaction_type,
            transaction.amount,
            transaction.category || '',
            transaction.status || 'completed'
        );
        
        // Update account balance if account_id is provided
        if (transaction.account_id) {
            const updateBalance = db.prepare(`
                UPDATE accounts SET balance = balance + ? WHERE id = ?
            `);
            const balanceChange = transaction.transaction_type === 'debit' ? transaction.amount : -transaction.amount;
            updateBalance.run(balanceChange, transaction.account_id);
        }
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating transaction:', error);
        return { success: false, error: error.message };
    }
}

function deleteTransaction(id) {
    try {
        const db = getDb();
        
        // Get transaction first to reverse balance
        const trans = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
        
        if (trans && trans.account_id) {
            const balanceChange = trans.transaction_type === 'debit' ? -trans.amount : trans.amount;
            db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?')
                .run(balanceChange, trans.account_id);
        }
        
        db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting transaction:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// PROPERTIES OPERATIONS
// ========================================

function getAllProperties() {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM properties ORDER BY property_code');
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting properties:', error);
        return { success: false, error: error.message };
    }
}

function getPropertyById(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM properties WHERE id = ?');
        return { success: true, data: stmt.get(id) };
    } catch (error) {
        log.error('Error getting property:', error);
        return { success: false, error: error.message };
    }
}

function createProperty(property) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            INSERT INTO properties (property_code, property_name, property_type, address, units, occupied_units, monthly_rent, status, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            property.property_code,
            property.property_name,
            property.property_type,
            property.address || '',
            property.units || 1,
            property.occupied_units || 0,
            property.monthly_rent || 0,
            property.status || 'active',
            property.description || ''
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating property:', error);
        return { success: false, error: error.message };
    }
}

function updateProperty(id, property) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            UPDATE properties SET 
                property_code = ?, 
                property_name = ?, 
                property_type = ?, 
                address = ?, 
                units = ?, 
                occupied_units = ?, 
                monthly_rent = ?, 
                status = ?, 
                description = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(
            property.property_code,
            property.property_name,
            property.property_type,
            property.address,
            property.units,
            property.occupied_units,
            property.monthly_rent,
            property.status,
            property.description,
            id
        );
        
        return { success: true };
    } catch (error) {
        log.error('Error updating property:', error);
        return { success: false, error: error.message };
    }
}

function deleteProperty(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM properties WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting property:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// TENANTS OPERATIONS
// ========================================

function getAllTenants() {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            SELECT t.*, p.property_name 
            FROM tenants t 
            LEFT JOIN properties p ON t.property_id = p.id 
            ORDER BY t.tenant_code
        `);
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting tenants:', error);
        return { success: false, error: error.message };
    }
}

function getTenantById(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM tenants WHERE id = ?');
        return { success: true, data: stmt.get(id) };
    } catch (error) {
        log.error('Error getting tenant:', error);
        return { success: false, error: error.message };
    }
}

function createTenant(tenant) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            INSERT INTO tenants (tenant_code, first_name, last_name, email, phone, property_id, unit, lease_start, lease_end, monthly_rent, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            tenant.tenant_code,
            tenant.first_name,
            tenant.last_name,
            tenant.email || '',
            tenant.phone || '',
            tenant.property_id || null,
            tenant.unit || '',
            tenant.lease_start || null,
            tenant.lease_end || null,
            tenant.monthly_rent || 0,
            tenant.status || 'active'
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating tenant:', error);
        return { success: false, error: error.message };
    }
}

function updateTenant(id, tenant) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            UPDATE tenants SET 
                tenant_code = ?, 
                first_name = ?, 
                last_name = ?, 
                email = ?, 
                phone = ?, 
                property_id = ?, 
                unit = ?, 
                lease_start = ?, 
                lease_end = ?, 
                monthly_rent = ?, 
                status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(
            tenant.tenant_code,
            tenant.first_name,
            tenant.last_name,
            tenant.email,
            tenant.phone,
            tenant.property_id,
            tenant.unit,
            tenant.lease_start,
            tenant.lease_end,
            tenant.monthly_rent,
            tenant.status,
            id
        );
        
        return { success: true };
    } catch (error) {
        log.error('Error updating tenant:', error);
        return { success: false, error: error.message };
    }
}

function deleteTenant(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM tenants WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting tenant:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// EMPLOYEES OPERATIONS
// ========================================

function getAllEmployees() {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM employees ORDER BY employee_code');
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting employees:', error);
        return { success: false, error: error.message };
    }
}

function getEmployeeById(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM employees WHERE id = ?');
        return { success: true, data: stmt.get(id) };
    } catch (error) {
        log.error('Error getting employee:', error);
        return { success: false, error: error.message };
    }
}

function createEmployee(employee) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            INSERT INTO employees (employee_code, first_name, last_name, email, phone, department, position, start_date, salary, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            employee.employee_code,
            employee.first_name,
            employee.last_name,
            employee.email || '',
            employee.phone || '',
            employee.department || '',
            employee.position || '',
            employee.start_date || null,
            employee.salary || 0,
            employee.status || 'active'
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating employee:', error);
        return { success: false, error: error.message };
    }
}

function updateEmployee(id, employee) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            UPDATE employees SET 
                employee_code = ?, 
                first_name = ?, 
                last_name = ?, 
                email = ?, 
                phone = ?, 
                department = ?, 
                position = ?, 
                start_date = ?, 
                salary = ?, 
                status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(
            employee.employee_code,
            employee.first_name,
            employee.last_name,
            employee.email,
            employee.phone,
            employee.department,
            employee.position,
            employee.start_date,
            employee.salary,
            employee.status,
            id
        );
        
        return { success: true };
    } catch (error) {
        log.error('Error updating employee:', error);
        return { success: false, error: error.message };
    }
}

function deleteEmployee(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM employees WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting employee:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// INVOICES OPERATIONS
// ========================================

function getAllInvoices() {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            SELECT i.*, t.first_name || ' ' || t.last_name as tenant_name, p.property_name
            FROM invoices i 
            LEFT JOIN tenants t ON i.tenant_id = t.id 
            LEFT JOIN properties p ON i.property_id = p.id
            ORDER BY i.invoice_date DESC
        `);
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting invoices:', error);
        return { success: false, error: error.message };
    }
}

function getInvoiceById(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM invoices WHERE id = ?');
        return { success: true, data: stmt.get(id) };
    } catch (error) {
        log.error('Error getting invoice:', error);
        return { success: false, error: error.message };
    }
}

function createInvoice(invoice) {
    try {
        const db = getDb();
        
        // Generate invoice number if not provided
        const invoiceNumber = invoice.invoice_number || `INV-${Date.now()}`;
        
        const stmt = db.prepare(`
            INSERT INTO invoices (invoice_number, invoice_date, due_date, tenant_id, property_id, description, amount, tax_amount, total_amount, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            invoiceNumber,
            invoice.invoice_date,
            invoice.due_date || null,
            invoice.tenant_id || null,
            invoice.property_id || null,
            invoice.description || '',
            invoice.amount || 0,
            invoice.tax_amount || 0,
            invoice.total_amount || invoice.amount || 0,
            invoice.status || 'pending'
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating invoice:', error);
        return { success: false, error: error.message };
    }
}

function updateInvoice(id, invoice) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            UPDATE invoices SET 
                invoice_number = ?, 
                invoice_date = ?, 
                due_date = ?, 
                tenant_id = ?, 
                property_id = ?, 
                description = ?, 
                amount = ?, 
                tax_amount = ?, 
                total_amount = ?, 
                status = ?
            WHERE id = ?
        `);
        
        stmt.run(
            invoice.invoice_number,
            invoice.invoice_date,
            invoice.due_date,
            invoice.tenant_id,
            invoice.property_id,
            invoice.description,
            invoice.amount,
            invoice.tax_amount,
            invoice.total_amount,
            invoice.status,
            id
        );
        
        return { success: true };
    } catch (error) {
        log.error('Error updating invoice:', error);
        return { success: false, error: error.message };
    }
}

function deleteInvoice(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM invoices WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting invoice:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// SACCO MEMBERS OPERATIONS
// ========================================

function getSaccoMembers() {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM sacco_members ORDER BY member_number');
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting SACCO members:', error);
        return { success: false, error: error.message };
    }
}

function getSaccoMemberById(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM sacco_members WHERE id = ?');
        return { success: true, data: stmt.get(id) };
    } catch (error) {
        log.error('Error getting SACCO member:', error);
        return { success: false, error: error.message };
    }
}

function createSaccoMember(member) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            INSERT INTO sacco_members (member_number, first_name, last_name, email, phone, id_number, date_of_birth, address, membership_type, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            member.member_number,
            member.first_name,
            member.last_name,
            member.email || '',
            member.phone || '',
            member.id_number || '',
            member.date_of_birth || null,
            member.address || '',
            member.membership_type || 'regular',
            member.status || 'active'
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating SACCO member:', error);
        return { success: false, error: error.message };
    }
}

function updateSaccoMember(id, member) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            UPDATE sacco_members SET 
                member_number = ?, 
                first_name = ?, 
                last_name = ?, 
                email = ?, 
                phone = ?, 
                id_number = ?, 
                date_of_birth = ?, 
                address = ?, 
                membership_type = ?, 
                status = ?
            WHERE id = ?
        `);
        
        stmt.run(
            member.member_number,
            member.first_name,
            member.last_name,
            member.email,
            member.phone,
            member.id_number,
            member.date_of_birth,
            member.address,
            member.membership_type,
            member.status,
            id
        );
        
        return { success: true };
    } catch (error) {
        log.error('Error updating SACCO member:', error);
        return { success: false, error: error.message };
    }
}

function deleteSaccoMember(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM sacco_members WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting SACCO member:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// SACCO LOANS OPERATIONS
// ========================================

function getSaccoLoans() {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            SELECT l.*, m.first_name || ' ' || m.last_name as member_name, m.member_number
            FROM sacco_loans l 
            LEFT JOIN sacco_members m ON l.member_id = m.id 
            ORDER BY l.loan_number
        `);
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting SACCO loans:', error);
        return { success: false, error: error.message };
    }
}

function getSaccoLoanById(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM sacco_loans WHERE id = ?');
        return { success: true, data: stmt.get(id) };
    } catch (error) {
        log.error('Error getting SACCO loan:', error);
        return { success: false, error: error.message };
    }
}

function createSaccoLoan(loan) {
    try {
        const db = getDb();
        
        // Generate loan number if not provided
        const loanNumber = loan.loan_number || `LN-${Date.now()}`;
        
        // Calculate total loan amount with interest
        const principal = loan.principal_amount || 0;
        const rate = loan.interest_rate || 10; // Default 10%
        const totalAmount = principal + (principal * rate / 100);
        const monthlyPayment = loan.duration_months ? totalAmount / loan.duration_months : 0;
        
        const stmt = db.prepare(`
            INSERT INTO sacco_loans (loan_number, member_id, principal_amount, interest_rate, loan_amount, monthly_payment, duration_months, start_date, end_date, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            loanNumber,
            loan.member_id,
            principal,
            rate,
            totalAmount,
            monthlyPayment,
            loan.duration_months || 12,
            loan.start_date || null,
            loan.end_date || null,
            loan.status || 'active'
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating SACCO loan:', error);
        return { success: false, error: error.message };
    }
}

function updateSaccoLoan(id, loan) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            UPDATE sacco_loans SET 
                loan_number = ?, 
                member_id = ?, 
                principal_amount = ?, 
                interest_rate = ?, 
                loan_amount = ?, 
                monthly_payment = ?, 
                duration_months = ?, 
                start_date = ?, 
                end_date = ?, 
                status = ?
            WHERE id = ?
        `);
        
        stmt.run(
            loan.loan_number,
            loan.member_id,
            loan.principal_amount,
            loan.interest_rate,
            loan.loan_amount,
            loan.monthly_payment,
            loan.duration_months,
            loan.start_date,
            loan.end_date,
            loan.status,
            id
        );
        
        return { success: true };
    } catch (error) {
        log.error('Error updating SACCO loan:', error);
        return { success: false, error: error.message };
    }
}

function deleteSaccoLoan(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM sacco_loans WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting SACCO loan:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// INVENTORY OPERATIONS
// ========================================

function getInventoryItems() {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM inventory ORDER BY item_code');
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting inventory:', error);
        return { success: false, error: error.message };
    }
}

function getInventoryItemById(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM inventory WHERE id = ?');
        return { success: true, data: stmt.get(id) };
    } catch (error) {
        log.error('Error getting inventory item:', error);
        return { success: false, error: error.message };
    }
}

function createInventoryItem(item) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            INSERT INTO inventory (item_code, item_name, category, quantity, unit_price, reorder_level, status, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            item.item_code,
            item.item_name,
            item.category || '',
            item.quantity || 0,
            item.unit_price || 0,
            item.reorder_level || 10,
            item.status || 'in_stock',
            item.description || ''
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating inventory item:', error);
        return { success: false, error: error.message };
    }
}

function updateInventoryItem(id, item) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            UPDATE inventory SET 
                item_code = ?, 
                item_name = ?, 
                category = ?, 
                quantity = ?, 
                unit_price = ?, 
                reorder_level = ?, 
                status = ?, 
                description = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(
            item.item_code,
            item.item_name,
            item.category,
            item.quantity,
            item.unit_price,
            item.reorder_level,
            item.status,
            item.description,
            id
        );
        
        return { success: true };
    } catch (error) {
        log.error('Error updating inventory item:', error);
        return { success: false, error: error.message };
    }
}

function deleteInventoryItem(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM inventory WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting inventory item:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// PURCHASE ORDERS OPERATIONS
// ========================================

function getPurchaseOrders() {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM purchase_orders ORDER BY order_date DESC');
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting purchase orders:', error);
        return { success: false, error: error.message };
    }
}

function createPurchaseOrder(po) {
    try {
        const db = getDb();
        const poNumber = po.po_number || `PO-${Date.now()}`;
        
        const stmt = db.prepare(`
            INSERT INTO purchase_orders (po_number, supplier, order_date, expected_date, total_amount, status, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            poNumber,
            po.supplier || '',
            po.order_date || null,
            po.expected_date || null,
            po.total_amount || 0,
            po.status || 'pending',
            po.notes || ''
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating purchase order:', error);
        return { success: false, error: error.message };
    }
}

function updatePurchaseOrder(id, po) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            UPDATE purchase_orders SET 
                po_number = ?, 
                supplier = ?, 
                order_date = ?, 
                expected_date = ?, 
                total_amount = ?, 
                status = ?, 
                notes = ?
            WHERE id = ?
        `);
        
        stmt.run(
            po.po_number,
            po.supplier,
            po.order_date,
            po.expected_date,
            po.total_amount,
            po.status,
            po.notes,
            id
        );
        
        return { success: true };
    } catch (error) {
        log.error('Error updating purchase order:', error);
        return { success: false, error: error.message };
    }
}

function deletePurchaseOrder(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM purchase_orders WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting purchase order:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// DOCUMENTS OPERATIONS
// ========================================

function getDocuments() {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM documents ORDER BY created_at DESC');
        return { success: true, data: stmt.all() };
    } catch (error) {
        log.error('Error getting documents:', error);
        return { success: false, error: error.message };
    }
}

function createDocument(document) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            INSERT INTO documents (document_name, document_type, category, file_path, file_size, description)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            document.document_name,
            document.document_type || '',
            document.category || '',
            document.file_path || '',
            document.file_size || 0,
            document.description || ''
        );
        
        return { success: true, id: result.lastInsertRowid };
    } catch (error) {
        log.error('Error creating document:', error);
        return { success: false, error: error.message };
    }
}

function deleteDocument(id) {
    try {
        const db = getDb();
        const stmt = db.prepare('DELETE FROM documents WHERE id = ?');
        stmt.run(id);
        return { success: true };
    } catch (error) {
        log.error('Error deleting document:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// SETTINGS OPERATIONS
// ========================================

function getSettings() {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM settings');
        const rows = stmt.all();
        
        // Convert to key-value object
        const settings = {};
        rows.forEach(row => {
            settings[row.setting_key] = row.setting_value;
        });
        
        return { success: true, data: settings };
    } catch (error) {
        log.error('Error getting settings:', error);
        return { success: false, error: error.message };
    }
}

function getSetting(key) {
    try {
        const db = getDb();
        const stmt = db.prepare('SELECT * FROM settings WHERE setting_key = ?');
        return { success: true, data: stmt.get(key) };
    } catch (error) {
        log.error('Error getting setting:', error);
        return { success: false, error: error.message };
    }
}

function updateSetting(key, value) {
    try {
        const db = getDb();
        const stmt = db.prepare(`
            INSERT OR REPLACE INTO settings (setting_key, setting_value, updated_at)
            VALUES (?, ?, CURRENT_TIMESTAMP)
        `);
        stmt.run(key, value);
        return { success: true };
    } catch (error) {
        log.error('Error updating setting:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// REPORTS OPERATIONS
// ========================================

function getAllReports() {
    try {
        const db = getDb();
        
        // Financial Summary
        const accounts = db.prepare(`
            SELECT account_type, SUM(balance) as total 
            FROM accounts GROUP BY account_type
        `).all();
        
        // Property Summary
        const properties = db.prepare(`
            SELECT status, COUNT(*) as count, SUM(units) as total_units, SUM(occupied_units) as occupied
            FROM properties GROUP BY status
        `).all();
        
        // Tenant Summary
        const tenants = db.prepare(`
            SELECT status, COUNT(*) as count 
            FROM tenants GROUP BY status
        `).all();
        
        // Employee Summary
        const employees = db.prepare(`
            SELECT department, COUNT(*) as count, SUM(salary) as total_salary
            FROM employees GROUP BY department
        `).all();
        
        // Revenue Summary
        const revenue = db.prepare(`
            SELECT SUM(amount) as total 
            FROM transactions WHERE transaction_type = 'debit'
        `).get();
        
        // Expense Summary
        const expenses = db.prepare(`
            SELECT SUM(amount) as total 
            FROM transactions WHERE transaction_type = 'credit'
        `).get();
        
        // Inventory Summary
        const inventory = db.prepare(`
            SELECT status, COUNT(*) as count
            FROM inventory GROUP BY status
        `).all();
        
        // Recent Transactions
        const recentTransactions = db.prepare(`
            SELECT * FROM transactions ORDER BY created_at DESC LIMIT 10
        `).all();
        
        return { 
            success: true, 
            data: {
                accounts,
                properties,
                tenants,
                employees,
                revenue: revenue.total || 0,
                expenses: expenses.total || 0,
                inventory,
                recentTransactions
            }
        };
    } catch (error) {
        log.error('Error getting reports:', error);
        return { success: false, error: error.message };
    }
}

function getFinancialReport(startDate, endDate) {
    try {
        const db = getDb();
        
        const transactions = db.prepare(`
            SELECT * FROM transactions 
            WHERE transaction_date BETWEEN ? AND ?
            ORDER BY transaction_date
        `).all(startDate, endDate);
        
        const revenue = db.prepare(`
            SELECT SUM(amount) as total, category
            FROM transactions 
            WHERE transaction_type = 'debit' AND transaction_date BETWEEN ? AND ?
            GROUP BY category
        `).all(startDate, endDate);
        
        const expenses = db.prepare(`
            SELECT SUM(amount) as total, category
            FROM transactions 
            WHERE transaction_type = 'credit' AND transaction_date BETWEEN ? AND ?
            GROUP BY category
        `).all(startDate, endDate);
        
        return { 
            success: true, 
            data: { transactions, revenue, expenses }
        };
    } catch (error) {
        log.error('Error getting financial report:', error);
        return { success: false, error: error.message };
    }
}

function getPropertyReport() {
    try {
        const db = getDb();
        
        const properties = db.prepare(`
            SELECT p.*, 
                   COUNT(t.id) as tenant_count,
                   SUM(t.monthly_rent) as total_rent
            FROM properties p
            LEFT JOIN tenants t ON p.id = t.property_id AND t.status = 'active'
            GROUP BY p.id
        `).all();
        
        return { success: true, data: properties };
    } catch (error) {
        log.error('Error getting property report:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// BACKUP & RESTORE OPERATIONS
// ========================================

function backupDatabase(filePath) {
    try {
        const db = getDb();
        db.backup(filePath);
        log.info('Database backed up to:', filePath);
        return { success: true, path: filePath };
    } catch (error) {
        log.error('Error backing up database:', error);
        return { success: false, error: error.message };
    }
}

function restoreDatabase(filePath) {
    try {
        // Close current database
        closeDatabase();
        
        // Copy backup file to original location
        const userDataPath = require('electron').app.getPath('userData');
        const dbPath = path.join(userDataPath, 'data', 'smfinancial.db');
        
        // Read backup file
        const backupData = fs.readFileSync(filePath);
        
        // Ensure directory exists
        const dbDir = path.dirname(dbPath);
        if (!fs.existsSync(dbDir)) {
            fs.mkdirSync(dbDir, { recursive: true });
        }
        
        // Write to original location
        fs.writeFileSync(dbPath, backupData);
        
        log.info('Database restored from:', filePath);
        return { success: true };
    } catch (error) {
        log.error('Error restoring database:', error);
        return { success: false, error: error.message };
    }
}

// ========================================
// EXPORT OPERATIONS
// ========================================

function exportToCSV(data, headers) {
    try {
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(h => row[h] || '').join(','))
        ].join('\n');
        
        return { success: true, data: csvContent };
    } catch (error) {
        log.error('Error exporting to CSV:', error);
        return { success: false, error: error.message };
    }
}

// Export all functions
module.exports = {
    // Accounts
    getAllAccounts,
    getAccountById,
    createAccount,
    updateAccount,
    deleteAccount,
    
    // Transactions
    getAllTransactions,
    getTransactionById,
    createTransaction,
    deleteTransaction,
    
    // Properties
    getAllProperties,
    getPropertyById,
    createProperty,
    updateProperty,
    deleteProperty,
    
    // Tenants
    getAllTenants,
    getTenantById,
    createTenant,
    updateTenant,
    deleteTenant,
    
    // Employees
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    
    // Invoices
    getAllInvoices,
    getInvoiceById,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    
    // SACCO Members
    getSaccoMembers,
    getSaccoMemberById,
    createSaccoMember,
    updateSaccoMember,
    deleteSaccoMember,
    
    // SACCO Loans
    getSaccoLoans,
    getSaccoLoanById,
    createSaccoLoan,
    updateSaccoLoan,
    deleteSaccoLoan,
    
    // Inventory
    getInventoryItems,
    getInventoryItemById,
    createInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    
    // Purchase Orders
    getPurchaseOrders,
    createPurchaseOrder,
    updatePurchaseOrder,
    deletePurchaseOrder,
    
    // Documents
    getDocuments,
    createDocument,
    deleteDocument,
    
    // Settings
    getSettings,
    getSetting,
    updateSetting,
    
    // Reports
    getAllReports,
    getFinancialReport,
    getPropertyReport,
    
    // Backup & Restore
    backupDatabase,
    restoreDatabase,
    
    // Export
    exportToCSV
};

