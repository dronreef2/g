# NatPropTech

## 🏡 Plataforma de IA Multi-Agente para Vendas Imobiliárias

NatPropTech is a multi-agent AI platform for real estate sales in Natal-RN and Parnamirim-RN, Brazil. It uses a swarm of AI agents to automate and optimize the process of lead capture, qualification, and sales.

## ✨ Features

- **LeadCapture Agent:** Automatically captures and qualifies leads from multiple sources.
- **Conversational Sales Agent:** A 24/7 AI-powered sales assistant.
- **PropertyMatch Agent:** Recommends ideal properties to clients based on their needs.
- **Analytics & Insights Agent:** Provides real-time market analysis and predictive insights.
- **FastAPI Backend:** A robust and scalable backend built with FastAPI.
- **Streamlit Dashboard:** An interactive dashboard for monitoring and managing the system.
- **WhatsApp Integration:** Seamlessly integrates with WhatsApp for lead capture and communication.

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Google Cloud SDK
- A Google Cloud project with the following APIs enabled:
  - BigQuery API
  - Gemini API

### 1. Clone the repository

```bash
git clone https://github.com/minimax/natproptech.git
cd natproptech
```

### 2. Set up the environment

Create a virtual environment and install the required packages:

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Configure the application

Create a `.env` file in the root of the project and add the following environment variables:

```
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
GCP_PROJECT_ID="YOUR_GCP_PROJECT_ID"
WHATSAPP_VERIFY_TOKEN="YOUR_WHATSAPP_VERIFY_TOKEN"
```

### 4. Run the application

Use the `run_app.sh` script to run the FastAPI application:

```bash
bash scripts/run_app.sh
```

The application will be available at `http://localhost:8000`.

### 5. Run the dashboard

To run the Streamlit dashboard, use the following command:

```bash
streamlit run app/dashboard.py
```

The dashboard will be available at `http://localhost:8501`.

## 🧪 Running the tests

To run the unit tests, use the following command:

```bash
python3 tests/test_leadcapture_agent.py
```

## Project Structure

```
NatPropTech/
├── .gitignore
├── app/
│   ├── __init__.py
│   ├── api.py
│   ├── dashboard.py
│   └── agents/
│       ├── __init__.py
│       ├── leadcapture_agent.py
│       └── minimax_agent_system.py
├── tests/
│   ├── __init__.py
│   └── test_leadcapture_agent.py
├── config/
│   ├── __init__.py
│   └── settings.py
├── scripts/
│   ├── setup_google_cloud.sh
│   └── run_app.sh
├── templates/
│   └── dashboard.html
├── static/
│   └── styles.css
├── Dockerfile
├── requirements.txt
├── pyproject.toml
└── README.md
```