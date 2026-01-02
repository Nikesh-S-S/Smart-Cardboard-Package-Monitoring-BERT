package com.leanncartons.config;

import com.leanncartons.model.Product;
import com.leanncartons.repository.ProductRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class ProductDataInitializer implements CommandLineRunner {

    @Autowired
    private ProductRepository productRepository;

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Check if products already exist
        if (productRepository.count() == 0) {
            initializeProducts();
        } else {
            // Ensure all 14 products exist (insert missing ones)
            ensureAllProductsExist();
        }
    }

    private void initializeProducts() {
        // Use native SQL to insert products with specific IDs (bypassing @GeneratedValue)
        String sql = "INSERT INTO products (id, name, description, category, price, stock_quantity) VALUES " +
            "(1, 'RSC - Regular Slotted Cartons', 'Standard shipping boxes with flaps', 'Cartons', 250.00, 100), " +
            "(2, 'Design-Style-Tray-boxes', 'Stylish tray boxes for retail', 'Cartons', 300.00, 100), " +
            "(3, 'Five Panel Folding', 'Five panel folding cartons for secure packaging', 'Cartons', 280.00, 100), " +
            "(4, 'HALF SLOTTED - TOP / BOTTOM FLAP', 'Half slotted cartons with top and bottom flaps', 'Cartons', 220.00, 100), " +
            "(5, 'Heavy duty boxes with wooden Palletized', 'Heavy duty boxes with wooden palletized support', 'Boxes', 450.00, 100), " +
            "(6, 'Layer Board', 'Layer boards for stacking and protection', 'Boards', 180.00, 100), " +
            "(7, 'Master Carton Boxes with partition rooms', 'Master cartons with partition rooms for organized storage', 'Cartons', 350.00, 100), " +
            "(8, 'Master-Carton-Type-with-Top-Bottom-Cap', 'Master cartons with top and bottom caps', 'Cartons', 320.00, 100), " +
            "(9, 'Slit Scored Pad', 'Slit scored pads for cushioning', 'Pads', 150.00, 100), " +
            "(10, 'Tube type Cartons', 'Tube type cartons for cylindrical items', 'Cartons', 280.00, 100), " +
            "(11, 'Duplex multi color - Laminated Cartons', 'Premium laminated cartons with multi-color printing', 'Cartons', 400.00, 100), " +
            "(12, 'PSC—Partial-Slotted-Cartons', 'Partial slotted cartons for easy assembly', 'Cartons', 240.00, 100), " +
            "(13, 'Bin Type Box', 'Bin type boxes for storage and organization', 'Boxes', 290.00, 100), " +
            "(14, 'FOC - Fully Overlap Cartons', 'Fully overlap cartons for maximum protection', 'Cartons', 260.00, 100) " +
            "ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description), category=VALUES(category), price=VALUES(price), stock_quantity=VALUES(stock_quantity)";

        entityManager.createNativeQuery(sql).executeUpdate();
        System.out.println("✅ Initialized 14 products in the database.");
    }

    private void ensureAllProductsExist() {
        for (long id = 1; id <= 14; id++) {
            final long productId = id; // Make effectively final for lambda
            if (!productRepository.findById(productId).isPresent()) {
                Product product = getProductById(productId);
                if (product != null) {
                    // Use native SQL to insert with specific ID
                    String sql = String.format(
                        "INSERT INTO products (id, name, description, category, price, stock_quantity) VALUES (%d, '%s', '%s', '%s', %.2f, %d) " +
                        "ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description), category=VALUES(category), price=VALUES(price), stock_quantity=VALUES(stock_quantity)",
                        product.getId(), 
                        product.getName().replace("'", "''"), 
                        product.getDescription().replace("'", "''"), 
                        product.getCategory(), 
                        product.getPrice(), 
                        product.getStock()
                    );
                    entityManager.createNativeQuery(sql).executeUpdate();
                    System.out.println("✅ Created missing product with ID: " + productId);
                }
            }
        }
    }

    private Product getProductById(long id) {
        switch ((int) id) {
            case 1: return createProduct(1L, "RSC - Regular Slotted Cartons", "Standard shipping boxes with flaps", "Cartons", 250.00, 100);
            case 2: return createProduct(2L, "Design-Style-Tray-boxes", "Stylish tray boxes for retail", "Cartons", 300.00, 100);
            case 3: return createProduct(3L, "Five Panel Folding", "Five panel folding cartons for secure packaging", "Cartons", 280.00, 100);
            case 4: return createProduct(4L, "HALF SLOTTED - TOP / BOTTOM FLAP", "Half slotted cartons with top and bottom flaps", "Cartons", 220.00, 100);
            case 5: return createProduct(5L, "Heavy duty boxes with wooden Palletized", "Heavy duty boxes with wooden palletized support", "Boxes", 450.00, 100);
            case 6: return createProduct(6L, "Layer Board", "Layer boards for stacking and protection", "Boards", 180.00, 100);
            case 7: return createProduct(7L, "Master Carton Boxes with partition rooms", "Master cartons with partition rooms for organized storage", "Cartons", 350.00, 100);
            case 8: return createProduct(8L, "Master-Carton-Type-with-Top-Bottom-Cap", "Master cartons with top and bottom caps", "Cartons", 320.00, 100);
            case 9: return createProduct(9L, "Slit Scored Pad", "Slit scored pads for cushioning", "Pads", 150.00, 100);
            case 10: return createProduct(10L, "Tube type Cartons", "Tube type cartons for cylindrical items", "Cartons", 280.00, 100);
            case 11: return createProduct(11L, "Duplex multi color - Laminated Cartons", "Premium laminated cartons with multi-color printing", "Cartons", 400.00, 100);
            case 12: return createProduct(12L, "PSC—Partial-Slotted-Cartons", "Partial slotted cartons for easy assembly", "Cartons", 240.00, 100);
            case 13: return createProduct(13L, "Bin Type Box", "Bin type boxes for storage and organization", "Boxes", 290.00, 100);
            case 14: return createProduct(14L, "FOC - Fully Overlap Cartons", "Fully overlap cartons for maximum protection", "Cartons", 260.00, 100);
            default: return null;
        }
    }

    private Product createProduct(Long id, String name, String description, String category, double price, Integer stock) {
        Product product = new Product();
        product.setId(id);
        product.setName(name);
        product.setDescription(description);
        product.setCategory(category);
        product.setPrice(price);
        product.setStock(stock);
        return product;
    }
}

