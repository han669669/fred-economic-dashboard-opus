import { NextResponse } from 'next/server';

// FRED API key is read from process.env.FRED_API_KEY
const FRED_BASE_URL = 'https://api.stlouisfed.org/fred';

// FRED Series IDs for different indicators
const seriesMap: Record<string, string> = {
  gdp: 'A191RL1Q225SBEA',      // Real GDP Growth Rate
  unemployment: 'UNRATE',       // Unemployment Rate
  inflation: 'CPIAUCSL',        // CPI for All Urban Consumers
  fedFunds: 'DFF',              // Federal Funds Rate
  treasury10Year: 'DGS10',      // 10-Year Treasury Rate
  treasury3Month: 'DGS3MO',     // 3-Month Treasury Rate
  treasury2Year: 'DGS2',        // 2-Year Treasury Rate
  treasury30Year: 'DGS30',      // 30-Year Treasury Rate
  housingStarts: 'HOUST',       // Housing Starts
  retailSales: 'RSAFS',         // Retail Sales
  industrialProduction: 'INDPRO', // Industrial Production Index
  consumerSentiment: 'UMCSENT', // University of Michigan Consumer Sentiment
  pce: 'PCEPI',                 // Personal Consumption Expenditures Price Index
  mortgageRate: 'MORTGAGE30US', // 30-Year Fixed Rate Mortgage Average
  initialClaims: 'ICSA',        // Initial Claims
  dxy: 'DTWEXBGS',              // US Dollar Index
  eurusd: 'DEXUSEU',            // US/Euro Exchange Rate
};

// Function to calculate year-over-year inflation rate from CPI index data
function calculateInflationRate(observations: Array<{date: string, value: number}>) {
  const inflationData = [];
  
  for (let i = 12; i < observations.length; i++) {
    const current = observations[i];
    const yearAgo = observations[i - 12];
    
    if (yearAgo && current) {
      const inflationRate = ((current.value - yearAgo.value) / yearAgo.value) * 100;
      inflationData.push({
        date: current.date,
        value: inflationRate
      });
    }
  }
  
  return inflationData;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const series = searchParams.get('series');
  const period = searchParams.get('period') || '1y';

  if (!series || !seriesMap[series as keyof typeof seriesMap]) {
    return NextResponse.json({ error: 'Invalid series' }, { status: 400 });
  }

  const seriesId = seriesMap[series as keyof typeof seriesMap];
  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Server misconfiguration: FRED_API_KEY is not set' },
      { status: 500 }
    );
  }
  // Calculate date range based on period
  const endDate = new Date();
  const startDate = new Date();
  
  switch (period) {
    case '1m':
      startDate.setMonth(startDate.getMonth() - 1);
      break;
    case '3m':
      startDate.setMonth(startDate.getMonth() - 3);
      break;
    case '6m':
      startDate.setMonth(startDate.getMonth() - 6);
      break;
    case '1y':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
    case 'all':
      startDate.setFullYear(startDate.getFullYear() - 5);
      break;
    default:
      startDate.setFullYear(startDate.getFullYear() - 1);
  }

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  try {
    const baseUrl = new URL(`${FRED_BASE_URL}/series/observations`);
    baseUrl.searchParams.set('series_id', seriesId);
    baseUrl.searchParams.set('api_key', apiKey);
    baseUrl.searchParams.set('file_type', 'json');
    if (period !== 'all') {
      baseUrl.searchParams.set('observation_start', formatDate(startDate));
      baseUrl.searchParams.set('observation_end', formatDate(endDate));
    }
    const response = await fetch(baseUrl.toString());
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error_message || 'Failed to fetch data');
    }

    // Transform the data for our charts
    const observations = data.observations
      .filter((obs: any) => obs.value !== '.')
      .map((obs: any) => ({
        date: obs.date,
        value: parseFloat(obs.value),
      }));

    // Calculate percentage change for metrics
    let percentageChange = 0;
    if (observations.length >= 2) {
      const latest = observations[observations.length - 1].value;
      const previous = observations[observations.length - 2].value;
      percentageChange = ((latest - previous) / previous) * 100;
    }

    return NextResponse.json({
      series: seriesId,
      data: observations,
      latest: observations.length > 0 ? observations[observations.length - 1].value : null,
      percentageChange: percentageChange,
    });
  } catch (error) {
    console.error('FRED API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data from FRED' },
      { status: 500 }
    );
  }
}

