# ChannelCompass

ChannelCompass is a beginner-friendly portfolio project that shows how a business can monitor imported tools moving from China into Asian markets and out through wholesalers, dealers, retailers, and direct customers. It turns raw CSV data into clear KPIs, charts, alerts, forecasting, and simple inventory actions.

## Business Problem

Companies that import tools often face a channel visibility problem:

- Sales happen across multiple partner layers like wholesalers, dealers, retailers, and direct buyers.
- Inventory risk grows when fast-moving SKUs go out of stock or slow-moving SKUs pile up.
- Managers need a simple way to see margin, channel performance, regional demand, and restocking priorities.

ChannelCompass solves that by providing a lightweight dashboard that reads two CSV files:

- `sales.csv`
- `inventory.csv`

## Features

- Upload `sales.csv` and `inventory.csv`
- KPI cards for revenue, units sold, gross margin, and low-stock items
- Charts for top SKUs, sales by channel, and sales by country/city
- Slow-moving SKU table
- Low-stock and reorder alerts
- Simple next-month demand forecast per SKU
- Pricing and action recommendations:
  - `Restock now`
  - `Discount carefully`
  - `Push to dealers`
  - `Bundle product`
  - `Hold inventory`
- Clean responsive UI
- Demo data loader for easy testing

## Tech Stack

This project intentionally uses an easy stack for beginners:

- HTML
- CSS
- Vanilla JavaScript
- [Chart.js](https://www.chartjs.org/) via CDN for charts

Why this stack is a good choice:

- No framework knowledge required
- No complex build setup
- Easy to understand file by file
- Good for learning DOM manipulation, CSV parsing, and dashboard logic

## Folder Structure

```text
ChannelCompass/
├── index.html         # Main dashboard layout
├── styles.css         # UI styling and responsive design
├── app.js             # CSV parsing, analytics, charts, alerts, forecasting
├── README.md          # Project explanation and setup guide
└── data/
    ├── sales.csv      # Sample sales dataset
    └── inventory.csv  # Sample inventory dataset
```

## Expected CSV Columns

### `sales.csv`

Recommended columns:

- `date`
- `sku`
- `product`
- `channel`
- `country`
- `city`
- `units_sold`
- `unit_price`
- `unit_cost`

### `inventory.csv`

Recommended columns:

- `sku`
- `product`
- `stock_on_hand`
- `reorder_point`
- `lead_time_days`

The app also supports a few common header variations like `qty`, `price`, `cost`, and `stock`.

## How to Run Locally

Because this is a simple static project, you have two easy options:

### Option 1: Open directly

Open `index.html` in your browser.

### Option 2: Run a local server

If you have Python installed:

```bash
cd /Applications/b2b2c
python3 -m http.server 8000
```

Then open:

```text
http://127.0.0.1:8000
```

## Beginner Testing Checklist

1. Open the app in your browser.
2. Confirm the page loads with demo data already visible.
3. Check that KPI cards show numbers instead of zeros.
4. Scroll down and confirm the three charts are visible.
5. Click `Load demo data` and make sure the status badge updates.
6. Upload `data/sales.csv`.
7. Upload `data/inventory.csv`.
8. Confirm the file names appear in the upload cards.
9. Check that the summary strip updates row counts and refresh time.
10. Review the alert cards, forecast cards, and slow-moving table.

## How to Use

1. Open the dashboard.
2. Click `Load demo data` to see a working example quickly.
3. Upload your own `sales.csv`.
4. Upload your own `inventory.csv`.
5. Review the KPIs, charts, alerts, forecasts, and recommendations.

## Forecasting Logic

The next-month forecast uses a simple weighted average of the most recent months of unit sales:

- Most recent month gets the highest weight
- Older months get smaller weights

This is intentionally simple so the logic is easy to explain in interviews and beginner portfolio walkthroughs.

## Recommendation Logic

Recommendations are rule-based:

- Low stock or demand higher than stock -> `Restock now`
- High stock with weak movement -> `Discount carefully` or `Bundle product`
- Strong demand with healthy margin -> `Push to dealers`
- Balanced inventory -> `Hold inventory`

## Portfolio Talking Points

This project is strong for a beginner portfolio because it demonstrates:

- Working with business data
- File upload handling
- Data transformation in JavaScript
- KPI and chart design
- Inventory decision support
- Clear communication of business insights in UI

## Future Improvements

- Export dashboard summaries to PDF
- Add filters by date, country, and channel
- Save uploaded files in browser local storage
- Add more advanced forecasting models
- Connect to a real backend or database
