# 📊 SheetLens — Client-Side Spreadsheet Analytics & Data Health Workspace

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Privacy First](https://img.shields.io/badge/Privacy-100%25%20Client--Side-10B981)](https://github.com/)

**SheetLens** is a 100% client-side spreadsheet analytics, automated data quality inspector, and business intelligence visualization platform. It allows users to parse, inspect, clean, transform, and visualize `.csv`, `.xlsx`, and `.xls` files directly inside their browser with total data privacy.

---

## ✨ Features

- 📁 **Instant Multi-Format File Parsing**: Drag-and-drop `.csv`, `.xlsx`, or `.xls` spreadsheets with in-memory parsing.
- 🛡️ **Automated Data Quality & Health Score**: Calculates 0–100% Health Ratings, identifies null values, and detects duplicate records.
- 🪄 **1-Click Data Cleaning**: Deduplicate rows, fill missing cells with `N/A`, and trim text whitespace automatically.
- 📈 **Interactive BI Analytics & Charts**: Group X/Y columns with 12 aggregation methods (SUM, AVG, COUNT, MAX, MIN, PERCENTAGE, raw NONE) and render Bar, Line, Pie, or Area charts.
- 🧮 **Formula & Calculated Column Builder**: Create derived fields (UPPERCASE/lowercase strings, tax scalar multipliers, ID prefixes) and manage columns.
- 💾 **Multi-Format Export Engine**: Export clean data as Excel (`.xlsx`), CSV (`.csv`), JSON (`.json`), or production SQL (`.sql`) scripts.
- 🔒 **100% In-Browser Privacy**: Zero server uploads—all data processing runs locally in browser memory.
- 📱 **Fully Mobile Responsive**: Includes 1-tap mobile bottom navigation, dark mode support, and touch-friendly controls.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite
- **Styling & UI**: Tailwind CSS, Radix UI Primitives, Lucide Icons, Sonner Toasts
- **Data Parsing & Utilities**: PapaParse (CSV), SheetJS `xlsx` (Excel)
- **Data Visualization**: Recharts SVG Engine
- **Quality & Linting**: Oxlint

---

## 🚀 Quick Start & Installation Guide

Follow these simple steps to install and run **SheetLens** on your local machine:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18.0 or higher) and `npm` installed.

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/SheetLens.git
cd SheetLens
```

### 2. Navigate to the Frontend Directory
```bash
cd frontend
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
```
Open your web browser and navigate to `http://localhost:5173`.

---

## 📜 Available Scripts

Inside the `frontend` folder, you can run:

- `npm run dev`: Starts local Vite development server with Hot Module Replacement (HMR).
- `npm run build`: Bundles optimized production assets into `dist/`.
- `npm run preview`: Locally previews the production build.
- `npm run lint`: Runs Oxlint code quality checks across all files.

---

## 📖 How to Use SheetLens

1. **Upload Spreadsheet**: Go to **Data Explorer** and drag & drop any `.csv` or `.xlsx` spreadsheet.
2. **Inspect Quality**: Check **Data Quality** to view your Health Score (0-100%) and run 1-click cleaning.
3. **Build Visualizations**: Open **Analysis Dashboard** to select X/Y columns and generate interactive charts.
4. **Transform Columns**: Use **Formulas & Math** to create custom calculated fields.
5. **Export Clean Data**: Click **Export Clean Data** in the header to download Excel, CSV, JSON, or SQL files.

---

## 📂 Project Structure

```
SheetLens/
├── frontend/
│   ├── src/
│   │   ├── components/     # UI Components (Header, Sidebar, DocumentationModal)
│   │   ├── context/        # DataContext.jsx global state hub
│   │   ├── pages/          # Home, UploadExplorer, DataQuality, DataAnalysis, Formulas
│   │   └── utils/          # dataParser.js & exporter.js business logic
│   └── package.json
├── about.md                # Technical learning guide
├── project explain .md     # Deep-dive architecture & Interview Q&A guide
└── README.md               # Main repository documentation
```

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.
