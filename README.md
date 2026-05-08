# 🌊 Aqualytics - Water Quality Monitoring System

A full-stack water quality monitoring dashboard built with **React** and **Node.js**. Real-time data visualization, comprehensive analytics, and historical trend analysis for water quality parameters across 15 monitoring locations.

## 📋 Table of Contents

- [Features](#features)
- [System Requirements](#system-requirements)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Technology Stack](#technology-stack)

---

## ✨ Features

- **📊 Real-time Monitoring**: Track water quality metrics across 15 monitoring locations
- **📈 Advanced Analytics**: 30-day trend analysis with interactive charts
- **🎯 Quality Scoring**: Weighted quality score based on 7 water parameters
- **🌍 Multi-Location Support**: Filter and compare data across different monitoring sites
- **🎨 Beautiful Dashboard**: Modern dark-themed UI with cyan/turquoise accents
- **📱 Responsive Design**: Works seamlessly on desktop and mobile devices
- **⚡ Real-time API**: Node.js backend with REST endpoints for data fetching

---

## 🖥️ System Requirements

- **Node.js**: v14.0.0 or higher
- **npm**: v6.0.0 or higher
- **Git**: For cloning the repository
- **Modern Browser**: Chrome, Firefox, Safari, or Edge

---

## 📥 Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/AKSHAY-RAVIKUMAR-7/Aqualytics.git
cd Aqualytics
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages listed in `package.json`:
- **react** (18.2.0) - UI library
- **react-dom** (18.2.0) - React DOM rendering
- **recharts** (2.10.3) - Data visualization library
- **lucide-react** (0.294.0) - Icon library
- **vite** (5.0.0) - Build tool
- **typescript** (5.3.0) - Type safety

---

## ⚙️ Configuration

No additional configuration is required. The application uses default settings:

- **Backend Server**: `http://localhost:4000`
- **Frontend Development Server**: `http://localhost:5173`
- **CORS**: Enabled on backend for local development

To modify the backend URL in production, edit `src/App.tsx`:

```typescript
const API_URL = `http://localhost:4000/api`  // Line 11
```

Change to your deployed backend URL:
```typescript
const API_URL = `https://your-backend-url.com/api`
```

---

## 🚀 Running the Application

### Option 1: Run Both Servers (Recommended)

**Terminal 1 - Start Backend Server:**
```bash
node backend/server.mjs
```

Expected output:
```
Server running on http://localhost:4000
Generated 3,720 water quality samples
```

**Terminal 2 - Start Frontend Development Server:**
```bash
npm run dev
```

Expected output:
```
VITE v5.0.0  ready in 500 ms

➜  Local:   http://localhost:5173/
```

Open your browser and navigate to: **http://localhost:5173**

---

### Option 2: Development with Auto-Reload

The frontend will automatically reload when you make changes to the code thanks to Vite's Hot Module Replacement (HMR).

```bash
npm run dev
```

---

## 📦 Available Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start Vite development server with hot reload |
| `npm run build` | Build TypeScript and create production bundle |
| `npm run preview` | Preview the production build locally |
| `node backend/server.mjs` | Start Node.js backend API server |

---

## 📁 Project Structure

```
Aqualytics/
├── backend/
│   └── server.mjs              # Node.js HTTP server & API endpoints
├── src/
│   ├── App.tsx                 # Main React component
│   ├── App.css                 # Dashboard styling
│   ├── main.tsx                # React entry point
│   └── vite-env.d.ts           # Vite type definitions
├── index.html                  # HTML template
├── package.json                # Dependencies & scripts
├── package-lock.json           # Locked dependency versions
├── tsconfig.json               # TypeScript configuration
├── tsconfig.node.json          # TypeScript config for Vite
├── vite.config.ts              # Vite build configuration
├── .gitignore                  # Git ignore rules
└── README.md                   # This file
```

---

## 🔌 API Endpoints

The backend provides the following REST endpoints:

### 1. Get All Locations
```
GET /api/locations
```

**Response:**
```json
[
  "River Bend - North",
  "City Reservoir - West",
  "Industrial Canal - Gate 3",
  ...
]
```

---

### 2. Get Water Quality Samples
```
GET /api/samples?location=River Bend - North&limit=100
```

**Query Parameters:**
- `location` (required): Location name
- `limit` (optional): Number of samples to return (default: 100)

**Response:**
```json
{
  "location": "River Bend - North",
  "samples": [
    {
      "id": "S-4705",
      "timestamp": "2026-05-07T22:56:02.000Z",
      "pH": 7.77,
      "turbidity": 5.87,
      "dissolvedOxygen": 8.08,
      "nitrate": 12.21,
      "temperature": 22.8,
      "conductivity": 361,
      "ecoli": 311,
      "qualityScore": 73
    },
    ...
  ]
}
```

---

### 3. Get Analytics
```
GET /api/analytics?location=River Bend - North&days=7
```

**Query Parameters:**
- `location` (required): Location name
- `days` (optional): Number of days for analytics (default: 7)

**Response:**
```json
{
  "location": "River Bend - North",
  "days": 7,
  "sampleCount": 56,
  "metrics": {
    "pH": { "avg": 7.8, "min": 6.5, "max": 9.2 },
    "temperature": { "avg": 28.7, "min": 15.2, "max": 35.1 },
    ...
  },
  "overallQualityScore": 69.26,
  "trend": "improving"
}
```

---

### 4. Get Historical Data
```
GET /api/historical?location=River Bend - North&days=30
```

**Query Parameters:**
- `location` (required): Location name
- `days` (optional): Number of days of history (default: 30)

**Response:**
```json
{
  "location": "River Bend - North",
  "timeseries": [
    {
      "date": "2026-04-08",
      "pH": 7.85,
      "temperature": 24.3,
      "dissolvedOxygen": 8.2,
      "nitrate": 11.5,
      "turbidity": 6.1,
      "conductivity": 355,
      "ecoli": 298,
      "qualityScore": 71,
      "sampleCount": 8
    },
    ...
  ]
}
```

---

## 🛠️ Technology Stack

### Frontend
- **React 18.2.0** - UI framework
- **TypeScript 5.3.0** - Type-safe JavaScript
- **Vite 5.0.0** - Fast build tool
- **Recharts 2.10.3** - Data visualization
- **Lucide React 0.294.0** - Icon library
- **CSS3** - Styling with animations

### Backend
- **Node.js** - JavaScript runtime
- **Native HTTP Module** - No external dependencies

### Development Tools
- **Vite** - Hot Module Replacement (HMR)
- **TypeScript** - Static type checking
- **npm** - Package management

---

## 📊 Dashboard Features

### 1. **Overview Tab**
- Quick stats cards (Quality Score, Trend, Samples, Temperature)
- 7 metric cards with latest readings and ideal ranges
- Current sample information

### 2. **Trends & Analytics Tab**
- 30-day Quality Score area chart
- Key Parameters line chart (pH, Temperature, Dissolved Oxygen)
- E. coli levels bar chart

### 3. **Latest Samples Tab**
- Data table with recent measurements
- Columns: ID, Date, pH, Temperature, Dissolved Oxygen, E. coli, Quality Score
- Quality badges with color coding

### 4. **Location Selector**
- Dropdown to switch between 15 monitoring locations
- Real-time data updates when location changes

---

## 📊 Data

The system generates and manages:
- **3,720 water quality samples** across 30 days
- **15 monitoring locations** worldwide
- **10 water quality parameters**: pH, Turbidity, Dissolved Oxygen, Nitrate, Temperature, Conductivity, E. coli, Ammonia, Phosphate, Hardness
- **3-hour measurement intervals**
- **Quality scoring** based on 7 key parameters with weighted algorithm

---

## 🎨 Color Scheme

- **Background**: Dark (#0f172a)
- **Primary Accent**: Cyan (#00d4ff)
- **Secondary Accent**: Teal (#06b6d4)
- **Good Quality**: Green (#10b981)
- **Fair Quality**: Amber (#f59e0b)
- **Poor Quality**: Red (#ef6461)

---

## ❓ Troubleshooting

### Issue: Port 4000 already in use
```bash
# Kill the process using port 4000
# Windows:
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:4000 | xargs kill -9
```

### Issue: Port 5173 already in use
Change the Vite port in `vite.config.ts`:
```typescript
export default {
  server: {
    port: 3000  // Use different port
  }
}
```

### Issue: API not responding
1. Ensure backend is running on port 4000
2. Check CORS headers are enabled
3. Verify network connectivity

### Issue: npm install fails
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 License

This project is open source and available under the MIT License.

---

## 👨‍💻 Author

**Aqualytics Development Team**
- GitHub: https://github.com/AKSHAY-RAVIKUMAR-7

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📧 Support

For issues and questions, please open an issue on GitHub:
https://github.com/AKSHAY-RAVIKUMAR-7/Aqualytics/issues

---

## 🚀 Quick Start Summary

```bash
# 1. Clone repository
git clone https://github.com/AKSHAY-RAVIKUMAR-7/Aqualytics.git
cd Aqualytics

# 2. Install dependencies
npm install

# 3. Terminal 1 - Start backend
node backend/server.mjs

# 4. Terminal 2 - Start frontend
npm run dev

# 5. Open browser
# Navigate to http://localhost:5173
```

That's it! You're ready to monitor water quality. 💧🌊
