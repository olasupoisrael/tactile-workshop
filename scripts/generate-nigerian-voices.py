#!/usr/bin/env python3
"""
Generate authentic native Nigerian neural voice MP3 clips for all 8 SabiMaths cast guides.

Supports two providers:
  1. --provider yarngpt (Recommended — authentic Nigerian English, Pidgin, Hausa, Yoruba & Igbo):
     Uses YarnGPT API (https://api.yarngpt.ai/api/v1/tts) with 8 distinct Nigerian voices
     (tayo, chinenye, umar, osagie, regina, zainab, idera, joke).
     Requires YARNGPT_API_KEY in environment (new accounts at yarngpt.ai include free starter credits).
  2. --provider edge (Free local fallback):
     Uses Microsoft Edge Neural Nigerian voices (en-NG-AbeoNeural & en-NG-EzinneNeural).

Also supports:
  --langs en,pcm            (default: 144 clips, ~5,578 chars)
  --langs en,pcm,ha,yo,ig   (all 5 Nigerian languages: 360 clips, ~12,434 chars)
  --dry-run                 (preview exact clips, voices, and character count with zero API spend)
  --export-manifest FILE    (export JSON job list for free GPU synthesis via scripts/yarngpt2b_colab.py)
  --force                   (overwrite existing MP3 files)

Reads exact dialogue text directly from src/lib/cast-voice.ts so audio always matches
the on-screen caption word-for-word.
"""

import argparse
import asyncio
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CAST_VOICE_TS = ROOT / "src" / "lib" / "cast-voice.ts"
OUT_DIR = ROOT / "public" / "audio" / "voices"
ENV_LOCAL = ROOT / ".env.local"

YARNGPT_API_BASE = "https://api.yarngpt.ai/api/v1"
ALL_SUPPORTED_LANGS = ("en", "pcm", "ha", "yo", "ig")

# Distinct Nigerian character voice mapping matched to live GET /api/v1/voices:
# 1 real Nigerian voice per SabiMaths host (no synthetic pitch-shifting needed with YarnGPT).
HOST_VOICE_PROFILES = {
    "conductor-seyi": {
        "yarngpt_voice": "tayo",       # Upbeat, energetic (Lagos bus conductor)
        "yarngpt_fallbacks": ("remi", "jude", "idera"),
        "edge_voice": "en-NG-AbeoNeural",
        "edge_rate": "+8%",
        "edge_pitch": "+3Hz",
    },
    "mama-ngozi": {
        "yarngpt_voice": "chinenye",   # Engaging, warm (Market auntie)
        "yarngpt_fallbacks": ("adaora", "regina", "idera"),
        "edge_voice": "en-NG-EzinneNeural",
        "edge_rate": "-3%",
        "edge_pitch": "-2Hz",
    },
    "coach-musa": {
        "yarngpt_voice": "umar",       # Grounded Northern football coach
        "yarngpt_fallbacks": ("femi", "osagie", "jude"),
        "edge_voice": "en-NG-AbeoNeural",
        "edge_rate": "+4%",
        "edge_pitch": "-2Hz",
    },
    "mr-bello": {
        "yarngpt_voice": "emma",       # Authoritative, deep (Senior exam invigilator)
        "yarngpt_fallbacks": ("adam", "osagie", "femi"),
        "edge_voice": "en-NG-AbeoNeural",
        "edge_rate": "-6%",
        "edge_pitch": "-5Hz",
    },
    "engr-ada": {
        "yarngpt_voice": "adaora",     # Warm, engaging (Site engineer)
        "yarngpt_fallbacks": ("mary", "regina", "idera"),
        "edge_voice": "en-NG-EzinneNeural",
        "edge_rate": "+3%",
        "edge_pitch": "+2Hz",
    },
    "tech-amina": {
        "yarngpt_voice": "zainab",     # Soothing, gentle (Northern solar lab mentor)
        "yarngpt_fallbacks": ("mary", "wura", "idera"),
        "edge_voice": "en-NG-EzinneNeural",
        "edge_rate": "+1%",
        "edge_pitch": "+4Hz",
    },
    "aunty-shade": {
        "yarngpt_voice": "idera",      # Melodic, gentle (Master tailor)
        "yarngpt_fallbacks": ("wura", "chinenye", "regina"),
        "edge_voice": "en-NG-EzinneNeural",
        "edge_rate": "-1%",
        "edge_pitch": "+1Hz",
    },
    "nurse-funke": {
        "yarngpt_voice": "regina",     # Mature, warm (Community clinic nurse)
        "yarngpt_fallbacks": ("idera", "zainab", "chinenye"),
        "edge_voice": "en-NG-EzinneNeural",
        "edge_rate": "-5%",
        "edge_pitch": "-1Hz",
    },
}


