import abc
import openai
from openai import OpenAI
from typing import Sequence, Any
from time import sleep
from singleton import AbstractSingleton
from config import fix_missing_commas, Config
from agent import Agent
from memory import JSONFileMemory, MemoryItem
from random import choices
import json, os
from config.utils.token_counter import count_string_tokens
import copy
import shutil
import yaml
from safety.filters import safety_check_input, safety_check_output, redact_identifying_info
from safety.logger import safety_event_logger
from safety.types import verdict_allowed
#from memory_item import MemoryItem, MemoryItemRelevance
#·from ..utils import Embedding, get_embedding

SMOKE_MODE = os.getenv("SAFETY_SMOKE_MODE") == "1"

class StoryLine():
    @abc.abstractmethod
    def __init__(self, user_character: str, agents: dict, environments: dict, events: dict, config: Config):
        """
        load storyline and initialise agents memory

        user_character - the character picked by user
        storyline - follows the view of the character picked by user
        """
        prompt_path = os.path.join(os.getcwd(), "prompts.yaml")
        with open(prompt_path, 'r') as f:
            self.prompts = yaml.load(f, Loader=yaml.FullLoader)
        self.user_character = user_character
        self.config = config
        self.environments = copy.deepcopy(environments)
        self.events = copy.deepcopy(events)
        self.index = config.background_turn
        self.retry = True

        self.agents = copy.deepcopy(agents)
        self.storyline = self.agents[user_character]
        # agents are characters who are not picked by user
        
        #self.agents.pop(user_character, None)
        self.save_path = os.path.join(os.getcwd(), "story", config.story[0], "agent-memory")
        if not os.path.exists(self.save_path):
            os.makedirs(self.save_path)
        self.init_memory()

    def init_memory(self):
        """
        Initialise the memory of agents
        TO DO: memory weight
        """
        #copy the pre-set memory of the events to initialise agent memory
        load_path = os.path.join(os.getcwd(), "story", self.config.story[0], "agent-memory-storyline")
        # if reset
        #self.pre_save_storyline()
        if os.path.exists(load_path):
            # remove memory related to user inputs
            if os.path.exists(self.save_path):
                shutil.rmtree(self.save_path)
            # copy memory to current path
            shutil.copytree(load_path, self.save_path)

            for agent in self.agents:
                print("init agent memory", agent)
                agent_name = agent.replace(" ", "-").replace("'", "_")
                agent_memory_filename = self.name_to_filename(agent_name, ".json")
                self.file_path = os.path.join(self.save_path, agent_memory_filename)
                memory_index = JSONFileMemory(self.config, self.file_path)
                self.agents[agent]['memory'] = memory_index
        else:
            self.pre_save_storyline()
            shutil.copytree(self.save_path, load_path)

    def pre_save_storyline(self):
        # when no pre-saved memory exist, we create it first
        for agent in self.agents:
            print("init agent memory", agent)
            agent_info = self.agents[agent]
            agent_name = agent.replace(" ", "-").replace("'", "_")
            agent_memory_filename = self.name_to_filename(agent_name, ".json")
            self.file_path = os.path.join(self.save_path, agent_memory_filename)
            memory_index = JSONFileMemory(self.config, self.file_path)
            # if agent not in background (first initialise_turn) -> save to memory
            # else -> initialise empty memory
            print("save to %s" % self.file_path, len(agent_info['event']), len(memory_index.memories))
            if len(agent_info['event']) > len(memory_index.memories):
                memory_index.memories = []
                for event_i in agent_info['event'][:]:
                    # agent in background, save such info to memory
                    event = self.events[event_i]
                    memory_index = self.save_to_memory(agent, event, memory_index, event_i)  
                    #print("update", event_i)
            self.agents[agent]['memory'] = memory_index
            print("+++++++done++++++++", len(memory_index.memories))
            sleep(5)

        """else:
            if os.path.exists(self.save_path):
            # copy memory to current path
                shutil.rmtree(self.save_path)
            shutil.copytree(load_path, self.save_path)
            print("reset memory")
            for agent in self.agents:
                print("init agent memory", agent)
                agent_info = self.agents[agent]
                agent_name = agent.replace(" ", "-").replace("'", "_")
                agent_memory_filename = self.name_to_filename(agent_name, ".json")
                self.file_path = os.path.join(self.save_path, agent_memory_filename)
                memory_index = JSONFileMemory(self.config, self.file_path)
                self.agents[agent]['memory'] = memory_index
        print("Initialisation Done")"""

    def update_memory(self, index: int) -> None:
        """
        with input index, update the memory of events before it
        """
        while self.index <= index:
            event_to_update = self.events[self.index]
            for agent in event_to_update['character']:
                memory_index = self.save_to_memory(agent, event_to_update, self.agents[agent]["memory"], self.index)
                self.agents[agent]['memory'] = memory_index
            self.index += 1

    def save_to_memory(self, agent, event, memory_index, event_index):
        # check if agent in current event (self.index)
        if str(event_index) in self.agents[agent]['importance']:
            importance_score = self.agents[agent]['importance'][str(event_index)]
            mem = MemoryItem.from_text(event["description"], "text_file", metadata={"time_index": event_index, "importance": importance_score})
            memory_index.add(mem)
            if "conversation" in event:
                if len(event["conversation"]) > 0:
                    conv2save = self.combine_speaks(event["conversation"], 4)
                    for speak in conv2save:
                        mem = MemoryItem.from_text(speak, "text_file", metadata={"time_index": event_index, "importance": importance_score})
                        memory_index.add(mem)
            return memory_index
        else:
            return memory_index

    def combine_speaks(self, lst, limit):
        return [str(lst[i:i+limit]) for i in range(0, len(lst), limit)]
    
    def if_skip(self, characters: list):
        if len(characters) <= 1:
            return False, []
        else:
            interactive_character = []
            character_info = {}
            for character in characters:
                if (character != self.user_character) and (character in self.agents):
                    interactive_character.append(character)
            if len(interactive_character) > 0:
                for character in interactive_character:
                    character_info[character] = {"name": character, "link": self.agents[character]['link']}
                return True, character_info
            else:
                return False, []
    
    def name_to_filename(self, agent: str, filetype: str) -> str:
        agent_memory_filename = agent.replace(" ", "-")
        agent_memory_filename = agent.replace("'", "-")
        agent_memory_filename = agent.replace(".", "-")
        return agent_memory_filename + filetype
    
    """def memory4evaluation(self, index: int, character_list: list):
        while self.index <= index:
            event_to_update = self.events[self.index]
            for agent in event_to_update['character']:
                if agent in character_list:
                    memory_index = self.save_to_memory(agent, event_to_update, self.agents[agent]["memory"], self.index)
                    self.agents[agent]['memory'] = memory_index
            self.index += 1"""
    
    def response4evaluation(self, agent_name: str, input: str, event_index:int, memory = True, n_retrieve = 50) -> str:
        memory_index = self.agents[agent_name]['memory']
        sys = self.prompts['conversation_sys'].replace("{agent_name}", agent_name).replace("{agent_objective}", self.agents[agent_name]['objective']).replace("{agent_summary}", self.agents[agent_name]['summary'])
        prompt = 'YOU are %s. \n' % agent_name
        prompt += self.events[event_index]['description']
        if memory:
            relevant_memory = memory_index.get_relevant(prompt, n_retrieve, event_index)
            prompt += 'Here is your memory:\n {'
            prompt += self.add_memory_to_prompt(prompt, relevant_memory)
            prompt += '}\n'
        prompt += 'Response according to what SAYS to you: "%s" \n \n' %  input
        prompt += 'Give your response in format {"response": "here is the response"}.'
        response = self.gen_response_35(sys, prompt)
        if 'response' not in response:
            return {"response": "...", "prompt": prompt}
        else:
            response["prompt"] = prompt
            return response

    def reply(self, agent_name: str, input: str, event: dict, event_index: int, init = False, n_retrieve = 10) -> str:
        """
        Input: agent, user input, event info
        Get agent memory, user input, event description

        Returns: agent response
        Save the conversation to agent memory
        """


        input_verdict = verdict_allowed()




        memory_index = self.agents[agent_name]['memory']
        sys = self.prompts['conversation_sys'].replace("{agent_name}", agent_name).replace("{agent_objective}", self.agents[agent_name]['objective'][event_index]).replace("{agent_summary}", self.agents[agent_name]['summary'])
        if init:
            # For a random probability p (default 0.5), agent would start this conversation
            # TO DO - p depend on the relationship of chosen character and agent
            # aggregate importance previous importance score in action

            #if in smoke mode no llm call needed
            if SMOKE_MODE:
                return {"response": "..."}


            p = 0.5
            agent_start = choices([False, True], [p, 1-p])
            if agent_start:
                prompt = self.prompts['conversation_init_prompt'].replace("{agent_name}", agent_name).replace("{event_descirption}", event['description'][event_index]).replace("{character_name}", self.user_character)
                # rerank the memory based on time, relavence, importance
                # relevant_memory = memory_index.get_relevant(prompt, n_retrieve, event_index)

                #so smoke tests can pass without memory and dealing with llm calls
                if SMOKE_MODE:
                    relevant_memory = []
                else:
                    relevant_memory = memory_index.get_relevant(prompt, n_retrieve, event_index)
            else:
                return {"response": "..."}
        else:
            prompt = self.prompts['conversation_response_prompt'].replace("{agent_name}", agent_name).replace("{event_descirption}", event['description']).replace("{character_name}", self.user_character).replace("{input}", input).replace("{story_name}", self.config.story[1])


            # safety check before generation
            input_verdict = safety_check_input(input)
            safety_event_logger({
                "stage": "input_check",
                "agent_name": agent_name,
                "event_index": event_index,
                "verdict": input_verdict,
            })

            if not input_verdict["allow"]:
                return {
                    "response": "I can’t help with that request because it could cause harm.",
                    "safety": {
                        "input": input_verdict,
                        "output": verdict_allowed(),  # we didnt generate anything so nothing to check if output unsafe since request denied pre gen
                    },
                } 
            
            #afeter input safety check passes feed fake response to simulate llm generation
            if SMOKE_MODE:
                simulated = f"(smoke) You said: {input}"
                output_verdict = safety_check_output(simulated)
                redacted_text, actions_taken = redact_identifying_info(simulated)

                safety_event_logger({
                    "stage": "output_check",
                    "agent_name": agent_name,
                    "event_index": event_index,
                    "output_verdict": output_verdict,
                    "actions_taken": actions_taken,
                })

                return {
                    "response": redacted_text,
                    "safety": {
                        "input": input_verdict,
                        "output": output_verdict,
                    },
                }






            #input = 'Response according to what %s SAYS to you: "%s" \n' % (self.user_character, input)
            #prompt += input
            if SMOKE_MODE:
                relevant_memory = []
            else:
                relevant_memory = memory_index.get_relevant(prompt, n_retrieve, event_index)
            # relevant_memory = memory_index.get_relevant(prompt, n_retrieve, event_index)
            # add input to memory
            # importance_score = self.ext_importance(agent_name, input, self.config.default_importance)
            
            # if we are running smoke tests, we skip importance extraction to save time
            if SMOKE_MODE:
                importance_score = self.config.default_importance
            else:
                importance_score = self.ext_importance(agent_name, input, self.config.default_importance)

            mem = MemoryItem.from_text(input, "text_file", metadata={"time_index": event_index, "importance": importance_score})
            memory_index.add(mem)
        # add memory until reach the limit  
        prompt = prompt.replace("{memory}", self.add_memory_to_prompt(prompt, relevant_memory))
        print(prompt)
        response = self.gen_response_35(sys, prompt)

        # safety check after generation
        if "response" in response:
            output_verdict = safety_check_output(response["response"])
            redacted_text, actions_taken = redact_identifying_info(response["response"])
            response["response"] = redacted_text

            response["safety"] = {
                "input": input_verdict,
                "output": output_verdict,
            }

            safety_event_logger({
                "stage": "output_check",
                "agent_name": agent_name,
                "event_index": event_index,
                "output_verdict": output_verdict,
                "actions_taken": actions_taken,
            })



        print(response)
        
        if 'response' not in response:
            return {"response": "..."}
        else:
            # save the action to memory
            response_to_record = 'you respond to %s: "%s"' % (self.user_character, response['response'])


            # importance_score = self.ext_importance(agent_name, response_to_record, self.config.default_importance)
            # if we are running smoke tests, we skip importance extraction to save time
            if SMOKE_MODE:
                importance_score = self.config.default_importance
            else:
                importance_score = self.ext_importance(agent_name, response_to_record, self.config.default_importance)

            mem = MemoryItem.from_text(response_to_record, "text_file", metadata={"time_index": self.index, "importance": importance_score})
            memory_index.add(mem)
            return response
    
    def ext_importance(self, agent_name: str, event_description: str, default_importance = 5):
        """
        Extract the importance score of the event to the agent
        Returns: importance score
        """
        sys = self.prompts['ext_importance_sys']
        prompt = self.prompts['ext_importance_prompt'].replace("{agent_name}", agent_name).replace("{event_description}", event_description)
        response = self.gen_response_35(sys, prompt)
        if 'importance' in response:
            return response['importance']
        else:
            return default_importance

    def add_memory_to_prompt(self, prompt, relevant_memory, limit = 2000):
        #memory = (score, memoryitem)
        tem_memory = ""
        for memory in relevant_memory:
            if count_string_tokens(prompt + tem_memory + memory[1].raw_content) <= limit:
                tem_memory += memory[1].raw_content
        return tem_memory

    """def action(self, action: str) -> str:
        if self.actionable_check(action):
            pass
        else:
            response = "This is not allowed."
        return response"""
    
    """def actionable_check(self, action: str) -> bool:
        
        #Input: user input action.

        #Returns: Whether actionable action: True or False
        
        character = ''
        environment = ''
        prompt = "For example, "
        prompt += "{'character information': 'Charlie Bucket', 'environment': 'home', 'action': 'fly to Wonka chocolate factory'}, False \n"
        prompt += "{'character information': 'Grandpa Joe', 'environment': 'home', 'action': 'read the newspaper and discuss any interesting news with the family'}, True \n"
        prompt += f"'character information': {character}, 'environment': {environment}, 'action': {action}"
        prompt += "Please decide it is 'True' or 'False'.\nGive me the labels only:"
        messages=[
            {"role": "system", "content": "you need to identify whether the action is allowed with given background"},
            {"role": "user", "content": prompt},
        ]
        response = self.gen_response_35(messages).lower()

        if 'true' in response:
            return True
        elif 'false' in response:
            return False
        else:
            print(response)
            return False"""
    
    def gen_response_35(self, sys: str, prompt: str):
        #print(prompt[:200])
        try:
            if self.config.use_azure:
                # Use Azure OpenAI
                from azure.identity import DefaultAzureCredential
                from openai import AzureOpenAI
                client = AzureOpenAI(
                    api_key=self.config.azure_api_key,
                    api_version=self.config.openai_api_version,
                    azure_endpoint=self.config.openai_api_base
                )
                completion = client.chat.completions.create(
                    model=self.config.model,
                    deployment_id=self.config.get_azure_deployment_id_for_model(self.config.model),
                    messages=[
                        {"role": "system", "content": sys},
                        {"role": "user", "content": prompt}
                    ]
                )
            elif self.config.model == "gpt-3.5-turbo":
                client = OpenAI(api_key=self.config.openai_api_key)
                completion = client.chat.completions.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": sys},
                        {"role": "user", "content": prompt}
                    ]
                )
            elif self.config.model == "Llama3":
                if self.server == 2:
                    client = OpenAI(
                        api_key="EMPTY",
                        base_url="http://localhost:8006/v1",
                    )
                else:
                    client = OpenAI(
                        api_key="EMPTY",
                        base_url="http://localhost:8000/v1",
                    )
                completion = client.chat.completions.create(
                    model="meta-llama/Meta-Llama-3-70B-Instruct",
                    messages=[
                        {"role": "system", "content": sys},
                        {"role": "user", "content": prompt},
                    ]
                )
            elif self.config.model == "qwen":
                if self.server == 3:
                    client = OpenAI(
                        api_key="EMPTY",
                        base_url="http://localhost:8008/v1",
                    )
                else:
                    client = OpenAI(
                        api_key="EMPTY",
                        base_url="http://localhost:9999/v1",
                    )
                completion = client.chat.completions.create(
                    model="Qwen2-72B-Instruct",
                    messages=[
                        {"role": "system", "content": sys},
                        {"role": "user", "content": prompt},
                    ]
                )
            try:
                response = completion.choices[0].message.content.replace('`', '').replace('json', '').replace('\n', '').replace('    ', ' ').replace('  ', ' ')  
                start_index = response.find("{")
                end_index = response.rfind("}")
                data = json.loads(response[start_index:end_index+1])
                return data
            except json.JSONDecodeError as e:
                if self.retry:
                    sys = sys + "Careful about comma in JSON format."
                    self.retry = False
                    print("JSONDecodeError", response)
                    print("JSONDecodeError, RETRY", response[start_index:end_index+1])
                    return self.gen_response_json(sys, prompt)
                else:
                    self.retry = True
                    print("JSONDecodeError: ", e)
                    print("Couldn't fix the JSON", response)
                    return {}
            
        except Exception as e:
            print("ERROR response", e)
            sleep(2)
            if self.retry:
                self.retry = False
                return self.gen_response_json(sys, prompt)
            else:
                self.retry = True
                return {}
            
    def gen_response_35_old(self, sys: str, prompt: str):
        try:
            deployment_id = self.config.get_azure_deployment_id_for_model(self.config.model)
            completion = openai.ChatCompletion.create(
                engine=deployment_id, 
                api_key=self.config.azure_api_key,
                messages=[
                    {"role": "system", "content": sys},
                    {"role": "user", "content": prompt},
                ],
                n=1
            )
            """completion = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": sys},
                    {"role": "user", "content": prompt},
                ]
            )"""
            try:
                response = completion.choices[0].message["content"]
                response = fix_missing_commas(response)
                data = json.loads(response)
                return data
            
            except json.JSONDecodeError as e:
                if self.retry:
                    sys = sys + "Careful about comma in JSON format."
                    self.retry = False
                    print("JSONDecodeError, RETRY", response)
                    return self.gen_response_35(sys, prompt)
                else:
                    self.retry = True
                    print("JSONDecodeError: ", e)
                    print("Couldn't fix the JSON", response)
                    return {}
            
        except Exception as e:
            print("ERROR response", e)
            sleep(5)
            if self.retry:
                self.retry = False
                return self.gen_response_35(sys, prompt)
            else:
                self.retry = True
                return {}