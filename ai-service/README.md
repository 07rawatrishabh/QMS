# QMS AI/ML Predictive Risk & Analytics Microservice 🤖📊

An enterprise Python microservice delivering real-time **predictive risk scoring**, **automated CAPA root-cause classification**, and **audit non-conformance text analytics** for Quality Management Systems (QMS).

---

## 🌟 Key Capabilities

- 📈 **Predictive Risk Engine**: Evaluates CAPA records for compliance escalation probability using Random Forest & Heuristic Ensembles.
- 🔤 **NLP Audit Classifier**: Maps audit text descriptions to ISO 9001:2015 clauses and regulatory categories.
- ⚡ **Root Cause Clustering**: Identifies recurring failure patterns across manufacturing and document control departments.
- 🚀 **FastAPI Core**: Lightweight, asynchronous REST API layer with OpenAPI schema auto-generation.

---

## 🛠️ Architecture & Tech Stack

- **Framework**: FastAPI, Uvicorn
- **ML / Data Science**: PyTorch, Scikit-learn, Pandas, NumPy
- **Text Processing**: Regex & TF-IDF Keyword Matcher Pipeline
- **Validation**: PyDantic V2

---

## 🔌 API Endpoints

- `POST /api/v1/predict-risk` - Predict CAPA escalation severity and compute risk score.
- `POST /api/v1/classify-deviation` - Classify audit non-conformance text into ISO clauses.
- `GET /api/v1/insights/clusters` - Fetch departmental root-cause failure clusters.
- `GET /healthcheck` - Microservice health status.

---

## 🚀 Local Development

```bash
cd ai-service
pip install -r requirements.txt
python main.py
```
App will start on `http://localhost:8000/docs`.
