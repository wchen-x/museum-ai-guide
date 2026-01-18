import uuid
import requests
import json

from spacy.lang.en import English

from pathlib import Path
import time

from tenacity import (
    retry,
    stop_after_attempt,
    wait_random_exponential,
)

import os

class SpeechGeneration():
    def __init__(self, ):
        self.base_url = "https://storage.googleapis.com/vocodes-public"
        response = requests.get('https://api.fakeyou.com/tts/list')
        models = response.json()['models']
        self.model_token_list = [each['model_token'] for each in models]

        #character_map_path = os.path.join(os.getcwd(), "speech", "characters_map.json")
        character_map_path = './characters_map.json'
        with open(character_map_path) as json_file:
            self.character2model = json.load(json_file)
        
        self.nlp = English()
        self.nlp.add_pipe("sentencizer")

        self.token_threshold = 18
        self.regenerate = False
    
    def check_model_token(self, name:str= "") -> str:
        response = requests.get('https://api.fakeyou.com/tts/list')
        models = response.json()['models']
        for each in models:
            if name in each['title']:
                return each['model_token']
        return 'not found'

    def generation(self, event_id:int=0, conversation_id:int=0, character:str="", input_text:str=""):
        input_text = input_text.replace("'", " ").replace('"', ' ').replace('/', ' ')
        Path(f"./audio/{event_id}").mkdir(parents=True, exist_ok=True)
        output_name = f"{event_id}/{conversation_id}"
        docs = self.nlp(input_text)

        new_sentences = []
        store = ""
        for each in docs.sents:
            each = str(each).replace("'", " ")
            if store == "":
                if len(str(each).split()) < self.token_threshold:
                    store = str(each)
                else:
                    new_sentences += [str(each)]
            else:
                if len(store.split()) + len(str(each).split()) > self.token_threshold:
                    new_sentences += [store]
                    store = ""
                    if len(str(each).split()) < self.token_threshold:
                        store = str(each)
                    else:
                        new_sentences += [str(each)]
                else:
                    store += str(each)
        if store != "":
            new_sentences += [store]
        
        model_token = self.character2model[character]

        for idx, sentence in enumerate(new_sentences):
            if self.regenerate == False and os.path.isfile(f"./audio/{output_name}_{idx}.wav"):
                print(f'already exist ./audio/{output_name}_{idx}.wav pass')
                audio_size = os.path.getsize(f"./audio/{output_name}_{idx}.wav")/1024
                if audio_size < 10:
                    print('error file. retry.')
                else:
                    continue
            #else:
            inference_job_token = self.tts_generation(model_token=model_token, input_text=sentence)
            successful_url = self.get_successful_url(inference_job_token)
            success = self.get_audio(successful_url, f"{output_name}_{idx}")
            if success != 0:
                print(f"{output_name}_{idx}")
    
    def generation_online(self, character:str="", input_text:str=""):
        docs = self.nlp(input_text)

        new_sentences = []
        store = ""
        for each in docs.sents:
            if store == "":
                if len(str(each).split()) < self.token_threshold:
                    store = str(each)
                else:
                    new_sentences += [str(each)]
            else:
                if len(store.split()) + len(str(each).split()) > self.token_threshold:
                    new_sentences += [store]
                    store = ""
                    if len(str(each).split()) < self.token_threshold:
                        store = str(each)
                    else:
                        new_sentences += [str(each)]
                else:
                    store += str(each)
        if store != "":
            new_sentences += [store]
        
        model_token = self.character2model[character]

        list_of_url = []
        for idx, sentence in enumerate(new_sentences):
            inference_job_token = self.tts_generation(model_token=model_token, input_text=sentence)
            successful_url = self.get_successful_url(inference_job_token)
            list_of_url += [f"{self.base_url}{successful_url}"]
        return list_of_url

    def tts_generation(self, model_token:str = "", input_text:str = ""):
        if model_token in self.model_token_list and input_text != None:
            headers = {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            }
    
            uuid_token = str(uuid.uuid4())
            json_data = {
                'uuid_idempotency_token': uuid_token,
                'tts_model_token': model_token,
                'inference_text': input_text,
            }
    
            response = requests.post('https://api.fakeyou.com/tts/inference', headers=headers, json=json_data)
            response = response.json()
            if response["success"] == True:
                inference_job_token = response["inference_job_token"]
                return inference_job_token
            else:
                raise Exception
        else:
            print(f"model token not found {model_token}")
            raise Exception
    
    @retry(wait=wait_random_exponential(min=20, max=300), stop=stop_after_attempt(5))
    def get_successful_url(self, inference_job_token:str="") -> str:
        headers = {
            'Accept': 'application/json',
        }
        response = requests.get(f"https://api.fakeyou.com/tts/job/{inference_job_token}", headers=headers)
        response = response.json()
        print(response)

        if response["success"] == True:
            if response['state']['status'] == 'pending':
                while response['state']['status'] == 'pending':
                    time.sleep(60)
                    response = requests.get(f"https://api.fakeyou.com/tts/job/{inference_job_token}", headers=headers)
                    response = response.json()
                    print(response)
            if response["state"]["maybe_public_bucket_wav_audio_path"] == None:
                raise Exception
            else:
                return response["state"]["maybe_public_bucket_wav_audio_path"]
        else:
            raise Exception

    def get_audio(self, successful_url:str="", saving_path:str=""):
        full_url = f"{self.base_url}{successful_url}"
        print(full_url)

        with open(f"./audio/{saving_path}.wav", 'wb') as a:
            resp = requests.get(full_url)
            if resp.status_code == 200:
                a.write(resp.content)
                # print('downloaded')
                return 0
            else:
                print(resp.reason)
                return 1
