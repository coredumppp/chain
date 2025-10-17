/**
 * Options Chain Analysis API - Cloudflare Worker
 * Handles options data scraping, analysis, and API endpoints
 */

import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'

const app = new Hono()

// CORS middleware
app.use('*', cors({
  origin: ['http://localhost:3000', 'https://options-analyzer.vercel.app'],
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'OPTIONS'],
}))

// Logger middleware
app.use('*', logger())

// Options analysis functions (ported from Python)
class OptionsAnalyzer {
  constructor() {
    this.riskFreeRate = 0.05
  }

  // Black-Scholes Greeks calculation
  calculateGreeks(S, K, T, r, sigma, optionType = 'call') {
    const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T))
    const d2 = d1 - sigma * Math.sqrt(T)
    
    // Normal CDF approximation
    const normCDF = (x) => 0.5 * (1 + this.erf(x / Math.sqrt(2)))
    const normPDF = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI)
    
    const delta = optionType === 'call' ? normCDF(d1) : normCDF(d1) - 1
    const gamma = normPDF(d1) / (S * sigma * Math.sqrt(T))
    const theta = -S * normPDF(d1) * sigma / (2 * Math.sqrt(T)) - 
                  r * K * Math.exp(-r * T) * normCDF(d2) * (optionType === 'call' ? 1 : -1)
    const vega = S * normPDF(d1) * Math.sqrt(T)
    const rho = K * T * Math.exp(-r * T) * normCDF(d2) * (optionType === 'call' ? 1 : -1)
    
    return { delta, gamma, theta, vega, rho }
  }

  // Error function approximation
  erf(x) {
    const a1 =  0.254829592
    const a2 = -0.284496736
    const a3 =  1.421413741
    const a4 = -1.453152027
    const a5 =  1.061405429
    const p  =  0.3275911

    const sign = x >= 0 ? 1 : -1
    x = Math.abs(x)

    const t = 1.0 / (1.0 + p * x)
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x)

    return sign * y
  }

  // Analyze options chain
  analyzeOptionsChain(optionsData) {
    const calls = optionsData.calls || []
    const puts = optionsData.puts || []
    const underlyingPrice = optionsData.underlying_price || 0

    // Calculate summary statistics
    const totalCallVolume = calls.reduce((sum, call) => sum + (call.Volume || 0), 0)
    const totalPutVolume = puts.reduce((sum, put) => sum + (put.Volume || 0), 0)
    const totalCallOI = calls.reduce((sum, call) => sum + (call['Open Interest'] || 0), 0)
    const totalPutOI = puts.reduce((sum, put) => sum + (put['Open Interest'] || 0), 0)

    // Calculate Greeks for each option
    const callsWithGreeks = calls.map(call => {
      const strike = call.Strike || 0
      const price = call['Last Price'] || 0
      const estimatedVol = 0.3 // Default volatility
      const timeToExpiry = 0.25 // 3 months default
      
      const greeks = this.calculateGreeks(underlyingPrice, strike, timeToExpiry, this.riskFreeRate, estimatedVol, 'call')
      
      return {
        ...call,
        ...greeks,
        moneyness: strike / underlyingPrice,
        intrinsicValue: Math.max(0, underlyingPrice - strike),
        timeValue: price - Math.max(0, underlyingPrice - strike)
      }
    })

    const putsWithGreeks = puts.map(put => {
      const strike = put.Strike || 0
      const price = put['Last Price'] || 0
      const estimatedVol = 0.3
      const timeToExpiry = 0.25
      
      const greeks = this.calculateGreeks(underlyingPrice, strike, timeToExpiry, this.riskFreeRate, estimatedVol, 'put')
      
      return {
        ...put,
        ...greeks,
        moneyness: strike / underlyingPrice,
        intrinsicValue: Math.max(0, strike - underlyingPrice),
        timeValue: price - Math.max(0, strike - underlyingPrice)
      }
    })

    // Risk metrics
    const putCallRatio = totalPutVolume / Math.max(totalCallVolume, 1)
    
    // Find max pain (simplified)
    const allStrikes = [...calls, ...puts].map(opt => opt.Strike).filter(s => s > 0)
    const strikeOI = {}
    allStrikes.forEach(strike => {
      strikeOI[strike] = (strikeOI[strike] || 0) + 
        (calls.find(c => c.Strike === strike)?.['Open Interest'] || 0) +
        (puts.find(p => p.Strike === strike)?.['Open Interest'] || 0)
    })
    
    const maxPainStrike = Object.keys(strikeOI).reduce((a, b) => 
      strikeOI[a] > strikeOI[b] ? a : b, Object.keys(strikeOI)[0])

    return {
      summary: {
        totalCalls: calls.length,
        totalPuts: puts.length,
        totalCallVolume,
        totalPutVolume,
        totalCallOI,
        totalPutOI,
        putCallRatio,
        underlyingPrice
      },
      calls: callsWithGreeks,
      puts: putsWithGreeks,
      riskMetrics: {
        putCallRatio,
        maxPainStrike: parseFloat(maxPainStrike),
        supportLevels: this.findSupportResistance(puts, 'support'),
        resistanceLevels: this.findSupportResistance(calls, 'resistance')
      }
    }
  }

  findSupportResistance(options, type) {
    const threshold = 1000
    return options
      .filter(opt => (opt['Open Interest'] || 0) > threshold)
      .map(opt => opt.Strike)
      .sort((a, b) => type === 'support' ? b - a : a - b)
      .slice(0, 3)
  }
}

