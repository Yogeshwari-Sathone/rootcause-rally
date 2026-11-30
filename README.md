# Rootcause Rally

Build a modern, clean web application called "RootCause AI - Grievance Root-Cause Intelligence & Repeat-Complaint Prevention System". Include two tabs in the top navigation: "Submit Grievance" and "Admin AI Intelligence".

1. In the "Submit Grievance" tab: Create a clean form where users can enter Title, Category (Water, Roads, Electricity, Sanitation, IT/Campus), Location/Ward, and Description, plus a "Load Sample Repeat Complaints" button that auto-fills realistic recurring complaints. When submitted, show an instant AI analysis card warning if similar complaints already exist in that area.

2. In the "Admin AI Intelligence" tab: Create an executive dashboard with:

• Top KPI cards: Total Grievances, Repeat Complaint Rate (%), Top Recurring Hotspot, and Prevented Escalations.

• "Recurring Patterns & Clusters" section that groups similar complaints together (e.g., 14 complaints about low water pressure in Zone B).

• "AI Root-Cause & Prevention Engine": For each cluster, display the likely Root Cause (e.g., "Aging pipeline valve failure rather than individual house blockage") and a concrete "Preventive Action Plan" with an "Approve & Dispatch Preventive Fix" button that updates status to "Root Cause Resolved".

Pre-populate the app with 8 realistic Indian civic/campus grievance examples showing clear repeat patterns so the dashboard looks rich and active immediately. Use a clean, trustworthy blue-and-slate UI theme that works smoothly on both mobile and desktop screens.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://rootcause-rally.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/dae5f193-1ced-4090-9a5d-4ce3b6e53c2d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
