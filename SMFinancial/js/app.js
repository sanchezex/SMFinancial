/* ========================================
   SMFinancial - Business Management System
   JavaScript Application Logic
   ======================================== */

// Global State Variables
let currentModule = 'dashboard';
let sidebarCollapsed = false;
let notificationsOpen = false;
let deferredPrompt = null;

// Initialize Application on DOM Load
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    
    // Set up PWA install handlers
    setupPWA();
});

function setupPWA() {
    // Show the floating install button by default
    const floatingBtn = document.getElementById('floatingInstallBtn');
    if (floatingBtn) {
        floatingBtn.style.display = 'flex';
    }
    
    // Listen for the beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevent Chrome 67 and earlier from automatically showing the prompt
        e.preventDefault();
        // Stash the event so it can be triggered later
        deferredPrompt = e;
        // Show the floating install button at top
        const floatingBtn = document.getElementById('floatingInstallBtn');
        const installBtn = document.getElementById('installBtn');
        if (floatingBtn) {
            floatingBtn.style.display = 'flex';
        }
        if (installBtn) {
            installBtn.style.display = 'flex';
        }
    });
    
    // Handle successful installation
    window.addEventListener('appinstalled', (evt) => {
        console.log('App installed successfully');
        const floatingBtn = document.getElementById('floatingInstallBtn');
        const installBtn = document.getElementById('installBtn');
        if (floatingBtn) {
            floatingBtn.style.display = 'none';
        }
        if (installBtn) {
            installBtn.style.display = 'none';
        }
        showToast('App installed successfully!', 'success');
    });
}

function initializeApp() {
    // Set up navigation click handlers
    setupNavigation();
    
    // Set up module tabs
    setupModuleTabs();
    
    // Initialize charts if on dashboard
    initCharts();
    
    // Check for saved preferences
    loadPreferences();
    
    console.log('SMFinancial App Initialized');
}

// ========================================
// Navigation Functions 
// ========================================

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const moduleName = this.getAttribute('data-module');
            
            if (moduleName) {
                showModule(moduleName);
                
                // Update active state in sidebar
                updateNavActive(this);
            }
        });
    });
}

function showModule(moduleName) {
    // Hide all modules
    const modules = document.querySelectorAll('.module');
    modules.forEach(mod => mod.classList.remove('active'));
    
    // Show selected module
    const targetModule = document.getElementById(`module-${moduleName}`);
    
    if (targetModule) {
        targetModule.classList.add('active');
        currentModule = moduleName;
        
        // Update navigation active state
        updateNavActive(document.querySelector(`[data-module="${moduleName}"]`));
        
        // Scroll to top
        window.scrollTo(0, 0);
        
        console.log(`Showing module: ${moduleName}`);
        
        // Reinitialize charts if needed
        if (moduleName === 'dashboard') {
            setTimeout(initCharts, 100);
        }
    }
}

function updateNavActive(activeItem) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    
    if (activeItem) {
        activeItem.classList.add('active');
    }
}

// ========================================
// Sidebar Toggle Functionality
// ========================================

function toggleSidebar() {
    sidebarCollapsed = !sidebarCollapsed;
    
    const sidebar = document.getElementById('sidebar');
    
    if (sidebar) {
        if (sidebarCollapsed) {
            sidebar.classList.add('collapsed');
        } else {
            sidebar.classList.remove('collapsed');
        }
    }
    
    // Save preference
    localStorage.setItem('sidebarCollapsed', sidebarCollapsed);
}

function toggleMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

// ========================================
// Module Tabs Functionality
// ========================================

function setupModuleTabs() {
    const tabs = document.querySelectorAll('.module-tabs .tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            const parentModule = this.closest('.module');
            
            if (parentModule && tabName) {
                // Update tab active state
                const parentTabs = parentModule.querySelectorAll('.module-tabs .tab');
                parentTabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                
                // Update tab content visibility
                const tabContents = parentModule.querySelectorAll('.tab-content');
                tabContents.forEach(content => content.classList.remove('active'));
                
                const targetContent = document.getElementById(`tab-${tabName}`);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            }
        });
    });
}

// ========================================
// Modal Functions
// ========================================

