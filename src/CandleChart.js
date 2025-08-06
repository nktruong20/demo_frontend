// src/CandleChart.js

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  TimeScale,
  LinearScale,
  Tooltip,
  Title,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import 'chartjs-adapter-date-fns';
import { CandlestickController, CandlestickElement } from 'chartjs-chart-financial';

// register
ChartJS.register(
  CategoryScale,
  TimeScale,
  LinearScale,
  CandlestickController,
  CandlestickElement,
  Tooltip,
  Title
);

export default function CandleChart({ data }) {
  // 1) map → format {x,o,h,l,c}
  const ds = data
    .map(d => ({
      x: new Date(d.date),
      o: d.open, h: d.high, l: d.low, c: d.close
    }))
    // 2) sort tăng dần
    .sort((a, b) => a.x - b.x);

  return (
    <div style={{
      maxWidth: '900px',
      height: '500px',
      margin: '30px auto',
      background: '#111',
      padding: 20,
      borderRadius: 8,
    }}>
      <Chart
        type="candlestick"
        data={{ datasets: [{
          label: 'Price',
          data: ds,
          upColor:   '#4caf50',
          downColor: '#f44336',
          wickUpColor:   '#4caf50',
          wickDownColor: '#f44336',
          // *** chính xác tên props ***
          candleThickness:    8,    // độ rộng nến cố định
          maxCandleThickness: 12,   // giới hạn tối đa
        }]}}

        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: '30-Day Candlestick Chart',
              color: '#eee',
              font: { size: 18 },
            },
            legend: { display: false },
            tooltip: {
              backgroundColor: '#333',
              titleColor: '#fff',
              bodyColor: '#fff',
              mode: 'index',
              intersect: false,
            },
          },
          scales: {
            x: {
              type: 'time',
              offset: true,
              time: { unit: 'day', tooltipFormat: 'MMM dd' },
              grid: { color: '#222' },
              ticks: { color: '#bbb' },
            },
            y: {
              grid: { color: '#222' },
              ticks: { color: '#bbb' },
            },
          },
        }}
      />
    </div>
  );
}
