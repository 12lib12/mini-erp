-- V5: Invoices

-- 1. Invoice headers
CREATE TABLE invoices (
    id BIGSERIAL PRIMARY KEY,
    invoice_number VARCHAR(20) NOT NULL UNIQUE,
    so_id BIGINT REFERENCES sales_orders(id),
    customer_id BIGINT NOT NULL REFERENCES customers(id),
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
    tax_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    tax_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    grand_total DECIMAL(15,2) NOT NULL DEFAULT 0,
    paid_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'Unpaid',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_inv_number ON invoices(invoice_number);
CREATE INDEX idx_inv_customer ON invoices(customer_id);
CREATE INDEX idx_inv_status ON invoices(status);

-- 2. Invoice line items
CREATE TABLE invoice_items (
    id BIGSERIAL PRIMARY KEY,
    invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    line_no INTEGER NOT NULL,
    description VARCHAR(500) NOT NULL,
    qty INTEGER NOT NULL,
    unit VARCHAR(10) NOT NULL DEFAULT 'pcs',
    unit_price DECIMAL(15,2) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    CONSTRAINT uq_invoice_line UNIQUE (invoice_id, line_no)
);

CREATE INDEX idx_invi_invoice ON invoice_items(invoice_id);
