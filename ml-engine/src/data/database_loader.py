"""
Load Real Data from MySQL Database
Connects to your actual database and loads real data for ML training
"""

import pandas as pd
import mysql.connector
from mysql.connector import Error
import os
from datetime import datetime

def load_data_from_database():
    """Load actual data from MySQL database"""
    
    # Database connection settings (from your application.properties)
    # You can also set these via environment variables
    db_config = {
        'host': os.getenv('DB_HOST', 'localhost'),
        'database': os.getenv('DB_NAME', 'leann_cartons_db'),
        'user': os.getenv('DB_USER', 'root'),
        'password': os.getenv('DB_PASSWORD', 'Ss@10102002'),
        'port': int(os.getenv('DB_PORT', '3306'))
    }
    
    try:
        print("Connecting to MySQL database...")
        connection = mysql.connector.connect(**db_config)
        
        if connection.is_connected():
            print("[OK] Connected to MySQL database!")
            
            # Load Products
            products_query = """
                SELECT 
                    id,
                    name,
                    description,
                    category,
                    price,
                    stock_quantity as stock
                FROM products
            """
            products_df = pd.read_sql(products_query, connection)
            print(f"   Loaded {len(products_df)} products from database")
            
            # Load Users
            users_query = """
                SELECT 
                    id,
                    name,
                    email,
                    created_at
                FROM users
            """
            users_df = pd.read_sql(users_query, connection)
            print(f"   Loaded {len(users_df)} users from database")
            
            # Load Orders with Order Items
            # First check if we have order_items table
            try:
                orders_query = """
                    SELECT 
                        o.id as order_id,
                        COALESCE(o.user_id, 1) as user_id,
                        o.order_date,
                        COALESCE(o.total, o.total_amount, 0) as total_amount,
                        COALESCE(o.total, o.total_amount, 0) as total,
                        COALESCE(o.status, 'Pending') as status,
                        oi.product_id,
                        COALESCE(oi.quantity, 1) as quantity,
                        COALESCE(oi.price, oi.price_per_unit, 0) as price
                    FROM orders o
                    LEFT JOIN order_items oi ON o.id = oi.order_id
                    WHERE o.order_date IS NOT NULL
                    ORDER BY o.order_date DESC
                """
                orders_df = pd.read_sql(orders_query, connection)
                print(f"   Loaded {len(orders_df)} order records from database")
                
                # If no order_items, create synthetic order items from orders
                if orders_df.empty or orders_df['product_id'].isna().all():
                    print("   [WARNING] No order_items found, creating from orders...")
                    # Try to get orders without items
                    simple_orders_query = """
                        SELECT 
                            id as order_id,
                            COALESCE(user_id, 1) as user_id,
                            order_date,
                            COALESCE(total, total_amount, 0) as total_amount,
                            COALESCE(total, total_amount, 0) as total,
                            COALESCE(status, 'Pending') as status
                        FROM orders
                        WHERE order_date IS NOT NULL
                        ORDER BY order_date DESC
                        LIMIT 100
                    """
                    orders_df = pd.read_sql(simple_orders_query, connection)
                    # Add default product_id (1) for orders without items
                    orders_df['product_id'] = 1
                    orders_df['quantity'] = 1
                    orders_df['price'] = orders_df['total'] / orders_df['quantity']
                    print(f"   Created {len(orders_df)} order records with default items")
                
                # Handle missing product_id
                if 'product_id' in orders_df.columns:
                    orders_df = orders_df[orders_df['product_id'].notna()]
                
                # Ensure order_date is datetime
                if 'order_date' in orders_df.columns:
                    orders_df['order_date'] = pd.to_datetime(orders_df['order_date'])
                    
            except Exception as e:
                print(f"   [WARNING] Error loading orders: {e}")
                # Create empty orders dataframe with required columns
                orders_df = pd.DataFrame(columns=['order_id', 'user_id', 'order_date', 'total_amount', 'total', 'status', 'product_id', 'quantity', 'price'])
            
            connection.close()
            print("[OK] Database connection closed")
            
            return {
                'products': products_df,
                'users': users_df,
                'orders': orders_df
            }
            
    except Error as e:
        print(f"[ERROR] Error connecting to database: {e}")
        print("   Falling back to sample data...")
        return None
    
    except Exception as e:
        print(f"[ERROR] Unexpected error: {e}")
        print("   Falling back to sample data...")
        return None

def load_data_with_fallback():
    """Load data from database, fallback to sample if database unavailable"""
    from src.data.data_generator import generate_sample_data
    
    db_data = load_data_from_database()
    
    if db_data is None or len(db_data['orders']) == 0:
        print("\n[WARNING] Using sample data (database unavailable or no orders found)")
        print("   To use real data, make sure:")
        print("   1. MySQL is running")
        print("   2. Database 'leann_cartons_db' exists")
        print("   3. Tables have data")
        return generate_sample_data()
    
    print("\n[SUCCESS] Using REAL data from your database!")
    return db_data

