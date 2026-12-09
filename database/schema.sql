-- Learnif: MySQL 8+ Database Schema
-- Supports MCQ, Case-Study MCQ, and Multi-Table Drag-and-Drop questions

CREATE DATABASE IF NOT EXISTS learnif
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE learnif;

-- 1. Core Question metadata
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_code VARCHAR(50) NOT NULL,          -- e.g. '1(a)', '18(b)', '23'
    topic VARCHAR(100) NULL,                     -- e.g. 'Issue of Debentures'
    question_type ENUM('mcq', 'case_mcq', 'table_dnd', 'steps_fill', 'subjective')
        NOT NULL DEFAULT 'table_dnd',
    question_text TEXT NOT NULL,
    question_data JSON NULL,                     -- Optional: marks, paper_code, prompt_table, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. MCQ / Case-Study sub-questions (1 row for single MCQ, N rows for case_mcq)
CREATE TABLE IF NOT EXISTS mcq_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    item_order INT NOT NULL DEFAULT 1,
    item_label VARCHAR(20) NULL,                 -- e.g. '(i)', '(ii)' for case studies
    prompt_text TEXT NULL,                       -- Sub-question text (NULL if same as main question)
    explanation TEXT NULL,
    CONSTRAINT fk_mcq_items_question
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Clickable choices (A, B, C, D) for each MCQ item
CREATE TABLE IF NOT EXISTS mcq_choices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mcq_item_id INT NOT NULL,
    choice_label VARCHAR(10) NOT NULL,           -- 'A', 'B', 'C', 'D'
    choice_text TEXT NOT NULL,
    choice_table_json JSON NULL,                 -- Optional mini-table inside choice (e.g. Q.4a)
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_mcq_choices_item
        FOREIGN KEY (mcq_item_id) REFERENCES mcq_items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Right-panel draggable chips (for table_dnd questions)
CREATE TABLE IF NOT EXISTS question_options (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    option_text VARCHAR(255) NOT NULL,
    option_type ENUM('particular', 'amount', 'date', 'text') NOT NULL DEFAULT 'text',
    is_distractor BOOLEAN NOT NULL DEFAULT FALSE,
    quantity INT NOT NULL DEFAULT 1,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_options_question
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Answer tables (a table_dnd question can have 1 or more tables)
CREATE TABLE IF NOT EXISTS answer_tables (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    table_order INT NOT NULL DEFAULT 1,
    table_title VARCHAR(255) NOT NULL,           -- e.g. 'Books of Prime Ltd.'
    table_subtitle VARCHAR(255) NULL,            -- e.g. 'Journal'
    table_headers JSON NOT NULL,                 -- ["Date", "Particulars", "L.F.", "Dr. Amount (₹)", "Cr. Amount (₹)"]
    table_kind ENUM('journal', 'ledger', 'statement', 'classification')
        NOT NULL DEFAULT 'journal',
    CONSTRAINT fk_tables_question
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Center table rows
CREATE TABLE IF NOT EXISTS answer_rows (
    id INT AUTO_INCREMENT PRIMARY KEY,
    table_id INT NOT NULL,
    row_order INT NOT NULL,
    entry_group INT NOT NULL DEFAULT 1,
    row_type ENUM('debit', 'credit', 'narration', 'total', 'standard') NOT NULL DEFAULT 'standard',
    CONSTRAINT fk_rows_table
        FOREIGN KEY (table_id) REFERENCES answer_tables(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Center table cells
CREATE TABLE IF NOT EXISTS answer_cells (
    id INT AUTO_INCREMENT PRIMARY KEY,
    row_id INT NOT NULL,
    col_index INT NOT NULL,
    cell_mode ENUM('static', 'dropzone', 'empty') NOT NULL DEFAULT 'empty',
    static_text VARCHAR(255) NULL,
    correct_option_id INT NULL,
    UNIQUE KEY uq_row_col (row_id, col_index),
    CONSTRAINT fk_cells_row
        FOREIGN KEY (row_id) REFERENCES answer_rows(id) ON DELETE CASCADE,
    CONSTRAINT fk_cells_option
        FOREIGN KEY (correct_option_id) REFERENCES question_options(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. User submissions & grading history
CREATE TABLE IF NOT EXISTS user_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_id INT NOT NULL,
    user_name VARCHAR(100) NULL,
    submitted_answers JSON NOT NULL,
    score INT NOT NULL DEFAULT 0,
    max_score INT NOT NULL DEFAULT 0,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_attempts_question
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
