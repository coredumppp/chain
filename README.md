# Options Chain AI

A modern, professional options chain analysis platform built with Next.js and Cloudflare Workers. Features real-time data scraping from Yahoo Finance, advanced analytics, and a clean, intuitive interface.

## 🚀 Features

- **Real-time Options Data**: Live scraping from Yahoo Finance
- **Advanced Analytics**: Greeks calculation, risk metrics, and market sentiment
- **Professional Interface**: Clean, modern UI built with shadcn/ui
- **Interactive Visualizations**: Charts and graphs for data analysis
- **Responsive Design**: Works perfectly on desktop and mobile
- **Fast Performance**: Serverless architecture with Cloudflare Workers

## 🏗️ Architecture

- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Backend**: Cloudflare Workers with Hono framework
- **Data Source**: Yahoo Finance API and web scraping
- **Styling**: shadcn/ui components with professional design
- **Deployment**: Vercel (frontend) + Cloudflare Workers (backend)

## 🛠️ Tech Stack

### Frontend

- Next.js 14
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion
- Recharts

### Backend

- Cloudflare Workers
- Hono framework
- Yahoo Finance API integration

## 📦 Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- Cloudflare account (for deployment)

### Local Development

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd chain
   ```

2. **Install frontend dependencies**

   ```bash
   cd frontend
   npm install
   ```

3. **Install backend dependencies**

   ```bash
   cd ../worker
   npm install
   ```

4. **Start the development servers**

   **Terminal 1 (Backend):**

   ```bash
   cd worker
   npm run dev
   ```

   **Terminal 2 (Frontend):**

   ```bash
   cd frontend
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:8787

## 🎯 Usage

1. **Search for a stock symbol** (e.g., AAPL, MSFT, TSLA)
2. **View options chain data** with real-time pricing
3. **Analyze Greeks** (Delta, Gamma, Theta, Vega, Rho)
4. **Review risk metrics** and market sentiment
5. **Explore interactive charts** and visualizations

## 📁 Project Structure

```
chain/
├── frontend/                 # Next.js frontend
│   ├── app/                 # App router pages
│   ├── components/          # React components
│   │   ├── ui/             # shadcn/ui components
│   │   ├── AnalysisDashboard.tsx
│   │   ├── OptionsChainView.tsx
│   │   ├── RiskMetrics.tsx
│   │   └── GreeksAnalysis.tsx
│   ├── lib/                # Utility functions
│   └── package.json
├── worker/                  # Cloudflare Worker backend
│   ├── index.js            # Main worker code
│   ├── package.json
│   └── wrangler.toml       # Cloudflare configuration
└── README.md
```

## 🚀 Deployment

### Frontend (Vercel)

1. Connect your GitHub repository to Vercel
2. Set build command: `cd frontend && npm run build`
3. Set output directory: `frontend/.next`
4. Deploy automatically on push

### Backend (Cloudflare Workers)

1. Install Wrangler CLI: `npm install -g wrangler`
2. Login to Cloudflare: `wrangler login`
3. Deploy: `cd worker && wrangler deploy`

## 🔧 Configuration

### Environment Variables

- No environment variables required for basic functionality
- Yahoo Finance API is used without authentication

### Customization

- Modify `worker/index.js` for backend logic
- Update `frontend/app/page.tsx` for UI changes
- Customize styling in `frontend/app/globals.css`

## 📊 Features in Detail

### Options Chain Analysis

- Real-time options data from Yahoo Finance
- Call and put options with strike prices
- Volume, open interest, and pricing data
- Moneyness analysis (ITM, ATM, OTM)

### Greeks Calculation

- **Delta**: Price sensitivity to underlying asset
- **Gamma**: Rate of change of delta
- **Theta**: Time decay
- **Vega**: Volatility sensitivity
- **Rho**: Interest rate sensitivity

### Risk Metrics

- Put/Call ratio analysis
- Maximum pain calculation
- Support and resistance levels
- Market sentiment indicators

### Interactive Visualizations

- Volume distribution charts
- Greeks analysis graphs
- Risk metrics dashboards
- Real-time data updates

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ for options traders and financial analysts**
