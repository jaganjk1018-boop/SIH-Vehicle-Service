# Job Card & Billing Register

**SIH 2026 Internal Practical Assessment** · Janakiraman E · Reg 411625243022 · PDKVCET, AIDS, Year II

## The problem, in two lines

Job cards at a small vehicle service centre are handwritten, get lost or amended mid-job, and the
final bill often doesn't match what the customer was quoted verbally — so nobody can reconstruct
what was actually done or why the price changed. This register keeps every job as one structured
record, computes the bill as parts and labour are entered, and gives the customer (or the assistant)
a single accurate source of truth.

## How to run it

No build step, no server-side code, no dependencies.

1. Clone the repo.
2. Because the page loads `data/jobs.json` with `fetch()`, it needs to be served over HTTP (opening
   `index.html` directly as a `file://` URL will fail with a CORS error). From the project folder:
   ```bash
   python3 -m http.server 8000
   ```
3. Open `http://localhost:8000` in a browser.
4. To regenerate the dataset: `python3 generate_data.py` (writes `data/jobs.json`).

## What every field means

| Field | Type | Meaning |
|---|---|---|
| `job_id` | string | Unique job card ID, format `JC-2026-NNNN` |
| `vehicle_no` | string | Vehicle registration plate, format `TN-DD-AA-NNNN` |
| `customer` | string | Customer's full name |
| `work_description` | string | Free-text description of the work carried out. Can be empty — one record deliberately has no description on file, to test how the UI handles it |
| `parts_cost` | number \| null | Cost of parts in INR. `null` on one record to simulate a front-desk entry that was never completed |
| `labour_cost` | number | Labour charge in INR |
| `total` | number | `parts_cost + labour_cost`. When `parts_cost` is `null`, this is labour only |
| `total_is_partial` | boolean | `true` when `total` excludes a missing `parts_cost` — the UI flags this with an asterisk and a warning note so nobody mistakes a partial figure for the final bill |
| `date_in` | string (ISO date) | Date the vehicle was dropped off |
| `date_out` | string (ISO date) \| null | Date the vehicle was delivered back, or `null` if the job hasn't finished |
| `status` | string | `completed`, `in_progress`, or `awaiting_parts` |
| `outcome` | string \| null | `on_time` or `delayed` — whether the job was returned within its expected turnaround. This is the label column meant for a future prediction model (e.g. "will this job run late?"); it's `null` while a job is still in progress |

**Deliberately awkward records**, required by the assessment brief:
- `JC-2026-0031` — missing `parts_cost` (tests the partial-total display)
- `JC-2026-0032` / `JC-2026-0033` — "Suresh Kumar" and "Suresh Kumar R", two very similar names on
  different vehicles (tests search precision and that the assistant scopes answers to the exact
  customer asked about, not a fuzzy match)
- `JC-2026-0034` — a junk/unrelated record with a blank description and `"N/A"` vehicle number
  (tests that the UI and assistant degrade gracefully instead of crashing on bad data)

## How the derived figures are calculated

- **Total billed** (shown at the top of the detail view) = `parts_cost + labour_cost`. If
  `parts_cost` is missing, the figure shown is labour-only and is visibly flagged as partial —
  it is never silently presented as a real total.
- **Turnaround** = `date_out − date_in` in whole days. Shown as "in progress" or "not started" when
  `date_out` doesn't exist yet, rather than showing a blank or a negative number.

Hand-checked example: `JC-2026-0001` — parts ₹2,835 + labour ₹1,553 = **₹4,388**, matching the
`total` field in `data/jobs.json`.

## The assistant

Plain-JavaScript keyword/intent matching — no external NLP library. Input is normalised (lowercased,
trimmed, punctuation stripped) before matching. It supports five intents:

1. **Total / bill** — "total for JC-2026-0001", "how much for TN-22-BF-4471"
2. **Status** — "status of JC-2026-0002", "is TN-22-BF-4471 ready"
3. **Work carried out** — "what work was done on JC-2026-0002"
4. **Count by status** — "how many jobs are completed / in progress / awaiting parts"
5. **Customer's jobs** — "jobs for Suresh Kumar"

Anything outside these five gets an honest "I don't have information about that" with examples of
what it does understand, rather than a guessed answer.

**Scoping test (Task 5):** asking about "Suresh Kumar" and "Suresh Kumar R" — two similar names in
the dataset — returns each customer's own single job card only; neither leaks into the other's
answer, because matching is done against the full customer string, not a fuzzy substring of just
the first name.

## What's not finished

- No login/auth — this is a single front-desk screen, not a multi-user system yet.
- No persistence of new/edited job cards back to `data/jobs.json` (it's read-only from the browser
  by design, per the brief's "loads a plain JSON file" instruction). A write-back API is the natural
  next step if this became a real product.
- The `outcome` column is populated for training a future delay-prediction model but no model has
  been built yet — that's out of scope for this Easy-level assessment.

## Folder structure

```
service-register/
├── index.html          # page shell — list view, detail view, assistant panel
├── styles.css           # all styling
├── app.js                # data loading, search/filter, detail rendering, assistant logic
├── generate_data.py     # regenerates data/jobs.json
├── data/
│   └── jobs.json         # the 100-record dataset
├── screenshots/         # portal screenshots and demo video
└── README.md
```

## Screenshots & demo video

### Screenshots

#### 1. Worker Access Portal (Login Screen)
![Worker Access Portal (Login)](screenshots/Screenshot%202026-07-26%20114154.png)

#### 2. Dashboard Overview
![Dashboard Overview](screenshots/Screenshot%202026-07-26%20114217.png)

#### 3. Jobs Register & Search View
![Jobs Register & Search View](screenshots/Screenshot%202026-07-26%20114243.png)

#### 4. Job Card Detail & Billing Panel
![Job Card Detail & Billing Panel](screenshots/Screenshot%202026-07-26%20114327.png)

#### 5. Interactive Assistant Panel
![Interactive Assistant Panel](screenshots/Screenshot%202026-07-26%20114342.png)

### Demonstration Video
A complete walkthrough video of the platform functions, authentication, search filters, and billing features is available here:
[Walkthrough Video](https://youtu.be/5VBU5ZcKOJc)
