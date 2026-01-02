"""
Train All ML Models
Complete training pipeline for all ML features
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

import pandas as pd
from src.models.recommendation_system import ProductRecommendationSystem
from src.models.price_predictor import PricePredictor
from src.models.demand_forecaster import DemandForecaster
from src.models.customer_segmentation import CustomerSegmentation
from src.models.sales_predictor import SalesPredictor
from src.data.database_loader import load_data_with_fallback

def train_all_models():
    """Train all ML models"""
    print("="*60)
    print("ML ENGINE - TRAINING ALL MODELS")
    print("="*60)
    
    # Load data from database (with fallback to sample data)
    print("\n1. Preparing Data...")
    print("   Attempting to load from MySQL database...")
    data = load_data_with_fallback()
    products_df = data['products']
    orders_df = data['orders']
    users_df = data['users']
    
    print(f"   Products: {len(products_df)}")
    print(f"   Orders: {len(orders_df)}")
    print(f"   Users: {len(users_df)}")
    
    # 1. Train Recommendation System
    print("\n" + "="*60)
    print("2. TRAINING RECOMMENDATION SYSTEM")
    print("="*60)
    rec_system = ProductRecommendationSystem()
    rec_system.prepare_data(orders_df, products_df)
    rec_system.train_collaborative_filtering()
    rec_system.train_content_based()
    rec_system.save_model('models/recommendation_model.pkl')
    
    # 2. Train Price Predictor
    print("\n" + "="*60)
    print("3. TRAINING PRICE PREDICTION MODEL")
    print("="*60)
    price_predictor = PricePredictor()
    price_predictor.train(products_df, orders_df)
    price_predictor.save_model('models/price_predictor.pkl')
    
    # 3. Train Demand Forecaster
    print("\n" + "="*60)
    print("4. TRAINING DEMAND FORECASTING MODEL")
    print("="*60)
    demand_forecaster = DemandForecaster()
    demand_forecaster.train_for_all_products(orders_df, top_n_products=10)
    demand_forecaster.save_model('models/demand_forecaster.pkl')
    
    # 4. Train Customer Segmentation
    print("\n" + "="*60)
    print("5. TRAINING CUSTOMER SEGMENTATION MODEL")
    print("="*60)
    customer_seg = CustomerSegmentation(n_clusters=4)
    customer_seg.calculate_rfm(orders_df, users_df)
    customer_seg.train()
    customer_seg.save_model('models/customer_segmentation.pkl')
    
    # 5. Train Sales Predictor
    print("\n" + "="*60)
    print("6. TRAINING SALES PREDICTION MODEL")
    print("="*60)
    sales_predictor = SalesPredictor()
    sales_predictor.train(orders_df)
    sales_predictor.save_model('models/sales_predictor.pkl')
    
    print("\n" + "="*60)
    print("[SUCCESS] ALL MODELS TRAINED SUCCESSFULLY!")
    print("="*60)
    print("\nModels saved in 'models/' directory")
    print("Ready for deployment!")

if __name__ == '__main__':
    train_all_models()



