#!/usr/bin/env python3
"""
Free Open-Source YarnGPT2b Batch Synthesizer for Google Colab (T4 GPU — ₦0 cost).

How to use in Google Colab (https://colab.research.google.com, Runtime -> T4 GPU):
  1. On your computer, export the SabiMaths voice manifest:
       python scripts/generate-nigerian-voices.py --langs en,pcm,ha,yo,ig --export-manifest voice-manifest.json --dry-run
  2. Upload `voice-manifest.json` to your Colab session.
  3. Run this cell setup in Colab:
       !git clone https://github.com/saheedniyi02/yarngpt.git
       !pip install -q outetts uroman pydub inflect
       !wget -q https://huggingface.co/novateur/WavTokenizer-medium-speech-75token/resolve/main/wavtokenizer_mediumdata_frame75_3s_nq1_code4096_dim512_kmeans200_attn.yaml
       !gdown -q 1-ASeEkrn4HY49yZWHTASgfGFNXdVnLTt
  4. Run this script in Colab to generate all authentic Nigerian MP3 clips with
     saheedniyi/YarnGPT2b (8 distinct native Nigerian speakers: tayo, chinenye,
     umar, osagie, regina, zainab, idera, joke) and download `sabimaths-yarngpt-voices.zip`.
  5. Unzip into `tactile-workshop/public/audio/voices/`.
"""

import json
import zipfile
from pathlib import Path

import torch
import torchaudio
from transformers import AutoModelForCausalLM
from yarngpt.audiotokenizer import AudioTokenizerV2

MANIFEST_PATH = Path("voice-manifest.json")
OUT_DIR = Path("sabimaths_voices_mp3")
ZIP_OUT = Path("sabimaths-yarngpt-voices.zip")

MODEL_ID = "saheedniyi/YarnGPT2b"
WAV_CFG = "wavtokenizer_mediumdata_frame75_3s_nq1_code4096_dim512_kmeans200_attn.yaml"
WAV_CKPT = "wavtokenizer_large_speech_320_24k.ckpt"

LANG_MAP = {
    "en": "english",
    "pcm": "english",  # YarnGPT2b handles Nigerian Pidgin naturally under Nigerian English prompt
    "ha": "hausa",
    "yo": "yoruba",
    "ig": "igbo",
}


def main() -> None:
    if not MANIFEST_PATH.exists():
        raise SystemExit(f"Upload {MANIFEST_PATH} first (exported by scripts/generate-nigerian-voices.py).")

    jobs = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    audio_tokenizer = AudioTokenizerV2(MODEL_ID, WAV_CKPT, WAV_CFG)
    model = AutoModelForCausalLM.from_pretrained(MODEL_ID, torch_dtype="auto").to(
        audio_tokenizer.device
    )

    from pydub import AudioSegment

    for idx, job in enumerate(jobs, 1):
        out_mp3 = OUT_DIR / job["filename"]
        if out_mp3.exists() and out_mp3.stat().st_size > 1024:
            continue

        lang_name = LANG_MAP.get(job["lang"], "english")
        prompt = audio_tokenizer.create_prompt(
            job["text"],
            lang=lang_name,
            speaker_name=job["yarngpt_voice"],
        )
        input_ids = audio_tokenizer.tokenize_prompt(prompt)

        with torch.no_grad():
            output = model.generate(
                input_ids=input_ids,
                temperature=0.1,
                repetition_penalty=1.1,
                max_length=4000,
            )

        codes = audio_tokenizer.get_codes(output)
        audio = audio_tokenizer.get_audio(codes)

        tmp_wav = OUT_DIR / "_tmp.wav"
        torchaudio.save(str(tmp_wav), audio.cpu(), sample_rate=24000)
        AudioSegment.from_wav(str(tmp_wav)).export(str(out_mp3), format="mp3", bitrate="64k")
        tmp_wav.unlink(missing_ok=True)
        print(f"[{idx}/{len(jobs)}] {job['filename']} -> {job['yarngpt_voice']} ({lang_name})")

    with zipfile.ZipFile(ZIP_OUT, "w", zipfile.ZIP_DEFLATED) as zf:
        for mp3 in sorted(OUT_DIR.glob("*.mp3")):
            zf.write(mp3, arcname=mp3.name)

    print(f"Done! Download {ZIP_OUT} and extract into tactile-workshop/public/audio/voices/.")


if __name__ == "__main__":
    main()
