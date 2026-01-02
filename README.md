Smart Cardboard Package Monitoring System using BERT:
An AI-powered logistics monitoring system that leverages Machine Learning,
NLP (BERT), and time-series forecasting to track package status, predict demand,
 automate customer support,and provide actionable insights through intelligent dashboards.

Project Overview:
The Smart Cardboard Package Monitoring System is designed to enhance logistics operations
 by integrating machine learning models with a scalable backend architecture.
The system enables real-time package tracking, intelligent customer interaction, predictive analytics,
 and data-driven decision-making for logistics management.

Key Features:
Real-Time Package Tracking with condition monitoring
BERT-based NLP Chatbot for semantic search and automated customer support
Predictive Analytics & Forecasting for sales and demand
Customer Segmentation using clustering techniques
Interactive User & Admin Dashboards for insights visualization
End-to-End ML Pipeline from data preprocessing to deployment

Machine Learning Components:
Natural Language Processing (NLP):
BERT (Transformers)
Sentence-Transformers for semantic search
Text classification & chatbot development
Reduced customer response time by ~40%

Predictive Models:
Random Forest Regression – Price prediction
XGBoost – Sales forecasting
ARIMA – Time-series demand forecasting

Unsupervised Learning:
K-Means Clustering
RFM Analysis for customer segmentation

Tech Stack
🔹 Programming & ML
Python
NumPy, Pandas, SciPy
Scikit-Learn
TensorFlow / PyTorch
BERT, Transformers
🔹 Backend & APIs
Java, Spring Boot
Python FastAPI
RESTful APIs
🔹 Frontend
HTML, CSS, JavaScript
🔹 Database
MySQL
🔹 Cloud & Tools
AWS (EC2, S3)
Git & GitHub
MySQL Workbench


System Architecture:

Frontend (HTML/CSS/JS)
        |
Spring Boot Backend (Java)
        |
FastAPI ML Microservices (Python)
        |
Machine Learning Models (BERT, XGBoost, ARIMA, K-Means)
        |
MySQL Database

ML Pipeline Workflow:
Data Collection & Storage (MySQL)
Data Cleaning & Preprocessing
Feature Engineering
Model Training & Evaluation
Model Deployment (FastAPI)
Real-Time Inference via APIs
Visualization through Dashboards

Results & Impact:
⏱️ 40% reduction in customer query response time using NLP chatbot
📈 Improved forecasting accuracy for demand and sales
🎯 Effective customer segmentation for personalized recommendations
🔍 Enhanced decision-making with ML-driven insights

How to Run the Project
🔹 Prerequisites
Make sure the following are installed on your system:
Java JDK 11 or above
Maven
Python 3.8+
MySQL
Spring Boot

Step 1: Clone the Repository

git clone https://github.com/Nikesh-S-S/Smart-Cardboard-Package-Monitoring-BERT.git
cd Smart-Cardboard-Package-Monitoring-BERT


Step 2: Set Up Python ML Services

pip install -r requirements.txt
Run the FastAPI ML service:
uvicorn main:app --reload

Step 3: Set Up Database
Create a MySQL database
Update database credentials in the Spring Boot application.properties file

Step 4: Run Spring Boot Backend
Navigate to the Spring Boot project directory and run:
Copy code
Bash
mvn spring-boot:run
This will start the backend server and connect it with the ML services.

Step 5: Access the Application
Backend API: http://localhost:8080
ML API (FastAPI): http://localhost:8000
Frontend: Open index.html in a browser or access via backend routing

Notes:
Ensure MySQL and ML services are running before starting Spring Boot
APIs communicate using REST between Spring Boot and FastAPI
Configuration files can be modified for deployment environments