function openModal(modalType) {
    const modalOverlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    if (!modalOverlay || !modalTitle || !modalBody) return;
    
    // Set modal content based on type
    let title = 'Modal';
    let content = '';
    
    switch(modalType) {
        case 'addTransaction':
            title = 'Add Transaction';
            content = getAddTransactionForm();
            break;
        case 'addMember':
            title = 'Add SACCO Member';
            content = getAddMemberForm();
            break;
        case 'addProperty':
            title = 'Add Property';
            content = getAddPropertyForm();
            break;
        case 'addContact':
            title = 'Add Contact';
            content = getAddContactForm();
            break;
        case 'addEmployee':
            title = 'Add Employee';
            content = getAddEmployeeForm();
            break;
        case 'addItem':
            title = 'Add Inventory Item';
            content = getAddItemForm();
            break;
        case 'createPurchaseOrder':
            title = 'Create Purchase Order';
            content = getPurchaseOrderForm();
            break;
        case 'uploadDocument':
            title = 'Upload Document';
            content = getUploadDocumentForm();
            break;
        default:
            title = 'Form';
            content = '<p>Form content here</p>';
    }
    
    modalTitle.textContent = title;
    modalBody.innerHTML = content;
    
    modalOverlay.classList.add('active');
}

function closeModal(event) {
    if (event && event.target !== event.currentTarget) return;
    closeAllModals();
}

function closeAllModals() {
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) {
        modalOverlay.classList.remove('active');
    }
}

function saveModalData() {
    // Handle form submission
    console.log('Saving modal data...');
    
    // Show success message (in real app, would save to database)
    alert('Data saved successfully!');
    
    closeAllModals();
}

// ========================================
// Modal Form Templates
// ========================================

function getAddTransactionForm() {
    return `
        <form>
            <div class="form-group">
                <label>Transaction Type</label>
                <select>
                    <option>Income</option>
                    <option>Expense</option>
                </select>
            </div>
            <div class="form-group">
                <label>Account</label>
                <select>
                    <option>Cash at Bank</option>
                    <option>Accounts Receivable</option>
                    <option>Petty Cash</option>
                </select>
            </div>
            <div class="form-group">
                <label>Amount</label>
                <input type="number" placeholder="Enter amount">
            </div>
            <div class="form-group">
                <label>Description</label>
                <input type="text" placeholder="Enter description">
            </div>
            <div class="form-group">
                <label>Date</label>
                <input type="date">
            </div>
            <div class="form-group">
                <label>Reference</label>
                <input type="text" placeholder="Enter reference number">
            </div>
        </form>
    `;
}

function getAddMemberForm() {
    return `
        <form>
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" placeholder="Enter full name">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" placeholder="Enter email">
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="tel" placeholder="Enter phone number">
            </div>
            <div class="form-group">
                <label>ID Number</label>
                <input type="text" placeholder="Enter ID number">
            </div>
            <div class="form-group">
                <label>Date of Birth</label>
                <input type="date">
            </div>
            <div class="form-group">
                <label>Address</label>
                <input type="text" placeholder="Enter address">
            </div>
            <div class="form-group">
                <label>Membership Type</label>
                <select>
                    <option>Regular</option>
                    <option>Premium</option>
                    <option>VIP</option>
                </select>
            </div>
        </form>
    `;
}

function getAddPropertyForm() {
    return `
        <form>
            <div class="form-group">
                <label>Property Name</label>
                <input type="text" placeholder="Enter property name">
            </div>
            <div class="form-group">
                <label>Property Type</label>
                <select>
                    <option>Apartment</option>
                    <option>House</option>
                    <option>Commercial</option>
                    <option>Office</option>
                    <option>Villa</option>
                </select>
            </div>
            <div class="form-group">
                <label>Address</label>
                <input type="text" placeholder="Enter address">
            </div>
            <div class="form-group">
                <label>Number of Units</label>
                <input type="number" placeholder="Enter number of units">
            </div>
            <div class="form-group">
                <label>Monthly Rent</label>
                <input type="number" placeholder="Enter monthly rent">
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea placeholder="Enter description" rows="3"></textarea>
            </div>
        </form>
    `;
}

function getAddContactForm() {
    return `
        <form>
            <div class="form-group">
                <label>Contact Name</label>
                <input type="text" placeholder="Enter contact name">
            </div>
            <div class="form-group">
                <label>Company</label>
                <input type="text" placeholder="Enter company name">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" placeholder="Enter email">
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="tel" placeholder="Enter phone number">
            </div>
            <div class="form-group">
                <label>Contact Type</label>
                <select>
                    <option>Lead</option>
                    <option>Customer</option>
                    <option>Vendor</option>
                    <option>Partner</option>
                </select>
            </div>
            <div class="form-group">
                <label>Notes</label>
                <textarea placeholder="Enter notes" rows="3"></textarea>
            </div>
        </form>
    `;
}

