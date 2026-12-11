import httpx
import json
import logging

from app.core.config import settings

logger = logging.getLogger("nutriaware.ai")


class AIService:
    def __init__(self):
        self.base_url = settings.NVIDIA_API_BASE_URL.rstrip("/")
        self.api_key = settings.NVIDIA_API_KEY
        self.model = settings.NVIDIA_MODEL

    def _headers(self) -> dict:
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        return headers

    PLACEHOLDER_KEY = "your-nvidia-api-key-here"

    def is_available(self) -> bool:
        key = self.api_key or ""
        return bool(key) and key != self.PLACEHOLDER_KEY

    async def chat(self, messages: list[dict], temperature: float = 0.7, max_tokens: int = 1000) -> str:
        """Send a chat completion request to the NVIDIA Nemotron API."""
        if not self.is_available():
            raise RuntimeError("NVIDIA API key is not configured")

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
            "stream": False,
        }

        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(f"{self.base_url}/chat/completions", headers=self._headers(), json=payload)
            if resp.status_code != 200:
                logger.error("NVIDIA API error: %s %s", resp.status_code, resp.text[:500])
                raise RuntimeError(f"AI API error: {resp.status_code}")
            data = resp.json()
            return data["choices"][0]["message"]["content"]

    async def analyze_label(self, image_base64: str, mime_type: str) -> dict | None:
        """Analyze a nutrition label image using Nemotron vision.

        Returns the extracted dict on success, or None when vision is unavailable
        (so the caller can fall back to manual entry). Never raises.
        """
        if not self.is_available():
            return None

        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": (
                                "You are a nutrition label extraction assistant. Read the uploaded nutrition facts "
                                "label image and return a JSON object with these fields only: "
                                "serving_size, calories, total_sugar_g, protein_g, total_fat_g, "
                                "saturated_fat_g, sodium_mg, fibre_g, ingredients. "
                                "Use null for any value that is not legible or not present. "
                                "Do not invent values. Return valid JSON only, no markdown fences."
                            ),
                        },
                        {"type": "image_url", "image_url": {"url": f"data:{mime_type};base64,{image_base64}"}},
                    ],
                }
            ],
            "temperature": 0.2,
            "max_tokens": 800,
            "stream": False,
        }

        try:
            async with httpx.AsyncClient(timeout=90.0) as client:
                resp = await client.post(f"{self.base_url}/chat/completions", headers=self._headers(), json=payload)
            if resp.status_code == 200:
                data = resp.json()
                content = data["choices"][0]["message"]["content"]
                parsed = self._parse_json_object(content)
                if parsed is not None:
                    return parsed
            else:
                logger.error("NVIDIA vision error: %s %s", resp.status_code, resp.text[:500])
        except Exception as exc:  # network, timeout, etc. -> try OCR fallback
            logger.error("NVIDIA vision exception: %s", exc)
        return await self._ocr_fallback(image_base64, mime_type)

    @staticmethod
    def _parse_json_object(content: str) -> dict | None:
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            start = content.find("{")
            end = content.rfind("}")
            if start != -1 and end != -1 and end > start:
                try:
                    return json.loads(content[start:end + 1])
                except json.JSONDecodeError:
                    return None
            return None

    async def _ocr_fallback(self, image_base64: str, mime_type: str) -> dict | None:
        ocr_text = await self._extract_text_windows_ocr(image_base64, mime_type)
        if not ocr_text:
            return None
        prompt = (
            "Extract nutrition facts from this OCR text of a food label. "
            "Return a valid JSON object with these keys only: "
            "serving_size, calories, total_sugar_g, protein_g, total_fat_g, "
            "saturated_fat_g, sodium_mg, fibre_g, ingredients. "
            "Use numeric values (without units) for calories, total_sugar_g, protein_g, "
            "total_fat_g, saturated_fat_g, sodium_mg, fibre_g. "
            "Use null for any missing field. Return JSON only, no markdown.\n\n"
            f"OCR text:\n{ocr_text}"
        )
        try:
            reply = await self.chat(
                [{"role": "user", "content": prompt}],
                temperature=0.1,
                max_tokens=500,
            )
            parsed = self._parse_json_object(reply)
            if parsed is not None:
                return parsed
        except Exception as exc:
            logger.warning("Nemotron OCR structuring failed, using regex fallback: %s", exc)
        return self._parse_nutrition_regex(ocr_text)

    @staticmethod
    async def _extract_text_windows_ocr(image_base64: str, mime_type: str) -> str:
        import asyncio
        import base64
        import os
        import subprocess
        import tempfile

        if os.name != "nt":
            return ""
        ext = ".png"
        if "jpeg" in mime_type or "jpg" in mime_type:
            ext = ".jpg"
        elif "webp" in mime_type:
            ext = ".webp"

        tmp_path = None
        try:
            with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
                tmp.write(base64.b64decode(image_base64))
                tmp_path = tmp.name

            ps_script = (
                "Add-Type -AssemblyName System.Runtime.WindowsRuntime; "
                "$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | "
                "Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]; "
                "Function Await($WinRtTask, $ResultType) { "
                "$asTask = $asTaskGeneric.MakeGenericMethod($ResultType); "
                "$netTask = $asTask.Invoke($null, @($WinRtTask)); $netTask.Wait(-1) | Out-Null; $netTask.Result }; "
                "[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime] | Out-Null; "
                "[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null; "
                "[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null; "
                f"$file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync('{tmp_path}')) ([Windows.Storage.StorageFile]); "
                "$stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream]); "
                "$decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder]); "
                "$sbmp = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap]); "
                "$ocr = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages(); "
                "$res = Await ($ocr.RecognizeAsync($sbmp)) ([Windows.Media.Ocr.OcrResult]); "
                "$res.Text"
            )
            proc = await asyncio.to_thread(
                subprocess.run,
                ["powershell", "-NoProfile", "-Command", ps_script],
                capture_output=True,
                text=True,
                timeout=15,
            )
            return (proc.stdout or "").strip()
        except Exception as exc:
            logger.error("Windows OCR error: %s", exc)
            return ""
        finally:
            if tmp_path and os.path.exists(tmp_path):
                try:
                    os.remove(tmp_path)
                except OSError:
                    pass

    @staticmethod
    def _parse_nutrition_regex(text: str) -> dict:
        import re

        def num(pattern: str) -> float | None:
            m = re.search(pattern, text, re.IGNORECASE)
            if not m:
                return None
            try:
                return float(m.group(1))
            except ValueError:
                return None

        serving_m = re.search(r"serving\s*size[:\s]+([^\n]+?)(?=\s+(?:calories|energy|total|protein|fat|sodium|fibre|fiber|ingredients)|$)", text, re.IGNORECASE)
        ing_m = re.search(r"ingredients[:\s]+(.+)$", text, re.IGNORECASE)
        return {
            "serving_size": serving_m.group(1).strip() if serving_m else None,
            "calories": num(r"(?:calories|energy)[:\s]+(\d+(?:\.\d+)?)"),
            "total_sugar_g": num(r"(?:total\s*)?sugars?[:.\s]+(\d+(?:\.\d+)?)"),
            "protein_g": num(r"protein[:.\s]+(\d+(?:\.\d+)?)"),
            "total_fat_g": num(r"total\s*fat[:.\s]+(\d+(?:\.\d+)?)"),
            "saturated_fat_g": num(r"saturated\s*fat[:.\s]+(\d+(?:\.\d+)?)"),
            "sodium_mg": num(r"sodium[:.\s]+(\d+(?:\.\d+)?)"),
            "fibre_g": num(r"(?:fibre|fiber)[:.\s]+(\d+(?:\.\d+)?)"),
            "ingredients": ing_m.group(1).strip() if ing_m else None,
        }


ai_service = AIService()