// Yahoo Finance scraper
class YahooFinanceScraper {
  constructor() {
    this.baseUrl = 'https://finance.yahoo.com'
  }

  async getOptionsData(symbol) {
    try {
      // Try multiple endpoints
      const endpoints = [
        `https://query1.finance.yahoo.com/v7/finance/options/${symbol}`,
        `https://query2.finance.yahoo.com/v7/finance/options/${symbol}`,
        `${this.baseUrl}/quote/${symbol}/options`
      ]

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              'Accept': 'application/json,text/html,*/*',
              'Accept-Language': 'en-US,en;q=0.9',
              'Cache-Control': 'no-cache'
            }
          })

          if (response.ok) {
            const data = await response.json()
            const parsed = this.parseApiResponse(data, symbol)
            if (parsed.calls.length > 0 || parsed.puts.length > 0) {
              return parsed
            }
          }
        } catch (e) {
          console.log(`Failed endpoint ${endpoint}:`, e.message)
        }
      }

      // Fallback to sample data
      return this.generateSampleData(symbol)
    } catch (error) {
      console.error('Error fetching options data:', error)
      return this.generateSampleData(symbol)
    }
  }

  parseApiResponse(data, symbol) {
    try {
      if (data.optionChain && data.optionChain.result && data.optionChain.result[0]) {
        const result = data.optionChain.result[0]
        const quote = result.quote || {}
        const underlyingPrice = quote.regularMarketPrice || 0
        
        const options = result.options?.[0] || {}
        const calls = (options.calls || []).map(call => ({
          Strike: call.strike,
          'Last Price': call.lastPrice,
          Bid: call.bid,
          Ask: call.ask,
          Volume: call.volume,
          'Open Interest': call.openInterest,
          Change: call.change
        }))

        const puts = (options.puts || []).map(put => ({
          Strike: put.strike,
          'Last Price': put.lastPrice,
          Bid: put.bid,
          Ask: put.ask,
          Volume: put.volume,
          'Open Interest': put.openInterest,
          Change: put.change
        }))

        return {
          symbol,
          underlying_price: underlyingPrice,
          calls,
          puts
        }
      }
    } catch (e) {
      console.error('Error parsing API response:', e)
    }
    
    return this.generateSampleData(symbol)
  }

  generateSampleData(symbol) {
    const priceRanges = {
      'AAPL': [150, 200],
      'MSFT': [300, 400],
      'GOOGL': [100, 150],
      'TSLA': [200, 300],
      'AMZN': [100, 200]
    }

    const [minPrice, maxPrice] = priceRanges[symbol] || [100, 200]
    const underlyingPrice = minPrice + Math.random() * (maxPrice - minPrice)
    const baseStrike = Math.round(underlyingPrice)

    const calls = []
    const puts = []

    // Generate strikes around the underlying price
    const strikes = [baseStrike - 20, baseStrike - 10, baseStrike - 5, baseStrike, 
                   baseStrike + 5, baseStrike + 10, baseStrike + 20]

    strikes.forEach(strike => {
      if (strike < underlyingPrice + 10) {
        const callPrice = Math.max(0.1, underlyingPrice - strike + Math.random() * 5)
        calls.push({
          Strike: strike,
          'Last Price': Math.round(callPrice * 100) / 100,
          Bid: Math.round((callPrice - 0.1) * 100) / 100,
          Ask: Math.round((callPrice + 0.1) * 100) / 100,
          Volume: Math.floor(Math.random() * 5000) + 100,
          'Open Interest': Math.floor(Math.random() * 10000) + 1000,
          Change: Math.round((Math.random() * 4 - 2) * 100) / 100
        })
      }

      if (strike > underlyingPrice - 10) {
        const putPrice = Math.max(0.1, strike - underlyingPrice + Math.random() * 5)
        puts.push({
          Strike: strike,
          'Last Price': Math.round(putPrice * 100) / 100,
          Bid: Math.round((putPrice - 0.1) * 100) / 100,
          Ask: Math.round((putPrice + 0.1) * 100) / 100,
          Volume: Math.floor(Math.random() * 5000) + 100,
          'Open Interest': Math.floor(Math.random() * 10000) + 1000,
          Change: Math.round((Math.random() * 4 - 2) * 100) / 100
        })
      }
    })

    return {
      symbol,
      underlying_price: Math.round(underlyingPrice * 100) / 100,
      calls,
      puts,
      sample_data: true
    }
  }
}