function getAddEmployeeForm() {
    return `
        <form>
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" placeholder="Enter full name">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" placeholder="Enter email">
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="tel" placeholder="Enter phone number">
            </div>
            <div class="form-group">
                <label>Department</label>
                <select>
                    <option>Property Management</option>
                    <option>Finance</option>
                    <option>HR</option>
                    <option>IT</option>
                    <option>Operations</option>
                </select>
            </div>
            <div class="form-group">
                <label>Position</label>
                <input type="text" placeholder="Enter position">
            </div>
            <div class="form-group">
                <label>Start Date</label>
                <input type="date">
            </div>
            <div class="form-group">
                <label>Salary</label>
                <input type="number" placeholder="Enter salary">
            </div>
        </form>
    `;
}

function getAddItemForm() {
    return `
        <form>
            <div class="form-group">
                <label>Item Name</label>
                <input type="text" placeholder="Enter item name">
            </div>
            <div class="form-group">
                <label>Item Code</label>
                <input type="text" placeholder="Enter item code">
            </div>
            <div class="form-group">
                <label>Category</label>
                <select>
                    <option>Furniture</option>
                    <option>Electronics</option>
                    <option>Maintenance</option>
                    <option>Office Supplies</option>
                </select>
            </div>
            <div class="form-group">
                <label>Quantity</label>
                <input type="number" placeholder="Enter quantity">
            </div>
            <div class="form-group">
                <label>Unit Price</label>
                <input type="number" placeholder="Enter unit price">
            </div>
            <div class="form-group">
                <label>Reorder Level</label>
                <input type="number" placeholder="Enter reorder level">
            </div>
        </form>
    `;
}

function getPurchaseOrderForm() {
    return `
        <form>
            <div class="form-group">
                <label>Supplier</label>
                <select>
                    <option>Office Supplies Co</option>
                    <option>Maintenance Experts</option>
                    <option>Tech Supplies Inc</option>
                </select>
            </div>
            <div class="form-group">
                <label>PO Number</label>
                <input type="text" placeholder="Auto-generated" disabled>
            </div>
            <div class="form-group">
                <label>Expected Delivery Date</label>
                <input type="date">
            </div>
            <div class="form-group">
                <label>Items</label>
                <textarea placeholder="List items to order" rows="3"></textarea>
            </div>
            <div class="form-group">
                <label>Notes</label>
                <textarea placeholder="Enter notes" rows="2"></textarea>
            </div>
        </form>
    `;
}

function getUploadDocumentForm() {
    return `
        <form>
            <div class="form-group">
                <label>Document Name</label>
                <input type="text" placeholder="Enter document name">
            </div>
            <div class="form-group">
                <label>Category</label>
                <select>
                    <option>Contracts</option>
                    <option>Invoices</option>
                    <option>Reports</option>
                    <option>Property Documents</option>
                    <option>HR Documents</option>
                    <option>Other</option>
                </select>
            </div>
            <div class="form-group">
                <label>Upload File</label>
                <input type="file">
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea placeholder="Enter description" rows="3"></textarea>
            </div>
        </form>
    `;
}

// ========================================
// Notifications Functions
// ========================================

function showNotifications() {
    const panel = document.getElementById('notificationsPanel');
    if (panel) {
        panel.classList.toggle('active');
        notificationsOpen = panel.classList.contains('active');
    }
}

function closeNotifications() {
    const panel = document.getElementById('notificationsPanel');
    if (panel) {
        panel.classList.remove('active');
        notificationsOpen = false;
    }
}

function showMessages() {
    alert('Messages feature coming soon!');
}

// ========================================
// User Menu Functions
// ========================================

function toggleUserMenu() {
    alert('User menu coming soon!');
}

// ========================================
// Dashboard Functions
// ========================================

function refreshDashboard() {
    console.log('Refreshing dashboard...');
    
    // Show loading state
    const contentArea = document.getElementById('content-area');
    if (contentArea) {
        contentArea.style.opacity = '0.5';
    }
    
    // Simulate refresh
    setTimeout(() => {
        if (contentArea) {
            contentArea.style.opacity = '1';
        }
        
        // Reinitialize charts
        initCharts();
        
        console.log('Dashboard refreshed');
    }, 1000);
}

function exportDashboard() {
    alert('Exporting dashboard data...');
}

// ========================================
// Charts Initialization
// ========================================

