-- Insert all products matching the frontend userdashboard.js products
-- This ensures all product IDs 1-14 exist in the database

-- Temporarily disable auto-increment to insert specific IDs
SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, AUTOCOMMIT=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';

-- Delete existing products (optional - comment out if you want to keep existing data)
-- Note: If you have existing orders, you may want to keep the products
-- DELETE FROM order_items;
-- DELETE FROM products;

-- Insert all 14 products matching frontend IDs
INSERT INTO products (id, name, description, category, price, stock_quantity, image_url) VALUES
(1, 'RSC - Regular Slotted Cartons', 'Standard shipping boxes with flaps', 'Cartons', 250.00, 100, 'Images/1-image.webp'),
(2, 'Design-Style-Tray-boxes', 'Stylish tray boxes for retail', 'Cartons', 300.00, 100, 'Images/2-image.webp'),
(3, 'Five Panel Folding', 'Five panel folding cartons for secure packaging', 'Cartons', 280.00, 100, 'Images/3-image.webp'),
(4, 'HALF SLOTTED - TOP / BOTTOM FLAP', 'Half slotted cartons with top and bottom flaps', 'Cartons', 220.00, 100, 'Images/4-image.webp'),
(5, 'Heavy duty boxes with wooden Palletized', 'Heavy duty boxes with wooden palletized support', 'Boxes', 450.00, 100, 'Images/5-image.webp'),
(6, 'Layer Board', 'Layer boards for stacking and protection', 'Boards', 180.00, 100, 'Images/6-image.webp'),
(7, 'Master Carton Boxes with partition rooms', 'Master cartons with partition rooms for organized storage', 'Cartons', 350.00, 100, 'Images/7-image.webp'),
(8, 'Master-Carton-Type-with-Top-Bottom-Cap', 'Master cartons with top and bottom caps', 'Cartons', 320.00, 100, 'Images/8-image.webp'),
(9, 'Slit Scored Pad', 'Slit scored pads for cushioning', 'Pads', 150.00, 100, 'Images/9-image.webp'),
(10, 'Tube type Cartons', 'Tube type cartons for cylindrical items', 'Cartons', 280.00, 100, 'Images/10-image.webp'),
(11, 'Duplex multi color - Laminated Cartons', 'Premium laminated cartons with multi-color printing', 'Cartons', 400.00, 100, 'Images/11-image.webp'),
(12, 'PSC—Partial-Slotted-Cartons', 'Partial slotted cartons for easy assembly', 'Cartons', 240.00, 100, 'Images/12-image.webp'),
(13, 'Bin Type Box', 'Bin type boxes for storage and organization', 'Boxes', 290.00, 100, 'Images/13-image.webp'),
(14, 'FOC - Fully Overlap Cartons', 'Fully overlap cartons for maximum protection', 'Cartons', 260.00, 100, 'Images/14-image.webp')
ON DUPLICATE KEY UPDATE 
    name = VALUES(name),
    description = VALUES(description),
    category = VALUES(category),
    price = VALUES(price),
    stock_quantity = VALUES(stock_quantity),
    image_url = VALUES(image_url);

-- Restore settings
SET SQL_MODE=@OLD_SQL_MODE;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

