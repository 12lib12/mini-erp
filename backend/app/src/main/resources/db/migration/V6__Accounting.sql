-- V6: Accounting (chart of accounts, journal entries)

-- 1. Chart of accounts
CREATE TABLE chart_of_accounts (
    id BIGSERIAL PRIMARY KEY,
    account_code VARCHAR(20) NOT NULL UNIQUE,
    account_name VARCHAR(200) NOT NULL,
    account_type VARCHAR(20) NOT NULL,
    normal_balance VARCHAR(6) NOT NULL DEFAULT 'Debit',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_coa_code ON chart_of_accounts(account_code);

-- 2. Journal entries header
CREATE TABLE journal_entries (
    id BIGSERIAL PRIMARY KEY,
    journal_number VARCHAR(20) NOT NULL UNIQUE,
    entry_date DATE NOT NULL,
    description VARCHAR(500),
    reference_type VARCHAR(50),
    reference_id BIGINT,
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_je_date ON journal_entries(entry_date);
CREATE INDEX idx_je_ref ON journal_entries(reference_type, reference_id);

-- 3. Journal entry lines
CREATE TABLE journal_entry_lines (
    id BIGSERIAL PRIMARY KEY,
    journal_id BIGINT NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
    account_id BIGINT NOT NULL REFERENCES chart_of_accounts(id),
    debit DECIMAL(15,2) NOT NULL DEFAULT 0,
    credit DECIMAL(15,2) NOT NULL DEFAULT 0,
    description VARCHAR(500)
);

CREATE INDEX idx_jel_journal ON journal_entry_lines(journal_id);
CREATE INDEX idx_jel_account ON journal_entry_lines(account_id);
