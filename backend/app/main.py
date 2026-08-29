from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import transactions

app = FastAPI()

# CORS middleware to allow frontend to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(transactions.router, prefix="/api")

@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
