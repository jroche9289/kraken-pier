# Nuts & How video studio

Makes 1080x1920 narrated 3D explainers. No paid services.

- `episodes/<id>.json`: title and narration, one entry per beat
- `studio/scenes/<id>.js`: the 3D scene; `at(line, 'word')` pins an action to a spoken word
- `brand/`: profile picture and covers. `page/`: the launch page
- Finished videos land in `build/`, which is not committed

## Make an episode

    npm install
    pip install kokoro-onnx soundfile scipy
    # put kokoro.onnx and voices.bin (kokoro-onnx release "model-files-v1.0") in a folder
    python studio/voice.py lock <model folder>
    node studio/render.mjs lock stills 1,5,12     # quick look: build/lock-sheet.jpg
    node studio/render.mjs lock                   # all frames
    python studio/mix.py lock                     # adds sound: build/lock.mp4

Needs ffmpeg and Playwright with Chromium. Voice: Kokoro (Apache 2.0). Font: Archivo (OFL).
