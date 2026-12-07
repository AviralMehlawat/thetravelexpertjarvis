import logging
import uvicorn
from fastapi import FastAPI
from dotenv import load_dotenv
from src.utils.utility import record_session
from config.logging_config import GLOBAL_CONSTANTS
from fastapi.middleware.cors import CORSMiddleware
from src.router import routing_calls

load_dotenv()

app = FastAPI(title=GLOBAL_CONSTANTS.APP_TITLE, description=GLOBAL_CONSTANTS.APP_DESC)

logging.setLogRecordFactory(record_session(None, None))

app.include_router(routing_calls.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if __name__ == "__main__":
    uvicorn.run("setting:app", host="0.0.0.0", port=int(GLOBAL_CONSTANTS.APP_PORT))

