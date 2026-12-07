import logging
from fastapi import APIRouter, Request
from pydantic import BaseModel
from src.agents.travel_graph import chat

router = APIRouter(tags=["Workflow"])


class ChatRequest(BaseModel):
    message: str
    thread_id: str = "default"


@router.get("/healthcheck", tags=["Health Check"], summary="Health Check Endpoint",
            description="Endpoint to check the health of the application")
async def health_check(request: Request):
    try:
        check = "success"
        print("Health Check: ", check)
        logging.info(f"Health Check: {check}")
        return {"status": check}
    except Exception as e:
        print("Health Check Failed: ", str(e))
        logging.error(f"Health Check Failed: {str(e)}")
        return {"status": "failure", "error": str(e)}


@router.post("/travel/chat", tags=["Travel"], summary="Travel Agent Chat")
async def travel_chat(request: ChatRequest):
    try:
        reply = chat(request.message, thread_id=request.thread_id)
        return {"response": reply, "thread_id": request.thread_id}
    except Exception as e:
        logging.error(f"Travel chat error: {str(e)}")
        return {"response": "System error encountered. Please try again.", "thread_id": request.thread_id}