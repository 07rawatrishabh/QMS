# QMS - Enterprise Quality Management System 🏢⚙️

An end-to-end Enterprise **Quality Management System (QMS)** built with **Angular**, **TypeScript**, and an integrated **Python AI/ML Predictive Analytics Engine**.

![Angular](https://img.shields.io/badge/Angular-14-red)
![TypeScript](https://img.shields.io/badge/TypeScript-4.8-blue)
![Python](https://img.shields.io/badge/Python-3.11-yellow)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110-teal)

---

## 🚀 Key Modules

- 📋 **Audit & CAPA Management**: Complete lifecycle tracking of Corrective and Preventive Actions (CAPA) with audit deviation mapping.
- 📜 **Controlled Copy Distribution**: Version tracking and electronic signature distribution for standard operating procedures (SOPs).
- 🤖 **AI/ML Predictive Risk Engine**: Automated Python microservice predicting escalation risks and classifying non-conformances against ISO 9001:2015 clauses.
- 📊 **Departmental Analytics**: Real-time compliance health scoring and interactive status dashboards.

---

## 📂 Project Architecture

```
QMS/
├── src/                        # Angular 14 Frontend Application
│   ├── app/                    # Modules, Services & Components
│   ├── assets/                 # Static assets & stylesheets
│   └── environments/           # Environment configurations
├── ai-service/                 # Python AI/ML Risk Analytics Service
│   ├── api/                    # FastAPI routes & Pydantic models
│   ├── models/                 # ML Risk Predictor & NLP Classifier
│   ├── services/               # Audit Analytics & CAPA Insights
│   ├── main.py                 # Microservice entrypoint
│   └── requirements.txt        # Python ML dependencies
├── AUDIT_CAPA_LINKAGE.md       # Audit-CAPA integration design doc
├── CONTROLLED_COPY.md          # SOP Distribution tracking specification
├── angular.json                # Angular CLI configuration
└── README.md                   # Project documentation
```

---

## ⚡ Getting Started

### 1. Angular Frontend
```bash
npm install
npm start
```
Runs the application locally at `http://localhost:4200`.

### 2. Python AI/ML Microservice
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```
Runs the AI service at `http://localhost:8000/docs`.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.
