// Enhanced responses for the chatbot
const responses = {
    greeting: [
        "Hello! Welcome to Leann Cartons. How can I assist you today?",
        "Hi there! I'm your Leann Cartons assistant. What would you like to know?",
        "Welcome to Leann Cartons! I'm here to help you with any questions about our products and services."
    ],
    products: [
        "We offer a wide range of corrugated packaging products including:\n" +
        "• Custom boxes\n" +
        "• Shipping boxes\n" +
        "• Retail packaging\n" +
        "• Industrial packaging\n" +
        "• Export packaging\n" +
        "Which product would you like to know more about? (Type 'custom', 'shipping', 'retail', 'industrial', or 'export')",
        "Our product range includes:\n" +
        "• Standard corrugated boxes\n" +
        "• Custom-designed packaging\n" +
        "• Bulk packaging solutions\n" +
        "• Specialized industrial packaging\n" +
        "Please specify which product interests you: 'custom', 'shipping', 'retail', 'industrial', or 'export'"
    ],
    custom_boxes: [
        "Our Custom Boxes:\n" +
        "• Fully customizable design and size\n" +
        "• High-quality corrugated material\n" +
        "• Available in various thicknesses\n" +
        "• Can include company branding\n" +
        "• Perfect for unique packaging needs\n" +
        "Would you like to know about pricing or specifications?",
        "Custom Box Features:\n" +
        "• Tailored to your exact requirements\n" +
        "• Multiple printing options available\n" +
        "• Different material grades\n" +
        "• Special finishes available\n" +
        "• Minimum order quantity: 100 pieces"
    ],
    shipping_boxes: [
        "Shipping Boxes Information:\n" +
        "• Standard sizes available\n" +
        "• Extra strength for long-distance shipping\n" +
        "• Weather-resistant options\n" +
        "• Stackable design\n" +
        "• Cost-effective for bulk orders\n" +
        "Would you like to know about sizes or pricing?",
        "Our Shipping Box Range:\n" +
        "• Single wall corrugated\n" +
        "• Double wall corrugated\n" +
        "• Triple wall corrugated\n" +
        "• Available in white and brown\n" +
        "• Custom printing available"
    ],
    retail_packaging: [
        "Retail Packaging Solutions:\n" +
        "• Eye-catching designs\n" +
        "• Premium finish options\n" +
        "• Shelf-ready packaging\n" +
        "• Eco-friendly materials\n" +
        "• Brand enhancement focus\n" +
        "Would you like to know about design options or materials?",
        "Retail Packaging Features:\n" +
        "• High-quality printing\n" +
        "• Multiple finish options\n" +
        "• Custom die-cutting\n" +
        "• Window cutouts available\n" +
        "• Sustainable materials"
    ],
    industrial_packaging: [
        "Industrial Packaging Details:\n" +
        "• Heavy-duty construction\n" +
        "• Chemical-resistant options\n" +
        "• Temperature-resistant\n" +
        "• Moisture protection\n" +
        "• Custom specifications available\n" +
        "Would you like to know about technical specifications?",
        "Industrial Packaging Features:\n" +
        "• Maximum load capacity\n" +
        "• Special coatings available\n" +
        "• Anti-static options\n" +
        "• Fire-resistant materials\n" +
        "• Custom reinforcements"
    ],
    export_packaging: [
        "Export Packaging Solutions:\n" +
        "• ISPM 15 compliant\n" +
        "• International shipping standards\n" +
        "• Climate-resistant\n" +
        "• Stacking strength\n" +
        "• Custom documentation support\n" +
        "Would you like to know about compliance or specifications?",
        "Export Packaging Features:\n" +
        "• Heat-treated materials\n" +
        "• IPPC marking available\n" +
        "• Special handling instructions\n" +
        "• Moisture barrier options\n" +
        "• International standards compliance"
    ],
    contact: [
        "You can reach us at:\n" +
        "📞 Phone: +91 9840855630\n" +
        "📧 Email: marketing@leanncartons.in\n" +
        "📍 Address: Survey No: 221/5B, 221/6B, Eraiyur Sriperambadur Taluk, Mathur (Post)Kancheepuram District - 602105",
        "Contact Information:\n" +
        "• Phone: +91 9840855630\n" +
        "• Email: marketing@leanncartons.in\n" +
        "• Location: Mathur, Kancheepuram District\n" +
        "Would you like to know more about our location or services?"
    ],
    about: [
        "Leann Cartons is a leading independent single-source solution for corrugated packaging products. Founded in 2002, we have over 22 years of experience in the industry. We are known for our dynamic and progressive approach to packaging solutions.",
        "About Leann Cartons:\n" +
        "• Established in 2002\n" +
        "• Located in South India\n" +
        "• 20,000 sq ft manufacturing unit\n" +
        "• Monthly production capacity: 300-600 Tons\n" +
        "• Annual turnover: 20 crores"
    ],
    infrastructure: [
        "Our infrastructure includes:\n" +
        "• 20,000 sq ft manufacturing unit\n" +
        "• 15,000 sq ft factory build-up area\n" +
        "• Modern and up-to-date plant\n" +
        "• Well-planned sections with smooth workflow\n" +
        "• Effluent treatment facilities\n" +
        "• Safety measures for people and environment",
        "Our manufacturing facility features:\n" +
        "• State-of-the-art equipment\n" +
        "• Quality control systems\n" +
        "• Efficient production lines\n" +
        "• Storage facilities\n" +
        "• Environmental safety measures"
    ],
    pricing: [
        "Our pricing varies based on:\n" +
        "• Product specifications\n" +
        "• Order quantity\n" +
        "• Custom requirements\n" +
        "• Delivery location\n" +
        "For specific pricing, please contact our sales team at marketing@leanncartons.in",
        "We offer competitive pricing for all our products. Factors affecting price include:\n" +
        "• Box size and design\n" +
        "• Material quality\n" +
        "• Printing requirements\n" +
        "• Order volume\n" +
        "Contact us for a detailed quote!"
    ],
    delivery: [
        "We offer delivery services across South India. Delivery time depends on:\n" +
        "• Order size\n" +
        "• Location\n" +
        "• Product specifications\n" +
        "Contact us for specific delivery information.",
        "Delivery Information:\n" +
        "• Pan-India delivery available\n" +
        "• Timely delivery guaranteed\n" +
        "• Safe packaging and handling\n" +
        "• Tracking support available"
    ],
    quality: [
        "Our quality assurance includes:\n" +
        "• High-quality materials\n" +
        "• Rigorous testing\n" +
        "• Quality control checks\n" +
        "• Industry standards compliance\n" +
        "• Customer satisfaction guarantee",
        "We maintain strict quality standards:\n" +
        "• ISO certified processes\n" +
        "• Regular quality audits\n" +
        "• Material testing\n" +
        "• Performance verification"
    ],
    order_instructions: [
        "To place an order, please follow these steps:\n" +
        "1. If you're not registered:\n" +
        "   • Go to the LOGINS page\n" +
        "   • Click 'Don't have an account? Register'\n" +
        "   • Fill in your details and register\n" +
        "2. If you're already registered:\n" +
        "   • Go to the LOGINS page\n" +
        "   • Login with your email and password\n" +
        "3. After login:\n" +
        "   • You'll be redirected to the user dashboard\n" +
        "   • Browse products and add to cart\n" +
        "   • Complete your order\n" +
        "Need help with registration or login?",
        "Ordering Process:\n" +
        "1. Registration/Login:\n" +
        "   • New users: Register through LOGINS page\n" +
        "   • Existing users: Login with your credentials\n" +
        "2. User Dashboard:\n" +
        "   • Access product catalog\n" +
        "   • Select products\n" +
        "   • Place your order\n" +
        "Would you like to know more about any specific step?"
    ],
    order_tracking: {
        message: "We are working on this functionality. Please check back later for order tracking features."
    },
    default: [
        "I'm not sure I understand. Could you please rephrase that?",
        "I'm here to help! Could you please ask your question differently?",
        "I don't have information about that. Would you like to know about our products, services, or contact information instead?"
    ]
};

