import os
import json
import yaml
from config import Config


class CharExtraction():
    def __init__(self, config: Config, reload = True, continue_extraction = True):
        story_file = config.story
        file_dir = os.path.join(os.getcwd(), "story", story_file)
        
        # Prompt Initialization
        prompt_path = os.path.join(os.getcwd(), "prompts.yaml")
        with open(prompt_path, 'r') as f:
            self.prompts = yaml.load(f, Loader=yaml.FullLoader)
        
        try:
            with open(os.path.join(file_dir, "agent.json"), "r") as f:
                self.agents = json.load(f)
                f.close()
            with open(os.path.join(file_dir, "remap.json"), "r") as f:
                self.char_remap = json.load(f)
                f.close()
            print("successfully reload the character information")
        except Exception as e: 
            print("failed to reload the character information", e)
            self.agents = {}
            self.char_remap = {}
