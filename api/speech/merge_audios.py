import wave
import os

def merge(file_path_list, outfile_path):
    data= []
    for infile in file_path_list:
        w = wave.open(infile, 'rb')
        data.append( [w.getparams(), w.readframes(w.getnframes())] )
        w.close()
    
    output = wave.open(outfile_path, 'wb')
    output.setparams(data[0][0])
    for i in range(len(data)):
        output.writeframes(data[i][1])
    output.close()
    return outfile_path


path = './audio'
paths = os.listdir(path)
print(paths)

for each in paths:
    # if int(each) < 50:
    new_path = os.path.join(path, each)
    new_paths = os.listdir(new_path)
    os.makedirs(os.path.join(path.replace('audio', 'new_audio'), each), exist_ok=True)
    con_ids = sorted(list(set([each.split('_')[0] for each in new_paths])), key=lambda x: int(x))
    for con_id in con_ids:
        new_con_id = f"{con_id}_"
        sentences = sorted([each for each in new_paths if each.startswith(new_con_id)], key=lambda x: int(x.split('_')[1].split('.')[0]))
        sentence_paths = [os.path.join(new_path, each) for each in sentences]
        print(sentence_paths)
        merge(sentence_paths, os.path.join(new_path, f"{con_id}.wav").replace('audio', 'new_audio'))

print('finish')