// Enhanced keywords and their corresponding response types
const keywords = {
    greeting: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "greetings"],
    products: ["product", "box", "packaging", "carton", "corrugated", "package", "boxes", "packages"],
    custom_boxes: ["custom", "customized", "customize", "customization", "custom box", "custom boxes"],
    shipping_boxes: ["shipping", "ship", "shipping box", "shipping boxes", "transport", "delivery"],
    retail_packaging: ["retail", "store", "shop", "display", "shelf", "retail box", "retail packaging"],
    industrial_packaging: ["industrial", "industry", "factory", "manufacturing", "heavy duty", "industrial box"],
    export_packaging: ["export", "international", "overseas", "global", "export box", "export packaging"],
    contact: ["contact", "phone", "email", "address", "location", "reach", "get in touch"],
    about: ["about", "company", "history", "established", "experience", "background"],
    infrastructure: ["infrastructure", "facility", "factory", "plant", "manufacturing", "production"],
    pricing: ["price", "cost", "quote", "pricing", "expensive", "cheap", "budget", "rate"],
    delivery: ["delivery", "shipping", "transport", "dispatch", "deliver", "ship", "when will"],
    quality: ["quality", "standard", "certification", "test", "testing", "assurance", "guarantee"],
    order_instructions: [
        "order", "ordering", "how to order", "place order", "buy", "purchase", 
        "order products", "how to buy", "how to purchase", "order process",
        "order steps", "order guide", "order instructions", "order help"
    ],
    order_tracking: ["order status", "where is my order", "track order", "order tracking", "order location", "order delivery", "order shipment"]
};

