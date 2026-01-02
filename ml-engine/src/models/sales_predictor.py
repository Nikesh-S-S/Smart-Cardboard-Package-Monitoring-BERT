"""
Sales Prediction Model
- XGBoost Regressor for revenue forecasting
- Feature Engineering: Seasonal patterns, trends
- Evaluation: MAE, RMSE, R²
"""

import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import os

class SalesPredictor:
    def __init__(self):
        self.model = xgb.XGBRegressor(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42
        )
        self.feature_columns = None
        
    def prepare_features(self, orders_df):
        """Feature engineering for sales prediction"""
        df = orders_df.copy()
        df['order_date'] = pd.to_datetime(df['order_date'])
        
        # Time-based features
        df['year'] = df['order_date'].dt.year
        df['month'] = df['order_date'].dt.month
        df['day'] = df['order_date'].dt.day
        df['day_of_week'] = df['order_date'].dt.dayofweek
        df['week_of_year'] = df['order_date'].dt.isocalendar().week
        df['quarter'] = df['order_date'].dt.quarter
        
        # Cyclical encoding for time features
        df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12)
        df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12)
        df['day_sin'] = np.sin(2 * np.pi * df['day'] / 31)
        df['day_cos'] = np.cos(2 * np.pi * df['day'] / 31)
        df['dow_sin'] = np.sin(2 * np.pi * df['day_of_week'] / 7)
        df['dow_cos'] = np.cos(2 * np.pi * df['day_of_week'] / 7)
        
        # Aggregate by date for time series
        daily_sales = df.groupby('order_date').agg({
            'total_amount': 'sum',
            'total': 'sum',
            'order_id': 'count',
            'quantity': 'sum'
        }).reset_index()
        
        # Add lag features (previous day sales)
        daily_sales['sales_lag_1'] = daily_sales['total_amount'].shift(1)
        daily_sales['sales_lag_7'] = daily_sales['total_amount'].shift(7)
        daily_sales['sales_lag_30'] = daily_sales['total_amount'].shift(30)
        
        # Rolling averages
        daily_sales['sales_ma_7'] = daily_sales['total_amount'].rolling(window=7).mean()
        daily_sales['sales_ma_30'] = daily_sales['total_amount'].rolling(window=30).mean()
        
        # Time features
        daily_sales['year'] = daily_sales['order_date'].dt.year
        daily_sales['month'] = daily_sales['order_date'].dt.month
        daily_sales['day_of_week'] = daily_sales['order_date'].dt.dayofweek
        daily_sales['quarter'] = daily_sales['order_date'].dt.quarter
        
        # Cyclical features
        daily_sales['month_sin'] = np.sin(2 * np.pi * daily_sales['month'] / 12)
        daily_sales['month_cos'] = np.cos(2 * np.pi * daily_sales['month'] / 12)
        
        # Fill NaN from lag features
        daily_sales = daily_sales.fillna(0)
        
        return daily_sales
    
    def train(self, orders_df):
        """Train sales prediction model"""
        print("Training Sales Prediction Model...")
        
        # Prepare features
        daily_sales = self.prepare_features(orders_df)
        
        # Feature columns
        feature_cols = [
            'year', 'month', 'day_of_week', 'quarter',
            'month_sin', 'month_cos',
            'sales_lag_1', 'sales_lag_7', 'sales_lag_30',
            'sales_ma_7', 'sales_ma_30',
            'order_id', 'quantity'
        ]
        
        # Remove columns that don't exist
        feature_cols = [col for col in feature_cols if col in daily_sales.columns]
        self.feature_columns = feature_cols
        
        # Prepare data
        X = daily_sales[feature_cols].fillna(0)
        y = daily_sales['total_amount'].fillna(0)
        
        # Remove rows with zero target (if needed)
        mask = y > 0
        X = X[mask]
        y = y[mask]
        
        if len(X) == 0:
            print("[ERROR] No valid data for training")
            return None
        
        # Train-test split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, shuffle=False  # Don't shuffle time series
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
        print("Sales Prediction Model - Evaluation Metrics")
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
        
        return {
            'train_mae': train_mae,
            'test_mae': test_mae,
            'train_rmse': train_rmse,
            'test_rmse': test_rmse,
            'train_r2': train_r2,
            'test_r2': test_r2
        }
    
    def predict(self, date, historical_data=None):
        """Predict sales for a specific date"""
        # Create feature vector for the date
        date_features = {
            'year': date.year,
            'month': date.month,
            'day_of_week': date.weekday(),
            'quarter': (date.month - 1) // 3 + 1,
            'month_sin': np.sin(2 * np.pi * date.month / 12),
            'month_cos': np.cos(2 * np.pi * date.month / 12),
        }
        
        # Add lag features if historical data available
        if historical_data is not None:
            # Calculate lags from historical data
            pass  # Implementation depends on data structure
        
        # Create DataFrame
        X = pd.DataFrame([date_features])
        X = X[self.feature_columns].fillna(0)
        
        prediction = self.model.predict(X)[0]
        return max(0, prediction)
    
    def forecast(self, start_date, periods=30):
        """Forecast sales for next N days"""
        forecasts = []
        current_date = pd.to_datetime(start_date)
        
        for i in range(periods):
            pred = self.predict(current_date)
            forecasts.append({
                'date': current_date,
                'predicted_sales': pred
            })
            current_date += pd.Timedelta(days=1)
        
        return pd.DataFrame(forecasts)
    
    def save_model(self, filepath='models/sales_predictor.pkl'):
        """Save trained model"""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        joblib.dump({
            'model': self.model,
            'feature_columns': self.feature_columns
        }, filepath)
        print(f"[OK] Model saved to {filepath}")
    
    def load_model(self, filepath='models/sales_predictor.pkl'):
        """Load trained model"""
        data = joblib.load(filepath)
        self.model = data['model']
        self.feature_columns = data['feature_columns']
        print(f"[OK] Model loaded from {filepath}")



