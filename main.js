/* ========================================
   SMFinancial - Electron Main Process
   Desktop Application Entry Point
   ======================================== */

const { app, BrowserWindow, Menu, Tray, ipcMain, dialog, shell, nativeImage } = require('electron');
const path = require('path');
const log = require('electron-log');

// Configure logging
log.transports.file.level = 'info';
log.transports.file.maxSize = 10 * 1024 * 1024; // 10MB
log.transports.console.level = 'debug';

// Log startup
log.info('='.repeat(50));
log.info('SMFinancial Desktop Application Starting...');
log.info('App Version:', app.getVersion());
log.info('Electron Version:', process.versions.electron);
log.info('Node Version:', process.versions.node);
log.info('Platform:', process.platform);
log.info('='.repeat(50));

// Global exception handler
process.on('uncaughtException', (error) => {
    log.error('Uncaught Exception:', error);
    dialog.showErrorBox('Error', `An unexpected error occurred: ${error.message}`);
    app.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    log.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Import modules
const { initDatabase, getDatabase } = require('./src/backend/database/db');
const { startServer, stopServer } = require('./src/backend/server');

let mainWindow = null;
let tray = null;
let isQuitting = false;

// Get user data path for database
const userDataPath = app.getPath('userData');
const dbPath = path.join(userDataPath, 'data', 'smfinancial.db');

log.info('User Data Path:', userDataPath);
log.info('Database Path:', dbPath);

function createWindow() {
    log.info('Creating main window...');

    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1024,
        minHeight: 700,
        title: 'SMFinancial - Business Management System',
        icon: path.join(__dirname, 'SMFinancial', 'icons', 'icon.svg'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js'),
            webSecurity: true
        },
        show: false,
        backgroundColor: '#ffffff'
    });

    // Load the app
    const indexPath = path.join(__dirname, 'SMFinancial', 'index.html');
    log.info('Loading:', indexPath);
    mainWindow.loadFile(indexPath);

    // Show window when ready
    mainWindow.once('ready-to-show', () => {
        log.info('Window ready to show');
        mainWindow.show();
        
        // Open DevTools in development
        if (process.argv.includes('--dev')) {
            mainWindow.webContents.openDevTools();
        }
    });

    // Handle window close
    mainWindow.on('close', (event) => {
        if (!isQuitting) {
            event.preventDefault();
            mainWindow.hide();
            log.info('Window hidden to tray');
        }
    });

    mainWindow.on('closed', () => {
        log.info('Window closed');
        mainWindow = null;
    });

    // Create application menu
    createMenu();

    log.info('Main window created successfully');
}

