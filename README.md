# FinBoard - Customizable Finance Dashboard

A real-time finance monitoring dashboard where users can build custom widgets with drag-and-drop functionality, connect to financial APIs, and persist their configurations.

![FinBoard Dashboard](https://via.placeholder.com/1200x600/0a0a0a/3b82f6?text=FinBoard+Dashboard)

## ✨ Features

### Widget Management System
- **Add Widgets**: Create finance data widgets (Stock Table, Finance Cards, Charts)
- **Remove Widgets**: Easy deletion with confirmation
- **Drag & Drop**: Rearrange widget positions on the dashboard
- **Widget Configuration**: Customize each widget's settings

### Widget Types
- **Stock Table**: Paginated list with search, filters, and sorting
- **Finance Cards**: Watchlist, Market Gainers/Losers, Performance data
- **Stock Charts**: Candlestick and Line charts with multiple time intervals

### API Integration
- Real-time stock data from Finnhub API
- Intelligent caching to optimize API calls
- Automatic data refresh with configurable intervals
- Error handling with retry functionality

### Data Persistence
- All configurations saved to localStorage
- Complete dashboard restoration on page refresh
- Export/Import dashboard configurations as JSON

### UI/UX
- Dark/Light theme support
- Fully responsive design
- Beautiful glassmorphism styling
- Smooth animations and transitions

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Finnhub API key (free tier available)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd grow-assign
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Key**
   
   Create a `.env.local` file in the root directory:
   ```
   NEXT_PUBLIC_FINNHUB_API_KEY=your_finnhub_api_key_here
   ```
   
   Get your free API key from [Finnhub.io](https://finnhub.io/register)

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout with theme
│   ├── page.tsx            # Main dashboard page
│   └── globals.css         # Global styles
├── components/
│   ├── dashboard/          # Dashboard components
│   │   ├── DashboardGrid   # Main grid with drag-drop
│   │   ├── WidgetContainer # Widget wrapper
│   │   └── AddWidgetModal  # Widget creation modal
│   ├── widgets/            # Widget implementations
│   │   ├── StockTable/     # Stock table widget
│   │   ├── FinanceCard/    # Finance card variants
│   │   └── StockChart/     # Chart widget
│   ├── ui/                 # Reusable UI components
│   └── layout/             # Layout components
├── hooks/                  # Custom React hooks
├── store/                  # Zustand state stores
├── services/               # API services
├── types/                  # TypeScript definitions
└── utils/                  # Utility functions
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: SWR
- **Drag & Drop**: react-grid-layout
- **Charts**: lightweight-charts (TradingView)
- **HTTP Client**: Axios

## 📊 API Integration

### Finnhub API
The app uses [Finnhub](https://finnhub.io/) for stock data:
- **Free tier**: 60 API calls/minute
- **Endpoints used**:
  - `/quote` - Real-time stock quotes
  - `/stock/candle` - Historical OHLC data
  - `/search` - Symbol search

### Caching Strategy
- In-memory cache with 30-second TTL
- SWR for automatic revalidation
- Request deduplication

## 🎨 Customization

### Adding New Widget Types
1. Create component in `src/components/widgets/`
2. Add type to `WidgetType` in `src/types/widget.ts`
3. Update `renderWidget` in `DashboardGrid.tsx`
4. Add configuration in `AddWidgetModal.tsx`

### Theming
Modify CSS variables in `globals.css`:
```css
.dark {
  --background: #030712;
  --foreground: #f9fafb;
}

.light {
  --background: #ffffff;
  --foreground: #030712;
}
```

## 📦 Deployment

### Vercel (Recommended)
```bash
npm run build
vercel deploy
```

### Manual Build
```bash
npm run build
npm start
```

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_FINNHUB_API_KEY` | Finnhub API key | Yes |

## 📝 License

This project was created as part of the Groww Web Intern assignment.

## 🙏 Acknowledgments

- [Finnhub](https://finnhub.io/) for the financial data API
- [TradingView](https://www.tradingview.com/) for lightweight-charts
- [react-grid-layout](https://github.com/react-grid-layout/react-grid-layout) for the drag-drop grid
