"""
Product Recommendation System
- Collaborative Filtering (User-based & Item-based)
- Content-Based Filtering (BERT embeddings)
- Hybrid Recommendation
"""

import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer
from sentence_transformers import SentenceTransformer
import joblib
import os

class ProductRecommendationSystem:
    def __init__(self):
        self.user_item_matrix = None
        self.item_similarity = None
        self.user_similarity = None
        self.content_model = None
        self.product_embeddings = None
        self.products_df = None
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        
    def prepare_data(self, orders_df, products_df):
        """Prepare data for recommendation"""
        self.products_df = products_df
        
        # Create user-item interaction matrix
        user_item = orders_df.groupby(['user_id', 'product_id']).agg({
            'quantity': 'sum',
            'order_id': 'count'
        }).reset_index()
        user_item['interaction_score'] = user_item['quantity'] * user_item['order_id']
        
        # Create pivot table
        self.user_item_matrix = user_item.pivot_table(
            index='user_id',
            columns='product_id',
            values='interaction_score',
            fill_value=0
        )
        
        print(f"User-Item Matrix Shape: {self.user_item_matrix.shape}")
        print(f"Users: {self.user_item_matrix.shape[0]}, Products: {self.user_item_matrix.shape[1]}")
        
    def train_collaborative_filtering(self):
        """Train collaborative filtering models"""
        print("Training Collaborative Filtering...")
        
        # Item-based similarity
        self.item_similarity = cosine_similarity(self.user_item_matrix.T)
        item_similarity_df = pd.DataFrame(
            self.item_similarity,
            index=self.user_item_matrix.columns,
            columns=self.user_item_matrix.columns
        )
        self.item_similarity = item_similarity_df
        
        # User-based similarity
        self.user_similarity = cosine_similarity(self.user_item_matrix)
        user_similarity_df = pd.DataFrame(
            self.user_similarity,
            index=self.user_item_matrix.index,
            columns=self.user_item_matrix.index
        )
        self.user_similarity = user_similarity_df
        
        print("[OK] Collaborative Filtering trained!")
        
    def train_content_based(self):
        """Train content-based model using BERT"""
        print("Training Content-Based Model (BERT)...")
        
        # Create product descriptions for embedding
        product_texts = []
        for _, product in self.products_df.iterrows():
            text = f"{product.get('name', '')} {product.get('description', '')} {product.get('category', '')}"
            product_texts.append(text)
        
        # Generate BERT embeddings
        self.product_embeddings = self.model.encode(product_texts, convert_to_numpy=True)
        
        # Create similarity matrix
        self.content_model = cosine_similarity(self.product_embeddings)
        self.content_model = pd.DataFrame(
            self.content_model,
            index=self.products_df['id'],
            columns=self.products_df['id']
        )
        
        print("[OK] Content-Based Model trained!")
        
    def get_item_based_recommendations(self, product_id, top_n=5):
        """Get item-based recommendations"""
        if product_id not in self.item_similarity.index:
            return []
        
        similar_items = self.item_similarity[product_id].sort_values(ascending=False)
        similar_items = similar_items[similar_items.index != product_id]
        
        recommendations = similar_items.head(top_n).index.tolist()
        scores = similar_items.head(top_n).values.tolist()
        
        return list(zip(recommendations, scores))
    
    def get_user_based_recommendations(self, user_id, top_n=5):
        """Get user-based recommendations"""
        if user_id not in self.user_similarity.index:
            return []
        
        # Find similar users
        similar_users = self.user_similarity[user_id].sort_values(ascending=False)
        similar_users = similar_users[similar_users.index != user_id].head(5)
        
        # Get products liked by similar users
        user_products = set(self.user_item_matrix.loc[user_id][self.user_item_matrix.loc[user_id] > 0].index)
        
        recommendations = {}
        for similar_user_id, similarity_score in similar_users.items():
            similar_user_products = self.user_item_matrix.loc[similar_user_id]
            for product_id, rating in similar_user_products.items():
                if product_id not in user_products and rating > 0:
                    if product_id not in recommendations:
                        recommendations[product_id] = 0
                    recommendations[product_id] += rating * similarity_score
        
        sorted_recommendations = sorted(recommendations.items(), key=lambda x: x[1], reverse=True)
        return sorted_recommendations[:top_n]
    
    def get_content_based_recommendations(self, product_id, top_n=5):
        """Get content-based recommendations"""
        if product_id not in self.content_model.index:
            return []
        
        similar_products = self.content_model[product_id].sort_values(ascending=False)
        similar_products = similar_products[similar_products.index != product_id]
        
        recommendations = similar_products.head(top_n).index.tolist()
        scores = similar_products.head(top_n).values.tolist()
        
        return list(zip(recommendations, scores))
    
    def get_hybrid_recommendations(self, user_id=None, product_id=None, top_n=5, alpha=0.5):
        """Hybrid recommendation combining collaborative and content-based"""
        recommendations = {}
        
        # Collaborative filtering score
        if user_id and user_id in self.user_item_matrix.index:
            user_recs = self.get_user_based_recommendations(user_id, top_n * 2)
            for prod_id, score in user_recs:
                if prod_id not in recommendations:
                    recommendations[prod_id] = 0
                recommendations[prod_id] += score * alpha
        
        # Content-based score
        if product_id and product_id in self.content_model.index:
            content_recs = self.get_content_based_recommendations(product_id, top_n * 2)
            for prod_id, score in content_recs:
                if prod_id not in recommendations:
                    recommendations[prod_id] = 0
                recommendations[prod_id] += score * (1 - alpha)
        
        # Sort and return top N
        sorted_recs = sorted(recommendations.items(), key=lambda x: x[1], reverse=True)
        return sorted_recs[:top_n]
    
    def save_model(self, filepath='models/recommendation_model.pkl'):
        """Save trained model"""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        joblib.dump({
            'item_similarity': self.item_similarity,
            'user_similarity': self.user_similarity,
            'content_model': self.content_model,
            'product_embeddings': self.product_embeddings,
            'products_df': self.products_df
        }, filepath)
        print(f"[OK] Model saved to {filepath}")
    
    def load_model(self, filepath='models/recommendation_model.pkl'):
        """Load trained model"""
        data = joblib.load(filepath)
        self.item_similarity = data['item_similarity']
        self.user_similarity = data['user_similarity']
        self.content_model = data['content_model']
        self.product_embeddings = data['product_embeddings']
        self.products_df = data['products_df']
        print(f"[OK] Model loaded from {filepath}")



