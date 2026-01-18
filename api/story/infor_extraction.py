import abc
import functools
from typing import MutableSet, Sequence, Any
import os
import json
import yaml
from config import fix_missing_commas, Config


class InforExtraction():
    def __init__(self, config: Config, reload = False, continue_extraction = True, use_api4pic = False):
        story_file = config.story[0]
        self.file_path = os.path.join(os.getcwd(), "story", story_file)
        self.picture_path = os.path.join(os.getcwd(), "picture", story_file)
        self.pic_url = config.github_path + "api/picture/" + story_file
        
        if config.story[1] != "":
            self.story_name = config.story[1]
        else:
            self.story_name = False
        
        # Prompt Initialization
        prompt_path = os.path.join(os.getcwd(), "prompts.yaml")
        with open(prompt_path, 'r') as f:
            self.prompts = yaml.load(f, Loader=yaml.FullLoader)
        
        try:
            with open(os.path.join(self.file_path, "environment.json"), "r") as f:
                self.environment = json.load(f)
                f.close()
            with open(os.path.join(self.file_path, "agent.json"), "r") as f:
                self.agents = json.load(f)
                f.close()
            with open(os.path.join(self.file_path, "event.json"), "r") as f:
                events = json.load(f)
                f.close()
            with open(os.path.join(self.file_path, "background.json"), "r") as f:
                self.background = json.load(f)
                f.close()
            with open(os.path.join(self.file_path, "remap.json"), "r") as f:
                self.char_remap = json.load(f)
                f.close()
            self.event_count = events['total events']
            self.index_now = events['current index']
            self.events = events['event']
            print("successfully reload the information", self.index_now)
        except Exception as e: 
            print("failed to reload the information", e)
            self.agents = {}
            self.events = []
            self.environment = {}
            self.event_count = 0
            self.char_remap = {}
            self.background = {}
            self.index_now = -1

