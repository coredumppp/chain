const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787";

export interface OptionsData {
  symbol: string;
  underlying_price: number;
  calls: Option[];
  puts: Option[];
  sample_data?: boolean;
}

export interface Option {
  Strike: number;
  "Last Price": number;
  Bid: number;
  Ask: number;
  Volume: number;
  "Open Interest": number;
  Change: number;
  delta?: number;
  gamma?: number;
  theta?: number;
  vega?: number;
  rho?: number;
  moneyness?: number;
  intrinsicValue?: number;
  timeValue?: number;
}

export interface AnalysisSummary {
  totalCalls: number;
  totalPuts: number;
  totalCallVolume: number;
  totalPutVolume: number;
  totalCallOI: number;
  totalPutOI: number;
  putCallRatio: number;
  underlyingPrice: number;
}

export interface RiskMetrics {
  putCallRatio: number;
  maxPainStrike: number;
  supportLevels: number[];
  resistanceLevels: number[];
}

export interface AnalysisData {
  summary: AnalysisSummary;
  calls: Option[];
  puts: Option[];
  riskMetrics: RiskMetrics;
}

export interface ApiResponse {
  success: boolean;
  symbol: string;
  data: {
    options: OptionsData;
    analysis: AnalysisData;
  };
  timestamp: string;
}

export async function fetchOptionsData(symbol: string): Promise<ApiResponse> {
  console.log(`Fetching options data for ${symbol} from ${API_URL}`);

  try {
    const response = await fetch(`${API_URL}/api/analyze/${symbol}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log(`Response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error: ${response.status} - ${errorText}`);
      throw new Error(
        `Failed to fetch options data: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    console.log(`Successfully fetched data for ${symbol}:`, data);
    return data;
  } catch (error) {
    console.error(`Network error fetching data for ${symbol}:`, error);
    throw error;
  }
}

export async function fetchBatchData(symbols: string[]): Promise<any> {
  const response = await fetch(`${API_URL}/api/batch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ symbols }),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch batch data: ${response.statusText}`);
  }

  return response.json();
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

export function getMoneynessClass(moneyness: number): string {
  if (moneyness > 1.05) return "strike-otm";
  if (moneyness < 0.95) return "strike-itm";
  return "strike-atm";
}

export function getChangeClass(change: number): string {
  return change >= 0 ? "positive-change" : "negative-change";
}
