"""
Generates data/jobs.json for the Vehicle Service Centre Job Card & Billing Register.

Field definitions (also documented in README.md):
  job_id            string  Unique job card ID, format JC-2026-0001
  vehicle_no        string  Indian TN registration plate, format TN-XX-AA-NNNN
  customer          string  Customer full name
  work_description  string  Free-text description of work carried out (can be empty -
                             see the deliberate "irrelevant record" case)
  parts_cost        number  Cost of parts in INR. Can be null (missing-value case)
  labour_cost       number  Labour charge in INR
  total             number  parts_cost + labour_cost, rounded to nearest rupee.
                             If parts_cost is null, total is computed from labour_cost only
                             and flagged via total_is_partial
  total_is_partial  bool    True when total excludes a missing parts_cost
  date_in           string  ISO date vehicle was dropped off
  date_out          string  ISO date vehicle was delivered back, or null if still in progress
  status            string  one of: completed, in_progress, awaiting_parts
  outcome           string  Prediction target for a future model: "on_time" if
                             date_out <= promised turnaround (2 days for easy jobs,
                             4 for heavy jobs), else "delayed". Null while in_progress.

Deliberate awkward cases (required by the assessment):
  - JC-2026-0031: missing parts_cost (null) -> tests how the UI shows a partial total
  - JC-2026-0032 / JC-2026-0033: two customers with very similar names
    ("Suresh Kumar" vs "Suresh Kumar R") to stress-test search precision
  - JC-2026-0034: an unrelated / junk record (blank work_description, nonsense vehicle
    number) representing bad data entry, to test that the UI and assistant degrade
    gracefully instead of crashing
"""
import json
import random
from datetime import date, timedelta

random.seed(42)

FIRST_NAMES = ["Suresh", "Ramesh", "Karthik", "Arun", "Vijay", "Prakash", "Senthil",
               "Muthu", "Saravanan", "Dinesh", "Kavitha", "Priya", "Lakshmi", "Meena",
               "Divya", "Anitha", "Ganesh", "Balaji", "Manoj", "Rajesh", "Vignesh",
               "Sathya", "Gokul", "Naveen", "Bharath", "Sundar", "Kumar", "Elango"]
LAST_NAMES = ["Kumar", "Raman", "Pillai", "Nair", "Moorthy", "Iyer", "Chezhian",
              "Subramani", "Rajan", "Murthy", "", "", "R", "S", "K", ""]

WORK_TEMPLATES = [
    ("Engine oil + filter change", 450, 300, 1),
    ("Front brake pad replacement", 1200, 500, 1),
    ("Rear brake shoe replacement", 900, 450, 1),
    ("Clutch plate replacement", 2800, 1500, 3),
    ("Full general service", 1600, 900, 2),
    ("AC gas refill + leak check", 1800, 600, 2),
    ("Puncture repair - rear tyre", 100, 100, 1),
    ("Puncture repair - front tyre", 100, 100, 1),
    ("Battery replacement", 3200, 200, 1),
    ("Wheel alignment + balancing", 0, 700, 1),
    ("Coolant top-up + radiator flush", 550, 400, 1),
    ("Suspension noise diagnosis + bush replacement", 1400, 800, 2),
    ("Headlight bulb + wiring fix", 350, 250, 1),
    ("Timing chain inspection + replacement", 4500, 2200, 4),
    ("Gearbox oil change", 700, 350, 1),
    ("Starter motor repair", 1900, 700, 2),
    ("Denting and painting - rear bumper", 3800, 2500, 4),
    ("AC compressor replacement", 6500, 1800, 4),
    ("Wiper blade replacement", 250, 100, 1),
    ("Full body wash + interior cleaning", 0, 500, 1),
    ("Spark plug replacement (set of 4)", 800, 300, 1),
    ("Fuel filter replacement", 600, 300, 1),
    ("Exhaust silencer repair", 1500, 600, 2),
    ("Steering rack leak repair", 3200, 1400, 3),
]

STATUSES_WEIGHTED = (["completed"] * 7 + ["in_progress"] * 2 + ["awaiting_parts"] * 1)

def make_name():
    f = random.choice(FIRST_NAMES)
    l = random.choice(LAST_NAMES)
    return f"{f} {l}".strip()

def make_vehicle_no():
    letters = "".join(random.choices("ABCDEFGHJKLMNPQRSTUVWXYZ", k=2))
    digits = random.randint(1000, 9999)
    dist = random.choice(["09", "10", "11", "22", "29", "31", "38", "45", "66"])
    return f"TN-{dist}-{letters}-{digits}"

def gen_record(i):
    job_id = f"JC-2026-{i:04d}"
    vehicle_no = make_vehicle_no()
    customer = make_name()
    desc, base_parts, base_labour, days_needed = random.choice(WORK_TEMPLATES)
    parts_cost = max(0, round(base_parts * random.uniform(0.85, 1.2)))
    labour_cost = max(0, round(base_labour * random.uniform(0.85, 1.2)))

    start = date(2026, 1, 1) + timedelta(days=random.randint(0, 205))
    status = random.choice(STATUSES_WEIGHTED)

    promised_days = 2 if days_needed <= 1 else (4 if days_needed <= 2 else 6)
    actual_days = days_needed + random.choice([0, 0, 0, 1, 1, 2])  # usually on time, sometimes late

    if status == "completed":
        date_out = start + timedelta(days=actual_days)
        outcome = "on_time" if actual_days <= promised_days else "delayed"
        date_out_str = date_out.isoformat()
    elif status == "in_progress":
        date_out_str = None
        outcome = None
    else:  # awaiting_parts
        date_out_str = None
        outcome = "delayed"  # already known to be running late

    total = parts_cost + labour_cost
    return {
        "job_id": job_id,
        "vehicle_no": vehicle_no,
        "customer": customer,
        "work_description": desc,
        "parts_cost": parts_cost,
        "labour_cost": labour_cost,
        "total": total,
        "total_is_partial": False,
        "date_in": start.isoformat(),
        "date_out": date_out_str,
        "status": status,
        "outcome": outcome,
    }

records = [gen_record(i) for i in range(1, 101)]

# --- Deliberate awkward cases, overwriting specific slots -------------------

# 1) Missing parts_cost value
r = records[30 - 1]
r["parts_cost"] = None
r["total"] = r["labour_cost"]
r["total_is_partial"] = True
r["work_description"] = "Clutch plate replacement"
r["job_id"] = "JC-2026-0031"

# 2 & 3) Two very similar customer names, same day, to stress-test search
records[31]["job_id"] = "JC-2026-0032"
records[31]["customer"] = "Suresh Kumar"
records[31]["vehicle_no"] = "TN-22-BF-4471"
records[32]["job_id"] = "JC-2026-0033"
records[32]["customer"] = "Suresh Kumar R"
records[32]["vehicle_no"] = "TN-22-BF-9902"

# 4) An unrelated / junk record - bad data entry, nothing useful to search on
records[33]["job_id"] = "JC-2026-0034"
records[33]["vehicle_no"] = "N/A"
records[33]["customer"] = "Unknown"
records[33]["work_description"] = ""
records[33]["parts_cost"] = 0
records[33]["labour_cost"] = 0
records[33]["total"] = 0
records[33]["total_is_partial"] = False
records[33]["date_in"] = None
records[33]["date_out"] = None
records[33]["status"] = "awaiting_parts"
records[33]["outcome"] = None

with open("data/jobs.json", "w") as f:
    json.dump(records, f, indent=2)

print(f"Wrote {len(records)} records to data/jobs.json")
