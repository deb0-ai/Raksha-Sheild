# Raksha Shield Backend Architecture

## AI-Powered Unified Fraud Intelligence Platform for Digital Public Safety

Raksha Shield is a production-grade enterprise cyber threat intelligence backend designed for digital public safety. It leverages Clean Architecture patterns, separation of concerns, multi-agent LLM analysis, geospatial tracking, graph databases, and computer vision counterfeit detection to aggregate, analyze, and mitigate digital fraud.

---

## 🛠️ Technology Stack

- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.12+)
- **ORM & Database**: [SQLAlchemy 2.0](https://www.sqlalchemy.org/), [Alembic](https://alembic.sqlalchemy.org/) migrations, PostgreSQL
- **Realtime**: [WebSockets](https://websockets.readthedocs.io/)
- **Graph Database**: [Neo4j](https://neo4j.com/) (Threat Network Visualization)
- **Caching**: [Redis](https://redis.io/) (Rate limiting & Indicator validation caching)
- **AI Integrations**:
  - Google Gemini AI (Content extraction & investigation blueprints)
  - OpenCV (Currency counterfeit visual analysis)
- **Containerization**: Docker & Docker Compose

---

## 📂 Project Structure

```
backend/
├── app/
│   ├── api/v1/routers/        # Router endpoints (auth, complaint tracking, scam indicators, etc.)
│   ├── core/                  # Security configurations, constants, logs and environment configs
│   ├── database/              # PostgreSQL connections and Base models registries
│   ├── dependencies/          # Authentication context resolvers and role verifications
│   ├── middlewares/           # Rate limits, JWT extraction, and audit log interceptors
│   ├── models/                # SQLAlchemy database schema models
│   ├── schemas/               # Pydantic validation schemas
│   ├── repositories/          # Decoupled database queries (Repository pattern)
│   ├── services/              # Business controllers and coordination logic
│   ├── ai/                    # AI agents, prompt blueprints, computer vision and NLP pipelines
│   └── utils/                 # Token generation, helpers, regex validators, and custom exceptions
├── logs/                      # Structured file logging folder
├── uploads/                   # Temporary upload directory for visual checks
├── requirements.txt           # Python packages listing
├── Dockerfile                 # Stage-optimized container configuration
├── docker-compose.yml         # Development cluster definitions (Web, DB, Redis, Neo4j)
└── main.py                    # FastAPI application wrapper entrypoint
```

---

## 🚀 Setup & Execution

### Prerequisites
- Python 3.12+
- Docker & Docker Compose

### 1. Local Setup
Copy the environment template and install packages:
```bash
cp .env.example .env
# Edit details inside .env (Set database URLs, Gemini API Key, etc.)

python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Run local development server:
```bash
uvicorn main:app --reload
```
Navigate to:
- **Swagger Documentation**: `http://localhost:8000/docs`
- **ReDoc Documentation**: `http://localhost:8000/redoc`

### 2. Running in Docker
To spin up the entire cluster including PostgreSQL, Redis, Neo4j, and the FastAPI application:
```bash
docker-compose up --build
```
The FastAPI server will bind to port `8000`.
