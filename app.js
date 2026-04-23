const demoSalesCsv = `date,sku,product,channel,country,city,units_sold,unit_price,unit_cost
2026-01-05,DRL-100,Power Drill 100,Wholesaler,Malaysia,Kuala Lumpur,45,120,82
2026-01-09,GRD-200,Angle Grinder 200,Dealer,Thailand,Bangkok,28,95,61
2026-01-11,WCH-300,Socket Wrench Set,Retailer,Indonesia,Jakarta,20,70,44
2026-01-14,SAW-410,Circular Saw Pro,Direct,Philippines,Manila,12,150,104
2026-01-18,BAT-220,Lithium Battery Pack,Dealer,Vietnam,Ho Chi Minh City,36,65,39
2026-01-24,DRL-100,Power Drill 100,Retailer,Singapore,Singapore,18,124,82
2026-02-02,DRL-100,Power Drill 100,Dealer,Thailand,Chiang Mai,22,121,82
2026-02-05,GRD-200,Angle Grinder 200,Wholesaler,Malaysia,Johor Bahru,35,93,61
2026-02-10,WCH-300,Socket Wrench Set,Direct,Indonesia,Surabaya,14,72,44
2026-02-13,SAW-410,Circular Saw Pro,Retailer,Philippines,Cebu,10,152,104
2026-02-19,BAT-220,Lithium Battery Pack,Dealer,Vietnam,Hanoi,32,64,39
2026-02-22,CMP-510,Air Compressor Mini,Wholesaler,Malaysia,Penang,11,210,149
2026-03-03,DRL-100,Power Drill 100,Dealer,Vietnam,Da Nang,30,119,82
2026-03-08,GRD-200,Angle Grinder 200,Retailer,Indonesia,Bandung,17,96,61
2026-03-10,WCH-300,Socket Wrench Set,Wholesaler,Thailand,Bangkok,24,69,44
2026-03-14,SAW-410,Circular Saw Pro,Dealer,Malaysia,Kuala Lumpur,15,151,104
2026-03-20,BAT-220,Lithium Battery Pack,Direct,Singapore,Singapore,19,66,39
2026-03-23,CMP-510,Air Compressor Mini,Dealer,Philippines,Davao,13,212,149
2026-03-26,LGT-600,Portable Work Light,Retailer,Thailand,Phuket,9,48,26
2026-03-29,KIT-710,Mechanic Starter Kit,Wholesaler,Indonesia,Jakarta,8,180,121
2026-04-02,DRL-100,Power Drill 100,Wholesaler,Malaysia,Kuala Lumpur,34,122,82
2026-04-06,GRD-200,Angle Grinder 200,Dealer,Thailand,Bangkok,26,97,61
2026-04-09,WCH-300,Socket Wrench Set,Retailer,Indonesia,Jakarta,16,71,44
2026-04-12,SAW-410,Circular Saw Pro,Direct,Philippines,Manila,11,154,104
2026-04-16,BAT-220,Lithium Battery Pack,Dealer,Vietnam,Ho Chi Minh City,29,67,39
2026-04-18,CMP-510,Air Compressor Mini,Retailer,Singapore,Singapore,9,214,149
2026-04-20,LGT-600,Portable Work Light,Dealer,Malaysia,Penang,14,49,26
2026-04-22,KIT-710,Mechanic Starter Kit,Wholesaler,Thailand,Bangkok,7,182,121`;

const demoInventoryCsv = `sku,product,stock_on_hand,reorder_point,lead_time_days
DRL-100,Power Drill 100,58,70,25
GRD-200,Angle Grinder 200,42,35,21
WCH-300,Socket Wrench Set,95,40,14
SAW-410,Circular Saw Pro,21,25,28
BAT-220,Lithium Battery Pack,33,38,18
CMP-510,Air Compressor Mini,17,20,30
LGT-600,Portable Work Light,52,18,12
KIT-710,Mechanic Starter Kit,40,16,20`;

