import httpx

API_URL = "https://api.mymemory.translated.net/get"


async def translate_text(text: str, source: str, target: str) -> str:
    if len(text.encode("utf-8")) > 500:
        raise ValueError("Text is too long. Please use 500 bytes or less.")

    params = {
        "q": text,
        "langpair": f"{source}|{target}",
        "mt": "1",
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.get(API_URL, params=params)
        response.raise_for_status()
        data = response.json()

    if data.get("responseStatus") != 200:
        raise RuntimeError(
            data.get("responseDetails", "Translation service error.")
        )

    if data.get("quotaFinished"):
        raise RuntimeError("Daily translation limit reached.")

    return data["responseData"]["translatedText"]