// Batch endpoint to fetch multiple series at once
export async function POST(request: Request) {
  const body = await request.json();
  const { indicators, period = '1y' } = body;

  if (!indicators || !Array.isArray(indicators)) {
    return NextResponse.json({ error: 'Invalid indicators' }, { status: 400 });
  }

  const endDate = new Date();
  const startDate = new Date();
  
  switch (period) {
    case '1m':
      startDate.setMonth(startDate.getMonth() - 1);
      break;
    case '3m':
      startDate.setMonth(startDate.getMonth() - 3);
      break;
    case '6m':
      startDate.setMonth(startDate.getMonth() - 6);
      break;
    case '1y':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
    case 'all':
      startDate.setFullYear(startDate.getFullYear() - 5);
      break;
    default:
      startDate.setFullYear(startDate.getFullYear() - 1);
  }

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const periodDate = formatDate(startDate);
  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Server misconfiguration: FRED_API_KEY is not set' },
      { status: 500 }
    );
  }

  try {
    // Server-side cache for API responses
    const cacheKey = `${indicators.join(',')}_${period}`;
    const cached = (global as any).fredCache?.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
      return NextResponse.json(cached.data);
    }

    // Parallel fetching for better performance
    const fetchPromises = indicators.map(async (indicator) => {
      const series = seriesMap[indicator];
      if (!series) {
        console.warn(`Unknown indicator: ${indicator}`);
        return null;
      }

      try {
        const params = new URLSearchParams({
          series_id: series,
          api_key: apiKey,
          file_type: 'json',
          sort_order: 'asc'
        });
        if (period !== 'all') {
          params.set('observation_start', periodDate);
        }
        const url = `${FRED_BASE_URL}/series/observations?${params.toString()}`;
        const response = await fetch(url);
        const data = await response.json();
      
      let observations = data.observations
        .filter((obs: any) => obs.value !== '.')
        .map((obs: any) => ({
          date: obs.date,
          value: parseFloat(obs.value),
        }));

      // For inflation indicators, calculate YoY rate from index data
      if (indicator === 'inflation' || indicator === 'cpi' || indicator === 'pce') {
        observations = calculateInflationRate(observations);
      }

      let percentageChange = 0;
      if (observations.length >= 2) {
        const latest = observations[observations.length - 1].value;
        const previous = observations[observations.length - 2].value;
        
        // For GDP growth rate and inflation rates, values are already percentages
        if (indicator === 'gdp' || indicator === 'inflation' || indicator === 'cpi' || indicator === 'pce') {
          percentageChange = latest - previous; // Simple difference for percentage rates
        } 
        // For large absolute value indicators, calculate year-over-year change if we have enough data
        else if (indicator === 'retailSales' || indicator === 'personalSpending' || indicator === 'nfp' || indicator === 'industrialProduction') {
          // Try to get year-over-year change for more meaningful comparison
          if (observations.length >= 12) {
            const yearAgo = observations[observations.length - 13].value; // 12 months ago
            percentageChange = ((latest - yearAgo) / yearAgo) * 100;
          } else {
            // Fallback to month-over-month for shorter periods
            percentageChange = ((latest - previous) / previous) * 100;
          }
        }
        // For other indicators, use standard month-over-month calculation
        else {
          percentageChange = ((latest - previous) / previous) * 100;
        }
      }

      const latest = observations.length > 0 ? observations[observations.length - 1].value : null;
      const transformedData = observations;

      return {
        indicator,
        series,
        data: transformedData,
        latest,
        percentageChange,
      };
    } catch (error) {
      console.error(`Error fetching ${indicator}:`, error);
      return null;
    }
  });

  const results = (await Promise.all(fetchPromises)).filter(Boolean);
  
  // Store in server-side cache
  if (!(global as any).fredCache) {
    (global as any).fredCache = new Map();
  }
  (global as any).fredCache.set(cacheKey, {
    data: { results },
    timestamp: Date.now()
  });

  return NextResponse.json({ results });
} catch (error) {
  console.error('FRED API Batch Error:', error);
  return NextResponse.json(
    { error: 'Failed to fetch data from FRED' },
    { status: 500 }
  );
}
}
