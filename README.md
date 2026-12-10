# HospitIQ — AI-Powered Hospital Management Dashboard

An interactive, zero-build **AI-Powered Hospital Management & Clinical Operations Dashboard** built with **username-and-password authentication**, **4-tier Role-Based Access Control (Manager, Supervisor, Leader, Worker)**, **live operational analytics**, **printable patient receipts**, and smooth **spring/choreographed UI transitions**.

> **Live Interactive Demo (GitHub Pages):** https://bafalaAz.github.io/hospitiq-admin-dashboard/

![HospitIQ Dashboard Preview](./docs/preview-dashboard.png)

---

## Why HospitIQ for Hospital Departments

HospitIQ unifies frontline clinical execution and executive oversight in one responsive web application:

- **Secure Role-Scoped Workspaces:** Separate permissions for **Manager**, **Supervisor**, **Leader**, and **Workers**, with every sign-in, status change, room update, and billing approval recorded in an immutable **Audit Trail**.
- **Real-Time Patient & Intake Tracking:** Monitor live patient counts, admit new patients, filter by department/status/assignee, update care status in slide-in drawers, export filtered **CSV** reports, and print/save **Receipt.pdf** clinical statements.
- **Room & Bed Turnaround Control:** Track live hospital occupancy with an animated gauge, identify rooms needing sanitization (`Cleaning Needed`) or restock, and allow assigned workers to mark rooms `Available` immediately upon completion.
- **Clinical Schedules & Live Huddles:** Manage weekly clinical rounds and shift handovers across departments with an interactive schedule deck and live clinical huddle modal.
- **Operational Alerts (`Reports`) & Shift Inbox (`My Inbox`):** Dispatch urgent tasks (*Room Cleaning Needed*, *Medication Restock*, *Patient Transport Required*) directly to frontline staff and coordinate handovers in-app.
- **Live-State AI Operations Assistant:** Query live hospital metrics in natural language — *AI Patient Forecast*, *Bed Utilization*, *Doctor & Staff Availability*, *Critical Patient Alerts*, *Resource Forecast*, or individual staff assignments.
- **Enterprise Polish & Accessibility:** Light/Dark clinical themes, 5 accent palettes, Compact Density mode, Command Palette (`⌘K`), and Calm / Reduce Motion support.

---

## Demo Accounts & Role Matrix (Password: `hospit2026`)

On the Sign-In screen, type any **Username** and **`hospit2026`** (or click a person in the **Test Accounts** directory to prefill; double-click to sign in immediately):

| Full Name | Username | Role | Department | Workspace Scope |
|---|---|---|---|---|
| **Jamil Walai** | `jamil.walai` | **Manager** | Executive Command | Full admin, billing approvals, staff provisioning & role edits, audit trail |
| **Mary Luong** | `mary.luong` | **Supervisor** | Nursing & Clinical Ops | Clinical oversight, schedule booking, patient admit/discharge, billing audit |
| **Millagros Correa** | `millagros.correa` | **Leader** | Inpatient Wards A–C | Floor leadership, worker coordination, room turnarounds, urgent alerts |
| **Alondra Ochoa** | `alondra.ochoa` | **Worker** | Cardiology · Wing B | Frontline care portal (assigned patients/rooms, inbox, AI assistant) |
| **Maryana Ochoa** | `maryana.ochoa` | **Worker** | Pediatrics · Wing A | Frontline care portal |
| **Shawn Pickens** | `shawn.pickens` | **Worker** | Emergency & Triage | Frontline care portal |
| **Joy Ronquillo** | `joy.ronquillo` | **Worker** | Central Pharmacy | Frontline care portal |
| **Hassami Baga** | `hassami.baga` | **Worker** | ICU & Sterile Prep | Frontline care portal |
| **Arthur Ganzon** | `arthur.ganzon` | **Worker** | Radiology & Transport | Frontline care portal |

---

## 3-Minute Hospital Department Presentation Flow

1. **Start on the Sign-In Screen:** Show that every employee connects with a personal username & password (try an invalid password to show rejection feedback, then sign in as **Jamil Walai — Manager**).
2. **Executive Dashboard Walkthrough:** Highlight the live KPIs (`Total Patient`, `Total Doctor`, `Book Appointment`), interactive `Patient Statistics` bars, stepped `Total Revenue` clusters, and `Export CSV`.
3. **Patient Record & `Receipt.pdf`:** Click any row in **Recent Patients** to open the clinical drawer, then click **Receipt.pdf** → **Print / Save PDF** to show clean print-ready billing output.
4. **Live AI Copilot:** Click **Bed Utilization** or ask *"What is Hassami Baga assigned to?"* in the **HospitIQ** card to demonstrate real-time answers tied to live operational state.
5. **Role Isolation Demo:** Click the top-right profile pill → **Sign Out / Switch Account**, sign in as **Alondra Ochoa (Worker)**, and show that the **Payment** ledger and admin controls are automatically protected while frontline room/task workflows stay accessible.

---

## Run Locally (Zero Dependencies)

```bash
git clone https://github.com/bafalaAz/hospitiq-admin-dashboard.git
cd hospitiq-admin-dashboard
python3 -m http.server 8095
```

Open `http://localhost:8095` in any modern browser.
