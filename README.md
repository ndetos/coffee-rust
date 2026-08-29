# ☕ Coffee Rust AI - Early Warning System

[![Live Demo](https://img.shields.io/badge/Live_Demo-🌱-2E7D32?style=for-the-badge)](https://yourusername.github.io/coffee-rust-ai-showcase/)
[![UbuntuNet](https://img.shields.io/badge/UbuntuNet-Proposal-blue?style=for-the-badge)](https://ubuntunet.net)
[![License](https://img.shields.io/badge/License-AGPL--3.0-green?style=for-the-badge)](LICENSE)

**AI-Powered Early Warning System for Coffee Leaf Rust in Nyeri County, Kenya**

## 🌟 Overview

This project uses machine learning to predict coffee leaf rust outbreaks before they happen. The model is trained on 9,850 samples from KALRO data and validated on Nyeri County (1,813 samples).

**Key Features:**
- 📊 **77.6% accuracy** prediction
- 📱 **Mobile-first** delivery (SMS, WhatsApp, Web)
- 🔬 **Interpretable** Logistic Regression model
- 🌍 **Nyeri-validated** (74.6% accuracy)
- 💰 **Open-source** and free to use

## 🚀 Live Demo

Try the interactive demo: [Coffee Rust AI Predictor](https://yourusername.github.io/coffee-rust-ai-showcase/demo.html)

## 📋 Project Status

| Aspect | Status |
|--------|--------|
| Model | ✅ Trained and validated |
| Demo | ✅ Interactive web demo |
| Proposal | ✅ UbuntuNet Call submission |
| Deployment | ⚠️ In development |

## 📁 Repository Structure
coffee-rust-ai-showcase/
├── index.html # Landing page
├── demo.html # Interactive demo
├── docs.html # Technical documentation
├── partners.html # Partnership page
├── css/
│ ├── style.css # Main styles
│ └── demo.css # Demo styles
├── js/
│ ├── main.js # General functionality
│ ├── demo.js # Interactive demo logic
│ └── model_data.js # Model coefficients and scaler
├── assets/
│ ├── model.pkl # Trained model
│ └── Coffee_rust.csv # Sample data
└── README.md # This file

## 🔬 Model Performance

| Metric | Overall | Nyeri |
|--------|---------|-------|
| Accuracy | 77.6% | 74.6% |
| Precision | 65.7% | 60.5% |
| Recall | 79.9% | 69.0% |
| F1-Score | 0.721 | 0.687 |
| AUC-ROC | 0.867 | 0.849 |

![Coffee Rust Model Results](assets/coffee_rust_model_results.png)

*Figure 1: ROC curves, confusion matrix, and feature importance for all models.*

## 🎯 How to Use the Demo

1. **Adjust Farm Conditions** - Use the sliders to match your farm's conditions
2. **Click "Predict Risk"** - Run the AI model on your inputs
3. **View Results** - See the prediction, risk level, and recommendations

## 🤝 Partners

We're seeking partners for:
- 🏛️ Research collaboration (KALRO, icipe)
- 👨‍🌾 Farmer cooperatives
- 💻 Technology deployment
- 📡 Data provision
- 💰 Funding and scaling

## 📧 Contact

**Dr. J. Wandeto**  
Dedan Kimathi University, Kenya  
[john.wandeto@dkut.ac.ke](mailto:john.wandeto@dkut.ac.ke)

## 📄 License

AGPL-3.0 License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- KALRO for providing the dataset
- UbuntuNet Alliance for the call for proposals
- Dedan Kimathi University for institutional support

