from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from translator import translate_text

app = FastAPI(title="LingoFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TranslationRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500)
    source: str
    target: str


@app.get("/")
def home():
    return {"message": "Welcome to LingoFlow API!"}


@app.post("/translate")
async def translate(request: TranslationRequest):
    try:
        result = await translate_text(
            request.text,
            request.source,
            request.target,
        )
        return {"translation": result}

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=502, detail=str(error))