// Initialize services
const scraper = new YahooFinanceScraper()
const analyzer = new OptionsAnalyzer()

// API Routes
app.get('/', (c) => {
  return c.json({
    message: 'Options Chain Analysis API',
    version: '1.0.0',
    endpoints: {
      '/api/options/:symbol': 'Get options data for a symbol',
      '/api/analyze/:symbol': 'Get analyzed options data',
      '/api/health': 'Health check'
    }
  })
})

app.get('/api/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() })
})

app.get('/api/options/:symbol', async (c) => {
  const symbol = c.req.param('symbol').toUpperCase()
  
  try {
    const optionsData = await scraper.getOptionsData(symbol)
    return c.json({
      success: true,
      data: optionsData,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return c.json({
      success: false,
      error: error.message
    }, 500)
  }
})

app.get('/api/analyze/:symbol', async (c) => {
  const symbol = c.req.param('symbol').toUpperCase()
  
  try {
    const optionsData = await scraper.getOptionsData(symbol)
    const analysis = analyzer.analyzeOptionsChain(optionsData)
    
    return c.json({
      success: true,
      symbol,
      data: {
        options: optionsData,
        analysis
      },
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return c.json({
      success: false,
      error: error.message
    }, 500)
  }
})

// Batch analysis endpoint
app.post('/api/batch', async (c) => {
  try {
    const { symbols } = await c.req.json()
    
    if (!Array.isArray(symbols) || symbols.length === 0) {
      return c.json({ success: false, error: 'Symbols array required' }, 400)
    }

    const results = {}
    
    for (const symbol of symbols.slice(0, 5)) { // Limit to 5 symbols
      try {
        const optionsData = await scraper.getOptionsData(symbol.toUpperCase())
        const analysis = analyzer.analyzeOptionsChain(optionsData)
        results[symbol] = {
          success: true,
          data: { options: optionsData, analysis }
        }
      } catch (error) {
        results[symbol] = {
          success: false,
          error: error.message
        }
      }
    }

    return c.json({
      success: true,
      results,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return c.json({
      success: false,
      error: error.message
    }, 500)
  }
})

export default app