// Create chatbot HTML
function createChatbot() {
    const chatbotHTML = `
        <div class="chatbot-toggle">
            <i class="fas fa-comments"></i>
        </div>
        <div class="chatbot-container">
            <div class="chatbot-header">
                <h3>Leann Cartons Support</h3>
                <i class="fas fa-times close-chatbot"></i>
            </div>
            <div class="chatbot-messages">
                <div class="message bot-message">Hello! Welcome to Leann Cartons. How can I help you today?</div>
                <div class="message bot-message quick-replies">
                    <div class="quick-reply" onclick="sendQuickReply('Tell me about your products')">Products</div>
                    <div class="quick-reply" onclick="sendQuickReply('Contact information')">Contact</div>
                    <div class="quick-reply" onclick="sendQuickReply('About the company')">About Us</div>
                </div>
            </div>
            <div class="chatbot-input">
                <input type="text" placeholder="Type your message...">
                <button><i class="fas fa-paper-plane"></i></button>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', chatbotHTML);
}

// Initialize chatbot
document.addEventListener('DOMContentLoaded', () => {
    createChatbot();
    
    const chatbotToggle = document.querySelector('.chatbot-toggle');
    const chatbotContainer = document.querySelector('.chatbot-container');
    const closeChatbot = document.querySelector('.close-chatbot');
    const input = document.querySelector('.chatbot-input input');
    const sendButton = document.querySelector('.chatbot-input button');
    const messagesContainer = document.querySelector('.chatbot-messages');

    // Toggle chatbot
    chatbotToggle.addEventListener('click', () => {
        chatbotContainer.style.display = 'flex';
    });

    closeChatbot.addEventListener('click', () => {
        chatbotContainer.style.display = 'none';
    });

    // Handle sending messages
    async function sendMessage() {
        const message = input.value.trim();
        if (message) {
            // Add user message
            addMessage(message, 'user-message');
            input.value = '';

            // Get and add bot response
            const response = await getBotResponse(message);
            setTimeout(() => addMessage(response, 'bot-message'), 500);
        }
    }

    // Add message to chat
    function addMessage(text, className) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${className}`;
        messageDiv.textContent = text;
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Get bot response using BERT-based AI service
    async function getBotResponse(message) {
        try {
            // Call Spring Boot API which connects to Python BERT service
            const response = await fetch('/api/chatbot/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message: message })
            });

            if (!response.ok) {
                throw new Error('Failed to get AI response');
            }

            const data = await response.json();
            
            // Format the response with product information if available
            let responseText = data.response || "I'm here to help! Could you please rephrase your question?";
            
            // If products are found, format them nicely
            if (data.products && data.products.length > 0) {
                // The response already includes product info from the Python service
                // Just return it as-is
                return responseText;
            }
            
            return responseText;
            
        } catch (error) {
            console.error('Error calling AI service:', error);
            // Fallback to keyword-based response if AI service is unavailable
            return getFallbackResponse(message);
        }
    }

    // Fallback to keyword-based responses if AI service is down
    function getFallbackResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for order tracking keywords first
        if (keywords.order_tracking && keywords.order_tracking.some(keyword => lowerMessage.includes(keyword))) {
            return responses.order_tracking?.message || "Please check your order status in the dashboard.";
        }
        
        // Check for keywords
        for (const [type, words] of Object.entries(keywords)) {
            if (words && words.some(word => lowerMessage.includes(word))) {
                const responsesList = responses[type];
                if (responsesList && responsesList.length > 0) {
                    return responsesList[Math.floor(Math.random() * responsesList.length)];
                }
            }
        }

        // Default response
        return responses.default?.[0] || "I'm here to help! Please ask me about our products, pricing, or services.";
    }

    // Handle quick replies
    window.sendQuickReply = async function(message) {
        addMessage(message, 'user-message');
        const response = await getBotResponse(message);
        setTimeout(() => addMessage(response, 'bot-message'), 500);
    };

    // Event listeners for sending messages
    sendButton.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}); 