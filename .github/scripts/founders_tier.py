"""Set founders/tier.json from GoHighLevel seats left.
Tier 1 while "Pay in full, $3,500" has seats; tier 2 while "Pay in full, $4,500 (seats 11-20)" has seats; else tier 3.
Needs env GHL_TOKEN (read-only Private Integration token, products scope). Never moves backwards."""
import json, os, sys, urllib.request, urllib.error

LOCATION = "lEqWwjtkibEh35SiVbMP"
PRODUCT = "6b0fcea84f26f15a100dca66"  # Founders Group
URL = f"https://services.leadconnectorhq.com/products/{PRODUCT}/price?locationId={LOCATION}&limit=100"
PATH = "founders/tier.json"

req = urllib.request.Request(URL, headers={"Authorization": "Bearer " + os.environ["GHL_TOKEN"],
                                           "Version": "2021-07-28", "Accept": "application/json",
                                           "User-Agent": "founders-tier/1.0"})  # default Python UA is blocked (Cloudflare 1010)
try:
    data = json.load(urllib.request.urlopen(req, timeout=30))
except urllib.error.HTTPError as e:
    sys.exit(f"GHL said {e.code}: {e.read()[:300]!r}")
prices = data.get("prices") or data.get("data") or []

def seats_left(amount):
    for p in prices:
        if float(p.get("amount", 0)) == amount and p.get("type", "one_time") in ("one_time", "onetime"):
            q = p.get("availableQuantity")
            print(f'{p.get("name")}: {q} left (tracking={p.get("trackInventory")})')
            return int(q) if q is not None else None
    print(f"No one-time price of {amount} found", file=sys.stderr)
    return None

s1, s2 = seats_left(3500), seats_left(4500)
if s1 is None or s2 is None:
    sys.exit("Could not read seats left; leaving the page as it is.")
new = 1 if s1 > 0 else (2 if s2 > 0 else 3)
old = json.load(open(PATH)).get("tier", 1)
new = max(new, old)  # never go back to a lower price automatically
json.dump({"tier": new}, open(PATH, "w")); open(PATH, "a").write("\n")
print(f"tier {old} -> {new}")
