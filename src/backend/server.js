/* ========================================
   SMFinancial - Express Server
   Backend API Server for Electron
   ======================================== */

const express = require('express');
const cors = require('cors');
const path = require('path');
const log = require('electron-log');

// Import database operations
const db = require('./database/db');
const operations = require('./database/operations');

let server = null;
let app = null;

/**
 * Start the Express server
 */
function startServer(port = 5000) {
    return new Promise((resolve, reject) => {
        try {
            // Create Express app
            app = express();
            
            // Middleware
            app.use(cors());
            app.use(express.json());
            app.use(express.urlencoded({ extended: true }));
            
            // Request logging
            app.use((req, res, next) => {
                log.debug(`${req.method} ${req.path}`);
                next();
            });
            
            // Health check endpoint
            app.get('/api/health', (req, res) => {
                res.json({ status: 'ok', timestamp: new Date().toISOString() });
            });
            
            // ========================================
            // ACCOUNTS API
            // ========================================
            app.get('/api/accounts', (req, res) => {
                const result = operations.getAllAccounts();
                res.json(result);
            });
            
            app.get('/api/accounts/:id', (req, res) => {
                const result = operations.getAccountById(req.params.id);
                res.json(result);
            });
            
            app.post('/api/accounts', (req, res) => {
                const result = operations.createAccount(req.body);
                res.json(result);
            });
            
            app.put('/api/accounts/:id', (req, res) => {
                const result = operations.updateAccount(req.params.id, req.body);
                res.json(result);
            });
            
            app.delete('/api/accounts/:id', (req, res) => {
                const result = operations.deleteAccount(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // TRANSACTIONS API
            // ========================================
            app.get('/api/transactions', (req, res) => {
                const result = operations.getAllTransactions();
                res.json(result);
            });
            
            app.get('/api/transactions/:id', (req, res) => {
                const result = operations.getTransactionById(req.params.id);
                res.json(result);
            });
            
            app.post('/api/transactions', (req, res) => {
                const result = operations.createTransaction(req.body);
                res.json(result);
            });
            
            app.delete('/api/transactions/:id', (req, res) => {
                const result = operations.deleteTransaction(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // PROPERTIES API
            // ========================================
            app.get('/api/properties', (req, res) => {
                const result = operations.getAllProperties();
                res.json(result);
            });
            
            app.get('/api/properties/:id', (req, res) => {
                const result = operations.getPropertyById(req.params.id);
                res.json(result);
            });
            
            app.post('/api/properties', (req, res) => {
                const result = operations.createProperty(req.body);
                res.json(result);
            });
            
            app.put('/api/properties/:id', (req, res) => {
                const result = operations.updateProperty(req.params.id, req.body);
                res.json(result);
            });
            
            app.delete('/api/properties/:id', (req, res) => {
                const result = operations.deleteProperty(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // TENANTS API
            // ========================================
            app.get('/api/tenants', (req, res) => {
                const result = operations.getAllTenants();
                res.json(result);
            });
            
            app.get('/api/tenants/:id', (req, res) => {
                const result = operations.getTenantById(req.params.id);
                res.json(result);
            });
            
            app.post('/api/tenants', (req, res) => {
                const result = operations.createTenant(req.body);
                res.json(result);
            });
            
            app.put('/api/tenants/:id', (req, res) => {
                const result = operations.updateTenant(req.params.id, req.body);
                res.json(result);
            });
            
            app.delete('/api/tenants/:id', (req, res) => {
                const result = operations.deleteTenant(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // EMPLOYEES API
            // ========================================
            app.get('/api/employees', (req, res) => {
                const result = operations.getAllEmployees();
                res.json(result);
            });
            
            app.get('/api/employees/:id', (req, res) => {
                const result = operations.getEmployeeById(req.params.id);
                res.json(result);
            });
            
            app.post('/api/employees', (req, res) => {
                const result = operations.createEmployee(req.body);
                res.json(result);
            });
            
            app.put('/api/employees/:id', (req, res) => {
                const result = operations.updateEmployee(req.params.id, req.body);
                res.json(result);
            });
            
            app.delete('/api/employees/:id', (req, res) => {
                const result = operations.deleteEmployee(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // INVOICES API
            // ========================================
            app.get('/api/invoices', (req, res) => {
                const result = operations.getAllInvoices();
                res.json(result);
            });
            
            app.get('/api/invoices/:id', (req, res) => {
                const result = operations.getInvoiceById(req.params.id);
                res.json(result);
            });
            
            app.post('/api/invoices', (req, res) => {
                const result = operations.createInvoice(req.body);
                res.json(result);
            });
            
            app.put('/api/invoices/:id', (req, res) => {
                const result = operations.updateInvoice(req.params.id, req.body);
                res.json(result);
            });
            
            app.delete('/api/invoices/:id', (req, res) => {
                const result = operations.deleteInvoice(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // SACCO MEMBERS API
            // ========================================
            app.get('/api/sacco/members', (req, res) => {
                const result = operations.getSaccoMembers();
                res.json(result);
            });
            
            app.get('/api/sacco/members/:id', (req, res) => {
                const result = operations.getSaccoMemberById(req.params.id);
                res.json(result);
            });
            
            app.post('/api/sacco/members', (req, res) => {
                const result = operations.createSaccoMember(req.body);
                res.json(result);
            });
            
            app.put('/api/sacco/members/:id', (req, res) => {
                const result = operations.updateSaccoMember(req.params.id, req.body);
                res.json(result);
            });
            
            app.delete('/api/sacco/members/:id', (req, res) => {
                const result = operations.deleteSaccoMember(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // SACCO LOANS API
            // ========================================
            app.get('/api/sacco/loans', (req, res) => {
                const result = operations.getSaccoLoans();
                res.json(result);
            });
            
            app.get('/api/sacco/loans/:id', (req, res) => {
                const result = operations.getSaccoLoanById(req.params.id);
                res.json(result);
            });
            
            app.post('/api/sacco/loans', (req, res) => {
                const result = operations.createSaccoLoan(req.body);
                res.json(result);
            });
            
            app.put('/api/sacco/loans/:id', (req, res) => {
                const result = operations.updateSaccoLoan(req.params.id, req.body);
                res.json(result);
            });
            
            app.delete('/api/sacco/loans/:id', (req, res) => {
                const result = operations.deleteSaccoLoan(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // INVENTORY API
            // ========================================
            app.get('/api/inventory', (req, res) => {
                const result = operations.getInventoryItems();
                res.json(result);
            });
            
            app.get('/api/inventory/:id', (req, res) => {
                const result = operations.getInventoryItemById(req.params.id);
                res.json(result);
            });
            
            app.post('/api/inventory', (req, res) => {
                const result = operations.createInventoryItem(req.body);
                res.json(result);
            });
            
            app.put('/api/inventory/:id', (req, res) => {
                const result = operations.updateInventoryItem(req.params.id, req.body);
                res.json(result);
            });
            
            app.delete('/api/inventory/:id', (req, res) => {
                const result = operations.deleteInventoryItem(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // PURCHASE ORDERS API
            // ========================================
            app.get('/api/purchase-orders', (req, res) => {
                const result = operations.getPurchaseOrders();
                res.json(result);
            });
            
            app.post('/api/purchase-orders', (req, res) => {
                const result = operations.createPurchaseOrder(req.body);
                res.json(result);
            });
            
            app.put('/api/purchase-orders/:id', (req, res) => {
                const result = operations.updatePurchaseOrder(req.params.id, req.body);
                res.json(result);
            });
            
            app.delete('/api/purchase-orders/:id', (req, res) => {
                const result = operations.deletePurchaseOrder(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // DOCUMENTS API
            // ========================================
            app.get('/api/documents', (req, res) => {
                const result = operations.getDocuments();
                res.json(result);
            });
            
            app.post('/api/documents', (req, res) => {
                const result = operations.createDocument(req.body);
                res.json(result);
            });
            
            app.delete('/api/documents/:id', (req, res) => {
                const result = operations.deleteDocument(req.params.id);
                res.json(result);
            });
            
            // ========================================
            // SETTINGS API
            // ========================================
            app.get('/api/settings', (req, res) => {
                const result = operations.getSettings();
                res.json(result);
            });
            
            app.get('/api/settings/:key', (req, res) => {
                const result = operations.getSetting(req.params.key);
                res.json(result);
            });
            
            app.put('/api/settings/:key', (req, res) => {
                const result = operations.updateSetting(req.params.key, req.body.value);
                res.json(result);
            });
            
            // ========================================
            // REPORTS API
            // ========================================
            app.get('/api/reports', (req, res) => {
                const result = operations.getAllReports();
                res.json(result);
            });
            
            app.get('/api/reports/financial', (req, res) => {
                const { startDate, endDate } = req.query;
                const result = operations.getFinancialReport(startDate, endDate);
                res.json(result);
            });
            
            app.get('/api/reports/properties', (req, res) => {
                const result = operations.getPropertyReport();
                res.json(result);
            });
            
            // ========================================
            // BACKUP/RESTORE API
            // ========================================
            app.post('/api/backup', (req, res) => {
                const { filePath } = req.body;
                const result = operations.backupDatabase(filePath);
                res.json(result);
            });
            
            app.post('/api/restore', (req, res) => {
                const { filePath } = req.body;
                const result = operations.restoreDatabase(filePath);
                res.json(result);
            });
            
            // Error handling middleware
            app.use((err, req, res, next) => {
                log.error('Server error:', err);
                res.status(500).json({ success: false, error: err.message });
            });
            
            // Start server
            server = app.listen(port, () => {
                log.info(`Server running on http://localhost:${port}`);
                resolve(server);
            });
            
            server.on('error', (error) => {
                log.error('Server error:', error);
                reject(error);
            });
            
        } catch (error) {
            log.error('Failed to start server:', error);
            reject(error);
        }
    });
}

/**
 * Stop the Express server
 */
function stopServer() {
    return new Promise((resolve) => {
        if (server) {
            server.close(() => {
                log.info('Server stopped');
                server = null;
                app = null;
                resolve();
            });
        } else {
            resolve();
        }
    });
}

module.exports = {
    startServer,
    stopServer
};