function createMenu() {
    const template = [
        {
            label: 'File',
            submenu: [
                {
                    label: 'Export Data',
                    accelerator: 'CmdOrCtrl+E',
                    click: () => {
                        mainWindow.webContents.send('menu-export');
                    }
                },
                {
                    label: 'Import Data',
                    accelerator: 'CmdOrCtrl+I',
                    click: () => {
                        mainWindow.webContents.send('menu-import');
                    }
                },
                { type: 'separator' },
                {
                    label: 'Backup Database',
                    click: async () => {
                        const result = await dialog.showSaveDialog(mainWindow, {
                            title: 'Backup Database',
                            defaultPath: `smfinancial_backup_${new Date().toISOString().split('T')[0]}.db`,
                            filters: [{ name: 'SQLite Database', extensions: ['db'] }]
                        });
                        if (!result.canceled && result.filePath) {
                            mainWindow.webContents.send('backup-database', result.filePath);
                        }
                    }
                },
                {
                    label: 'Restore Database',
                    click: async () => {
                        const result = await dialog.showOpenDialog(mainWindow, {
                            title: 'Restore Database',
                            filters: [{ name: 'SQLite Database', extensions: ['db'] }],
                            properties: ['openFile']
                        });
                        if (!result.canceled && result.filePaths.length > 0) {
                            mainWindow.webContents.send('restore-database', result.filePaths[0]);
                        }
                    }
                },
                { type: 'separator' },
                {
                    label: 'Exit',
                    accelerator: 'Alt+F4',
                    click: () => {
                        isQuitting = true;
                        app.quit();
                    }
                }
            ]
        },
        {
            label: 'Edit',
            submenu: [
                { role: 'undo' },
                { role: 'redo' },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { role: 'selectAll' }
            ]
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { role: 'forceReload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'resetZoom' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { type: 'separator' },
                { role: 'togglefullscreen' }
            ]
        },
        {
            label: 'Window',
            submenu: [
                { role: 'minimize' },
                { role: 'close' },
                { type: 'separator' },
                {
                    label: 'Always on Top',
                    type: 'checkbox',
                    checked: false,
                    click: (menuItem) => {
                        mainWindow.setAlwaysOnTop(menuItem.checked);
                    }
                }
            ]
        },
        {
            label: 'Help',
            submenu: [
                {
                    label: 'About SMFinancial',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'About SMFinancial',
                            message: 'SMFinancial - Business Management System',
                            detail: `Version: 1.0.0\nElectron: ${process.versions.electron}\nNode: ${process.versions.node}\n\nA comprehensive offline business management solution.`
                        });
                    }
                },
                { type: 'separator' },
                {
                    label: 'Open Data Folder',
                    click: () => {
                        shell.openPath(path.join(userDataPath, 'data'));
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

function createTray() {
    log.info('Creating system tray...');

    // Create a simple tray icon
    const iconPath = path.join(__dirname, 'SMFinancial', 'icons', 'icon.svg');
    let trayIcon;
    
    try {
        trayIcon = nativeImage.createFromPath(iconPath);
        if (trayIcon.isEmpty()) {
            // Create a simple colored icon if file not found
            trayIcon = nativeImage.createEmpty();
        }
    } catch (e) {
        log.warn('Could not load tray icon:', e);
        trayIcon = nativeImage.createEmpty();
    }

    tray = new Tray(trayIcon);
    tray.setToolTip('SMFinancial - Business Management System');

    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Open SMFinancial',
            click: () => {
                if (mainWindow) {
                    mainWindow.show();
                    mainWindow.focus();
                }
            }
        },
        { type: 'separator' },
        {
            label: 'Backup Database',
            click: async () => {
                const result = await dialog.showSaveDialog({
                    title: 'Backup Database',
                    defaultPath: `smfinancial_backup_${new Date().toISOString().split('T')[0]}.db`,
                    filters: [{ name: 'SQLite Database', extensions: ['db'] }]
                });
                if (!result.canceled && result.filePath) {
                    mainWindow.webContents.send('backup-database', result.filePath);
                }
            }
        },
        { type: 'separator' },
        {
            label: 'Exit',
            click: () => {
                isQuitting = true;
                app.quit();
            }
        }
    ]);

    tray.setContextMenu(contextMenu);

    tray.on('double-click', () => {
        if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
        }
    });

    log.info('System tray created');
}

// App ready event
app.whenReady().then(async () => {
    log.info('App is ready');

    try {
        // Initialize database
        log.info('Initializing database...');
        await initDatabase(dbPath);
        log.info('Database initialized successfully');

        // Start backend server
        log.info('Starting backend server...');
        await startServer();
        log.info('Backend server started on http://localhost:5000');

        // Create window and tray
        createWindow();
        createTray();

        log.info('Application startup complete');
    } catch (error) {
        log.error('Error during startup:', error);
        dialog.showErrorBox('Startup Error', `Failed to start application: ${error.message}`);
        app.exit(1);
    }
});

// Handle all windows closed
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        // On Windows/Linux, don't quit when all windows closed
        // App runs in system tray
    }
});

// Handle activate (macOS)
app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    } else {
        mainWindow.show();
    }
});

// Handle before quit
app.on('before-quit', () => {
    log.info('Application quitting...');
    isQuitting = true;
    stopServer();
});

// Handle quit
app.on('quit', () => {
    log.info('Application quit');
});

// IPC Handlers for database operations
const { 
    getAllAccounts, 
    createAccount, 
    updateAccount, 
    deleteAccount,
    getAllTransactions,
    createTransaction,
    getAllProperties,
    createProperty,
    updateProperty,
    deleteProperty,
    getAllTenants,
    createTenant,
    updateTenant,
    deleteTenant,
    getAllEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getAllInvoices,
    createInvoice,
    updateInvoice,
    getSaccoMembers,
    createSaccoMember,
    getSaccoLoans,
    createSaccoLoan,
    getInventoryItems,
    createInventoryItem,
    getAllReports,
    backupDatabase,
    restoreDatabase
} = require('./src/backend/database/operations');

// Financial Accounts
ipcMain.handle('get-accounts', async () => {
    return getAllAccounts();
});

ipcMain.handle('create-account', async (event, account) => {
    return createAccount(account);
});