const state = {
  salesRows: [],
  inventoryRows: [],
  charts: {}
};

const salesInput = document.querySelector("#sales-file");
const inventoryInput = document.querySelector("#inventory-file");
const loadDemoBtn = document.querySelector("#load-demo-btn");
const resetBtn = document.querySelector("#reset-btn");
const statusBadge = document.querySelector("#status-badge");
const datasetSource = document.querySelector("#dataset-source");
const salesRowCount = document.querySelector("#sales-row-count");
const inventoryRowCount = document.querySelector("#inventory-row-count");
const lastUpdated = document.querySelector("#last-updated");
const salesFileName = document.querySelector("#sales-file-name");
const inventoryFileName = document.querySelector("#inventory-file-name");

const columnAliases = {
  date: ["date", "sale_date", "order_date"],
  sku: ["sku", "sku_code", "item_sku"],
  product: ["product", "product_name", "item_name"],
  channel: ["channel", "sales_channel", "customer_type"],
  country: ["country"],
  city: ["city", "location_city"],
  units: ["units_sold", "units", "qty", "quantity"],
  unitPrice: ["unit_price", "price", "selling_price"],
  unitCost: ["unit_cost", "cost", "landed_cost"],
  stock: ["stock_on_hand", "stock", "inventory_units"],
  reorderPoint: ["reorder_point", "reorder_level", "min_stock"],
  leadTimeDays: ["lead_time_days", "lead_time", "supplier_lead_days"]
};

salesInput.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const text = await file.text();
  state.salesRows = normalizeSales(parseCsv(text));
  salesFileName.textContent = file.name;
  refreshDashboard();
});

inventoryInput.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const text = await file.text();
  state.inventoryRows = normalizeInventory(parseCsv(text));
  inventoryFileName.textContent = file.name;
  refreshDashboard();
});

loadDemoBtn.addEventListener("click", () => {
  loadDemoData();
});

resetBtn.addEventListener("click", () => {
  salesInput.value = "";
  inventoryInput.value = "";
  loadDemoData(true);
});

window.addEventListener("DOMContentLoaded", () => {
  loadDemoData();
});

function loadDemoData(fromReset = false) {
  state.salesRows = normalizeSales(parseCsv(demoSalesCsv));
  state.inventoryRows = normalizeInventory(parseCsv(demoInventoryCsv));
  salesFileName.textContent = "Using built-in demo sales data";
  inventoryFileName.textContent = "Using built-in demo inventory data";
  refreshDashboard(true, fromReset);
}

function parseCsv(text) {
  const rows = [];
  let current = "";
  let row = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      row.push(current);
      current = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        i += 1;
      }
      row.push(current);
      if (row.some((cell) => cell.trim() !== "")) {
        rows.push(row);
      }
      current = "";
      row = [];
    } else {
      current += char;
    }
  }

  if (current.length > 0 || row.length > 0) {
    row.push(current);
    if (row.some((cell) => cell.trim() !== "")) {
      rows.push(row);
    }
  }

  if (!rows.length) return [];

  const headers = rows[0].map((header) => header.trim());
  return rows.slice(1).map((cells) => {
    const record = {};
    headers.forEach((header, index) => {
      record[header] = (cells[index] || "").trim();
    });
    return record;
  });
}

function matchColumn(record, aliases) {
  const keys = Object.keys(record);
  const lowerKeyMap = new Map(keys.map((key) => [key.toLowerCase(), key]));

  for (const alias of aliases) {
    const match = lowerKeyMap.get(alias.toLowerCase());
    if (match) return record[match];
  }

  return "";
}

