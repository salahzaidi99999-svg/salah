# حكايات بندق 🐿️
قناة رسوم متحركة عربية للأطفال: حكاية قصيرة في كل حلقة، وقيمة جميلة.

- `channel/` كل ما يُرفع إلى يوتيوب: الشعار، الغلاف، الحلقة، الصورة المصغّرة، الترجمة.
- `channel/دليل-القناة.md` خطوات فتح القناة ونصوصها الجاهزة وأفكار الحلقات.
- `studio/` مصدر الرسوم والصوت لإنتاج حلقات جديدة.

## إعادة الإنتاج
يلزم Node مع Playwright، و ffmpeg، وبايثون مع `piper-tts imageio-ffmpeg numpy`،
وصوت `ar_JO-kareem-medium` (ملفا ‎.onnx و ‎.onnx.json) من https://huggingface.co/rhasspy/piper-voices

```bash
python studio/voice.py ar_JO-kareem-medium.onnx out
node studio/render.js out/timing.json out/mix.wav episode.mp4
# مقطع عمودي (Shorts): مرّر ملف قصته
python studio/voice.py ar_JO-kareem-medium.onnx sh1 short01.json
node studio/render.js sh1/timing.json sh1/mix.wav short-01.mp4
node studio/render.js --art channel
```
الخط: Baloo Bhaijaan 2 (رخصة OFL، في `studio/fonts/LICENSE`). الموسيقى والمؤثرات مولّدة برمجيًا في `voice.py`.
