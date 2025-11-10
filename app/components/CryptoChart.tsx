'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { FaBitcoin } from 'react-icons/fa';
import { SiSolana } from 'react-icons/si';
import { getCoinData, getCoinHistory, type CoinData, type CoinPrice, type TimeRange } from '../lib/api';

type CoinType = 'bitcoin' | 'solana';

interface CryptoChartProps {
  onLoadingChange: (loading: boolean) => void;
}

export default function CryptoChart({ onLoadingChange }: CryptoChartProps) {
  const [selectedCoin, setSelectedCoin] = useState<CoinType>('bitcoin');
  const [timeRange, setTimeRange] = useState<TimeRange>('1w');
  const [coinData, setCoinData] = useState<CoinData | null>(null);
  const [chartData, setChartData] = useState<CoinPrice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const loadCoinData = async (coinId: CoinType, range: TimeRange, showLoader: boolean = true) => {
    if (showLoader) {
      setIsLoading(true);
      onLoadingChange(true);
    }
    setError(null);
    
    try {
      const [data, history] = await Promise.all([
        getCoinData(coinId),
        getCoinHistory(coinId, range),
      ]);
      
      setCoinData(data);
      
      // Формат данных для графика
      const formattedData = history.map((item) => {
        const date = new Date(item.timestamp);
        let dateLabel: string;
        
        if (range === '24h') {
          dateLabel = date.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
          });
        } else if (range === '1y') {
          dateLabel = date.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          });
        } else if (range === '1m') {
            dateLabel = date.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
            });
        } else {
          dateLabel = date.toLocaleDateString('ru-RU', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          });
        }
        
        return {
          ...item,
          date: dateLabel,
        };
      });
      
      setChartData(formattedData);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      setError('Не удалось загрузить данные. Пожалуйста, попробуйте позже.');
    } finally {
      if (showLoader) {
        setIsLoading(false);
        onLoadingChange(false);
      }
    }
  };

  // Загрузка данных при изменении монеты или диапазона
  useEffect(() => {
    loadCoinData(selectedCoin, timeRange);
  }, [selectedCoin, timeRange]);

  // Автообновление цены каждые 30 секунд
  useEffect(() => {
    const interval = setInterval(() => {
      // Обновляем только цену, без прелоадера
      loadCoinData(selectedCoin, timeRange, false);
    }, 30 * 1000); // 30 секунд

    return () => clearInterval(interval);
  }, [selectedCoin, timeRange]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const getPriceChangeColor = (value: number) => {
    return value >= 0 ? 'text-green-500' : 'text-red-500';
  };

  const timeRangeLabels: Record<TimeRange, string> = {
    '24h': '1 день',
    '1w': '7 дней',
    '1m': 'Месяц',
    '1y': 'Год',
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6">
      {/* Переключатель монет */}
      <div className="flex gap-4 mb-6 justify-center">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSelectedCoin('bitcoin')}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all cursor-pointer ${
            selectedCoin === 'bitcoin'
              ? 'bg-orange-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          <FaBitcoin className="text-xl" />
          Bitcoin
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSelectedCoin('solana')}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all cursor-pointer ${
            selectedCoin === 'solana'
              ? 'bg-purple-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          <SiSolana className="text-xl" />
          Solana
        </motion.button>
      </div>

      {/* Переключатель диапазонов */}
      {coinData && !isLoading && (
        <div className="flex gap-2 mb-6 justify-center">
          {(Object.keys(timeRangeLabels) as TimeRange[]).map((range) => (
            <motion.button
              key={range}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                timeRange === range
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {timeRangeLabels[range]}
            </motion.button>
          ))}
        </div>
      )}

      {coinData && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-xl shadow-lg p-4 sm:p-6"
        >
          {/* Информация о монете */}
          <div className="flex items-start justify-between mb-6 flex-col sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {selectedCoin === 'bitcoin' ? (
                <FaBitcoin className="text-4xl text-orange-500" />
              ) : (
                <SiSolana className="text-4xl text-purple-500" />
              )}
              <div>
                <h2 className="text-2xl font-bold">{coinData.name}</h2>
                <p className="text-gray-500 uppercase">{coinData.symbol}</p>
              </div>
            </div>
            <div className="text-right flex flex-col items-start sm:items-end">
              <p className="text-3xl font-bold">{formatPrice(coinData.price)}</p>
              <div className="flex gap-4 mt-2 text-sm">
                <span className={getPriceChangeColor(coinData.priceChange1h)}>
                  1ч: {formatPercent(coinData.priceChange1h)}
                </span>
                <span className={getPriceChangeColor(coinData.priceChange1d)}>
                  24ч: {formatPercent(coinData.priceChange1d)}
                </span>
                <span className={getPriceChangeColor(coinData.priceChange1w)}>
                  7д: {formatPercent(coinData.priceChange1w)}
                </span>
              </div>
            </div>
          </div>

          {/* График */}
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="date"
                  stroke="#6b7280"
                  style={{ fontSize: '12px' }}
                />
                <YAxis
                  stroke="#6b7280"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => `$${value.toLocaleString()}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  formatter={(value: number) => formatPrice(value)}
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke={selectedCoin === 'bitcoin' ? '#f97316' : '#9333ea'}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* Доп Лоадер */}
      {isLoading && !error && (
        <div className="flex items-center justify-center h-96">
          <div className="text-gray-500">Загрузка данных...</div>
        </div>
      )}

    {/* Если есть ошибки - выкидываем их */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-xl p-6 text-center"
        >
          <p className="text-red-600 font-medium">{error}</p>
          <button
            onClick={() => loadCoinData(selectedCoin, timeRange)}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Попробовать снова
          </button>
        </motion.div>
      )}
    </div>
  );
}

