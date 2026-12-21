# Turns an exported reviews CSV (#, Reviewer, Date, Stars, Session Type, Review Text) into
# _reviews/reviews.json for the /reviews/ page. Usage: python3 _reviews/import.py <file.csv>
# Rules (owner, Dec 2026): the owner is called "Prakhar" (the exports say "A.P."); only fix
# obvious typos, never change meaning; don't name the platform the reviews came from.
import csv, json, re, sys
from datetime import datetime
FIX = [(r"\bA\.?\s?P\.", "Prakhar."), (r"\bAP\b", "Prakhar"), (r"\bi got\b", "I got"),
       (r"^you gave", "You gave"), (r"explained me every concept", "explained every concept to me"),
       (r"best interviewer I have interviewed with", "best interviewers I have interviewed with")]
TYPES = {"Coding Mock Interview": "Coding", "System Design Mock Interview": "System design",
         "Behavioral Mock Interview": "Behavioral", "Senior/Manager Mock Interview": "Senior & manager"}
rows = []
for r in csv.DictReader(open(sys.argv[1], encoding="utf-8")):
    text = r["Review Text"].strip()
    for a, b in FIX: text = re.sub(a, b, text)
    text = re.sub(r"Prakhar\.(\s+[a-z])", r"Prakhar\1", text)  # "A.P. is" -> "Prakhar is", not "Prakhar. is"
    name = r["Reviewer"].strip()
    name = "Anonymous" if name.lower() == "anonymous" else name[:1].upper() + name[1:]
    rows.append({"name": name, "date": datetime.strptime(r["Date"].strip(), "%b %d %Y").strftime("%Y-%m-%d"),
                 "stars": int(r["Stars"]), "type": TYPES.get(r["Session Type"].strip(), r["Session Type"].strip()), "text": text})
rows.sort(key=lambda x: x["date"], reverse=True)
json.dump(rows, open("_reviews/reviews.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(rows), "reviews")
