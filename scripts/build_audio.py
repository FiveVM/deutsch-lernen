"""Generate immutable German audio from the existing public study material.
Piper Thorsten high (German/Germany), dataset CC0, model MIT.
Never uploads user account or custom-word data; input is committed course/words.json.
"""
import argparse, array, hashlib, json, os, re, subprocess, tempfile, unicodedata, wave
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
MODEL_SHA="9df1c43c61149ef9b39e618e2b861fbe41e1fcea9390b2dac62e8761573ea4f1"
VOICE="de_DE-thorsten-high"
PREVIEWS=["die","der","das","die Katze","Guten Tag! Ich lerne Deutsch.","Ich möchte einen Kaffee, bitte.","Wir gehen in die Bibliothek."]
OVERRIDES={
 "Sie kommt/ist aus ...":"Sie kommt aus. Sie ist aus.",
 "das/die Cola":"das Cola, die Cola",
 "der/das Liter":"der Liter, das Liter",
 "der/das Joghurt":"der Joghurt, das Joghurt",
 "der/die Nächste":"der Nächste, die Nächste",
 "der/die Deutsche":"der Deutsche, die Deutsche",
 "der/die Vorsitzende":"der Vorsitzende, die Vorsitzende",
 "der/die Angestellte":"der Angestellte, die Angestellte",
 "auf jemanden/etwas trinken":"auf jemanden trinken, auf etwas trinken",
 "was (= etwas)":"was, etwas",
 "o. k., O. K. = okay":"okay",
}
def normalize(text):
 return unicodedata.normalize("NFC",str(text)).strip()
def pronounce(text):
 if text in OVERRIDES:return OVERRIDES[text]
 text=re.sub(r"\(=\s*([^)]*)\)",r", \1",text)
 text=text.replace("/",", ").replace("…"," ").replace("..."," ")
 text=text.replace("("," ").replace(")"," ").replace("=",", ")
 return re.sub(r"\s+"," ",text).strip()
def corpus():
 words=json.loads((ROOT/"words.json").read_text(encoding="utf-8"))
 course=json.loads((ROOT/"course.js").read_text(encoding="utf-8").removeprefix("window.DL_COURSE=").strip().removesuffix(";"))
 items={}
 counts={"cards":len(words),"example_cards":0,"listening_questions":0,"previews":len(PREVIEWS)}
 def add(text,kind):
  key=normalize(text)
  if not key: raise ValueError("Empty audio")
  item=items.setdefault(key,{"spoken":pronounce(key),"kinds":set()})
  item["kinds"].add(kind)
 for c in words:
  add(c["display"],"word")
  if c.get("example",{}).get("de"):
   add(c["example"]["de"],"example");counts["example_cards"]+=1
 for q in course["questions"]:
  if q.get("audio",{}).get("text"):
   add(q["audio"]["text"],"quiz");counts["listening_questions"]+=1
 for t in PREVIEWS:add(t,"preview")
 assert counts["cards"]>=1293 and counts["listening_questions"]==17, counts
 assert all(x["spoken"] and len(x["spoken"])<1000 for x in items.values())
 return items,counts
def sha(b):return hashlib.sha256(b).hexdigest()
def load_model(path):
 from piper import PiperVoice
 if sha(path.read_bytes())!=MODEL_SHA:raise ValueError("Unexpected neural voice checksum")
 config=json.loads(Path(str(path)+".json").read_text())
 assert config["espeak"]["voice"].startswith("de"),config["espeak"]
 print("Verified German voice configuration:",config["espeak"],config["audio"],flush=True)
 return PiperVoice.load(str(path))
def wav_check(path):
 with wave.open(str(path),"rb") as w:
  seconds=w.getnframes()/w.getframerate()
  assert w.getsampwidth()==2 and w.getnchannels()==1
  v=array.array("h",w.readframes(w.getnframes()))
  assert .12<seconds<60 and v and max(abs(k) for k in v)>200,"silent or invalid wave"
  return round(seconds,3)
