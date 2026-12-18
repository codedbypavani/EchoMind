
import logging

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()

from agent import ask_agent, teach_agent, compare_responses
from memory import retrieve_memories

logger = logging.getLogger(__name__)

app = FastAPI(
    title="EchoMind API",
    description="Intelligent Social Media Memory and Engagement Agent",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://echomind-ai-one.vercel.app",
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
 

class AgentRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=5000)
    use_memory: bool = True


class MemoryRequest(BaseModel):
    content: str = Field(min_length=1, max_length=10000)


class SearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=2000)


@app.get("/")
def home():
    return {
        "application": "EchoMind",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "backend": "FastAPI"
    }


@app.post("/api/agent/chat")
def chat(request: AgentRequest):
    try:
        return ask_agent(
            prompt=request.prompt,
            use_memory=request.use_memory
        )
    except Exception as exc:
        logger.error("Agent failed: %s", type(exc).__name__)
        raise HTTPException(
            status_code=502,
            detail="AI service request failed."
        )


@app.post("/api/agent/compare")
def compare(request: AgentRequest):
    try:
        return compare_responses(request.prompt)
    except Exception as exc:
        logger.error("Comparison failed: %s", type(exc).__name__)
        raise HTTPException(
            status_code=502,
            detail="AI comparison failed."
        )


@app.post("/api/memory/retain")
def retain(request: MemoryRequest):
    try:
        return teach_agent(request.content)
    except Exception as exc:
        logger.error("Retention failed: %s", type(exc).__name__)
        raise HTTPException(
            status_code=502,
            detail="Memory retention failed."
        )


@app.post("/api/memory/search")
def search(request: SearchRequest):
    try:
        memories = retrieve_memories(request.query)

        return {
            "count": len(memories),
            "memories": memories
        }
    except Exception as exc:
        logger.error("Retrieval failed: %s", type(exc).__name__)
        raise HTTPException(
            status_code=502,
            detail="Memory retrieval failed."
        )