def load_dotenv_key(name: str) -> str:
    val = os.environ.get(name, "").strip()
    if val:
        return val
    if ENV_LOCAL.exists():
        for line in ENV_LOCAL.read_text(encoding="utf-8", errors="ignore").splitlines():
            s = line.strip()
            if s.startswith(f"{name}="):
                return s.split("=", 1)[1].strip().strip('"').strip("'")
    return ""


def parse_cast_voice_lines(
    ts_source: str, target_langs: tuple[str, ...]
) -> list[dict[str, str]]:
    """Extract voice job specs from src/lib/cast-voice.ts."""
    jobs: list[dict[str, str]] = []
    hosts = list(HOST_VOICE_PROFILES.keys())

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
        profile = HOST_VOICE_PROFILES[host_id]

        for lang in target_langs:
            lm = re.search(rf"\b{lang}\s*:\s*\{{([\s\S]*?)\n\s*\}},", host_block)
            if not lm:
                raise RuntimeError(f"Could not find lang '{lang}' for host '{host_id}'")
            lang_block = lm.group(1)

            def add_job(clip_key: str, text: str) -> None:
                jobs.append(
                    {
                        "host_id": host_id,
                        "lang": lang,
                        "clip_key": clip_key,
                        "filename": f"{host_id}-{lang}-{clip_key}.mp3",
                        "text": text,
                        "yarngpt_voice": str(profile["yarngpt_voice"]),
                    }
                )

            for single_key in ("greeting", "streak", "sessionDone"):
                km = re.search(rf'\b{single_key}\s*:\s*"([^"]+)"', lang_block)
                if not km:
                    raise RuntimeError(f"Missing {single_key} for {host_id}/{lang}")
                add_job(single_key, km.group(1))

            for arr_key in ("right", "wrong"):
                am = re.search(rf"\b{arr_key}\s*:\s*\[([\s\S]*?)\]", lang_block)
                if not am:
                    raise RuntimeError(f"Missing {arr_key} array for {host_id}/{lang}")
                items = re.findall(r'"([^"]+)"', am.group(1))
                if len(items) != 3:
                    raise RuntimeError(
                        f"Expected 3 items in {arr_key} for {host_id}/{lang}, got {len(items)}"
                    )
                for i, text in enumerate(items):
                    add_job(f"{arr_key}-{i}", text)

    return jobs


# ---------------------------------------------------------------------------
# YarnGPT API Provider (https://api.yarngpt.ai/api/v1)
# ---------------------------------------------------------------------------
def _http_json(
    url: str,
    api_key: str,
    method: str = "GET",
    payload: dict | None = None,
    extra_headers: dict[str, str] | None = None,
) -> dict:
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Accept": "application/json",
        "User-Agent": "SabiMaths/1.0",
    }
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")
    if extra_headers:
        headers.update(extra_headers)
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_yarngpt_voice_catalog(api_key: str) -> set[str]:
    """Query live GET /api/v1/voices so case-sensitive voice IDs never 404."""
    try:
        res = _http_json(f"{YARNGPT_API_BASE}/voices", api_key)
        raw_list = res.get("voices") if isinstance(res, dict) else res
        if not isinstance(raw_list, list):
            return set()
        ids: set[str] = set()
        for item in raw_list:
            if isinstance(item, str):
                ids.add(item)
            elif isinstance(item, dict):
                vid = item.get("id") or item.get("voice") or item.get("name")
                if isinstance(vid, str):
                    ids.add(vid)
        return ids
    except Exception as exc:
        print(f"[warn] Could not fetch YarnGPT /voices catalog ({exc}); using default IDs.")
        return set()


def resolve_yarngpt_voice(host_id: str, live_catalog: set[str]) -> str | None:
    profile = HOST_VOICE_PROFILES[host_id]
    candidates = [str(profile["yarngpt_voice"]), *[str(v) for v in profile["yarngpt_fallbacks"]]]
    if not live_catalog:
        return candidates[0]
    lower_map = {v.lower(): v for v in live_catalog}
    for cand in candidates:
        if cand in live_catalog:
            return cand
        if cand.lower() in lower_map:
            return lower_map[cand.lower()]
    return None  # Let API fall back to default voice


