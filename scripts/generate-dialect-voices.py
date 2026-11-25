#!/usr/bin/env python3
"""
scripts/generate-dialect-voices.py
Zero-API-Cost Offline Dialect Audio Pack Generator for SabiMaths.

Uses open-source local neural TTS models on CPU/GPU (or free Google Colab) with $0 API cost:
  - Meta MMS-TTS (`facebook/mms-tts-yor`, `facebook/mms-tts-hau`, `facebook/mms-tts-ibo`, `facebook/mms-tts-pcm`)
    for authentic Yorùbá (tone-marked), Hausa, Igbo, and Nigerian Pidgin clips.
  - Optional open-source YarnGPT (`SaheedAzeez/yarngpt`) for Nigerian-accented English clips.

Usage (one-time offline asset build):
  python -m venv .venv-tts
  .venv-tts/Scripts/pip install torch transformers scipy
  .venv-tts/Scripts/python scripts/generate-dialect-voices.py --lang yo --out public/audio/voices/yo
"""

from __future__ import annotations

import argparse
from pathlib import Path

MMS_MODELS = {
    "yo": "facebook/mms-tts-yor",
    "ha": "facebook/mms-tts-hau",
    "ig": "facebook/mms-tts-ibo",
    "pcm": "facebook/mms-tts-pcm",
}

SAMPLE_LINES = {
    "yo": {
        "greeting": "Ẹ káàbọ̀! Jẹ́ kí á ṣírò ìṣirò òní papọ̀.",
        "right": "Ó tọ̀nà! Iṣẹ́ ribiribi.",
        "wrong": "Kò tíì pé, wo ìgbésẹ̀ náà kí o sì gbìyànjú lẹ́ẹ̀kan sí i.",
    },
    "ha": {
        "greeting": "Barka da zuwa! Mu fara lissafin yau tare.",
        "right": "Daidai ne! Ka yi kokari sosai.",
        "wrong": "Ba haka ba tukuna, duba matakin ka sake gwadawa.",
    },
    "ig": {
        "greeting": "Nnọọ! Ka anyịgbakọọ mgbakọ na mwepụ taa.",
        "right": "Ọ dabara nke ọma! Ị mere nke ọma.",
        "wrong": "Ọ bụghị ya, lee usoro ahụ ma nwaa ọzọ.",
    },
    "pcm": {
        "greeting": "How far! Make we run today maths sharp-sharp.",
        "right": "Correct! You sabi dis one well-well.",
        "wrong": "Never reach, check di step try am again.",
    },
}


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate zero-cost offline Nigerian dialect TTS clips.")
    parser.add_argument("--lang", choices=sorted(MMS_MODELS.keys()), required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    import scipy.io.wavfile
    import torch
    from transformers import AutoTokenizer, VitsModel

    model_id = MMS_MODELS[args.lang]
    print(f"Loading open-source local model {model_id}...")
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    model = VitsModel.from_pretrained(model_id)
    args.out.mkdir(parents=True, exist_ok=True)

    for key, text in SAMPLE_LINES[args.lang].items():
        inputs = tokenizer(text, return_tensors="pt")
        with torch.no_grad():
            waveform = model(**inputs).waveform.squeeze().cpu().numpy()
        out_path = args.out / f"{key}.wav"
        scipy.io.wavfile.write(str(out_path), rate=model.config.sampling_rate, data=waveform)
        print(f"Saved {out_path}")


if __name__ == "__main__":
    main()
