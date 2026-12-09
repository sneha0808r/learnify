-- Learnif Seed Data: Question 18(b) (table_dnd) + Sample MCQ 1(a)
USE learnif;

-- =====================================================================
-- QUESTION 18(b): Prime Ltd. & Rabi Ltd. (table_dnd)
-- =====================================================================
INSERT INTO questions (question_code, topic, question_type, question_text, question_data)
VALUES (
    '18(b)',
    'Issue of Debentures',
    'table_dnd',
    'Prime Ltd. took over assets of ₹ 6,00,000 and liabilities of ₹ 1,00,000 of Rabi Ltd. for a purchase consideration of ₹ 3,60,000. Prime Ltd. issued 10% debentures of ₹ 100 each at a discount of 10% in full satisfaction of purchase consideration.\nPass necessary journal entries in the books of Prime Ltd.',
    JSON_OBJECT('marks', 3)
);
SET @q_18b = LAST_INSERT_ID();

INSERT INTO answer_tables (question_id, table_order, table_title, table_subtitle, table_headers, table_kind)
VALUES (
    @q_18b, 1, 'Books of Prime Ltd.', 'Journal',
    JSON_ARRAY('Date', 'Particulars', 'L.F.', 'Dr. Amount (₹)', 'Cr. Amount (₹)'),
    'journal'
);
SET @t_18b = LAST_INSERT_ID();

INSERT INTO question_options (question_id, option_text, option_type, is_distractor, quantity, display_order) VALUES
(@q_18b, 'Assets A/c Dr.', 'particular', FALSE, 1, 1),
(@q_18b, 'To Liabilities A/c', 'particular', FALSE, 1, 2),
(@q_18b, 'To Rabi Ltd.', 'particular', FALSE, 1, 3),
(@q_18b, 'To Capital Reserve A/c', 'particular', FALSE, 1, 4),
(@q_18b, 'Rabi Ltd. Dr.', 'particular', FALSE, 1, 5),
(@q_18b, 'Discount on issue of debentures A/c Dr.', 'particular', FALSE, 1, 6),
(@q_18b, 'To 10% Debentures A/c', 'particular', FALSE, 1, 7),
(@q_18b, 'Goodwill A/c Dr.', 'particular', TRUE, 1, 8),
(@q_18b, 'To Securities Premium A/c', 'particular', TRUE, 1, 9),
(@q_18b, '6,00,000', 'amount', FALSE, 1, 10),
(@q_18b, '1,00,000', 'amount', FALSE, 1, 11),
(@q_18b, '3,60,000', 'amount', FALSE, 2, 12),
(@q_18b, '1,40,000', 'amount', FALSE, 1, 13),
(@q_18b, '40,000',   'amount', FALSE, 1, 14),
(@q_18b, '4,00,000', 'amount', FALSE, 1, 15),
(@q_18b, '3,20,000', 'amount', TRUE,  1, 16);

SELECT id INTO @b_assets     FROM question_options WHERE question_id=@q_18b AND option_text='Assets A/c Dr.';
SELECT id INTO @b_liab       FROM question_options WHERE question_id=@q_18b AND option_text='To Liabilities A/c';
SELECT id INTO @b_to_rabi    FROM question_options WHERE question_id=@q_18b AND option_text='To Rabi Ltd.';
SELECT id INTO @b_cap_res    FROM question_options WHERE question_id=@q_18b AND option_text='To Capital Reserve A/c';
SELECT id INTO @b_rabi_dr    FROM question_options WHERE question_id=@q_18b AND option_text='Rabi Ltd. Dr.';
SELECT id INTO @b_discount   FROM question_options WHERE question_id=@q_18b AND option_text='Discount on issue of debentures A/c Dr.';
SELECT id INTO @b_debentures FROM question_options WHERE question_id=@q_18b AND option_text='To 10% Debentures A/c';
SELECT id INTO @b_600k FROM question_options WHERE question_id=@q_18b AND option_text='6,00,000';
SELECT id INTO @b_100k FROM question_options WHERE question_id=@q_18b AND option_text='1,00,000';
SELECT id INTO @b_360k FROM question_options WHERE question_id=@q_18b AND option_text='3,60,000';
SELECT id INTO @b_140k FROM question_options WHERE question_id=@q_18b AND option_text='1,40,000';
SELECT id INTO @b_40k  FROM question_options WHERE question_id=@q_18b AND option_text='40,000';
SELECT id INTO @b_400k FROM question_options WHERE question_id=@q_18b AND option_text='4,00,000';

INSERT INTO answer_rows (table_id, row_order, entry_group, row_type) VALUES (@t_18b, 1, 1, 'debit');
SET @r1 = LAST_INSERT_ID();
INSERT INTO answer_cells (row_id, col_index, cell_mode, correct_option_id) VALUES
(@r1, 0, 'empty', NULL), (@r1, 1, 'dropzone', @b_assets), (@r1, 2, 'empty', NULL), (@r1, 3, 'dropzone', @b_600k), (@r1, 4, 'empty', NULL);

INSERT INTO answer_rows (table_id, row_order, entry_group, row_type) VALUES (@t_18b, 2, 1, 'credit');
SET @r2 = LAST_INSERT_ID();
INSERT INTO answer_cells (row_id, col_index, cell_mode, correct_option_id) VALUES
(@r2, 0, 'empty', NULL), (@r2, 1, 'dropzone', @b_liab), (@r2, 2, 'empty', NULL), (@r2, 3, 'empty', NULL), (@r2, 4, 'dropzone', @b_100k);

