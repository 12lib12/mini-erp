-- V7: Document sequences for auto-numbering

CREATE TABLE document_sequences (
    doc_type VARCHAR(20) NOT NULL,
    year_month VARCHAR(6) NOT NULL,
    last_seq INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (doc_type, year_month)
);
