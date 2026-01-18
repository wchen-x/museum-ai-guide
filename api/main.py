import os
import json
from config import Config
from story import InforExtraction, StoryLine
from speech import SpeechGeneration
from flask import Flask
from flask import request, jsonify
import logging
from time import gmtime, strftime

app = Flask(__name__)

global cfg
cfg = Config()

# 全局变量用于存储storyline和event
storyline = None
event = None
story_info = None

def load_story_data(storyname, usercharacter):
    """从JSON文件加载故事数据并初始化StoryLine"""
    global storyline, story_info, event
    
    try:
        # 设置story配置
        cfg.story = [storyname, cfg.story_dic.get(storyname, "")]
        
        # 初始化InforExtraction来加载数据
        story_info = InforExtraction(cfg)
        
        # 加载event数据 - 从story_info.events中获取，而不是从JSON文件
        # event会在调用时根据event_index从story_info.events中获取
        # 这里先不设置event，让它在需要时从events中获取
        
        # 初始化StoryLine
        storyline = StoryLine(
            usercharacter, 
            story_info.agents, 
            story_info.environment, 
            story_info.events, 
            cfg
        )
        
        return True
    except Exception as e:
        logging.error(f"Error loading story data: {e}", exc_info=True)
        return False

##Return response after getting user's input character to start conversation
@app.route('/init-conversation', methods=['POST','GET'])
def start():
    if request.method == 'POST':  
        try:
            post_data = request.get_json()
            logging.info("/init-conversation request received: %s" % str(post_data))
            
            # 如果storyline未初始化，从请求中获取storyname和usercharacter并初始化
            if storyline is None:
                if 'storyname' in post_data and 'usercharacter' in post_data:
                    if not load_story_data(post_data['storyname'], post_data['usercharacter']):
                        return jsonify({'post_status': 'fail', 'error': 'Failed to load story data'})
                else:
                    return jsonify({'post_status': 'fail', 'error': 'Story not initialized. Please provide storyname and usercharacter.'})
            
            # 从story_info.events中获取对应的事件
            event_index = post_data.get('event_index', 0)
            if story_info and story_info.events and event_index < len(story_info.events):
                current_event = story_info.events[event_index]
            else:
                return jsonify({'post_status': 'fail', 'error': 'Event not found'})
            
            response = storyline.reply(post_data['agent'], "", current_event, event_index, init=True)
            logging.info("/init-conversation response generated: %s" % str(response))
            
            if cfg.voice4realtime:
                global speech_generation
                if speech_generation is None:
                    speech_generation = SpeechGeneration()
                response['voicelink-response'] = speech_generation.generation_online(character=post_data['agent'], input_text=response['response'])
            
            logging.info("/init-conversation sent")
            return jsonify(response)
        except Exception as e:
            logging.error("Exception occurred, start conversation Error", exc_info=True)
            return jsonify({'post_status': 'fail', 'error': str(e)})
    else:
        return jsonify({'status': 'else'})
    
##Return response after getting user's input character to start conversation
@app.route('/response', methods=['POST','GET'])
def response():
    if request.method == 'POST':  
        try:
            post_data = request.get_json()
            logging.info("/response", post_data)
            
            # 如果storyline未初始化，从请求中获取storyname和usercharacter并初始化
            if storyline is None:
                if 'storyname' in post_data and 'usercharacter' in post_data:
                    if not load_story_data(post_data['storyname'], post_data['usercharacter']):
                        return jsonify({'post_status': 'fail', 'error': 'Failed to load story data'})
                else:
                    return jsonify({'post_status': 'fail', 'error': 'Story not initialized. Please provide storyname and usercharacter.'})
            
            # 从story_info.events中获取对应的事件
            event_index = post_data.get('event_index', 0)
            if story_info and story_info.events and event_index < len(story_info.events):
                current_event = story_info.events[event_index]
            else:
                return jsonify({'post_status': 'fail', 'error': 'Event not found'})
            
            response = storyline.reply(post_data['agent'], post_data['response'], current_event, event_index)
            logging.info("/response response", response)
            
            if cfg.voice4realtime:
                global speech_generation
                if speech_generation is None:
                    speech_generation = SpeechGeneration()
                response['voicelink-response'] = speech_generation.generation_online(character=post_data['agent'], input_text=response['response'])
            
            logging.info("/response sent")
            return jsonify(response)
        except Exception as e:
            logging.error("Exception occurred, conversation Error", exc_info=True)
            return jsonify({'post_status': 'fail', 'error': str(e)})
    else:
        return jsonify({'status': 'else'})

@app.route('/input-narrative-name', methods=['POST','GET'])
def input_narrative_name():
    if request.method == 'POST':  
        try:
            post_data = request.get_json()
            #print(str(post_data['input']))
            with open(cfg.user_input_narrative_names, 'a') as file:
                file.write(str(post_data['input'])+'\n')
                file.close()
            return jsonify({'post_status': 'success'})
        except Exception as e:
            logging.error("Exception occurred, conversation Error", exc_info=True)
            #print("conversation Error", e)
            return jsonify({'post_status': 'fail'})
    else:
        return jsonify({'status': 'else'})

@app.route('/input-narrative-file', methods=['POST','GET'])
def input_narrative_file():
    if request.method == 'POST':  
        try:
            if 'file' not in request.files:
                print("no files")
            else:
                print(request.files["file"].filename)
                file = request.files['file']
                filename = strftime("%Y-%m-%d-%H-%M-%S", gmtime()) + file.filename
                if not os.path.exists(cfg.user_input_narrative_names):
                    os.makedirs(cfg.user_input_narrative_names)
                file.save(os.path.join(cfg.user_input_narrative_names, filename))
            return jsonify({'post_status': 'success'})
        except Exception as e:
            logging.error("Exception occurred, conversation Error", exc_info=True)
            #print("conversation Error", e)
            return jsonify({'post_status': 'fail'})
    else:
        return jsonify({'status': 'else'})
    
app.run(host="0.0.0.0", port=5004,debug=True)


    
