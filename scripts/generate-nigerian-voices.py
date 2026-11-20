#!/usr/bin/env python3
"""
Generate authentic native Nigerian neural voice MP3 clips for all 8 SabiMaths cast guides
using Microsoft Edge Neural Nigerian voices (en-NG-AbeoNeural & en-NG-EzinneNeural).

Reads exact dialogue text directly from src/lib/cast-voice.ts so audio always matches
the on-screen caption word-for-word. Generates all 144 EN + Nigerian Pidgin clips
(8 hosts x 2 languages x 9 lines: greeting, right-0..2, wrong-0..2, streak, sessionDone)
into public/audio/voices/.
"""

import asyncio
import json
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
CAST_VOICE_TS = ROOT / "src" / "lib" / "cast-voice.ts"
OUT_DIR = ROOT / "public" / "audio" / "voices"

# Distinct Nigerian voice prosody profiles for all 8 named hosts
HOST_VOICE_PROFILES = {
    "conductor-seyi": {"voice": "en-NG-AbeoNeural", "rate": "+8%", "pitch": "+3Hz"},
    "mama-ngozi": {"voice": "en-NG-EzinneNeural", "rate": "-3%", "pitch": "-2Hz"},
    "coach-musa": {"voice": "en-NG-AbeoNeural", "rate": "+4%", "pitch": "-2Hz"},
    "mr-bello": {"voice": "en-NG-AbeoNeural", "rate": "-6%", "pitch": "-5Hz"},
    "engr-ada": {"voice": "en-NG-EzinneNeural", "rate": "+3%", "pitch": "+2Hz"},
    "tech-amina": {"voice": "en-NG-EzinneNeural", "rate": "+1%", "pitch": "+4Hz"},
    "aunty-shade": {"voice": "en-NG-EzinneNeural", "rate": "-1%", "pitch": "+1Hz"},
    "nurse-funke": {"voice": "en-NG-EzinneNeural", "rate": "-5%", "pitch": "-1Hz"},
}

TARGET_LANGS = ("en", "pcm")


def parse_cast_voice_lines(ts_source: str) -> list[tuple[str, str, str, str]]:
    """Extract (host_id, lang, clip_key, text) tuples from src/lib/cast-voice.ts."""
    jobs: list[tuple[str, str, str, str]] = []
    hosts = list(HOST_VOICE_PROFILES.keys())

    # Locate each host block in CAST_VOICE
    host_positions: list[tuple[int, str]] = []
    for host_id in hosts:
        m = re.search(rf'"{re.escape(host_id)}"\s*:\s*\{{', ts_source)
        if not m:
            raise RuntimeError(f"Could not find host block for {host_id} in cast-voice.ts")
        host_positions.append((m.start(), host_id))
    host_positions.sort()

    for idx, (start, host_id) in enumerate(host_positions):
        end = host_positions[idx + 1][0] if idx + 1 < len(host_positions) else len(ts_source)
        host_block = ts_source[start:end]

        for lang in TARGET_LANGS:
            lm = re.search(rf'\b{lang}\s*:\s*\{{([\s\S]*?)\n\s*\}},', host_block)
            if not lm:
                raise RuntimeError(f"Could not find lang '{lang}' for host '{host_id}'")
            lang_block = lm.group(1)

            for single_key in ("greeting", "streak", "sessionDone"):
                km = re.search(rf'\b{single_key}\s*:\s*"([^"]+)"', lang_block)
                if not km:
                    raise RuntimeError(f"Missing {single_key} for {host_id}/{lang}")
                jobs.append((host_id, lang, single_key, km.group(1)))

            for arr_key in ("right", "wrong"):
                am = re.search(rf'\b{arr_key}\s*:\s*\[([\s\S]*?)\]', lang_block)
                if not am:
                    raise RuntimeError(f"Missing {arr_key} array for {host_id}/{lang}")
                items = re.findall(r'"([^"]+)"', am.group(1))
                if len(items) != 3:
                    raise RuntimeError(f"Expected 3 items in {arr_key} for {host_id}/{lang}, got {len(items)}")
                for i, text in enumerate(items):
                    jobs.append((host_id, lang, f"{arr_key}-{i}", text))

    return jobs


async def synth_one(
    sem: asyncio.Semaphore,
    host_id: str,
    lang: str,
    clip_key: str,
    text: str,
    force: bool,
) -> tuple[str, int]:
    profile = HOST_VOICE_PROFILES[host_id]
    filename = f"{host_id}-{lang}-{clip_key}.mp3"
    out_path = OUT_DIR / filename

    if not force and out_path.exists() and out_path.stat().st_size > 1024:
        return filename, out_path.stat().st_size

    async with sem:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(
                    text=text,
                    voice=profile["voice"],
                    rate=profile["rate"],
                    pitch=profile["pitch"],
                )
                await communicate.save(str(out_path))
                size = out_path.stat().st_size
                if size < 512:
                    raise RuntimeError(f"Generated file too small ({size}B)")
                return filename, size
            except Exception as exc:
                if attempt == 2:
                    raise RuntimeError(f"Failed {filename}: {exc}") from exc
                await asyncio.sleep(1.5 * (attempt + 1))

    raise RuntimeError(f"Unreachable failure for {filename}")


async def main() -> None:
    force = "--force" in sys.argv
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    ts_source = CAST_VOICE_TS.read_text(encoding="utf-8")
    jobs = parse_cast_voice_lines(ts_source)
    print(f"Synthesizing {len(jobs)} native Nigerian voice clips into {OUT_DIR}...")

    sem = asyncio.Semaphore(6)
    results = await asyncio.gather(
        *[synth_one(sem, h, l, k, t, force) for (h, l, k, t) in jobs]
    )

    total_bytes = sum(size for _, size in results)
    print(
        json.dumps(
            {
                "clips": len(results),
                "totalBytes": total_bytes,
                "totalMB": round(total_bytes / (1024 * 1024), 2),
                "avgKB": round((total_bytes / max(1, len(results))) / 1024, 1),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
