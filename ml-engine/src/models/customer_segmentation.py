"""
Customer Segmentation using K-Means Clustering
- RFM Analysis (Recency, Frequency, Monetary)
- K-Means Clustering
- Customer segment visualization
"""

import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score
import joblib
import os
from datetime import datetime, timedelta

class CustomerSegmentation:
    def __init__(self, n_clusters=4):
        self.n_clusters = n_clusters
        self.kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        self.scaler = StandardScaler()
        self.rfm_df = None
        
    def calculate_rfm(self, orders_df, users_df=None):
        """Calculate RFM metrics (Recency, Frequency, Monetary)"""
        print("Calculating RFM metrics...")
        
        # Ensure order_date is datetime
        orders_df = orders_df.copy()
        orders_df['order_date'] = pd.to_datetime(orders_df['order_date'])
        
        # Calculate total amount per order
        if 'total_amount' not in orders_df.columns and 'total' in orders_df.columns:
            orders_df['total_amount'] = orders_df['total']
        elif 'total_amount' not in orders_df.columns:
            # Estimate from price * quantity if available
            if 'price' in orders_df.columns and 'quantity' in orders_df.columns:
                orders_df['total_amount'] = orders_df['price'] * orders_df['quantity']
            else:
                orders_df['total_amount'] = 0
        
        # Get latest date
        latest_date = orders_df['order_date'].max()
        
        # Calculate RFM per customer
        rfm = orders_df.groupby('user_id').agg({
            'order_date': lambda x: (latest_date - x.max()).days,  # Recency
            'order_id': 'count',  # Frequency
            'total_amount': 'sum'  # Monetary
        }).reset_index()
        
        rfm.columns = ['user_id', 'Recency', 'Frequency', 'Monetary']
        
        # Handle zero monetary values
        rfm['Monetary'] = rfm['Monetary'].replace(0, 0.01)
        
        # Merge with user data if available
        if users_df is not None:
            rfm = rfm.merge(users_df[['id', 'name', 'email']], 
                          left_on='user_id', right_on='id', how='left')
        
        self.rfm_df = rfm
        print(f"[OK] RFM calculated for {len(rfm)} customers")
        
        return rfm
    
    def train(self, rfm_df=None):
        """Train K-Means clustering model"""
        if rfm_df is None:
            rfm_df = self.rfm_df
        
        if rfm_df is None:
            raise ValueError("RFM data not available. Call calculate_rfm() first.")
        
        print(f"Training K-Means with {self.n_clusters} clusters...")
        
        # Prepare features (RFM values)
        X = rfm_df[['Recency', 'Frequency', 'Monetary']].values
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train K-Means
        self.kmeans.fit(X_scaled)
        
        # Assign clusters
        rfm_df['Cluster'] = self.kmeans.labels_
        
        # Calculate silhouette score
        silhouette_avg = silhouette_score(X_scaled, self.kmeans.labels_)
        
        print(f"[OK] K-Means trained")
        print(f"   Silhouette Score: {silhouette_avg:.4f}")
        
        # Analyze clusters
        cluster_summary = rfm_df.groupby('Cluster').agg({
            'Recency': 'mean',
            'Frequency': 'mean',
            'Monetary': 'mean',
            'user_id': 'count'
        }).round(2)
        
        cluster_summary.columns = ['Avg_Recency', 'Avg_Frequency', 'Avg_Monetary', 'Count']
        print("\nCluster Summary:")
        print(cluster_summary)
        
        # Assign segment names
        rfm_df['Segment'] = rfm_df['Cluster'].map(self._get_segment_name)
        
        return {
            'silhouette_score': silhouette_avg,
            'cluster_summary': cluster_summary,
            'rfm_df': rfm_df
        }
    
    def _get_segment_name(self, cluster):
        """Assign meaningful names to clusters"""
        segment_names = {
            0: 'Champions',      # High value, frequent, recent
            1: 'Loyal Customers', # Regular customers
            2: 'At Risk',         # Low frequency, high recency
            3: 'New Customers'    # Recent but low frequency
        }
        return segment_names.get(cluster, f'Cluster_{cluster}')
    
    def predict_segment(self, user_id):
        """Predict segment for a specific user"""
        if self.rfm_df is None:
            return None
        
        user_data = self.rfm_df[self.rfm_df['user_id'] == user_id]
        if user_data.empty:
            return None
        
        return {
            'user_id': user_id,
            'segment': user_data['Segment'].iloc[0],
            'cluster': int(user_data['Cluster'].iloc[0]),
            'recency': float(user_data['Recency'].iloc[0]),
            'frequency': float(user_data['Frequency'].iloc[0]),
            'monetary': float(user_data['Monetary'].iloc[0])
        }
    
    def get_segment_recommendations(self, segment):
        """Get recommendations for each segment"""
        recommendations = {
            'Champions': 'Offer loyalty rewards, exclusive products, referral programs',
            'Loyal Customers': 'Upsell premium products, cross-sell related items',
            'At Risk': 'Re-engagement campaigns, special discounts, win-back offers',
            'New Customers': 'Welcome offers, product education, onboarding support'
        }
        return recommendations.get(segment, 'Standard marketing campaigns')
    
    def save_model(self, filepath='models/customer_segmentation.pkl'):
        """Save trained model"""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        joblib.dump({
            'kmeans': self.kmeans,
            'scaler': self.scaler,
            'rfm_df': self.rfm_df,
            'n_clusters': self.n_clusters
        }, filepath)
        print(f"[OK] Model saved to {filepath}")
    
    def load_model(self, filepath='models/customer_segmentation.pkl'):
        """Load trained model"""
        data = joblib.load(filepath)
        self.kmeans = data['kmeans']
        self.scaler = data['scaler']
        self.rfm_df = data['rfm_df']
        self.n_clusters = data['n_clusters']
        print(f"[OK] Model loaded from {filepath}")



