import http from 'node:http';

const PORT = Number(process.env.PORT || 4000);

// Generate comprehensive water quality dataset
function generateLargeDataset() {
  const locations = [
    'River Bend - North', 'City Reservoir - West', 'Industrial Canal - Gate 3',
    'Village Well - South', 'Lake Shore - East', 'Mountain Stream - Valley',
    'Urban Park Pond - Center', 'Agricultural Runoff - South', 'Beach Inlet - Coastal',
    'Wetland Reserve - Protected', 'Urban Canal - Downtown', 'Tributary Confluence',
    'Groundwater Well #1', 'Aquaculture Pond - Farm A', 'Treated Discharge - Plant B'
  ];

  const samples = [];
  let sampleId = 1000;
  const now = new Date();

  // Generate 5000 samples over multiple days and locations
  for (let day = 30; day >= 0; day--) {
    for (let hour = 0; hour < 24; hour += 3) {
      for (let locIdx = 0; locIdx < locations.length; locIdx++) {
        const sampleDate = new Date(now.getTime() - day * 24 * 60 * 60 * 1000 - hour * 60 * 60 * 1000);
        
        // Generate realistic variations
        const locationFactor = (locIdx + 1) * 0.3;
        const hourFactor = Math.sin((hour / 24) * Math.PI) * 0.5 + 0.5;
        
        samples.push({
          id: `S-${sampleId++}`,
          location: locations[locIdx],
          collectedAt: sampleDate.toISOString(),
          pH: 6.5 + Math.random() * 2.5 + locationFactor * 0.3,
          turbidity: 1 + Math.random() * 8 + locationFactor * 1.5,
          dissolvedOxygen: 4 + Math.random() * 4 + hourFactor * 2,
          nitrate: 3 + Math.random() * 18 + locationFactor * 2,
          temperature: 20 + Math.random() * 15 + locationFactor * 2,
          conductivity: 300 + Math.random() * 700 + locationFactor * 100,
          ecoli: Math.floor(10 + Math.random() * 300 + locationFactor * 50),
          ammonia: 0.1 + Math.random() * 0.5,
          phosphate: 0.1 + Math.random() * 0.4,
          hardness: 50 + Math.random() * 200
        });
      }
    }
  }

  return samples;
}

const allSamples = generateLargeDataset();

const ruleBook = {
  pH: { label: 'pH', idealMin: 6.8, idealMax: 8.0, tolerance: 2.0, weight: 12, direction: 'range' },
  turbidity: { label: 'Turbidity (NTU)', idealMax: 2.5, tolerance: 8, weight: 16, direction: 'lower' },
  dissolvedOxygen: { label: 'DO (mg/L)', idealMin: 6.5, tolerance: 5, weight: 15, direction: 'higher' },
  nitrate: { label: 'Nitrate (mg/L)', idealMax: 10, tolerance: 20, weight: 14, direction: 'lower' },
  temperature: { label: 'Temperature (°C)', idealMin: 15, idealMax: 28, tolerance: 5, weight: 10, direction: 'range' },
  conductivity: { label: 'Conductivity (µS/cm)', idealMax: 750, tolerance: 200, weight: 11, direction: 'lower' },
  ecoli: { label: 'E. coli (CFU/100mL)', idealMax: 0, tolerance: 10, weight: 18, direction: 'lower' }
};

function calculateQualityScore(sample) {
  let totalScore = 0;
  let totalWeight = 0;

  Object.keys(ruleBook).forEach(key => {
    const rule = ruleBook[key];
    const value = sample[key];
    if (value === undefined) return;

    let score = 0;
    
    if (rule.direction === 'range') {
      if (value >= rule.idealMin && value <= rule.idealMax) score = 100;
      else if (value >= rule.idealMin - rule.tolerance && value <= rule.idealMax + rule.tolerance) score = 75;
      else score = Math.max(0, 50 - Math.abs(value - (value < rule.idealMin ? rule.idealMin : rule.idealMax)) * 5);
    } else if (rule.direction === 'higher') {
      if (value >= rule.idealMin) score = 100;
      else if (value >= rule.idealMin - rule.tolerance) score = 75;
      else score = Math.max(0, (value / rule.idealMin) * 100);
    } else if (rule.direction === 'lower') {
      if (value <= rule.idealMax) score = 100;
      else if (value <= rule.idealMax + rule.tolerance) score = 75;
      else score = Math.max(0, 100 - ((value - rule.idealMax) / rule.idealMax) * 50);
    }

    totalScore += score * rule.weight;
    totalWeight += rule.weight;
  });

  return totalWeight > 0 ? Math.round((totalScore / totalWeight) * 100) / 100 : 0;
}

