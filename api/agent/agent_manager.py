import signal
import sys
from datetime import datetime

from colorama import Fore, Style

from config import Config
#from autogpt.config.ai_config import AIConfig
#from autogpt.json_utils.json_fix_llm import fix_json_using_multiple_techniques
#from autogpt.json_utils.utilities import LLM_DEFAULT_RESPONSE_FORMAT, validate_json
#from autogpt.llm.base import ChatSequence
#from autogpt.llm.chat import chat_with_ai, create_chat_completion
#from autogpt.llm.utils import count_string_tokens
#from memory.message_history import MessageHistory
from memory import VectorMemory
#from autogpt.speech import say_text
#from autogpt.spinner import Spinner
#from autogpt.utils import clean_input
#from autogpt.workspace import Workspace


class AgentManager:
    def __init__(
        self,
        ai_name: str,
        memory: VectorMemory,
        location: str,
        agent_description: str,
        triggering_prompt: str,
    ):
        cfg = Config()
        self.ai_name = ai_name
        self.background = agent_description
        self.location = location
        self.memory = memory
        #self.history = MessageHistory(self)
        #self.config = config
        #self.system_prompt = system_prompt
        self.triggering_prompt = triggering_prompt
        #self.created_at = datetime.now().strftime("%Y%m%d_%H%M%S")

