# GMA Tech HRM

Role-based HR management system demo by GMA Tech, built with React and Vite. It uses mock data saved in the browser, so no backend is needed yet.

## Run

Install Node.js (LTS), then:

    npm install
    npm run dev

Open http://localhost:5173

`npm run build` creates the `dist` folder for hosting.

## Demo logins

| Role | Email | Password |
|---|---|---|
| HR | meena@gma.tech.co.in | GmaTech@ |
| Manager | mohan@gma.tech.co.in | Gma@123 |
| Team Lead | arun@gma.tech.co.in | Gma@123 |
| Employee | karthik@gma.tech.co.in | Gma@123 |

These are demo accounts with sample data. Real logins must be checked by a backend with hashed passwords.

## Features

- Role-based screens: HR, Manager, Team Lead and Employee, with an Access control screen to change screen rights
- Team-only data: managers and team leads see only the people who report to them
- Dashboards for each role, check in and check out, and an attendance heatmap
- Leave calendar with holidays, Sunday off, leave balance and animated approvals
- Payroll with a payslip PDF, recruitment, goals, org chart, announcements and kudos
- Reports with PDF and Excel export

## Structure

- `src/pages`: screens
- `src/components`: shared UI (charts, tables, calendar, pop-ups)
- `src/data/mockData.js`: mock data, to be replaced by your .NET API
- `src/utils`: PDF and Excel export, payroll, leave and access rules

## Next steps

Replace `mockData.js` and the local saving in `App.jsx` with API calls to your .NET Web API and SQL Server, and move the access and team rules to the server.