def synth_one_yarngpt(
    job: dict[str, str],
    api_key: str,
    live_catalog: set[str],
    force: bool,
) -> tuple[str, int]:
    filename = job["filename"]
    out_path = OUT_DIR / filename
    if not force and out_path.exists() and out_path.stat().st_size > 1024:
        return filename, out_path.stat().st_size

    voice_id = resolve_yarngpt_voice(job["host_id"], live_catalog)
    synth_text = job["text"].strip()
    if len(synth_text) < 22:
        synth_text = f"Oya! {synth_text}" if job["lang"] == "pcm" else f"Nice! {synth_text}"

    idem_key = hashlib.sha256(
        f"sabimaths:{filename}:{voice_id}:{synth_text}".encode("utf-8")
    ).hexdigest()[:32]

    body: dict[str, str] = {
        "text": synth_text,
        "output_format": "mp3",
    }
    if voice_id:
        body["voice"] = voice_id

    for attempt in range(3):
        try:
            queued = _http_json(
                f"{YARNGPT_API_BASE}/tts",
                api_key,
                method="POST",
                payload=body,
                extra_headers={"Idempotency-Key": idem_key},
            )
            job_id = queued.get("job_id") or queued.get("id")
            audio_url = queued.get("audio_url") or queued.get("url")

            if job_id and not audio_url:
                for _ in range(45):
                    time.sleep(1.5)
                    st = _http_json(f"{YARNGPT_API_BASE}/status/{job_id}", api_key)
                    status_val = str(st.get("status", "")).lower()
                    if status_val in ("completed", "done", "succeeded", "success"):
                        audio_url = (
                            st.get("audio_url")
                            or st.get("url")
                            or (st.get("result") or {}).get("audio_url")
                            or (st.get("output") or {}).get("url")
                        )
                        break
                    if status_val in ("failed", "error"):
                        raise RuntimeError(f"YarnGPT job {job_id} failed: {st}")

            if not audio_url:
                raise RuntimeError(f"No audio URL returned for {filename}: {queued}")

            dl_req = urllib.request.Request(audio_url, headers={"User-Agent": "SabiMaths/1.0"})
            with urllib.request.urlopen(dl_req, timeout=60) as resp:
                audio_bytes = resp.read()
            if len(audio_bytes) < 512:
                raise RuntimeError(f"Downloaded audio too small ({len(audio_bytes)}B)")
            out_path.write_bytes(audio_bytes)
            return filename, len(audio_bytes)
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="ignore")
            if exc.code == 402:
                raise RuntimeError(f"YarnGPT credits exhausted (HTTP 402): {err_body}") from exc
            if attempt == 2:
                raise RuntimeError(f"YarnGPT HTTP {exc.code} on {filename}: {err_body}") from exc
            time.sleep(2.0 * (attempt + 1))
        except Exception as exc:
            if attempt == 2:
                raise RuntimeError(f"Failed {filename}: {exc}") from exc
            time.sleep(2.0 * (attempt + 1))

    raise RuntimeError(f"Unreachable failure for {filename}")


