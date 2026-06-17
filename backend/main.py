from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from news import fetch_news
from sentiment import analyze_sentiment

load_dotenv()
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/analyze/{stock}")
async def analyze(stock: str):
    articles = await fetch_news(stock)
    results = []
    for a in articles:
        if not a.get("title"):
            continue
        sentiment = analyze_sentiment(a["title"])
        results.append({
            "title": a["title"],
            "url": a["url"],
            "source": a["source"]["name"],
            "publishedAt": a["publishedAt"],
            "sentiment": sentiment
        })
    return {"stock": stock, "articles": results}