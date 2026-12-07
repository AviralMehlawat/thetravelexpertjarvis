import os
import logging
from dotenv import load_dotenv
from logging.handlers import TimedRotatingFileHandler

class AttributeDict(dict):
    __getattr__ = dict.__getitem__
    __setattr__ = dict.__setitem__
    __delattr__ = dict.__delitem__

def config_file_reader():
    load_dotenv()
    temp_dict = {}
    con_file = os.path.join(os.path.dirname(__file__), '../config.properties')
    if os.path.isfile(con_file):
        with open(con_file, 'r') as f:
            for line in f:
                line = line.rstrip()
                if "=" not in line: continue #for skipping blank lines
                if line.startswith("#"): continue #for skipping comments
                k, v = line.split("=", 1)
                temp_dict[k.strip()] = v.strip()
    else:
        raise FileNotFoundError(f"Configuration file not found: {con_file}")
    return temp_dict

GLOBAL_CONSTANTS = AttributeDict(config_file_reader())

logger_ = logging.getLogger("agent_logger")
logger_.setLevel(logging.INFO)

file_handler = TimedRotatingFileHandler(GLOBAL_CONSTANTS.FILE_LOG_PATH, when="midnight", backupCount=7,encoding="utf-8",errors="ignore")
file_handler.setFormatter(logging.Formatter(GLOBAL_CONSTANTS.LOG_FORMAT))
logger_.addHandler(file_handler)