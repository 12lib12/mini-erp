-- V4: Sales orders

-- 1. Sales order headers
CREATE TABLE sales_orders (
    id BIGSERIAL PRIMARY KEY,
    so_number VARCHAR(20) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL REFERENCES customers(id),
    so_date DATE NOT NULL,
    notes TEXT,
    subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
    tax_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
    tax_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    grand_total DECIMAL(15,2) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_so_number ON sales_orders(so_number);
CREATE INDEX idx_so_customer ON sales_orders(customer_id);
CREATE INDEX idx_so_status ON sales_orders(status);
CREATE INDEX idx_so_date ON sales_orders(so_date);

-- 2. Sales order line items
CREATE TABLE sales_order_items (
    id BIGSERIAL PRIMARY KEY,
    so_id BIGINT NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
    line_no INTEGER NOT NULL,
    item_id BIGINT NOT NULL REFERENCES items(id),
    qty INTEGER NOT NULL,
    unit VARCHAR(10) NOT NULL DEFAULT 'pcs',
    unit_price DECIMAL(15,2) NOT NULL,
    subtotal DECIMAL(15,2) NOT NULL,
    CONSTRAINT uq_so_line UNIQUE (so_id, line_no)
);

CREATE INDEX idx_soi_so ON sales_order_items(so_id);
CREATE INDEX idx_soi_item ON sales_order_items(item_id);