function normalizeSales(records) {
  return records
    .map((record) => ({
      date: new Date(matchColumn(record, columnAliases.date)),
      sku: matchColumn(record, columnAliases.sku),
      product: matchColumn(record, columnAliases.product),
      channel: matchColumn(record, columnAliases.channel) || "Unknown",
      country: matchColumn(record, columnAliases.country) || "Unknown",
      city: matchColumn(record, columnAliases.city) || "Unknown",
      units: Number(matchColumn(record, columnAliases.units)) || 0,
      unitPrice: Number(matchColumn(record, columnAliases.unitPrice)) || 0,
      unitCost: Number(matchColumn(record, columnAliases.unitCost)) || 0
    }))
    .filter((row) => row.sku && !Number.isNaN(row.date.getTime()));
}

function normalizeInventory(records) {
  return records
    .map((record) => ({
      sku: matchColumn(record, columnAliases.sku),
      product: matchColumn(record, columnAliases.product),
      stockOnHand: Number(matchColumn(record, columnAliases.stock)) || 0,
      reorderPoint: Number(matchColumn(record, columnAliases.reorderPoint)) || 0,
      leadTimeDays: Number(matchColumn(record, columnAliases.leadTimeDays)) || 0
    }))
    .filter((row) => row.sku);
}

function refreshDashboard(usedDemo = false, fromReset = false) {
  if (!state.salesRows.length || !state.inventoryRows.length) {
    const missing = [
      !state.salesRows.length ? "sales.csv" : null,
      !state.inventoryRows.length ? "inventory.csv" : null
    ]
      .filter(Boolean)
      .join(" and ");
    statusBadge.textContent = `Waiting for ${missing}`;
    statusBadge.className = "status-badge warning";
    return;
  }

  const metrics = buildMetrics(state.salesRows, state.inventoryRows);
  renderKpis(metrics);
  renderAlerts(metrics.alerts);
  renderForecasts(metrics.forecasts);
  renderSlowMoving(metrics.slowMoving);
  renderCharts(metrics);
  renderSummary(usedDemo);

  statusBadge.textContent = fromReset
    ? "Dashboard reset to the demo dataset"
    : usedDemo
      ? "Demo data loaded successfully"
      : "Dashboard refreshed from your uploaded files";
  statusBadge.className = "status-badge ready";
}

