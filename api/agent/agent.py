from config import Config
#from memory.message_history import MessageHistory
from memory import VectorMemory



class Agent:
    def __init__(
        self,
        ai_name: str,
        memory: VectorMemory,
        #config: AIConfig,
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
        #self.system_prompt = system_prompt
        self.triggering_prompt = triggering_prompt

