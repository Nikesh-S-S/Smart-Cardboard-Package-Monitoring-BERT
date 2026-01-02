-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT NOT NULL,
    image_url VARCHAR(255)
);

-- Insert sample products
INSERT INTO products (name, description, category, price, stock_quantity, image_url) VALUES
('Standard Box', 'Standard cardboard box for general packaging', 'Boxes', 299.99, 100, '/Images/standard-box.jpg'),
('Heavy Duty Box', 'Heavy duty cardboard box for industrial use', 'Boxes', 499.99, 50, '/Images/heavy-duty-box.jpg'),
('Custom Printed Box', 'Custom printed cardboard box with your design', 'Custom', 799.99, 30, '/Images/custom-box.jpg'),
('Eco Friendly Box', 'Environmentally friendly cardboard box', 'Eco', 399.99, 75, '/Images/eco-box.jpg'),
('Gift Box', 'Decorative gift box for special occasions', 'Gift', 199.99, 200, '/Images/gift-box.jpg'); 