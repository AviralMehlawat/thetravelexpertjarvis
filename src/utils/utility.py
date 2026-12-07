import os
import time
import logging
from dotenv import load_dotenv
from config.logging_config import GLOBAL_CONSTANTS

logger = logging.getLogger("agent_logger")
old_recorder = logging.getLogRecordFactory()

def record_session(session_id, user_id = None):
    
    def recorder(*args, **kwargs):
        record = old_recorder(*args, **kwargs)
        record.session_id = session_id
        record.user_id = user_id
        return record
    
    return recorder