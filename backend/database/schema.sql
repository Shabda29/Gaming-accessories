-- Create database
CREATE DATABASE IF NOT EXISTS gamegear_db;
USE gamegear_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100),
    image_url VARCHAR(500),
    brand VARCHAR(100),
    rating DECIMAL(3, 2) DEFAULT 4.5,
    reviews INT DEFAULT 0,
    badge VARCHAR(100),
    accent_color VARCHAR(50),
    specs JSON,
    original_price DECIMAL(10, 2),
    stock INT DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    customer_address TEXT NOT NULL,
    customer_phone VARCHAR(20),
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    product_id INT,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Insert sample products
INSERT INTO products (name, description, price, category, image_url, brand, rating, reviews, badge, accent_color, specs, original_price) VALUES
('Void Pro RGB Wireless', 'Premium wireless gaming headset with 7.1 surround sound', 18500, 'Headsets', '🎧', 'CORSAIR', 4.8, 2341, 'Best Seller', '#7c3aed', '["7.1 Surround","Wireless","16hr Battery"]', 22000),
('DeathAdder V3 Pro', 'Ultra-lightweight wireless gaming mouse with 30K DPI sensor', 16800, 'Mice', '🖱️', 'RAZER', 4.9, 1872, 'New', '#10b981', '["30K DPI","Wireless","63g Ultra-Light"]', NULL),
('Apex Pro TKL', 'Mechanical keyboard with adjustable actuation and OLED display', 24500, 'Keyboards', '⌨️', 'STEELSERIES', 4.7, 3102, 'Hot Deal', '#f97316', '["OLED Display","Magnetic Rest","OmniPoint 2.0"]', 28000),
('Alienware AW2723DF', '27-inch QHD gaming monitor with 165Hz refresh rate', 89000, 'Monitors', '🖥️', 'DELL', 4.9, 874, 'Premium', '#06b6d4', '["27\" QHD","165Hz","1ms Response"]', 99000),
('DualSense Edge', 'Premium wireless controller with haptic feedback and adaptive triggers', 19500, 'Controllers', '🎮', 'SONY', 4.6, 1540, NULL, '#7c3aed', '["Haptic Feedback","Adaptive Triggers","Replaceable Parts"]', NULL),
('Titan 500 XL', 'Ergonomic gaming chair with 4D armrests and lumbar support', 74000, 'Chairs', '🪑', 'SECRETLAB', 4.8, 2989, 'Top Rated', '#f97316', '["4D Armrests","Lumbar Support","PU Leather"]', 82000),
('Cloud III Wireless', 'Wireless gaming headset with DTS 7.1 and 100-hour battery', 14200, 'Headsets', '🎧', 'HYPERX', 4.7, 1234, NULL, '#ef4444', '["DTS 7.1","100hr Battery","USB-C"]', 17000),
('G Pro X Superlight 2', 'Ultra-lightweight wireless gaming mouse with HERO 25K sensor', 20900, 'Mice', '🖱️', 'LOGITECH', 4.9, 4102, 'Editor\'s Choice', '#06b6d4', '["HERO 25K","60g","Powerplay Compatible"]', NULL),
('Huntsman V3 Pro', 'Analog optical gaming keyboard with per-key RGB lighting', 31000, 'Keyboards', '⌨️', 'RAZER', 4.8, 967, 'New', '#10b981', '["Analog Optical","Per-Key RGB","Wrist Rest"]', 35000),
('ASUS ROG Swift 360Hz', '24.5-inch gaming monitor with 360Hz refresh rate and G-Sync', 112000, 'Monitors', '🖥️', 'ASUS', 4.7, 543, 'Pro Pick', '#f97316', '["24.5\" FHD","360Hz","G-Sync"]', 125000),
('SteelSeries Arctis Nova Pro', 'Premium gaming headset with ANC and Hi-Res Audio', 32000, 'Headsets', '🎧', 'STEELSERIES', 4.9, 2100, 'Premium', '#7c3aed', '["ANC","Hi-Res Audio","Retractable Mic"]', 38000),
('Xbox Elite Series 2', 'Professional wireless controller with adjustable tension and hair triggers', 22000, 'Controllers', '🎮', 'MICROSOFT', 4.7, 3800, NULL, '#10b981', '["Adjustable Tension","60hr Battery","Hair Triggers"]', NULL);

-- Add cart table
CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_cart_item (user_id, product_id)
);