"""
Price Prediction Model
- Random Forest Regressor
- Feature Engineering: Product attributes, category, historical prices
- Evaluation: MAE, RMSE, R² Score
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import os

class PricePredictor:
    def __init__(self):
        self.model = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        self.label_encoders = {}
        self.scaler = StandardScaler()
        self.feature_columns = None
        
    def prepare_features(self, products_df, orders_df=None):
        """Feature engineering for price prediction"""
        df = products_df.copy()
        
        # Encode categorical features
        if 'category' in df.columns:
            le_category = LabelEncoder()
            df['category_encoded'] = le_category.fit_transform(df['category'])
            self.label_encoders['category'] = le_category
        
        # Create features
        features = []
        
        # Basic features
        if 'category_encoded' in df.columns:
            features.append('category_encoded')
        
        # Text-based features (length of name, description)
        if 'name' in df.columns:
            df['name_length'] = df['name'].str.len()
            features.append('name_length')
        
        if 'description' in df.columns:
            df['description_length'] = df['description'].str.len()
            features.append('description_length')
            df['word_count'] = df['description'].str.split().str.len()
            features.append('word_count')
        
        # Stock-based features
        if 'stock' in df.columns:
            features.append('stock')
            df['stock_category'] = pd.cut(
                df['stock'],
                bins=[0, 50, 100, 200, float('inf')],
                labels=[0, 1, 2, 3]
            )
            features.append('stock_category')
        
        # Historical price features (if orders data available)
        if orders_df is not None and not orders_df.empty:
            price_stats = orders_df.groupby('product_id')['price'].agg(['mean', 'std', 'min', 'max']).reset_index()
            price_stats.columns = ['product_id', 'avg_price', 'std_price', 'min_price', 'max_price']
            df = df.merge(price_stats, left_on='id', right_on='product_id', how='left')
            features.extend(['avg_price', 'std_price', 'min_price', 'max_price'])
        
        self.feature_columns = features
        return df, features
    
    def train(self, products_df, orders_df=None):
        """Train the price prediction model"""
        print("Training Price Prediction Model...")
        
        # Prepare features
        df, features = self.prepare_features(products_df, orders_df)
        
        # Prepare data
        X = df[features].fillna(0)
        y = df['price']
        
        # Remove rows with missing target
        mask = ~y.isna()
        X = X[mask]
        y = y[mask]
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train-test split
        X_train, X_test, y_train, y_test = train_test_split(
            X_scaled, y, test_size=0.2, random_state=42
        )
        
        # Train model
        self.model.fit(X_train, y_train)
        
        # Evaluate
        y_pred_train = self.model.predict(X_train)
        y_pred_test = self.model.predict(X_test)
        
        train_mae = mean_absolute_error(y_train, y_pred_train)
        test_mae = mean_absolute_error(y_test, y_pred_test)
        train_rmse = np.sqrt(mean_squared_error(y_train, y_pred_train))
        test_rmse = np.sqrt(mean_squared_error(y_test, y_pred_test))
        train_r2 = r2_score(y_train, y_pred_train)
        test_r2 = r2_score(y_test, y_pred_test)
        
        print("\n" + "="*50)
        print("Price Prediction Model - Evaluation Metrics")
        print("="*50)
        print(f"Training Set:")
        print(f"  MAE:  INR {train_mae:.2f}")
        print(f"  RMSE: INR {train_rmse:.2f}")
        print(f"  R²:   {train_r2:.4f}")
        print(f"\nTest Set:")
        print(f"  MAE:  INR {test_mae:.2f}")
        print(f"  RMSE: INR {test_rmse:.2f}")
        print(f"  R²:   {test_r2:.4f}")
        print("="*50)
        
        # Feature importance
        feature_importance = pd.DataFrame({
            'feature': features,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print("\nTop 5 Most Important Features:")
        print(feature_importance.head())
        
        return {
            'train_mae': train_mae,
            'test_mae': test_mae,
            'train_rmse': train_rmse,
            'test_rmse': test_rmse,
            'train_r2': train_r2,
            'test_r2': test_r2,
            'feature_importance': feature_importance
        }
    
    def predict(self, product_features):
        """Predict price for given product features"""
        # Prepare features in same order as training
        X = pd.DataFrame([product_features])
        X = X[self.feature_columns].fillna(0)
        X_scaled = self.scaler.transform(X)
        
        prediction = self.model.predict(X_scaled)[0]
        return max(0, prediction)  # Ensure non-negative price
    
    def save_model(self, filepath='models/price_predictor.pkl'):
        """Save trained model"""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        joblib.dump({
            'model': self.model,
            'scaler': self.scaler,
            'label_encoders': self.label_encoders,
            'feature_columns': self.feature_columns
        }, filepath)
        print(f"[OK] Model saved to {filepath}")
    
    def load_model(self, filepath='models/price_predictor.pkl'):
        """Load trained model"""
        data = joblib.load(filepath)
        self.model = data['model']
        self.scaler = data['scaler']
        self.label_encoders = data['label_encoders']
        self.feature_columns = data['feature_columns']
        print(f"[OK] Model loaded from {filepath}")



