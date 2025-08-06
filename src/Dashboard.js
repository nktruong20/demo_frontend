// src/components/Dashboard.js
import React, { useEffect, useState, useRef } from 'react';
import {
  getMarketSummary,
  getHistory,
  getNews,
  getSymbols,
  addSymbol,
  getQuote           // ← import thêm getQuote
} from './api';
import CandleChart from './CandleChart';
import useStockUpdates from './hooks/useStockUpdates';

export default function Dashboard({ user }) {
  // — state —
  const [summary,     setSummary]     = useState(null);
  const [symbol,      setSymbol]      = useState('');
  const [period,      setPeriod]      = useState('1m');
  const [hist,        setHist]        = useState([]);
  const [news,        setNews]        = useState([]);
  const [error,       setError]       = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSug,     setShowSug]     = useState(false);
  const [newSym,      setNewSym]      = useState('');
  const [addMsg,      setAddMsg]      = useState('');
  const sugRef        = useRef();
  const debounce      = useRef();

  // — giá hiện tại —
  const [currentPrice,  setCurrentPrice]  = useState(null);
  const [currentChange, setCurrentChange] = useState(null);

  // — realtime hook —
  const { realtime, connected } = useStockUpdates();

  // Khi server emit qua WS, override giá + news
  useEffect(() => {
    if (!symbol) return;
    const data = realtime[symbol];
    if (!data) return;

    setCurrentPrice(data.price);
    setCurrentChange(data.changePercent);

    // override news realtime
    setNews(
      data.news
        .slice()
        .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    );
  }, [realtime, symbol]);

  // 1. Load market summary
  useEffect(() => {
    getMarketSummary()
      .then(res => setSummary(res.data))
      .catch(console.error);
  }, []);

  // 2. Click ngoài đóng dropdown
  useEffect(() => {
    const onClick = e => {
      if (sugRef.current && !sugRef.current.contains(e.target)) {
        setShowSug(false);
      }
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, []);

  // 3. Autocomplete symbols
  const onSymbolChange = e => {
    const v = e.target.value.toUpperCase();
    setSymbol(v);
    clearTimeout(debounce.current);
    if (!v) {
      setSuggestions([]);
      setShowSug(false);
      return;
    }
    debounce.current = setTimeout(() => {
      getSymbols(v)
        .then(res => {
          setSuggestions(res.data.symbols);
          setShowSug(true);
        })
        .catch(console.error);
    }, 300);
  };
  const pickSymbol = s => {
    setSymbol(s);
    setShowSug(false);
  };

  // 4. Manual load history, news và quote lần đầu
  const load = async () => {
    if (!symbol) return;
    setError('');
    setHist([]);
    setNews([]);
    setCurrentPrice(null);
    setCurrentChange(null);

    try {
      // 4.1 history
      const histRes = await getHistory(symbol, period);
      setHist(histRes.data.history);

      // 4.2 news
      let allNews;
      if (symbol.endsWith('.VN')) {
        const [c, v] = await Promise.all([
          getNews(symbol, 'cafef', 10),
          getNews(symbol, 'vnexpress', 10)
        ]);
        allNews = [...c.data.news, ...v.data.news];
      } else {
        const r = await getNews(symbol, 'newsapi', 10);
        allNews = r.data.news;
      }
      setNews(
        allNews.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
      );

      // 4.3 quote lần đầu
      const qRes = await getQuote(symbol);
      const quote = qRes.data.quotes?.[0];
      if (quote) {
        setCurrentPrice(quote.price);
        setCurrentChange(quote.changePercent);
      }
    } catch (err) {
      const msg = err.response?.data?.msg
        ? `${err.response.data.msg}: ${err.response.data.detail || ''}`
        : err.message;
      setError(msg);
    }
  };

  // 5. Add symbol mới
  const submitNewSymbol = async () => {
    const code = newSym.trim().toUpperCase();
    if (!code) return;
    setAddMsg('');
    try {
      await addSymbol(code);
      setAddMsg(`✅ Added ${code}`);
      setNewSym('');
    } catch (err) {
      const msg = err.response?.data?.msg || err.message;
      setAddMsg(`❌ ${msg}`);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>
        Welcome, {user.fullname} {connected ? '🟢' : '🔴'}
      </h1>

      {/* Market summary */}
      {summary && summary.indexes.map(ix => (
        <div key={ix.code}>
          {ix.name}: {ix.value.toFixed(2)} (
          {ix.change >= 0 ? '+' : ''}
          {ix.change.toFixed(2)})
        </div>
      ))}

      <hr />

      {/* Symbol + period + Load + giá realtime */}
      <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0' }}>
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            value={symbol}
            onChange={onSymbolChange}
            onFocus={() => symbol && setShowSug(true)}
            placeholder="Enter symbol..."
            style={{ width: 180, padding: '4px 8px' }}
          />
          {showSug && (
            <ul
              ref={sugRef}
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                width: 180,
                maxHeight: 120,
                overflowY: 'auto',
                background: '#fff',
                border: '1px solid #ccc',
                margin: 0,
                padding: 0,
                listStyle: 'none',
                zIndex: 10
              }}
            >
              {suggestions.map(s => (
                <li
                  key={s}
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => pickSymbol(s)}
                  style={{
                    padding: '4px 8px',
                    cursor: 'pointer',
                    borderBottom: '1px solid #eee'
                  }}
                >
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>

        <select
          value={period}
          onChange={e => setPeriod(e.target.value)}
          style={{ marginLeft: 10, padding: '4px' }}
        >
          <option value="1d">1 Day</option>
          <option value="1m">1 Month</option>
          <option value="3m">3 Months</option>
        </select>

        <button
          onClick={load}
          style={{ marginLeft: 10, padding: '4px 12px' }}
        >
          Load
        </button>

        {symbol && currentPrice != null && (
          <div style={{ marginLeft: 20, fontSize: 18 }}>
            <strong>{symbol}</strong>:&nbsp;
            {currentPrice.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}{' '}
            USD&nbsp;
            <span style={{ color: currentChange >= 0 ? 'green' : 'red' }}>
              ({(currentChange * 100).toFixed(2)}%)
            </span>
          </div>
        )}
      </div>

      {error && <div style={{ color: 'red' }}>{error}</div>}

      {/* Chart */}
      {hist.length > 0 && <CandleChart data={hist} />}

      {/* News */}
      {news.length > 0 && (
        <div style={{ marginTop: 30 }}>
          <h2>News for {symbol}</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {news.map((n, i) => (
              <li key={i} style={{ marginBottom: 12 }}>
                <a
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontWeight: 'bold', fontSize: 16 }}
                >
                  {n.title}
                </a>
                <div style={{ fontSize: 12, color: '#555' }}>
                  {new Date(n.publishedAt).toLocaleString()} — {n.source}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <hr style={{ margin: '40px 0' }} />

      {/* Add symbol */}
      <div>
        <h3>Add new symbol</h3>
        <input
          type="text"
          value={newSym}
          onChange={e => setNewSym(e.target.value)}
          placeholder="e.g. XYZ.VN"
          style={{ padding: '4px 8px' }}
        />
        <button onClick={submitNewSymbol} style={{ marginLeft: 10 }}>
          Add
        </button>
        {addMsg && <span style={{ marginLeft: 10 }}>{addMsg}</span>}
      </div>
    </div>
  );
}