function initCharts() {
    // Check if Chart.js is loaded
    if (typeof Chart === 'undefined') {
        // Load Chart.js dynamically
        loadChartJS();
        return;
    }
    
    // Revenue Chart
    const revenueChartEl = document.getElementById('revenueChart');
    if (revenueChartEl) {
        // Destroy existing chart if it exists
        const existingChart = Chart.getChart(revenueChartEl);
        if (existingChart) {
            existingChart.destroy();
        }
        
        new Chart(revenueChartEl, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Revenue',
                    data: [65000, 72000, 68000, 85000, 92000, 88000, 95000, 102000, 98000, 110000, 125000, 140000],
                    borderColor: '#4f46e5',
                    backgroundColor: 'rgba(79, 70, 229, 0.1)',
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'Expenses',
                    data: [45000, 52000, 48000, 55000, 62000, 58000, 65000, 72000, 68000, 75000, 85000, 90000],
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Occupancy Chart
    const occupancyChartEl = document.getElementById('occupancyChart');
    if (occupancyChartEl) {
        const existingChart = Chart.getChart(occupancyChartEl);
        if (existingChart) {
            existingChart.destroy();
        }
        
        new Chart(occupancyChartEl, {
            type: 'doughnut',
            data: {
                labels: ['Occupied', 'Vacant', 'Maintenance'],
                datasets: [{
                    data: [142, 14, 8],
                    backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right'
                    }
                }
            }
        });
    }
    
    // Property Type Chart
    const propertyTypeChartEl = document.getElementById('propertyTypeChart');
    if (propertyTypeChartEl) {
        const existingChart = Chart.getChart(propertyTypeChartEl);
        if (existingChart) {
            existingChart.destroy();
        }
        
        new Chart(propertyTypeChartEl, {
            type: 'bar',
            data: {
                labels: ['Apartments', 'Houses', 'Commercial', 'Offices', 'Villas'],
                datasets: [{
                    label: 'Properties',
                    data: [45, 30, 25, 20, 15],
                    backgroundColor: '#4f46e5'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    // Property Revenue Chart
    const propertyRevenueChartEl = document.getElementById('propertyRevenueChart');
    if (propertyRevenueChartEl) {
        const existingChart = Chart.getChart(propertyRevenueChartEl);
        if (existingChart) {
            existingChart.destroy();
        }
        
        new Chart(propertyRevenueChartEl, {
            type: 'pie',
            data: {
                labels: ['Downtown', 'Hillside', 'Business Park', 'Other'],
                datasets: [{
                    data: [45, 32, 28, 15],
                    backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right'
                    }
                }
            }
        });
    }
}

function loadChartJS() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    script.onload = function() {
        initCharts();
    };
    document.head.appendChild(script);
}

// ========================================
// Preferences / Local Storage
// ========================================

function loadPreferences() {
    // Load sidebar state
    const savedSidebarState = localStorage.getItem('sidebarCollapsed');
    if (savedSidebarState === 'true') {
        sidebarCollapsed = true;
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.add('collapsed');
        }
    }
    
    console.log('Preferences loaded');
}

function savePreferences() {
    localStorage.setItem('sidebarCollapsed', sidebarCollapsed);
}

// ========================================
// Utility Functions
// ========================================

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    }).format(new Date(date));
}

function showToast(message, type = 'info') {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 24px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#4f46e5'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ========================================
// Search Functionality
// ========================================

function handleSearch(query) {
    console.log('Searching for:', query);
    
    // In a real application, this would search through database
    // For now, we'll just log the search
    
    if (query.length > 2) {
        // Could implement actual search here
    }
}

// Add search functionality to search box
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.querySelector('.search-box input');
    
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            handleSearch(e.target.value);
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleSearch(e.target.value);
            }
        });
    }
});

// ========================================
// Export Functions (Placeholder)
// ========================================

function exportToExcel() {
    alert('Excel export feature coming soon!');
}

function exportToPDF() {
    alert('PDF export feature coming soon!');
}

function exportToCSV() {
    alert('CSV export feature coming soon!');
}

// ========================================
// Print Functions
// ========================================

function printReport() {
    window.print();
}

// ========================================
// Keyboard Shortcuts
// ========================================

document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + B - Toggle sidebar
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        toggleSidebar();
    }
    
    // Escape - Close modals
    if (e.key === 'Escape') {
        closeAllModals();
        closeNotifications();
    }
});

// ========================================
// Add CSS for dynamic elements
// ========================================

