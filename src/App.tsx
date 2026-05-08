import React, { useState, useEffect } from 'react'
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Activity, Droplets, TrendingUp, AlertCircle, Check, MapPin, Calendar } from 'lucide-react'
import './App.css'

const API_URL = 'http://localhost:4000/api'

export default function App() {
  const [samples, setSamples] = useState([])
  const [locations, setLocations] = useState([])
  const [selectedLocation, setSelectedLocation] = useState('')
  const [analytics, setAnalytics] = useState(null)
  const [timeseries, setTimeseries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetch(`${API_URL}/locations`)
      .then(res => res.json())
      .then(data => {
        setLocations(data)
        if (data.length > 0) setSelectedLocation(data[0])
      })
      .catch(err => setError('Failed to load locations'))
  }, [])

  useEffect(() => {
    if (!selectedLocation) return
    setLoading(true)
    Promise.all([
      fetch(`${API_URL}/samples?location=${encodeURIComponent(selectedLocation)}&limit=100`).then(r => r.json()),
      fetch(`${API_URL}/analytics?location=${encodeURIComponent(selectedLocation)}&days=7`).then(r => r.json()),
      fetch(`${API_URL}/historical?location=${encodeURIComponent(selectedLocation)}&days=30`).then(r => r.json())
    ])
      .then(([samplesData, analyticsData, timeseriesData]) => {
        setSamples(samplesData)
        setAnalytics(analyticsData)
        setTimeseries(timeseriesData)
        setLoading(false)
      })
      .catch(err => setError('Failed to load data'))
  }, [selectedLocation])

  if (loading) {
    return (
      <div className="app-container loading">
        <div className="spinner"></div>
        <p>Loading water quality data...</p>
      </div>
    )
  }

  const getQualityColor = (score) => {
    if (score >= 85) return '#10b981'
    if (score >= 70) return '#f59e0b'
    if (score >= 50) return '#ef6461'
    return '#b91c1c'
  }

  const getQualityStatus = (score) => {
    if (score >= 85) return 'Excellent'
    if (score >= 70) return 'Good'
    if (score >= 50) return 'Fair'
    return 'Poor'
  }

  const latestSample = samples.length > 0 ? samples[samples.length - 1] : null
  const overallScore = analytics?.overallQualityScore || 0

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <Droplets size={32} />
            <div>
              <h1>Aqualytics</h1>
              <p>Water Quality Monitoring System</p>
            </div>
          </div>
          <div className="location-selector">
            <MapPin size={18} />
            <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)}>
              {locations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <section className="quick-stats">
        <div className="stat-card quality">
          <div className="stat-icon" style={{ background: getQualityColor(overallScore) }}>
            <Activity size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Quality Score</p>
            <h3>{overallScore}%</h3>
            <span className="stat-status">{getQualityStatus(overallScore)}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#3b82f6' }}>
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Trend</p>
            <h3>{analytics?.trend === 'improving' ? '↑ Improving' : '↓ Declining'}</h3>
            <span className="stat-status">Last 7 days</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#8b5cf6' }}>
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Samples Collected</p>
            <h3>{analytics?.sampleCount || 0}</h3>
            <span className="stat-status">This week</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#06b6d4' }}>
            <Check size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Temperature</p>
            <h3>{analytics?.metrics?.temperature?.avg?.toFixed(1)}°C</h3>
            <span className="stat-status">Average</span>
          </div>
        </div>
      </section>

      <div className="tabs">
        <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          Overview
        </button>
        <button className={`tab ${activeTab === 'charts' ? 'active' : ''}`} onClick={() => setActiveTab('charts')}>
          Trends & Analytics
        </button>
        <button className={`tab ${activeTab === 'locations' ? 'active' : ''}`} onClick={() => setActiveTab('locations')}>
          Latest Samples
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <section className="overview-section">
            <div className="metrics-grid">
              {latestSample && (
                <>
                  <div className="metric-card">
                    <h4>pH Level</h4>
                    <div className="metric-value">{latestSample.pH.toFixed(2)}</div>
                    <div className="metric-range">Ideal: 6.8 - 8.0</div>
                  </div>
                  <div className="metric-card">
                    <h4>Dissolved Oxygen</h4>
                    <div className="metric-value">{latestSample.dissolvedOxygen.toFixed(2)} mg/L</div>
                    <div className="metric-range">Ideal: ≥6.5 mg/L</div>
                  </div>
                  <div className="metric-card">
                    <h4>Turbidity</h4>
                    <div className="metric-value">{latestSample.turbidity.toFixed(2)} NTU</div>
                    <div className="metric-range">Ideal: ≤2.5 NTU</div>
                  </div>
                  <div className="metric-card">
                    <h4>Nitrate</h4>
                    <div className="metric-value">{latestSample.nitrate.toFixed(2)} mg/L</div>
                    <div className="metric-range">Ideal: ≤10 mg/L</div>
                  </div>
                  <div className="metric-card">
                    <h4>Temperature</h4>
                    <div className="metric-value">{latestSample.temperature.toFixed(1)}°C</div>
                    <div className="metric-range">Ideal: 15 - 28°C</div>
                  </div>
                  <div className="metric-card">
                    <h4>Conductivity</h4>
                    <div className="metric-value">{latestSample.conductivity.toFixed(0)} µS/cm</div>
                    <div className="metric-range">Ideal: ≤750 µS/cm</div>
                  </div>
                  <div className="metric-card">
                    <h4>E. coli</h4>
                    <div className="metric-value">{latestSample.ecoli} CFU/100mL</div>
                    <div className="metric-range">Ideal: 0 CFU/100mL</div>
                  </div>
                </>
              )}
            </div>

            {latestSample && (
              <div className="sample-info">
                <h3>Latest Sample Information</h3>
                <p><strong>Location:</strong> {latestSample.location}</p>
                <p><strong>Collected:</strong> {new Date(latestSample.collectedAt).toLocaleString()}</p>
                <p><strong>Sample ID:</strong> {latestSample.id}</p>
              </div>
            )}
          </section>
        )}

        {activeTab === 'charts' && (
          <section className="charts-section">
            <div className="chart-container">
              <h3>Quality Score Trend (30 Days)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={timeseries}>
                  <defs>
                    <linearGradient id="colorQuality" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569' }} />
                  <Area type="monotone" dataKey="qualityScore" stroke="#10b981" fillOpacity={1} fill="url(#colorQuality)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-container">
              <h3>Key Parameters Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timeseries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569' }} />
                  <Legend />
                  <Line type="monotone" dataKey="pH" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="temperature" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="dissolvedOxygen" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-container">
              <h3>E. coli Levels (Last 30 Days)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={timeseries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569' }} />
                  <Bar dataKey="ecoli" fill="#ef6461" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {activeTab === 'locations' && (
          <section className="samples-section">
            <h3>Recent Water Quality Samples</h3>
            <div className="samples-table">
              <div className="table-header">
                <div className="col-id">ID</div>
                <div className="col-date">Date</div>
                <div className="col-ph">pH</div>
                <div className="col-temp">Temp</div>
                <div className="col-do">DO</div>
                <div className="col-ecoli">E.coli</div>
                <div className="col-score">Score</div>
              </div>
              {samples.slice(-20).reverse().map((sample, idx) => (
                <div key={idx} className="table-row">
                  <div className="col-id">{sample.id}</div>
                  <div className="col-date">{new Date(sample.collectedAt).toLocaleDateString()}</div>
                  <div className="col-ph">{sample.pH.toFixed(2)}</div>
                  <div className="col-temp">{sample.temperature.toFixed(1)}°C</div>
                  <div className="col-do">{sample.dissolvedOxygen.toFixed(2)}</div>
                  <div className="col-ecoli">{sample.ecoli}</div>
                  <div className="col-score">
                    <span className="quality-badge" style={{ background: getQualityColor(sample.qualityScore || 0) }}>
                      {sample.qualityScore?.toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className="footer">
        <p>Aqualytics © 2026 - Real-time Water Quality Monitoring</p>
      </footer>
    </div>
  )
}
