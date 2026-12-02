from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import analysis, chat, emails, stats, upload

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Chatbot Email Analyzer", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(emails.router)
app.include_router(analysis.router)
app.include_router(stats.router)
app.include_router(chat.router)


@app.get("/health")
def health():
    return {"status": "ok"}
