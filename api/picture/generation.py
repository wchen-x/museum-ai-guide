# from config import Config
from PIL import Image 


class PictureGeneration():
    def __init__(self, config):
        cfg = config
        #set up the local stable model or model api
        self.backend = cfg.picture_generation_backend
        if self.backend == "model":
            from diffusers import StableDiffusionPipeline
            import torch
            from rembg import remove
            if not torch.cuda.is_available():
                raise print("cuda not avaliable")
            self.remove = remove
            self.model_id = cfg.model_id 
            pipe = StableDiffusionPipeline.from_pretrained(self.model_id, torch_dtype=torch.float16)
            self.pipe = pipe.to("cuda")
        elif self.backend == "hotpot":
            import requests
            self.headers = {
                  'Authorization': cfg.hotpot_api_key,
                }
            self.url_generate = "https://api.hotpot.ai/make-art"
            self.url_background = "https://api.hotpot.ai/remove-background"

    def generate(self, description:str="", object_type: str="", saving_path: str="") -> Image:
        #generate the picture and save/send to front-end
        if self.backend == "model":
            image = self.generate_via_model(description, object_type, saving_path)
        elif self.backend == "api":
            image = self.generate_via_api(description, object_type, saving_path)
    
        return image
    
    def generate_via_model(self, description:str="", object_type:str="", saving_path: str="") -> Image:
        image = self.pipe(description).images[0]
        self.save_image(image, f"{saving_path}.png")
        if object_type == "person":
            image = self.remove(image)
            self.save_image(image, f"{saving_path}_rmbg.png")
        return image

    def generate_via_api(self, description:str="", object_type:str=""):
        body = {
            'inputText': description,
            'styleId': '23',
        }
        response = requests.post(self.url_generate, headers=self.headers, files=body)
        self.save_image(response, f"{saving_path}.png")
        if object_type == "person":
            response = requests.post(self.url_background, headers=self.headers, files=response)
            self.save_image(response, f"{saving_path}_rmbg.png")
        return response
    
    def save_image(self, image:Image, saving_path:str=""):
        try:
            image.save(path, f"{saving_path}.png")
        except Exception as e:
            print("ERROR saving image", e)
            return False