# SMFinancial - Offline Desktop Financial Management Application

A comprehensive offline desktop application for financial management, property management, HR, and SACCO operations built with Electron.js.

## Features

### Financial Management
- General Ledger (GL) accounts
- Financial transactions
- Comprehensive reporting

### Property Management
- Property listings
- Tenant management
- Lease tracking
- Maintenance scheduling

### HR Management
- Employee database
- Payroll processing
- Attendance tracking

### SACCO Management
- Member management
- Loan processing
- Savings tracking
- Share management

### Export Capabilities
- CSV export
- Excel export
- Database backup/restore

## Technology Stack

| Component | Technology |
|-----------|------------|
| Desktop Wrapper | Electron.js |
| Backend Server | Node.js + Express |
| Database | SQLite (better-sqlite3) |
| Charts | Chart.js |
| Icons | Font Awesome |
| Excel Export | exceljs |
| CSV Export | csv-writer |
| Packaging | electron-builder |

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

```bash
# Install dependencies
npm install

# Run in development mode
npm start
```

### Build for Production

```bash
npm run build
```

The built executable will be in the `dist` folder.

## Project Structure

```
SMFinancial/
├── package.json
├── main.js                 # Electron main process
├── preload.js             # Preload script
├── SMFinancial/
│   ├── index.html         # Main application
│   ├── css/               # Styles
│   ├── js/                # Frontend JavaScript
│   └── icons/             # Application icons
├── src/
│   └── backend/
│       ├── server.js      # Express server
│       └── database/
│           ├── db.js      # Database connection
│           └── operations.js  # CRUD operations
├── dist/                  # Build output
└── README.md
```

## License

MIT

