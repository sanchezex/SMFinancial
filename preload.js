/* ========================================
   SMFinancial - Preload Script
   Secure Bridge Between Renderer and Main Process
   ======================================== */

const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // App Information
    getAppInfo: () => ipcRenderer.invoke('get-app-info'),
    
    // Financial Accounts
    getAccounts: () => ipcRenderer.invoke('get-accounts'),
    createAccount: (account) => ipcRenderer.invoke('create-account', account),
    updateAccount: (id, account) => ipcRenderer.invoke('update-account', id, account),
    deleteAccount: (id) => ipcRenderer.invoke('delete-account', id),
    
    // Transactions
    getTransactions: () => ipcRenderer.invoke('get-transactions'),
    createTransaction: (transaction) => ipcRenderer.invoke('create-transaction', transaction),
    
    // Properties
    getProperties: () => ipcRenderer.invoke('get-properties'),
    createProperty: (property) => ipcRenderer.invoke('create-property', property),
    updateProperty: (id, property) => ipcRenderer.invoke('update-property', id, property),
    deleteProperty: (id) => ipcRenderer.invoke('delete-property', id),
    
    // Tenants
    getTenants: () => ipcRenderer.invoke('get-tenants'),
    createTenant: (tenant) => ipcRenderer.invoke('create-tenant', tenant),
    updateTenant: (id, tenant) => ipcRenderer.invoke('update-tenant', id, tenant),
    deleteTenant: (id) => ipcRenderer.invoke('delete-tenant', id),
    
    // Employees
    getEmployees: () => ipcRenderer.invoke('get-employees'),
    createEmployee: (employee) => ipcRenderer.invoke('create-employee', employee),
    updateEmployee: (id, employee) => ipcRenderer.invoke('update-employee', id, employee),
    deleteEmployee: (id) => ipcRenderer.invoke('delete-employee', id),
    
    // Invoices
    getInvoices: () => ipcRenderer.invoke('get-invoices'),
    createInvoice: (invoice) => ipcRenderer.invoke('create-invoice', invoice),
    updateInvoice: (id, invoice) => ipcRenderer.invoke('update-invoice', id, invoice),
    
    // SACCO
    getSaccoMembers: () => ipcRenderer.invoke('get-sacco-members'),
    createSaccoMember: (member) => ipcRenderer.invoke('create-sacco-member', member),
    getSaccoLoans: () => ipcRenderer.invoke('get-sacco-loans'),
    createSaccoLoan: (loan) => ipcRenderer.invoke('create-sacco-loan', loan),
    
    // Inventory
    getInventory: () => ipcRenderer.invoke('get-inventory'),
    createInventoryItem: (item) => ipcRenderer.invoke('create-inventory-item', item),
    
    // Reports
    getReports: () => ipcRenderer.invoke('get-reports'),
    
    // Backup & Restore
    backupDatabase: (filePath) => ipcRenderer.invoke('backup-database', filePath),
    restoreDatabase: (filePath) => ipcRenderer.invoke('restore-database', filePath),
    
    // Export Functions
    exportCSV: (data, filename) => ipcRenderer.invoke('export-csv', data, filename),
    exportExcel: (data, filename) => ipcRenderer.invoke('export-excel', data, filename),
    exportPDF: (data, filename) => ipcRenderer.invoke('export-pdf', data, filename),
    
    // Menu Events
    onMenuExport: (callback) => ipcRenderer.on('menu-export', callback),
    onMenuImport: (callback) => ipcRenderer.on('menu-import', callback),
    onBackupDatabase: (callback) => ipcRenderer.on('backup-database', (event, filePath) => callback(filePath)),
    onRestoreDatabase: (callback) => ipcRenderer.on('restore-database', (event, filePath) => callback(filePath)),
    
    // Remove listeners
    removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
    
    // Platform info
    platform: process.platform
});

console.log('Preload script loaded - electronAPI exposed to renderer');

