-- LOCAL DEMO ONLY: never use this account/password in production.
-- A rerun does not overwrite an existing account or password.
INSERT INTO users (username, password, role) VALUES
('admin', '$2y$10$DoBchC5Vd2sqPmaMVb8o4.Ft5cLX5m8RtGlcVk54JTCcKbQHKOyAW', 'admin')
ON DUPLICATE KEY UPDATE username = username;

-- Seeder Kategori Ancaman
INSERT INTO threat_categories (name, description) VALUES
('Phishing', 'Situs tiruan yang mencuri kredensial login, OTP, atau data sensitif.'),
('Malware', 'Situs yang menyebarkan perangkat lunak atau skrip berbahaya.'),
('Online Scam', 'Penipuan daring seperti investasi bodong atau hadiah palsu.'),
('Fake Online Store', 'Toko daring palsu yang tidak mengirimkan barang setelah pembayaran.'),
('Impersonation', 'Situs yang menyamar sebagai instansi atau pihak resmi.'),
('Other', 'Aktivitas mencurigakan lainnya di luar kategori utama.')
ON DUPLICATE KEY UPDATE name = name;