function parseQueryString(queryStr) {
  const params = {};
  if (!queryStr) return params;
  queryStr.split('&').forEach(pair => {
    const [key, value] = pair.split('=');
    if (key) params[decodeURIComponent(key)] = value ? decodeURIComponent(value) : '';
  });
  return params;
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const urlParts = req.url.split('?');
  const path = urlParts[0];
  const queryParams = parseQueryString(urlParts[1]);

  if (path === '/api/samples' && req.method === 'GET') {
    const limit = parseInt(queryParams.limit) || 100;
    const location = queryParams.location;
    let filtered = allSamples;
    if (location) filtered = filtered.filter(s => s.location === location);
    const data = filtered.slice(-limit).map(s => ({ ...s, qualityScore: calculateQualityScore(s) }));
    res.writeHead(200);
    res.end(JSON.stringify(data));
    return;
  }

  if (path === '/api/locations' && req.method === 'GET') {
    const locations = [...new Set(allSamples.map(s => s.location))];
    res.writeHead(200);
    res.end(JSON.stringify(locations));
    return;
  }

  if (path === '/api/analytics' && req.method === 'GET') {
    const location = queryParams.location;
    const days = parseInt(queryParams.days) || 7;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    let filtered = allSamples.filter(s => new Date(s.collectedAt) > cutoffDate);
    if (location) filtered = filtered.filter(s => s.location === location);

    const metrics = {};
    ['pH', 'turbidity', 'dissolvedOxygen', 'nitrate', 'temperature', 'conductivity', 'ecoli'].forEach(metric => {
      const values = filtered.map(s => s[metric]).filter(v => v !== undefined);
      if (values.length > 0) {
        metrics[metric] = {
          avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length * 100) / 100,
          min: Math.min(...values),
          max: Math.max(...values)
        };
      }
    });

    const qualityScores = filtered.map(s => calculateQualityScore(s));
    const avgScore = qualityScores.length > 0 ? Math.round(qualityScores.reduce((a, b) => a + b, 0) / qualityScores.length * 100) / 100 : 0;

    res.writeHead(200);
    res.end(JSON.stringify({
      location: location || 'All Locations',
      days,
      sampleCount: filtered.length,
      metrics,
      overallQualityScore: avgScore,
      trend: filtered.length > 1 ? (qualityScores[qualityScores.length - 1] > qualityScores[0] ? 'improving' : 'declining') : 'stable'
    }));
    return;
  }

  if (path === '/api/historical' && req.method === 'GET') {
    const location = queryParams.location;
    const days = parseInt(queryParams.days) || 30;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    let filtered = allSamples.filter(s => new Date(s.collectedAt) > cutoffDate);
    if (location) filtered = filtered.filter(s => s.location === location);

    const byDay = {};
    filtered.forEach(sample => {
      const date = new Date(sample.collectedAt).toISOString().split('T')[0];
      if (!byDay[date]) byDay[date] = [];
      byDay[date].push(sample);
    });

    const timeseries = Object.entries(byDay).map(([date, samples]) => ({
      date,
      pH: Math.round(samples.reduce((a, b) => a + b.pH, 0) / samples.length * 100) / 100,
      turbidity: Math.round(samples.reduce((a, b) => a + b.turbidity, 0) / samples.length * 100) / 100,
      dissolvedOxygen: Math.round(samples.reduce((a, b) => a + b.dissolvedOxygen, 0) / samples.length * 100) / 100,
      ecoli: Math.round(samples.reduce((a, b) => a + b.ecoli, 0) / samples.length * 100) / 100,
      temperature: Math.round(samples.reduce((a, b) => a + b.temperature, 0) / samples.length * 100) / 100,
      qualityScore: Math.round(samples.reduce((a, b) => a + calculateQualityScore(b), 0) / samples.length * 100) / 100,
      sampleCount: samples.length
    }));

    res.writeHead(200);
    res.end(JSON.stringify(timeseries));
    return;
  }

  res.writeHead(200);
  res.end(JSON.stringify({ 
    message: 'Aqualytics API',
    endpoints: ['/api/locations', '/api/samples', '/api/analytics', '/api/historical']
  }));
});

server.listen(PORT, () => {
  console.log(`✓ Backend running on http://localhost:${PORT}`);
  console.log(`✓ Total samples: ${allSamples.length}`);
  console.log(`✓ Locations: ${new Set(allSamples.map(s => s.location)).size}`);
});
