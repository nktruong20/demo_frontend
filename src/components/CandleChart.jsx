import React, { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';

const CandleChart = ({ data }) => {
  const chartRef = useRef();

  useEffect(() => {
    const chart = createChart(chartRef.current, {
      width: chartRef.current.clientWidth,
      height: 400,
      layout: {
        background: { color: '#ffffff' },
        textColor: '#000000',
      },
      grid: {
        vertLines: { color: '#eee' },
        horzLines: { color: '#eee' },
      },
      timeScale: {
        timeVisible: true,
      },
    });

    const series = chart.addCandlestickSeries();
    
    series.setData(data);

    return () => chart.remove();
  }, [data]);

  return <div ref={chartRef} style={{ width: '100%', height: '400px' }} />;
};

export default CandleChart;
