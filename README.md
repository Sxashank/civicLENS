# CivicLens

Turns a photo of a broken road into a job for city staff.

![The admin dashboard, with a map of reports and the workers who are free](docs/admin.jpg)

- **Residents** report a problem with a photo and a place, follow it, back other people's reports and sign petitions.
- **City staff** see every report on a map, assign a worker, and check the history of each case.
- **Late cases move up on their own.** Every 30 minutes, reports past their deadline go to the next level of staff.
- **Optional AI checks:** CLIP compares the photo with the chosen category, DBSCAN groups reports that may be the same problem, and a scoring rule suggests a worker.

## Run it

You need Node.js. Use two terminals.

**1. The server**, on port 5001:

```bash
cd backend
npm install
node seed_v2.js
```

Then start it with `PORT=5001 node server.js`, or in PowerShell with `$env:PORT=5001; node server.js`.

`seed_v2.js` clears the local database and adds demo data. The demo logins are at the top of that file.

**2. The website**, on http://localhost:3000:

```bash
cd civiclens
npm install
npm run dev
```

**3. The AI checks (optional)**, on port 5002:

```bash
pip install flask torch transformers pillow pandas scikit-learn sentence-transformers
python backend/ml_service.py
```

Without them, the site still works and uses simple stand-in answers.

## What's inside

| Folder | What it holds |
|---|---|
| `civiclens/` | The website (React, TypeScript, Tailwind) |
| `backend/` | The API (Express, SQLite) and the AI service (Flask) |
| `notebooks/` | Experiments with photo checks, grouping, sorting and assigning |
| `frontend/` | An earlier version of the website |

## Limits

- This is a demo. Don't put it online as it is: anyone can sign up with a staff role.
- Severity scores for photos are placeholders, and so are some dashboard numbers, such as average dispatch time.
- The triage model was trained on made-up records, so its accuracy says nothing about real reports.
- The Aadhaar, DigiLocker and mParivahan sign-in options are only for show.
