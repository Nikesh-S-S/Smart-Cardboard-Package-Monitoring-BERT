"""
BERT-based Chatbot Service for Leann Cartons
Uses sentence-transformers for semantic similarity matching
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from sentence_transformers import SentenceTransformer
import numpy as np
import json
import os

app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from Spring Boot

# Load the sentence transformer model (free, open-source)
# This model is lightweight and perfect for semantic search
print("Loading BERT-based model...")
model = SentenceTransformer('all-MiniLM-L6-v2')  # Fast, lightweight, effective
print("Model loaded successfully!")

# Product knowledge base - will be populated from database
product_knowledge_base = []

def initialize_product_knowledge():
    """Initialize product knowledge from database or static data"""
    global product_knowledge_base
    
    # Product information matching your database
    products = [
        {
            "id": 1,
            "name": "RSC - Regular Slotted Cartons",
            "description": "Standard shipping boxes with flaps. Perfect for general packaging needs.",
            "category": "Cartons",
            "price": 250.00,
            "features": "Standard shipping boxes, flaps for easy closure, various sizes available"
        },
        {
            "id": 2,
            "name": "Design-Style-Tray-boxes",
            "description": "Stylish tray boxes for retail. Eye-catching designs for product display.",
            "category": "Cartons",
            "price": 300.00,
            "features": "Retail packaging, stylish design, display-ready, premium finish"
        },
        {
            "id": 3,
            "name": "Five Panel Folding",
            "description": "Five panel folding cartons for secure packaging. Enhanced protection.",
            "category": "Cartons",
            "price": 280.00,
            "features": "Five panel design, secure packaging, enhanced protection, easy folding"
        },
        {
            "id": 4,
            "name": "HALF SLOTTED - TOP / BOTTOM FLAP",
            "description": "Half slotted cartons with top and bottom flaps. Versatile packaging solution.",
            "category": "Cartons",
            "price": 220.00,
            "features": "Half slotted design, top and bottom flaps, versatile, cost-effective"
        },
        {
            "id": 5,
            "name": "Heavy duty boxes with wooden Palletized",
            "description": "Heavy duty boxes with wooden palletized support. Industrial strength packaging.",
            "category": "Boxes",
            "price": 450.00,
            "features": "Heavy duty, wooden palletized support, industrial strength, maximum load capacity"
        },
        {
            "id": 6,
            "name": "Layer Board",
            "description": "Layer boards for stacking and protection. Prevents product damage during transport.",
            "category": "Boards",
            "price": 180.00,
            "features": "Stacking support, protection layer, prevents damage, transport safety"
        },
        {
            "id": 7,
            "name": "Master Carton Boxes with partition rooms",
            "description": "Master cartons with partition rooms for organized storage. Perfect for multiple items.",
            "category": "Cartons",
            "price": 350.00,
            "features": "Partition rooms, organized storage, multiple compartments, master carton"
        },
        {
            "id": 8,
            "name": "Master-Carton-Type-with-Top-Bottom-Cap",
            "description": "Master cartons with top and bottom caps. Enhanced protection with caps.",
            "category": "Cartons",
            "price": 320.00,
            "features": "Top and bottom caps, enhanced protection, secure closure, master carton"
        },
        {
            "id": 9,
            "name": "Slit Scored Pad",
            "description": "Slit scored pads for cushioning. Protects fragile items during shipping.",
            "category": "Pads",
            "price": 150.00,
            "features": "Cushioning, protection, fragile items, slit scored design"
        },
        {
            "id": 10,
            "name": "Tube type Cartons",
            "description": "Tube type cartons for cylindrical items. Perfect for round products.",
            "category": "Cartons",
            "price": 280.00,
            "features": "Cylindrical items, round products, tube design, specialized packaging"
        },
        {
            "id": 11,
            "name": "Duplex multi color - Laminated Cartons",
            "description": "Premium laminated cartons with multi-color printing. High-quality finish.",
            "category": "Cartons",
            "price": 400.00,
            "features": "Premium quality, multi-color printing, laminated finish, high-quality"
        },
        {
            "id": 12,
            "name": "PSC—Partial-Slotted-Cartons",
            "description": "Partial slotted cartons for easy assembly. Quick setup packaging.",
            "category": "Cartons",
            "price": 240.00,
            "features": "Partial slotted, easy assembly, quick setup, user-friendly"
        },
        {
            "id": 13,
            "name": "Bin Type Box",
            "description": "Bin type boxes for storage and organization. Perfect for warehouse storage.",
            "category": "Boxes",
            "price": 290.00,
            "features": "Storage solution, organization, warehouse storage, bin design"
        },
        {
            "id": 14,
            "name": "FOC - Fully Overlap Cartons",
            "description": "Fully overlap cartons for maximum protection. Enhanced security.",
            "category": "Cartons",
            "price": 260.00,
            "features": "Fully overlap design, maximum protection, enhanced security, secure closure"
        }
    ]
    
    # Create knowledge base entries with embeddings
    for product in products:
        # Create a comprehensive text for semantic search
        product_text = f"{product['name']}. {product['description']} {product['features']}. Category: {product['category']}. Price: ₹{product['price']}"
        product_knowledge_base.append({
            "id": product["id"],
            "name": product["name"],
            "text": product_text,
            "description": product["description"],
            "category": product["category"],
            "price": product["price"],
            "features": product["features"]
        })
    
    print(f"Initialized {len(product_knowledge_base)} products in knowledge base")

# Initialize on startup
initialize_product_knowledge()

# Pre-compute embeddings for all products (for faster search)
product_embeddings = None
product_texts = [p["text"] for p in product_knowledge_base]

def compute_embeddings():
    """Pre-compute embeddings for all products"""
    global product_embeddings
    print("Computing product embeddings...")
    product_embeddings = model.encode(product_texts, convert_to_numpy=True)
    print("Embeddings computed!")

compute_embeddings()

def find_most_relevant_products(query, top_k=3):
    """Find most relevant products using semantic similarity"""
    # Encode the user query
    query_embedding = model.encode([query], convert_to_numpy=True)
    
    # Compute cosine similarity
    similarities = np.dot(product_embeddings, query_embedding.T).flatten()
    
    # Get top K most similar products
    top_indices = np.argsort(similarities)[::-1][:top_k]
    
    results = []
    for idx in top_indices:
        if similarities[idx] > 0.3:  # Threshold for relevance
            results.append({
                "product": product_knowledge_base[idx],
                "similarity": float(similarities[idx])
            })
    
    return results

def generate_response(query, relevant_products):
    """Generate a natural language response based on relevant products"""
    query_lower = query.lower()
    
    # Greeting responses
    if any(word in query_lower for word in ["hi", "hello", "hey", "greetings"]):
        return {
            "response": "Hello! Welcome to Leann Cartons. I'm your AI assistant powered by BERT. How can I help you with our products today?",
            "type": "greeting"
        }
    
    # Product queries
    if relevant_products:
        product = relevant_products[0]["product"]
        response = f"Based on your query, I found: **{product['name']}**\n\n"
        response += f"{product['description']}\n\n"
        response += f"**Features:** {product['features']}\n"
        response += f"**Category:** {product['category']}\n"
        response += f"**Price:** ₹{product['price']}\n\n"
        
        if len(relevant_products) > 1:
            response += "**Other similar products:**\n"
            for i, rp in enumerate(relevant_products[1:3], 1):
                response += f"{i}. {rp['product']['name']} - ₹{rp['product']['price']}\n"
        
        response += "\nWould you like to know more about any specific product?"
        
        return {
            "response": response,
            "type": "product_info",
            "products": [rp["product"] for rp in relevant_products]
        }
    
    # Default response
    return {
        "response": "I'm here to help you with information about our cartons and packaging products. Could you please rephrase your question? For example, you can ask about specific products, pricing, or features.",
        "type": "default"
    }

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "model": "all-MiniLM-L6-v2"})

@app.route('/chat', methods=['POST'])
def chat():
    """Main chatbot endpoint"""
    try:
        data = request.json
        query = data.get('message', '').strip()
        
        if not query:
            return jsonify({"error": "Message is required"}), 400
        
        # Find relevant products using BERT semantic search
        relevant_products = find_most_relevant_products(query, top_k=3)
        
        # Generate response
        response = generate_response(query, relevant_products)
        
        return jsonify(response)
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/update-products', methods=['POST'])
def update_products():
    """Update product knowledge base from database"""
    try:
        products = request.json.get('products', [])
        global product_knowledge_base, product_embeddings, product_texts
        
        product_knowledge_base = []
        for product in products:
            product_text = f"{product.get('name', '')}. {product.get('description', '')} Category: {product.get('category', '')}. Price: ₹{product.get('price', 0)}"
            product_knowledge_base.append({
                "id": product.get("id"),
                "name": product.get("name"),
                "text": product_text,
                "description": product.get("description"),
                "category": product.get("category"),
                "price": product.get("price")
            })
        
        product_texts = [p["text"] for p in product_knowledge_base]
        compute_embeddings()
        
        return jsonify({"status": "success", "count": len(product_knowledge_base)})
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("=" * 50)
    print("BERT-based Chatbot Service Starting...")
    print("Model: all-MiniLM-L6-v2 (Sentence Transformers)")
    print("Port: 5000")
    print("=" * 50)
    app.run(host='0.0.0.0', port=5000, debug=True)





