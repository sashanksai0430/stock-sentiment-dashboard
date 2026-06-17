from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

analyzer = SentimentIntensityAnalyzer()

def analyze_sentiment(headline: str) -> dict:
    scores = analyzer.polarity_scores(headline)
    compound = scores["compound"]

    if compound >= 0.05:
        label = "Positive"
    elif compound <= -0.05:
        label = "Negative"
    else:
        label = "Neutral"

    return {
        "score": round(compound, 2),
        "label": label,
        "reason": f"VADER compound score: {compound}"
    }