function buildMetrics(salesRows, inventoryRows) {
  const inventoryBySku = new Map(inventoryRows.map((item) => [item.sku, item]));
  const skuStats = new Map();
  let revenue = 0;
  let cost = 0;
  let unitsSold = 0;

  for (const sale of salesRows) {
    const lineRevenue = sale.units * sale.unitPrice;
    const lineCost = sale.units * sale.unitCost;
    revenue += lineRevenue;
    cost += lineCost;
    unitsSold += sale.units;

    if (!skuStats.has(sale.sku)) {
      skuStats.set(sale.sku, {
        sku: sale.sku,
        product: sale.product,
        revenue: 0,
        units: 0,
        marginAmount: 0,
        lastSaleDate: sale.date,
        monthlyUnits: {},
        channelSales: {},
        locationKey: ""
      });
    }

    const stats = skuStats.get(sale.sku);
    const monthKey = `${sale.date.getFullYear()}-${String(
      sale.date.getMonth() + 1
    ).padStart(2, "0")}`;

    stats.revenue += lineRevenue;
    stats.units += sale.units;
    stats.marginAmount += lineRevenue - lineCost;
    stats.lastSaleDate =
      sale.date > stats.lastSaleDate ? sale.date : stats.lastSaleDate;
    stats.monthlyUnits[monthKey] = (stats.monthlyUnits[monthKey] || 0) + sale.units;
  }

  const channelTotals = aggregateTotals(salesRows, (sale) => sale.channel, (sale) => sale.units * sale.unitPrice);
  const locationTotals = aggregateTotals(
    salesRows,
    (sale) => `${sale.country} / ${sale.city}`,
    (sale) => sale.units * sale.unitPrice
  );

  const forecasts = [];
  const alerts = [];
  const slowMoving = [];

  inventoryRows.forEach((item) => {
    const stats = skuStats.get(item.sku) || {
      sku: item.sku,
      product: item.product,
      revenue: 0,
      units: 0,
      marginAmount: 0,
      lastSaleDate: null,
      monthlyUnits: {}
    };

    const forecastUnits = forecastNextMonth(stats.monthlyUnits);
    const daysSinceLastSale = stats.lastSaleDate
      ? Math.floor((Date.now() - stats.lastSaleDate.getTime()) / (1000 * 60 * 60 * 24))
      : "No sales";
    const avgPrice = stats.units ? stats.revenue / stats.units : 0;
    const avgMarginPct = stats.revenue
      ? (stats.marginAmount / stats.revenue) * 100
      : 0;
    const recommendation = getRecommendation({
      stockOnHand: item.stockOnHand,
      reorderPoint: item.reorderPoint,
      forecastUnits,
      avgMarginPct,
      unitsSold: stats.units,
      daysSinceLastSale
    });

    forecasts.push({
      sku: item.sku,
      product: item.product,
      forecastUnits,
      revenuePotential: forecastUnits * avgPrice,
      recommendation
    });

    const reorderQty = Math.max(
      item.reorderPoint + forecastUnits - item.stockOnHand,
      0
    );

    if (item.stockOnHand <= item.reorderPoint || item.stockOnHand < forecastUnits) {
      alerts.push({
        sku: item.sku,
        product: item.product,
        stockOnHand: item.stockOnHand,
        reorderPoint: item.reorderPoint,
        reorderQty,
        leadTimeDays: item.leadTimeDays,
        recommendation
      });
    }

    const isSlowMoving =
      (typeof daysSinceLastSale === "number" && daysSinceLastSale >= 30) ||
      (stats.units > 0 && forecastUnits <= Math.max(4, Math.round(stats.units / 12))) ||
      (!stats.units && item.stockOnHand > 0);

    if (isSlowMoving) {
      slowMoving.push({
        sku: item.sku,
        product: item.product,
        stockOnHand: item.stockOnHand,
        daysSinceLastSale,
        forecastUnits,
        recommendation
      });
    }
  });

  const lowStockItems = alerts.length;
  const marginPct = revenue ? ((revenue - cost) / revenue) * 100 : 0;

  return {
    revenue,
    unitsSold,
    marginPct,
    lowStockItems,
    topSkus: [...skuStats.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6),
    channelTotals,
    locationTotals: locationTotals.slice(0, 8),
    alerts: alerts.sort((a, b) => b.reorderQty - a.reorderQty),
    forecasts: forecasts.sort((a, b) => b.forecastUnits - a.forecastUnits).slice(0, 6),
    slowMoving: slowMoving.sort((a, b) => {
      const aValue = typeof a.daysSinceLastSale === "number" ? a.daysSinceLastSale : 999;
      const bValue = typeof b.daysSinceLastSale === "number" ? b.daysSinceLastSale : 999;
      return bValue - aValue;
    })
  };
}

