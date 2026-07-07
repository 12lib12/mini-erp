-- V8: Seed reference data

-- Seed warehouses
INSERT INTO warehouses (name, code) VALUES
    ('Main Warehouse', 'WH-MAIN'),
    ('Branch A', 'WH-A'),
    ('Branch B', 'WH-B');

-- Seed default company
INSERT INTO companies (name, address, phone) VALUES
    ('ERP Mini', 'Jl. Sudirman No. 123, Jakarta', '+62 21 1234 5678');

-- Seed users (password: admin123)
-- BCrypt hash generated for 'admin123'
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
    ('admin', 'admin@minierp.com', '$2b$10$fu19XnGplvARFe7trvOZaOA1ikQ.h0vbS1ND9fGJSHTls1yeWiZ0W', 'Admin User', 'Administrator'),
    ('manager', 'manager@minierp.com', '$2b$10$fu19XnGplvARFe7trvOZaOA1ikQ.h0vbS1ND9fGJSHTls1yeWiZ0W', 'Manager User', 'Manager'),
    ('staff', 'staff@minierp.com', '$2b$10$fu19XnGplvARFe7trvOZaOA1ikQ.h0vbS1ND9fGJSHTls1yeWiZ0W', 'Staff User', 'Staff');

-- Seed chart of accounts
INSERT INTO chart_of_accounts (account_code, account_name, account_type, normal_balance) VALUES
    ('1-1100', 'Cash', 'Asset', 'Debit'),
    ('1-1200', 'Accounts Receivable', 'Asset', 'Debit'),
    ('1-1300', 'Inventory', 'Asset', 'Debit'),
    ('1-1400', 'Prepaid Expenses', 'Asset', 'Debit'),
    ('2-2100', 'Accounts Payable', 'Liability', 'Credit'),
    ('2-2200', 'Accrued Expenses', 'Liability', 'Credit'),
    ('3-3100', 'Common Stock', 'Equity', 'Credit'),
    ('3-3200', 'Retained Earnings', 'Equity', 'Credit'),
    ('4-1100', 'Sales Revenue', 'Revenue', 'Credit'),
    ('4-1200', 'Other Revenue', 'Revenue', 'Credit'),
    ('5-1100', 'Cost of Goods Sold', 'Expense', 'Debit'),
    ('5-1200', 'Operating Expense', 'Expense', 'Debit'),
    ('5-1300', 'Salary Expense', 'Expense', 'Debit');

-- Seed sample suppliers
INSERT INTO suppliers (name, address, phone, email) VALUES
    ('PT Sumber Rejeki', 'Jl. Industri No. 45, Surabaya', '+62 31 555 1234', 'sales@sumberrejeki.co.id'),
    ('CV Makmur Jaya', 'Jl. Raya Timur No. 78, Bandung', '+62 22 444 5678', 'info@makmurjaya.co.id'),
    ('UD Sejahtera Abadi', 'Jl. Niaga No. 12, Semarang', '+62 24 333 9012', 'contact@sejahtera-abadi.co.id');

-- Seed sample customers
INSERT INTO customers (name, address, phone, email) VALUES
    ('PT Maju Jaya', 'Jl. Thamrin No. 100, Jakarta', '+62 21 555 1111', 'ap@majujaya.co.id'),
    ('CV Sentosa', 'Jl. Sudirman No. 50, Medan', '+62 61 444 2222', 'acc@sentosa.co.id'),
    ('UD Berkah Ilahi', 'Jl. Diponegoro No. 25, Yogyakarta', '+62 274 333 8901', 'cs@berkahilahi.co.id');