def main():
 p=argparse.ArgumentParser();p.add_argument("--voice",type=Path);p.add_argument("--list",action="store_true");p.add_argument("--reuse",action="store_true");args=p.parse_args()
 items,counts=corpus()
 print(json.dumps({**counts,"unique_texts":len(items)},ensure_ascii=False),flush=True)
 if args.list:return
 if not args.voice:p.error("--voice is required")
 from imageio_ffmpeg import get_ffmpeg_exe
 ffmpeg=get_ffmpeg_exe()
 voice=load_model(args.voice)
 output=ROOT/"audio";output.mkdir(exist_ok=True)
 results={}
 if args.reuse:
  prev=json.loads((ROOT/"audio-index.js").read_text().split("=",1)[1].strip().removesuffix(";"))
  assert prev["voice"]==VOICE and prev["locale"]=="de-DE"
  for key,v in prev["entries"].items():
   if key in items:
    data=(output/(v[0]+".mp3")).read_bytes()
    assert len(data)==v[1] and sha(data)==v[0]
    results[key]=v
  print(f"Reusing {len(results)} verified prior audio entries",flush=True)
 # Synthesize each distinct spoken text only once; alternate spellings reuse audio.
 rendered={}
 with tempfile.TemporaryDirectory() as tmp:
  wav=Path(tmp)/"speech.wav";mp3=Path(tmp)/"speech.mp3"
  for i,(text,item) in enumerate(items.items(),1):
   if text in results:continue
   spoken=item["spoken"]
   if spoken not in rendered:
    with wave.open(str(wav),"wb") as f:
     voice.synthesize_wav(spoken,f)
    seconds=wav_check(wav)
    subprocess.run([ffmpeg,"-nostdin","-y","-hide_banner","-loglevel","error","-i",str(wav),"-map_metadata","-1","-ac","1","-ar","22050","-codec:a","libmp3lame","-b:a","48k",str(mp3)],check=True)
    data=mp3.read_bytes()
    assert len(data)>500
    digest=sha(data)
    target=output/(digest+".mp3");target.write_bytes(data)
    rendered[spoken]=[digest,len(data),seconds]
   results[text]=rendered[spoken]
   if i%100==0 or i==len(items):print(f"{i}/{len(items)} verified",flush=True)
 files={v[0]:v[1] for v in results.values()}
 for digest,size in files.items():
  data=(output/(digest+".mp3")).read_bytes()
  assert len(data)==size and sha(data)==digest
 # Verify representative actual MP3 files are decodable; all encodes checked exit status.
 for key in PREVIEWS+["der Mann","Ich heiße Jan. Ich bin zwanzig Jahre alt und studiere in Bonn."]:
  if key in results:
   subprocess.run([ffmpeg,"-v","error","-i",str(output/(results[key][0]+".mp3")),"-f","null","-"],check=True)
 # Do not allow stale unreferenced files from a previous run.
 for f in output.glob("*.mp3"):
  if f.stem not in files:f.unlink()
 index={"schema":1,"voice":VOICE,"locale":"de-DE","entries":results}
 js="window.DL_AUDIO_INDEX="+json.dumps(index,ensure_ascii=False,separators=(",",":"))+";\n"
 (ROOT/"audio-index.js").write_text(js,encoding="utf-8")
 report={**counts,"unique_texts":len(items),"unique_mp3":len(files),"total_bytes":sum(files.values()),"voice":VOICE,"model_sha256":MODEL_SHA,
  "index_sha256":sha(js.encode()),"source_words_sha256":sha((ROOT/"words.json").read_bytes()),"source_course_sha256":sha((ROOT/"course.js").read_bytes()),
  "previews":{x:results[x] for x in PREVIEWS}}
 (ROOT/"audio-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
 print(json.dumps(report,ensure_ascii=False),flush=True)
if __name__=="__main__":main()
