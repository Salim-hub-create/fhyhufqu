// Currency data embedded locally
const CURRENCY_DATA = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'MXN', name: 'Mexican Peso' },
  { code: 'BRL', name: 'Brazilian Real' },
  { code: 'ZAR', name: 'South African Rand' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'HKD', name: 'Hong Kong Dollar' },
  { code: 'NZD', name: 'New Zealand Dollar' },
  { code: 'KRW', name: 'South Korean Won' },
  { code: 'RUB', name: 'Russian Ruble' },
  { code: 'SEK', name: 'Swedish Krona' },
  { code: 'NOK', name: 'Norwegian Krone' },
  { code: 'DKK', name: 'Danish Krone' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'TRY', name: 'Turkish Lira' },
  { code: 'PHP', name: 'Philippine Peso' },
  { code: 'IDR', name: 'Indonesian Rupiah' },
]

const CACHE_KEY = 'currency_rates_cache'
const CACHE_TTL = 3600000 // 1 hour

function getCurrencies() {
  return CURRENCY_DATA
}

function saveCurrencyCache(pair, rate, timestamp) {
  const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
  cache[pair] = { rate, timestamp }
  localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
}

function loadCurrencyCache(pair) {
  const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
  const data = cache[pair]
  if (data && Date.now() - data.timestamp < CACHE_TTL) {
    return data
  }
  return null
}

async function convertCurrency(baseCurrency, targetCurrency, amount) {
  // Check cache first
  const cacheKey = `${baseCurrency}-${targetCurrency}`
  const cached = loadCurrencyCache(cacheKey)
  if (cached) {
    return {
      rate: cached.rate,
      result: amount * cached.rate,
      cached: true,
    }
  }

  // Fetch from API
  try {
    const response = await fetch(
      `https://api.freecurrencyapi.com/v1/latest?apikey=fca_live_hAGkU5yGAD9QdGeAJsh9ftuwxilDTTATyDjvfyHm&base_currency=${baseCurrency}&currencies=${targetCurrency}`
    )
    
    if (!response.ok) throw new Error('API Error')
    
    const json = await response.json()
    const rate = json.data[targetCurrency]
    
    // Cache the result
    saveCurrencyCache(cacheKey, rate, Date.now())
    
    return {
      rate,
      result: amount * rate,
      cached: false,
    }
  } catch (error) {
    console.error('Conversion error:', error)
    // Return cached if available, even if expired
    const expired = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')[cacheKey]
    if (expired) {
      return {
        rate: expired.rate,
        result: amount * expired.rate,
        cached: true,
        stale: true,
      }
    }
    throw error
  }
}
