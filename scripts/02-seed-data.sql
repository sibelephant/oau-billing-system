-- Seed data for OAU Electricity Billing System

-- Insert admin user (password: admin123)
INSERT INTO users (email, password_hash, first_name, last_name, phone, address, role) VALUES
('admin@oau.edu.ng', '$2b$10$rQZ8kHp0rQZ8kHp0rQZ8kOqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', 'System', 'Administrator', '+234-803-123-4567', 'OAU Campus, Ile-Ife', 'admin');

-- Insert sample users
INSERT INTO users (email, password_hash, first_name, last_name, phone, address, role) VALUES
('john.doe@oau.edu.ng', '$2b$10$rQZ8kHp0rQZ8kHp0rQZ8kOqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', 'John', 'Doe', '+234-803-111-2222', 'Block A, Room 101, OAU Campus', 'user'),
('jane.smith@oau.edu.ng', '$2b$10$rQZ8kHp0rQZ8kHp0rQZ8kOqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', 'Jane', 'Smith', '+234-803-333-4444', 'Block B, Room 205, OAU Campus', 'user'),
('mike.johnson@oau.edu.ng', '$2b$10$rQZ8kHp0rQZ8kHp0rQZ8kOqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq', 'Mike', 'Johnson', '+234-803-555-6666', 'Block C, Room 301, OAU Campus', 'user');

-- Insert sample meters
INSERT INTO meters (meter_number, user_id, location, meter_type, status, installation_date) VALUES
('OAU001234', 2, 'Block A, Room 101', 'prepaid', 'active', '2023-01-15'),
('OAU001235', 3, 'Block B, Room 205', 'prepaid', 'active', '2023-02-20'),
('OAU001236', 4, 'Block C, Room 301', 'prepaid', 'active', '2023-03-10');

-- Insert sample readings
INSERT INTO readings (meter_id, reading_value, reading_date, reading_type) VALUES
(1, 1250.50, '2024-01-01 00:00:00', 'automatic'),
(1, 1275.25, '2024-01-15 00:00:00', 'automatic'),
(1, 1300.75, '2024-02-01 00:00:00', 'automatic'),
(2, 980.25, '2024-01-01 00:00:00', 'automatic'),
(2, 1005.50, '2024-01-15 00:00:00', 'automatic'),
(2, 1030.25, '2024-02-01 00:00:00', 'automatic'),
(3, 1450.75, '2024-01-01 00:00:00', 'automatic'),
(3, 1480.25, '2024-01-15 00:00:00', 'automatic'),
(3, 1510.50, '2024-02-01 00:00:00', 'automatic');

-- Insert sample bills
INSERT INTO bills (user_id, meter_id, bill_period_start, bill_period_end, previous_reading, current_reading, units_consumed, rate_per_unit, amount, status, due_date) VALUES
(2, 1, '2024-01-01', '2024-01-31', 1250.50, 1300.75, 50.25, 50.00, 2512.50, 'paid', '2024-02-15'),
(3, 2, '2024-01-01', '2024-01-31', 980.25, 1030.25, 50.00, 50.00, 2500.00, 'pending', '2024-02-15'),
(4, 3, '2024-01-01', '2024-01-31', 1450.75, 1510.50, 59.75, 50.00, 2987.50, 'overdue', '2024-02-15');

-- Insert sample payments
INSERT INTO payments (bill_id, user_id, amount, payment_method, transaction_reference, payment_status, payment_date) VALUES
(1, 2, 2512.50, 'bank_transfer', 'TXN001234567890', 'completed', '2024-02-10 14:30:00');
