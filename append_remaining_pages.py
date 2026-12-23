import urllib.request
import ssl
import json
import os
import time

ctx = ssl._create_unverified_context()
headers = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
}

with open('data/pages.json', 'r', encoding='utf-8') as f:
    existing_pages = json.load(f)

existing_ids = {p['id'] for p in existing_pages}

def fetch_json(url):
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, context=ctx, timeout=15) as resp:
            return json.loads(resp.read().decode('utf-8'))
    except Exception as e:
        print(f"Error {url}: {e}")
        return None

# Fetch page 6 and 7
for page in [6, 7]:
    url = f"https://walubi.or.id/wp-json/wp/v2/pages?per_page=10&page={page}"
    data = fetch_json(url)
    if data and isinstance(data, list):
        for p in data:
            if p['id'] not in existing_ids:
                existing_pages.append(p)
                existing_ids.add(p['id'])
    time.sleep(1)

# Fetch offset 40-48
for offset in range(40, 49):
    url = f"https://walubi.or.id/wp-json/wp/v2/pages?per_page=1&offset={offset}"
    data = fetch_json(url)
    if data and isinstance(data, list) and len(data) > 0:
        p = data[0]
        if p['id'] not in existing_ids:
            existing_pages.append(p)
            existing_ids.add(p['id'])
    time.sleep(0.5)

with open('data/pages.json', 'w', encoding='utf-8') as f:
    json.dump(existing_pages, f, ensure_ascii=False, indent=2)

print(f"Final total pages: {len(existing_pages)}")