const style = document.createElement('style');
style.textContent = `
    .toast {
        animation: slideIn 0.3s ease;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .modal form .form-group {
        margin-bottom: 16px;
    }
    
    .modal form .form-group label {
        display: block;
        font-size: 13px;
        font-weight: 500;
        color: var(--text-secondary);
        margin-bottom: 6px;
    }
    
    .modal form .form-group input,
    .modal form .form-group select,
    .modal form .form-group textarea {
        width: 100%;
        padding: 10px 14px;
        border: 1px solid var(--border-color);
        border-radius: var(--radius-md);
        font-size: 14px;
        color: var(--text-primary);
        background: var(--bg-white);
    }
    
    .modal form .form-group input:focus,
    .modal form .form-group select:focus,
    .modal form .form-group textarea:focus {
        outline: none;
        border-color: var(--primary-color);
    }
`;
document.head.appendChild(style);

// Export functions to global scope
window.showModule = showModule;
window.toggleSidebar = toggleSidebar;
window.toggleMobileMenu = toggleMobileMenu;
window.openModal = openModal;
window.closeModal = closeModal;
window.closeAllModals = closeAllModals;
window.saveModalData = saveModalData;
window.showNotifications = showNotifications;
window.closeNotifications = closeNotifications;
window.showMessages = showMessages;
window.toggleUserMenu = toggleUserMenu;
window.refreshDashboard = refreshDashboard;
window.exportDashboard = exportDashboard;
window.changeCurrency = changeCurrency;
window.installApp = installApp;
window.handleInstallClick = handleInstallClick;

// Handle install button click
function handleInstallClick() {
    // Check if deferredPrompt is available (PWA install supported)
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the A2HS prompt');
                showToast('Installing SMFinancial...', 'success');
            }
            deferredPrompt = null;
        });
    } else {
        // Show manual installation instructions
        showInstallInstructions();
    }
}

function showInstallInstructions() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isChrome = /Chrome/i.test(navigator.userAgent) && /Google Inc/i.test(navigator.vendor);
    
    let message = '';
    
    if (isMobile) {
        message = 'To install SMFinancial:\n\n1. Tap the menu (three dots) in your browser\n2. Select "Add to Home Screen" or "Install App"\n3. Confirm to add SMFinancial to your apps';
    } else if (isChrome) {
        message = 'To install SMFinancial on desktop:\n\n1. Look for the install icon in the address bar (right side)\n2. Click it to install\n\nOR:\n\n1. Click the menu (three dots) in Chrome\n2. Select "Install SMFinancial"';
    } else {
        message = 'To install SMFinancial:\n\n1. Open this page in Chrome or Edge browser\n2. Look for an install option in the browser menu\n3. Or check the address bar for an install icon';
    }
    
    alert(message);
}

// Currency management
const currencySymbols = {
    'USD': '$', 'EUR': '€', 'GBP': '£', 'KES': 'KSh',
    'NGN': '₦', 'ZAR': 'R', 'GHS': '₵', 'INR': '₹',
    'JPY': '¥', 'CNY': '¥'
};

function changeCurrency() {
    const select = document.getElementById('currencySelect');
    const currency = select.value;
    localStorage.setItem('selectedCurrency', currency);
    
    // Update all currency displays on the page
    updateCurrencyDisplays(currency);
    
    showToast(`Currency changed to ${currency}`, 'success');
}

function updateCurrencyDisplays(currency) {
    const symbol = currencySymbols[currency] || '$';
    
    // Update stat values with new currency
    const statValues = document.querySelectorAll('.stat-value');
    statValues.forEach(el => {
        const text = el.textContent;
        if (text.match(/^[\$\€\£\KSh\₦\R\₵\₹\¥]/)) {
            // Already has currency symbol, skip
        } else if (text.match(/^\d/)) {
            el.textContent = symbol + parseInt(text.replace(/,/g, '')).toLocaleString();
        }
    });
}

function loadSavedCurrency() {
    const saved = localStorage.getItem('selectedCurrency');
    if (saved) {
        const select = document.getElementById('currencySelect');
        if (select) {
            select.value = saved;
            updateCurrencyDisplays(saved);
        }
    }
}

// Initialize currency on load
document.addEventListener('DOMContentLoaded', loadSavedCurrency);

// ========================================
// PWA - Service Worker Registration
// ========================================

// Register service worker for PWA functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered:', registration.scope);
            })
            .catch(error => {
                console.log('SW registration failed:', error);
            });
    });
}

// Function to install the app (PWA)
function installApp() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the A2HS prompt');
            }
            deferredPrompt = null;
        });
    }
}
