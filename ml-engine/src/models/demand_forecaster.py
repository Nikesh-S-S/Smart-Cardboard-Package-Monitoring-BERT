"""
Demand Forecasting Model
- ARIMA for time series forecasting
- LSTM Neural Network for complex patterns
- Evaluation: MAPE, RMSE
"""

import pandas as pd
import numpy as np
from statsmodels.tsa.arima.model import ARIMA
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_absolute_percentage_error, mean_squared_error
import joblib
import os
import warnings
warnings.filterwarnings('ignore')

class DemandForecaster:
    def __init__(self):
        self.arima_models = {}
        self.scaler = MinMaxScaler()
        self.use_lstm = False
        
    def prepare_time_series_data(self, orders_df, product_id=None):
        """Prepare time series data from orders"""
        df = orders_df.copy()
        df['order_date'] = pd.to_datetime(df['order_date'])
        
        if product_id:
            df = df[df['product_id'] == product_id]
        
        # Aggregate by date
        daily_demand = df.groupby('order_date').agg({
            'quantity': 'sum',
            'order_id': 'count'
        }).reset_index()
        daily_demand = daily_demand.set_index('order_date')
        daily_demand = daily_demand.sort_index()
        
        # Fill missing dates with 0
        date_range = pd.date_range(
            start=daily_demand.index.min(),
            end=daily_demand.index.max(),
            freq='D'
        )
        daily_demand = daily_demand.reindex(date_range, fill_value=0)
        
        return daily_demand['quantity']
    
    def train_arima(self, time_series, product_id=None, order=(1, 1, 1)):
        """Train ARIMA model for demand forecasting"""
        print(f"Training ARIMA model for product {product_id or 'all'}...")
        
        try:
            # Fit ARIMA model
            model = ARIMA(time_series, order=order)
            fitted_model = model.fit()
            
            if product_id:
                self.arima_models[product_id] = fitted_model
            else:
                self.arima_models['default'] = fitted_model
            
            # Forecast next 7 days
            forecast = fitted_model.forecast(steps=7)
            
            # Calculate metrics on training data
            fitted_values = fitted_model.fittedvalues
            mape = mean_absolute_percentage_error(
                time_series[-len(fitted_values):],
                fitted_values
            ) * 100
            rmse = np.sqrt(mean_squared_error(
                time_series[-len(fitted_values):],
                fitted_values
            ))
            
            print(f"[OK] ARIMA Model Trained")
            print(f"   MAPE: {mape:.2f}%")
            print(f"   RMSE: {rmse:.2f}")
            
            return {
                'model': fitted_model,
                'forecast': forecast,
                'mape': mape,
                'rmse': rmse
            }
            
        except Exception as e:
            print(f"[ERROR] Error training ARIMA: {e}")
            return None
    
    def forecast(self, product_id=None, periods=7):
        """Forecast demand for next N periods"""
        model_key = product_id if product_id else 'default'
        
        if model_key not in self.arima_models:
            print(f"[ERROR] No model found for product {product_id}")
            return None
        
        model = self.arima_models[model_key]
        forecast = model.forecast(steps=periods)
        
        # Create forecast dataframe
        forecast_dates = pd.date_range(
            start=pd.Timestamp.now(),
            periods=periods,
            freq='D'
        )
        
        forecast_df = pd.DataFrame({
            'date': forecast_dates,
            'predicted_demand': forecast,
            'lower_bound': forecast * 0.8,  # 20% lower
            'upper_bound': forecast * 1.2   # 20% higher
        })
        
        return forecast_df
    
    def train_for_all_products(self, orders_df, top_n_products=10):
        """Train ARIMA models for top N products"""
        # Get top products by demand
        product_demand = orders_df.groupby('product_id')['quantity'].sum().sort_values(ascending=False)
        top_products = product_demand.head(top_n_products).index.tolist()
        
        print(f"Training ARIMA models for top {len(top_products)} products...")
        
        results = {}
        for product_id in top_products:
            time_series = self.prepare_time_series_data(orders_df, product_id)
            if len(time_series) > 30:  # Need minimum data points
                result = self.train_arima(time_series, product_id)
                if result:
                    results[product_id] = result
        
        print(f"[OK] Trained {len(results)} ARIMA models")
        return results
    
    def save_model(self, filepath='models/demand_forecaster.pkl'):
        """Save trained models"""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        joblib.dump(self.arima_models, filepath)
        print(f"[OK] Models saved to {filepath}")
    
    def load_model(self, filepath='models/demand_forecaster.pkl'):
        """Load trained models"""
        self.arima_models = joblib.load(filepath)
        print(f"[OK] Models loaded from {filepath}")