function aggregateTotals(rows, keyGetter, valueGetter) {
  const totals = new Map();

  rows.forEach((row) => {
    const key = keyGetter(row);
    const current = totals.get(key) || 0;
    totals.set(key, current + valueGetter(row));
  });

  return [...totals.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

function forecastNextMonth(monthlyUnits) {
  const months = Object.keys(monthlyUnits).sort();
  const recent = months.slice(-3).map((month) => monthlyUnits[month]);

  if (!recent.length) return 0;
  if (recent.length === 1) return Math.round(recent[0]);
  if (recent.length === 2) return Math.round((recent[0] + recent[1]) / 2);

  return Math.round(recent[2] * 0.5 + recent[1] * 0.3 + recent[0] * 0.2);
}

function getRecommendation({
  stockOnHand,
  reorderPoint,
  forecastUnits,
  avgMarginPct,
  unitsSold,
  daysSinceLastSale
}) {
  if (stockOnHand <= reorderPoint || stockOnHand < forecastUnits) {
    return "Restock now";
  }

  if ((typeof daysSinceLastSale === "number" && daysSinceLastSale > 45) || (unitsSold > 0 && forecastUnits <= 4 && stockOnHand > reorderPoint * 1.4)) {
    return avgMarginPct > 28 ? "Discount carefully" : "Bundle product";
  }

  if (forecastUnits >= 20 && avgMarginPct >= 25) {
    return "Push to dealers";
  }

  if (stockOnHand > reorderPoint * 1.8 && forecastUnits < 8) {
    return "Bundle product";
  }

  return "Hold inventory";
}

function renderKpis(metrics) {
  document.querySelector("#revenue-kpi").textContent = formatCurrency(metrics.revenue);
  document.querySelector("#units-kpi").textContent = formatNumber(metrics.unitsSold);
  document.querySelector("#margin-kpi").textContent = `${metrics.marginPct.toFixed(1)}%`;
  document.querySelector("#stock-kpi").textContent = formatNumber(metrics.lowStockItems);

  document.querySelector("#revenue-note").textContent = "Across all uploaded countries, cities, and channels";
  document.querySelector("#units-note").textContent = "Combined volume from wholesalers, dealers, retailers, and direct";
  document.querySelector("#margin-note").textContent = "Calculated from uploaded selling price and unit cost";
  document.querySelector("#stock-note").textContent = "Products below reorder point or below forecast coverage";
}

function renderSummary(usedDemo) {
  datasetSource.textContent = usedDemo ? "Demo data" : "Uploaded CSV files";
  salesRowCount.textContent = formatNumber(state.salesRows.length);
  inventoryRowCount.textContent = formatNumber(state.inventoryRows.length);
  lastUpdated.textContent = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date());
}

function renderAlerts(alerts) {
  const container = document.querySelector("#alerts-list");

  if (!alerts.length) {
    container.className = "alert-list empty-state";
    container.textContent = "No urgent stock alerts. Inventory is in a healthy range.";
    return;
  }

  container.className = "alert-list";
  container.innerHTML = alerts
    .map(
      (alert) => `
        <article class="alert-item">
          <div class="alert-top">
            <div>
              <strong>${alert.sku}</strong>
              <p class="alert-copy">${alert.product}</p>
            </div>
            <span class="pill warn">${alert.recommendation}</span>
          </div>
          <p class="alert-copy">
            Stock ${alert.stockOnHand} | Reorder point ${alert.reorderPoint} |
            Reorder ${alert.reorderQty}
          </p>
          <p class="alert-copy">Lead time ${alert.leadTimeDays} days</p>
        </article>
      `
    )
    .join("");
}

function renderForecasts(forecasts) {
  const container = document.querySelector("#forecast-list");

  if (!forecasts.length) {
    container.className = "forecast-list empty-state";
    container.textContent = "No forecast available yet. Upload sales and inventory data.";
    return;
  }

  container.className = "forecast-list";
  container.innerHTML = forecasts
    .map(
      (item) => `
        <article class="forecast-item">
          <div class="forecast-top">
            <div>
              <strong>${item.sku}</strong>
              <p class="forecast-subcopy">${item.product}</p>
            </div>
            <span class="pill primary">${item.forecastUnits} units</span>
          </div>
          <p class="forecast-subcopy">${formatCurrency(item.revenuePotential)} projected revenue</p>
          <p class="forecast-subcopy">${item.recommendation}</p>
        </article>
      `
    )
    .join("");
}

function renderSlowMoving(rows) {
  const tbody = document.querySelector("#slow-moving-body");

  if (!rows.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="table-empty">No slow-moving inventory identified.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = rows
    .map(
      (row) => `
        <tr>
          <td>${row.sku}</td>
          <td>${row.product}</td>
          <td>${formatNumber(row.stockOnHand)}</td>
          <td>${row.daysSinceLastSale}</td>
          <td>${formatNumber(row.forecastUnits)}</td>
          <td>${renderRecommendation(row.recommendation)}</td>
        </tr>
      `
    )
    .join("");
}

function renderRecommendation(label) {
  const classNameMap = {
    "Restock now": "restock",
    "Discount carefully": "discount",
    "Push to dealers": "push",
    "Bundle product": "bundle",
    "Hold inventory": "hold"
  };

  return `<span class="recommendation ${classNameMap[label] || "hold"}">${label}</span>`;
}

function renderCharts(metrics) {
  if (typeof Chart === "undefined") {
    statusBadge.textContent =
      "Data loaded, but charts require an internet connection for Chart.js CDN";
    statusBadge.className = "status-badge warning";
    return;
  }

  createOrUpdateChart("topSkus", document.querySelector("#top-skus-chart"), {
    type: "bar",
    data: {
      labels: metrics.topSkus.map((item) => item.sku),
      datasets: [
        {
          label: "Revenue",
          data: metrics.topSkus.map((item) => item.revenue),
          backgroundColor: "#0f766e",
          borderRadius: 10
        }
      ]
    },
    options: baseChartOptions({
      indexAxis: "y",
      plugins: {
        legend: { display: false }
      }
    })
  });

  createOrUpdateChart("channel", document.querySelector("#channel-chart"), {
    type: "doughnut",
    data: {
      labels: metrics.channelTotals.map((item) => item.label),
      datasets: [
        {
          data: metrics.channelTotals.map((item) => item.value),
          backgroundColor: ["#0f766e", "#14b8a6", "#ea580c", "#1d4ed8", "#7c3aed"],
          borderWidth: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            usePointStyle: true,
            padding: 16,
            font: { family: "Manrope" }
          }
        }
      }
    }
  });

  createOrUpdateChart("location", document.querySelector("#location-chart"), {
    type: "bar",
    data: {
      labels: metrics.locationTotals.map((item) => shortenLocationLabel(item.label)),
      datasets: [
        {
          label: "Revenue",
          data: metrics.locationTotals.map((item) => item.value),
          backgroundColor: "#ea580c",
          borderRadius: 10
        }
      ]
    },
    options: baseChartOptions({
      scales: {
        x: {
          grid: {
            color: "rgba(15, 23, 42, 0.06)"
          },
          ticks: {
            font: { family: "Manrope", size: 11 },
            maxRotation: 0,
            minRotation: 0,
            callback(value) {
              const label = this.getLabelForValue(value);
              return wrapAxisLabel(label, 14);
            }
          }
        },
        y: {
          grid: {
            display: false
          },
          ticks: {
            font: { family: "Manrope" }
          }
        }
      },
      plugins: {
        legend: { display: false }
      }
    })
  });
}

function baseChartOptions(extraOptions = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        grid: {
          color: "rgba(15, 23, 42, 0.06)"
        },
        ticks: {
          font: { family: "Manrope" }
        }
      },
      y: {
        grid: {
          display: false
        },
        ticks: {
          font: { family: "Manrope" }
        }
      }
    },
    plugins: {
      tooltip: {
        callbacks: {
          label(context) {
            const value = context.raw;
            return `${context.dataset.label || ""}: ${formatCurrency(value)}`;
          }
        }
      }
    },
    ...extraOptions
  };
}

function createOrUpdateChart(key, canvas, config) {
  if (state.charts[key]) {
    state.charts[key].destroy();
  }
  state.charts[key] = new Chart(canvas, config);
}

function shortenLocationLabel(label) {
  const [country, city] = label.split(" / ");
  if (!country || !city) return label;
  return `${city}, ${country}`;
}

function wrapAxisLabel(label, maxLength) {
  if (label.length <= maxLength) return label;
  const words = label.split(" ");
  const lines = [];
  let current = "";

  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLength && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  });

  if (current) lines.push(current);
  return lines;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value || 0);
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value || 0);
}
