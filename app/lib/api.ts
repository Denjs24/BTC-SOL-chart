import axios from 'axios';

const http = axios.create({
  baseURL: 'https://openapiv1.coinstats.app',
  method: 'GET',
  headers: {
    accept: 'application/json',
    'X-API-KEY': process.env.NEXT_PUBLIC_COINSTAT_KEY,
  },
});

export interface CoinPrice {
  price: number;
  timestamp: number;
}

export interface CoinData {
  id: string;
  name: string;
  symbol: string;
  price: number;
  priceChange1h: number;
  priceChange1d: number;
  priceChange1w: number;
  icon: string;
}

// Получение данных о монете
export const getCoinData = async (coinId: string): Promise<CoinData> => {
  try {
    const response = await http.get(`/coins/${coinId}`);
    // API может возвращать данные в разных форматах, обрабатываем оба случая
    const data = response.data;
    
    // Если данные уже в нужном формате
    if (data.price !== undefined) {
      return {
        id: data.id || coinId,
        name: data.name || coinId,
        symbol: data.symbol || coinId.toUpperCase(),
        price: data.price || 0,
        priceChange1h: data.priceChange1h || 0,
        priceChange1d: data.priceChange1d || 0,
        priceChange1w: data.priceChange1w || 0,
        icon: data.icon || '',
      };
    }
    
    return data;
  } catch (error) {
    console.error(`Ошибка получения данных для ${coinId}:`, error);
    throw error;
  }
};

export type TimeRange = '24h' | '1w' | '1m' | '1y';

// Тип для данных точки графика из API
// [TIMESTAMP, USD, BTC, ETH]
type ChartDataPoint = [number, number, number, number];

// Тип для ответа API charts
interface ChartResponseItem {
  coinId: string;
  chart: ChartDataPoint[];
  errorMessage?: string;
}

// Получение исторических данных
export const getCoinHistory = async (
  coinId: string,
  range: TimeRange = '1w'
): Promise<CoinPrice[]> => {
  try {
    // Маппинг диапазонов
    const periodMap: Record<TimeRange, string> = {
      '24h': '24h',
      '1w': '1w',
      '1m': '1m',
      '1y': '1y',
    };

    const period = periodMap[range];
    
    const response = await http.get<ChartResponseItem[]>(`/coins/charts`, {
      params: {
        period,
        coinIds: coinId,
      },
    });

    // { coinId, chart: [[TIMESTAMP, USD, BTC, ETH], ...], errorMessage?: str }
    const responseData = response.data;
    
    if (!Array.isArray(responseData)) {
      throw new Error('Неверный формат данных от API');
    }

    // Находим данные для нужной монеты
    const coinData = responseData.find((item) => item.coinId === coinId);
    
    if (!coinData) {
      throw new Error(`Данные для монеты ${coinId} не найдены`);
    }

    // Проверяем наличие ошибки
    if (coinData.errorMessage) {
      throw new Error(coinData.errorMessage);
    }

    // Проверяем наличие данных графика
    if (!coinData.chart || !Array.isArray(coinData.chart)) {
      throw new Error('Данные графика отсутствуют');
    }

    // Преобразуем данные API в наш формат
    const prices: CoinPrice[] = coinData.chart.map((point) => {
      const [timestampSeconds, usdPrice] = point;
      return {
        price: usdPrice,
        timestamp: timestampSeconds * 1000, // sec => ms
      };
    });

    return prices;
  } catch (error) {
    console.error(`Ошибка получения исторических данных для ${coinId}:`, error);
    // В случае ошибки пробрасываем её дальше
    throw error;
  }
};

export default http;