# BugBuster - Enterprise Defect Tracking System

A modern, responsive, client-side web application inspired by Jira and professional software testing (QA) defect lifecycles. Built with vanilla HTML5, CSS3, and JavaScript, it persists all states dynamically in HTML5 Local Storage. This project is optimized for showcases on software engineering or software testing internship portfolios.

## 🚀 Key Features

1. **Enterprise-Grade Dashboard**:
   - Multi-metric KPI cards displaying defect stats (Total, Open, In Progress, Resolved, and Critical defects).
   - Component Health distributions using customized CSS bar scales.
   - Dynamic SVG resolution progress ring indicator.
   - Recent defects widget and global audit trail timeline tracking.

2. **Onboarding Portal & Role Personas**:
   - Access landing portal page with selector options.
   - Dynamic Role Switcher (QA Lead, Senior Developer, QA Engineer) allowing reviewers to experience the interface through different user roles. Changing personas swaps defaults (creator, default assignee, action labels) and updates workspace states.

3. **Defect backlog Board (`bugs.html`)**:
   - Highly responsive tabular backlog grid displaying crucial bug metadata.
   - Column-header sorting (Bug ID, Title, Status, Priority, Assignee, Date) with graphical ASC/DESC chevron indicators.
   - Robust search inputs and multi-faceted dropdown filters (by Priority, Status, Assignee, Module).
   - Custom overlay forms for defect creation and modifications.

4. **Jira-Style Issue Detail Drawer**:
   - A modern sliding detail panel drawer showing detailed description fields, assigned stakeholders, component modules, and dates.
   - Status Workflow selectors (Open ➔ In Progress ➔ Testing ➔ Resolved ➔ Closed) allowing users to transition bugs. Every transition auto-saves timestamped entries in the history trail.
   - Fully interactive comments feed allowing notes additions.

5. **Analytical Visualization Dashboard (`analytics.html`)**:
   - Renders 4 separate charts powered by Chart.js CDN (Backlog Status Breakdown, Severity Distributions, Component Density, and Defect Lifecycle Trend).
   - Color styles, grid lines, and labels adjust dynamically between light/dark themes.
   - Auto-computed metrics like average resolution speed and backlog density.

6. **Advanced Capabilities**:
   - Custom Toast notification alerts for successes, warnings, errors, and infos.
   - Single-click CSV export utility generating reports from current search states.
   - Integrated keyboard shortcut manager (press `?` to view help overlay).
   - Dynamic URL parameter routing (e.g. loading `bugs.html?id=BUG-1002` immediately triggers detail drawer; `bugs.html?action=create` opens form).

---

## 🛠️ Tech Stack & Design System

- **Frontend**: Semantic HTML5, Vanilla JavaScript (ES6 Modules/Objects)
- **Styling**: Vanilla CSS3 Custom Variables, responsive Flexbox/Grid layout frameworks, Glassmorphism card structures
- **Typography**: `Outfit` (headings) & `Inter` (body) loaded from Google Fonts
- **Visuals & Charts**: Chart.js (CDN-delivered), Font Awesome Icons (CDN-delivered), Custom inline SVG components
- **Persistence**: HTML5 Web Storage API (`localStorage` & `sessionStorage`)
- **Compatibility**: Responsive support for Desktop, Tablet, and Mobile viewport sizes.

---

## 📂 Project Structure

```text
bug-tracker/
├── index.html          # Onboarding / Role Selector Entrance Portal
├── dashboard.html      # Central Dashboard (Analytics summaries, activity feeds, widgets)
├── bugs.html           # Backlog Board (Table view, detail drawer, overlays)
├── analytics.html      # Metrics Page (ChartJS distributions, resolution rates)
├── README.md           # Documentation (Current file)
│
├── css/
│   └── style.css       # Unified design style rules, theme definitions, responsiveness
│
└── js/
    ├── storage.js      # Data Layer (localStorage wrapper, seed initial mock bugs)
    ├── app.js          # Global controller (Theme sync, role switches, toasts, shortcuts)
    ├── bugs.js         # Bugs list controller (Filters, sorting, drawer, CRUD, CSV export)
    └── analytics.js    # Chart setup (KPI calculators, theme styling adapters)
```

---

## ⌨️ Global Keyboard Shortcuts

Press **`?`** anywhere inside the application to display the shortcuts legend overlay:

| Key | Action | Location |
| :---: | :--- | :--- |
| **`C`** | Open "Create Defect" modal | Anywhere (redirects to Board) |
| **`/`** | Focus global search input | Dashboard or Backlog Board |
| **`D`** | Navigate to Dashboard page | Anywhere |
| **`B`** | Navigate to Backlog Board page | Anywhere |
| **`A`** | Navigate to Analytics reports page | Anywhere |
| **`ESC`** | Close active overlay forms or detail drawer | Anywhere |

---

## ⚙️ Local Setup Instructions

1. Clone or download the repository directory to your local device.
2. The project has zero external dependencies and does not require any local installation scripts (`npm install`).
3. Launch the project locally:
   - **Method A**: Double-click `index.html` to open it directly in any modern browser.
   - **Method B (Recommended)**: Use a lightweight local server (such as VS Code's "Live Server" extension, or run `npx serve` in the project root directory) to host and load files.
4. On first load, the local storage manager will automatically seed the environment with 5 mock defects, comments, and audit histories, ensuring the dashboard charts are populated instantly for review.

---

## 🌐 GitHub Pages Deployment Guide

To deploy this project online and showcase it on your resume:

1. **Create Repository**: Create a new public repository on GitHub named `bug-tracking-system`.
2. **Push Code**: Initialize a git repository locally and push your code files to the main branch:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit of bug tracking system"
   git remote add origin https://github.com/<your-username>/bug-tracking-system.git
   git branch -M main
   git push -u origin main
   ```
3. **Configure Pages**:
   - Go to your repository on GitHub.
   - Click on the **Settings** tab.
   - In the left sidebar, click on **Pages**.
   - Under *Build and deployment*, set the Source to **Deploy from a branch**.
   - Under *Branch*, select **`main`** and **`/ (root)`** directory.
   - Click **Save**.
4. **Access Link**: GitHub will take 1-2 minutes to deploy the static files. You will receive a live URL formatted as:
   `https://<your-username>.github.io/bug-tracking-system/`
5. **Add to Resume**: List the live project link on your resume (e.g., *Synopsys, Siemens, NVIDIA, Qualcomm, etc.*) alongside the repository link to show off your testing workflow design capabilities!
