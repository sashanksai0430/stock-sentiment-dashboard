import { useState } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import "./App.css";

function getColor(label) {
  if (label === "Positive") return "#22c55e";
  if (label === "Negative") return "#ef4444";
  return "#94a3b8";
}

function App() {
  const [stock, setStock] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch() {
    if (!stock.trim()) return;
    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await axios.get("http://localhost:8000/analyze/" + stock);
      setData(res.data);
    } catch (err) {
      setError("Failed to fetch data. Is the backend running?");
    }
    setLoading(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      handleSearch();
    }
  }

  let chartData = [];
  let avgScore = 0;

  if (data) {
    chartData = data.articles.map(function (a, i) {
      return {
        name: "#" + (i + 1),
        score: a.sentiment.score,
        label: a.sentiment.label
      };
    });

    let total = 0;
    for (let i = 0; i < chartData.length; i++) {
      total = total + chartData[i].score;
    }
    if (chartData.length > 0) {
      avgScore = (total / chartData.length).toFixed(2);
    }
  }

  return (
    <div className="container">
      <h1>Stock Sentiment Dashboard</h1>
      <p className="subtitle">Real-time news sentiment analysis powered by NLP</p>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Enter stock name (e.g. Tesla, Apple)"
          value={stock}
          onChange={function (e) { setStock(e.target.value); }}
          onKeyDown={handleKeyDown}
        />
        <button onClick={handleSearch} disabled={loading}>
          {loading ? "Analyzing..." : "Search"}
        </button>
      </div>

      {error ? <p className="error">{error}</p> : null}

      {data ? (
        <div>
          <div className="summary-card">
            <h2>{data.stock}</h2>
            <p>Average Sentiment Score: <strong>{avgScore}</strong></p>
            <p>{data.articles.length} articles analyzed</p>
          </div>

          <div className="chart-box">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="name" stroke="#999" />
                <YAxis domain={[-1, 1]} stroke="#999" />
                <Tooltip
                  contentStyle={{ background: "#1a1a1a", border: "1px solid #333" }}
                  labelStyle={{ color: "#fff" }}
                />
                <Bar dataKey="score">
                  {chartData.map(function (entry, index) {
                    return <Cell key={index} fill={getColor(entry.label)} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="news-list">
            {data.articles.map(function (a, i) {
              return (
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="news-card"
                  key={i}
                  style={{ borderLeft: "4px solid " + getColor(a.sentiment.label) }}
                >
                  <div className="news-header">
                    <span className="source">{a.source}</span>
                    <span className="badge" style={{ background: getColor(a.sentiment.label) }}>
                      {a.sentiment.label}
                    </span>
                  </div>
                  <p className="news-title">{a.title}</p>
                </a>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App;
