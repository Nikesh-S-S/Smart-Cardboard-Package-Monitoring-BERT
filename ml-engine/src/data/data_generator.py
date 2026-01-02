"""
Generate Sample Data for ML Training
Creates realistic datasets for model training
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

def generate_sample_data(n_products=14, n_users=100, n_orders=500):
    """Generate sample data for ML training"""
    
    # Products (matching your actual products)
    products = [
        {"id": 1, "name": "RSC - Regular Slotted Cartons", "description": "Standard shipping boxes with flaps", "category": "Cartons", "price": 250.00, "stock": 100},
        {"id": 2, "name": "Design-Style-Tray-boxes", "description": "Stylish tray boxes for retail", "category": "Cartons", "price": 300.00, "stock": 100},
        {"id": 3, "name": "Five Panel Folding", "description": "Five panel folding cartons for secure packaging", "category": "Cartons", "price": 280.00, "stock": 100},
        {"id": 4, "name": "HALF SLOTTED - TOP / BOTTOM FLAP", "description": "Half slotted cartons with top and bottom flaps", "category": "Cartons", "price": 220.00, "stock": 100},
        {"id": 5, "name": "Heavy duty boxes with wooden Palletized", "description": "Heavy duty boxes with wooden palletized support", "category": "Boxes", "price": 450.00, "stock": 100},
        {"id": 6, "name": "Layer Board", "description": "Layer boards for stacking and protection", "category": "Boards", "price": 180.00, "stock": 100},
        {"id": 7, "name": "Master Carton Boxes with partition rooms", "description": "Master cartons with partition rooms for organized storage", "category": "Cartons", "price": 350.00, "stock": 100},
        {"id": 8, "name": "Master-Carton-Type-with-Top-Bottom-Cap", "description": "Master cartons with top and bottom caps", "category": "Cartons", "price": 320.00, "stock": 100},
        {"id": 9, "name": "Slit Scored Pad", "description": "Slit scored pads for cushioning", "category": "Pads", "price": 150.00, "stock": 100},
        {"id": 10, "name": "Tube type Cartons", "description": "Tube type cartons for cylindrical items", "category": "Cartons", "price": 280.00, "stock": 100},
        {"id": 11, "name": "Duplex multi color - Laminated Cartons", "description": "Premium laminated cartons with multi-color printing", "category": "Cartons", "price": 400.00, "stock": 100},
        {"id": 12, "name": "PSC—Partial-Slotted-Cartons", "description": "Partial slotted cartons for easy assembly", "category": "Cartons", "price": 240.00, "stock": 100},
        {"id": 13, "name": "Bin Type Box", "description": "Bin type boxes for storage and organization", "category": "Boxes", "price": 290.00, "stock": 100},
        {"id": 14, "name": "FOC - Fully Overlap Cartons", "description": "Fully overlap cartons for maximum protection", "category": "Cartons", "price": 260.00, "stock": 100}
    ]
    
    products_df = pd.DataFrame(products[:n_products])
    
    # Users
    users = []
    for i in range(1, n_users + 1):
        users.append({
            "id": i,
            "name": f"User {i}",
            "email": f"user{i}@example.com",
            "created_at": datetime.now() - timedelta(days=random.randint(1, 365))
        })
    users_df = pd.DataFrame(users)
    
    # Orders
    orders = []
    start_date = datetime.now() - timedelta(days=180)
    
    for i in range(1, n_orders + 1):
        user_id = random.randint(1, n_users)
        product_id = random.choice(products_df['id'].tolist())
        quantity = random.randint(1, 10)
        price = products_df[products_df['id'] == product_id]['price'].iloc[0]
        total_amount = price * quantity
        
        order_date = start_date + timedelta(days=random.randint(0, 180))
        
        orders.append({
            "order_id": i,
            "user_id": user_id,
            "product_id": product_id,
            "quantity": quantity,
            "price": price,
            "total_amount": total_amount,
            "total": total_amount,
            "order_date": order_date,
            "status": random.choice(["Pending", "Processing", "Shipped", "Delivered"])
        })
    
    orders_df = pd.DataFrame(orders)
    orders_df['order_date'] = pd.to_datetime(orders_df['order_date'])
    
    return {
        'products': products_df,
        'users': users_df,
        'orders': orders_df
    }

def load_data_from_database():
    """Load actual data from database (to be implemented)"""
    # This would connect to your MySQL database
    # and load real data for training
    pass