ipcMain.handle('update-account', async (event, id, account) => {
    return updateAccount(id, account);
});

ipcMain.handle('delete-account', async (event, id) => {
    return deleteAccount(id);
});

// Transactions
ipcMain.handle('get-transactions', async () => {
    return getAllTransactions();
});

ipcMain.handle('create-transaction', async (event, transaction) => {
    return createTransaction(transaction);
});

// Properties
ipcMain.handle('get-properties', async () => {
    return getAllProperties();
});

ipcMain.handle('create-property', async (event, property) => {
    return createProperty(property);
});

ipcMain.handle('update-property', async (event, id, property) => {
    return updateProperty(id, property);
});

ipcMain.handle('delete-property', async (event, id) => {
    return deleteProperty(id);
});

// Tenants
ipcMain.handle('get-tenants', async () => {
    return getAllTenants();
});

ipcMain.handle('create-tenant', async (event, tenant) => {
    return createTenant(tenant);
});

ipcMain.handle('update-tenant', async (event, id, tenant) => {
    return updateTenant(id, tenant);
});

ipcMain.handle('delete-tenant', async (event, id) => {
    return deleteTenant(id);
});

// Employees
ipcMain.handle('get-employees', async () => {
    return getAllEmployees();
});

ipcMain.handle('create-employee', async (event, employee) => {
    return createEmployee(employee);
});

ipcMain.handle('update-employee', async (event, id, employee) => {
    return updateEmployee(id, employee);
});

ipcMain.handle('delete-employee', async (event, id) => {
    return deleteEmployee(id);
});

// Invoices
ipcMain.handle('get-invoices', async () => {
    return getAllInvoices();
});

ipcMain.handle('create-invoice', async (event, invoice) => {
    return createInvoice(invoice);
});

ipcMain.handle('update-invoice', async (event, id, invoice) => {
    return updateInvoice(id, invoice);
});

// SACCO
ipcMain.handle('get-sacco-members', async () => {
    return getSaccoMembers();
});

ipcMain.handle('create-sacco-member', async (event, member) => {
    return createSaccoMember(member);
});

ipcMain.handle('get-sacco-loans', async () => {
    return getSaccoLoans();
});

ipcMain.handle('create-sacco-loan', async (event, loan) => {
    return createSaccoLoan(loan);
});

// Inventory
ipcMain.handle('get-inventory', async () => {
    return getInventoryItems();
});

ipcMain.handle('create-inventory-item', async (event, item) => {
    return createInventoryItem(item);
});

// Reports
ipcMain.handle('get-reports', async () => {
    return getAllReports();
});

// Backup/Restore
ipcMain.handle('backup-database', async (event, filePath) => {
    return backupDatabase(filePath);
});

ipcMain.handle('restore-database', async (event, filePath) => {
    return restoreDatabase(filePath);
});

// Export handlers
ipcMain.handle('export-csv', async (event, data, filename) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Export to CSV',
        defaultPath: filename,
        filters: [{ name: 'CSV Files', extensions: ['csv'] }]
    });
    if (!result.canceled && result.filePath) {
        const fs = require('fs');
        fs.writeFileSync(result.filePath, data);
        return { success: true, path: result.filePath };
    }
    return { success: false };
});

ipcMain.handle('export-excel', async (event, data, filename) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Export to Excel',
        defaultPath: filename,
        filters: [{ name: 'Excel Files', extensions: ['xlsx'] }]
    });
    if (!result.canceled && result.filePath) {
        const ExcelJS = require('exceljs');
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Data');
        
        // Add headers
        if (data.headers && data.rows) {
            worksheet.addRows([data.headers, ...data.rows]);
        }
        
        await workbook.xlsx.writeFile(result.filePath);
        return { success: true, path: result.filePath };
    }
    return { success: false };
});

ipcMain.handle('export-pdf', async (event, data, filename) => {
    const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Export to PDF',
        defaultPath: filename,
        filters: [{ name: 'PDF Files', extensions: ['pdf'] }]
    });
    if (!result.canceled && result.filePath) {
        // PDF generation handled in renderer
        return { success: true, path: result.filePath, content: data };
    }
    return { success: false };
});

// Get app info
ipcMain.handle('get-app-info', async () => {
    return {
        version: app.getVersion(),
        electronVersion: process.versions.electron,
        nodeVersion: process.versions.node,
        platform: process.platform,
        userDataPath: userDataPath,
        dbPath: dbPath
    };
});

log.info('IPC handlers registered');