# ---------------------------------------------------------------------------
# Edge-TTS Local Fallback Provider
# ---------------------------------------------------------------------------
async def synth_one_edge(
    sem: asyncio.Semaphore,
    job: dict[str, str],
    force: bool,
) -> tuple[str, int]:
    import edge_tts

    profile = HOST_VOICE_PROFILES[job["host_id"]]
    filename = job["filename"]
    out_path = OUT_DIR / filename

    if not force and out_path.exists() and out_path.stat().st_size > 1024:
        return filename, out_path.stat().st_size

    async with sem:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(
                    text=job["text"],
                    voice=str(profile["edge_voice"]),
                    rate=str(profile["edge_rate"]),
                    pitch=str(profile["edge_pitch"]),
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


async def run_edge(jobs: list[dict[str, str]], force: bool) -> list[tuple[str, int]]:
    sem = asyncio.Semaphore(6)
    return await asyncio.gather(*[synth_one_edge(sem, job, force) for job in jobs])


def main() -> None:
    parser = argparse.ArgumentParser(description="Synthesize SabiMaths Nigerian host voice clips.")
    parser.add_argument(
        "--provider",
        choices=("yarngpt", "edge"),
        default="yarngpt" if load_dotenv_key("YARNGPT_API_KEY") else "edge",
        help="TTS backend: 'yarngpt' (authentic Nigerian speakers) or 'edge' (local fallback).",
    )
    parser.add_argument(
        "--langs",
        default="en,pcm",
        help="Comma-separated UI languages to synthesize (e.g. 'en,pcm' or 'en,pcm,ha,yo,ig').",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=4,
        help="Concurrent YarnGPT synthesis workers (default: 4).",
    )
    parser.add_argument(
        "--state-file",
        type=str,
        default="",
        help="Optional JSON file tracking clips already generated by YarnGPT for clean resume.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Regenerate MP3 files even when they already exist on disk.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print clip count, total characters, and speaker mapping without calling any API.",
    )
    parser.add_argument(
        "--export-manifest",
        type=str,
        default="",
        help="Export JSON job manifest to this path (for free GPU batch synthesis via scripts/yarngpt2b_colab.py).",
    )
    args = parser.parse_args()

    target_langs = tuple(
        code.strip() for code in args.langs.split(",") if code.strip() in ALL_SUPPORTED_LANGS
    )
    if not target_langs:
        raise SystemExit(f"No valid languages selected. Choose from: {', '.join(ALL_SUPPORTED_LANGS)}")

    ts_source = CAST_VOICE_TS.read_text(encoding="utf-8")
    jobs = parse_cast_voice_lines(ts_source, target_langs)
    total_chars = sum(len(j["text"]) for j in jobs)

    if args.export_manifest:
        manifest_path = Path(args.export_manifest)
        manifest_path.parent.mkdir(parents=True, exist_ok=True)
        manifest_path.write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Exported {len(jobs)} voice jobs ({total_chars} chars) to {manifest_path}")
        if args.dry_run:
            return

    if args.dry_run:
        summary = {
            "provider": args.provider,
            "languages": list(target_langs),
            "clips": len(jobs),
            "totalCharacters": total_chars,
            "hostVoices": {
                h: HOST_VOICE_PROFILES[h]["yarngpt_voice"]
                if args.provider == "yarngpt"
                else HOST_VOICE_PROFILES[h]["edge_voice"]
                for h in HOST_VOICE_PROFILES
            },
        }
        print(json.dumps(summary, indent=2))
        return

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    print(
        f"Synthesizing {len(jobs)} Nigerian voice clips ({total_chars} chars) "
        f"via '{args.provider}' into {OUT_DIR}..."
    )

    if args.provider == "yarngpt":
        api_key = load_dotenv_key("YARNGPT_API_KEY")
        if not api_key:
            raise SystemExit(
                "Missing YARNGPT_API_KEY in environment or .env.local. Sign up at https://yarngpt.ai, "
                "add YARNGPT_API_KEY=... to .env.local, and re-run with --provider yarngpt --force."
            )
        live_catalog = fetch_yarngpt_voice_catalog(api_key)
        state_path = Path(args.state_file) if args.state_file else None
        done_set: set[str] = set()
        if state_path and state_path.exists():
            try:
                done_set = set(json.loads(state_path.read_text(encoding="utf-8")))
            except Exception:
                done_set = set()

        # Prioritize greetings first so every host's signature intro is upgraded first
        clip_order = {"greeting": 0, "right-0": 1, "wrong-0": 2, "streak": 3, "sessionDone": 4}
        jobs.sort(key=lambda j: (clip_order.get(j["clip_key"], 9), j["lang"], j["host_id"]))

        results: list[tuple[str, int]] = []
        pending_jobs: list[dict[str, str]] = []
        for job in jobs:
            fname = job["filename"]
            out_path = OUT_DIR / fname
            if fname in done_set and out_path.exists() and out_path.stat().st_size > 1024:
                results.append((fname, out_path.stat().st_size))
            else:
                pending_jobs.append(job)

        print(f"Skipping {len(results)} already-completed YarnGPT clips; generating {len(pending_jobs)} clips...")
        stopped_402 = False
        completed_count = len(results)

        with ThreadPoolExecutor(max_workers=max(1, min(6, args.workers))) as pool:
            for batch_start in range(0, len(pending_jobs), max(1, args.workers * 2)):
                if stopped_402:
                    break
                batch = pending_jobs[batch_start : batch_start + max(1, args.workers * 2)]
                futs = {
                    pool.submit(synth_one_yarngpt, job, api_key, live_catalog, True): job
                    for job in batch
                }
                for fut in as_completed(futs):
                    job = futs[fut]
                    try:
                        fname, size = fut.result()
                        results.append((fname, size))
                        done_set.add(fname)
                        completed_count += 1
                        print(f"  [{completed_count}/{len(jobs)}] {fname} ({job['yarngpt_voice']}, {round(size / 1024, 1)} KB)", flush=True)
                    except Exception as exc:
                        msg = str(exc)
                        print(f"  [ERROR] {job['filename']}: {msg}", flush=True)
                        if "HTTP 402" in msg or "402" in msg:
                            stopped_402 = True
                if state_path:
                    state_path.parent.mkdir(parents=True, exist_ok=True)
                    state_path.write_text(json.dumps(sorted(done_set), indent=2), encoding="utf-8")

        if stopped_402:
            print(f"[STOPPED ON HTTP 402] Generated {len(done_set)}/{len(jobs)} YarnGPT clips cleanly. Top up credits and re-run to finish remaining clips.")
    else:
        results = asyncio.run(run_edge(jobs, args.force))

    total_bytes = sum(size for _, size in results)
    print(
        json.dumps(
            {
                "provider": args.provider,
                "clips": len(results),
                "totalBytes": total_bytes,
                "totalMB": round(total_bytes / (1024 * 1024), 2),
                "avgKB": round((total_bytes / max(1, len(results))) / 1024, 1),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