INSERT INTO answer_rows (table_id, row_order, entry_group, row_type) VALUES (@t_18b, 3, 1, 'credit');
SET @r3 = LAST_INSERT_ID();
INSERT INTO answer_cells (row_id, col_index, cell_mode, correct_option_id) VALUES
(@r3, 0, 'empty', NULL), (@r3, 1, 'dropzone', @b_to_rabi), (@r3, 2, 'empty', NULL), (@r3, 3, 'empty', NULL), (@r3, 4, 'dropzone', @b_360k);

INSERT INTO answer_rows (table_id, row_order, entry_group, row_type) VALUES (@t_18b, 4, 1, 'credit');
SET @r4 = LAST_INSERT_ID();
INSERT INTO answer_cells (row_id, col_index, cell_mode, correct_option_id) VALUES
(@r4, 0, 'empty', NULL), (@r4, 1, 'dropzone', @b_cap_res), (@r4, 2, 'empty', NULL), (@r4, 3, 'empty', NULL), (@r4, 4, 'dropzone', @b_140k);

INSERT INTO answer_rows (table_id, row_order, entry_group, row_type) VALUES (@t_18b, 5, 1, 'narration');
SET @r5 = LAST_INSERT_ID();
INSERT INTO answer_cells (row_id, col_index, cell_mode, static_text) VALUES
(@r5, 0, 'empty', NULL), (@r5, 1, 'static', '(Assets and liabilities of Rabi Ltd. taken over)'), (@r5, 2, 'empty', NULL), (@r5, 3, 'empty', NULL), (@r5, 4, 'empty', NULL);

INSERT INTO answer_rows (table_id, row_order, entry_group, row_type) VALUES (@t_18b, 6, 2, 'debit');
SET @r6 = LAST_INSERT_ID();
INSERT INTO answer_cells (row_id, col_index, cell_mode, correct_option_id) VALUES
(@r6, 0, 'empty', NULL), (@r6, 1, 'dropzone', @b_rabi_dr), (@r6, 2, 'empty', NULL), (@r6, 3, 'dropzone', @b_360k), (@r6, 4, 'empty', NULL);

INSERT INTO answer_rows (table_id, row_order, entry_group, row_type) VALUES (@t_18b, 7, 2, 'debit');
SET @r7 = LAST_INSERT_ID();
INSERT INTO answer_cells (row_id, col_index, cell_mode, correct_option_id) VALUES
(@r7, 0, 'empty', NULL), (@r7, 1, 'dropzone', @b_discount), (@r7, 2, 'empty', NULL), (@r7, 3, 'dropzone', @b_40k), (@r7, 4, 'empty', NULL);

INSERT INTO answer_rows (table_id, row_order, entry_group, row_type) VALUES (@t_18b, 8, 2, 'credit');
SET @r8 = LAST_INSERT_ID();
INSERT INTO answer_cells (row_id, col_index, cell_mode, correct_option_id) VALUES
(@r8, 0, 'empty', NULL), (@r8, 1, 'dropzone', @b_debentures), (@r8, 2, 'empty', NULL), (@r8, 3, 'empty', NULL), (@r8, 4, 'dropzone', @b_400k);

INSERT INTO answer_rows (table_id, row_order, entry_group, row_type) VALUES (@t_18b, 9, 2, 'narration');
SET @r9 = LAST_INSERT_ID();
INSERT INTO answer_cells (row_id, col_index, cell_mode, static_text) VALUES
(@r9, 0, 'empty', NULL), (@r9, 1, 'static', '(Issue of 4,000 debentures at a discount of 10%)'), (@r9, 2, 'empty', NULL), (@r9, 3, 'empty', NULL), (@r9, 4, 'empty', NULL);


-- =====================================================================
-- SAMPLE MCQ 1(a) from 67/7/1
-- =====================================================================
INSERT INTO questions (question_code, topic, question_type, question_text, question_data)
VALUES (
    '1(a)',
    'Retirement of a Partner',
    'mcq',
    'Diksha, Madhav and Rohit were partners in a firm, sharing profits and losses in the ratio of 5 : 3 : 2. Rohit retired on 31st March, 2025. The balance in Rohit''s capital account after making the necessary adjustments on account of reserves, revaluation of assets and reassessment of liabilities was ₹ 4,30,000. Diksha and Madhav agreed to pay him ₹ 5,00,000 in full settlement of his claim. Rohit''s share of goodwill in the firm was :',
    JSON_OBJECT('marks', 1, 'paper_code', '67/7/1')
);
SET @q_1a = LAST_INSERT_ID();

INSERT INTO mcq_items (question_id, item_order, item_label, prompt_text, explanation)
VALUES (@q_1a, 1, NULL, NULL, 'Hidden Goodwill = Settlement Amount (₹ 5,00,000) - Adjusted Capital (₹ 4,30,000) = ₹ 70,000.');
SET @m_1a = LAST_INSERT_ID();

INSERT INTO mcq_choices (mcq_item_id, choice_label, choice_text, is_correct, display_order) VALUES
(@m_1a, 'A', '₹ 9,30,000', FALSE, 1),
(@m_1a, 'B', '₹ 70,000',   TRUE,  2),
(@m_1a, 'C', '₹ 5,00,000', FALSE, 3),
(@m_1a, 'D', '₹ 3,50,000', FALSE, 4);
