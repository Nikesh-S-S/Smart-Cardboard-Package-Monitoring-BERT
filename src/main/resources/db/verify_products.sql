-- Check table structure
DESCRIBE products;

-- Check if table has data
SELECT COUNT(*) as product_count FROM products;

-- Show all products with their details
SELECT * FROM products;

-- Check if there are any NULL values in important columns
SELECT 
    COUNT(*) as total_rows,
    SUM(CASE WHEN name IS NULL THEN 1 ELSE 0 END) as null_names,
    SUM(CASE WHEN price IS NULL THEN 1 ELSE 0 END) as null_prices,
    SUM(CASE WHEN stock_quantity IS NULL THEN 1 ELSE 0 END) as null_quantities
FROM products; 