-- Insert sample data for testing

USE coopvest;

-- Insert sample members
INSERT INTO members (name, email, password, membership_number, phone_number, address, date_of_birth)
VALUES
    ('John Doe', 'john@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'CVT20250001', '+2341234567890', '123 Main St, Lagos', '1985-05-15'),
    ('Jane Smith', 'jane@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'CVT20250002', '+2349876543210', '456 Park Ave, Abuja', '1990-08-22');

-- Insert sample loans
INSERT INTO loans (member_id, amount, interest_rate, term_months, monthly_payment, total_interest, status)
VALUES
    (1, 500000.00, 12.00, 12, 44721.35, 36656.20, 'approved'),
    (2, 1000000.00, 10.00, 24, 46148.82, 107571.68, 'pending');

-- Insert sample savings
INSERT INTO savings (member_id, amount, type, interest_rate, maturity_date)
VALUES
    (1, 100000.00, 'regular', 5.00, NULL),
    (2, 250000.00, 'fixed', 8.00, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 12 MONTH));

-- Insert sample transactions
INSERT INTO transactions (member_id, type, amount, description, reference_number)
VALUES
    (1, 'deposit', 100000.00, 'Initial savings deposit', 'TRX20250001'),
    (1, 'loan_disbursement', 500000.00, 'Loan disbursement', 'TRX20250002'),
    (2, 'deposit', 250000.00, 'Fixed deposit', 'TRX20250003'),
    (2, 'loan_payment', 46148.82, 'Monthly loan payment', 'TRX20250004');