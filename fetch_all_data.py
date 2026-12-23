import urllib.request
import ssl
import json
import time
import os
import re

ctx = ssl._create_unverified_context()
headers = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
}

os.makedirs('data', exist_ok=True)
os.makedirs('public/logos', exist_ok=True)
os.makedirs('public/images', exist_ok=True)

def fetch_url(url, retries=3, delay=1.0):
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, context=ctx, timeout=15) as resp:
                return resp.read()
        except Exception as e:
            if attempt < retries - 1:
                time.sleep(delay * (attempt + 1))
            else:
                print(f"Error fetching {url}: {e}")
                return None

def fetch_json(url, retries=3, delay=1.0):
    data = fetch_url(url, retries, delay)
    if data:
        try:
            return json.loads(data.decode('utf-8'))
        except Exception as e:
            print(f"JSON parse error for {url}: {e}")
    return None

def download_file(url, local_path):
    if os.path.exists(local_path) and os.path.getsize(local_path) > 100:
        return True
    data = fetch_url(url)
    if data:
        with open(local_path, 'wb') as f:
            f.write(data)
        return True
    return False

# 1. Fetch all available pages
print("--- Fetching Pages ---")
all_pages = []
for page in range(1, 10):
    url = f"https://walubi.or.id/wp-json/wp/v2/pages?per_page=10&page={page}"
    items = fetch_json(url)
    if not items or not isinstance(items, list):
        print(f"Stopping at page {page}")
        break
    all_pages.extend(items)
    print(f"Fetched page {page} ({len(items)} items)")
    time.sleep(0.5)

with open('data/pages.json', 'w', encoding='utf-8') as f:
    json.dump(all_pages, f, ensure_ascii=False, indent=2)
print(f"Total pages saved: {len(all_pages)}")

# 2. Fetch posts (fetch 10 pages = 100 posts, which gives comprehensive coverage)
print("--- Fetching Posts ---")
all_posts = []
for page in range(1, 15):
    url = f"https://walubi.or.id/wp-json/wp/v2/posts?per_page=10&page={page}&_embed"
    items = fetch_json(url)
    if not items or not isinstance(items, list):
        print(f"Stopping posts at page {page}")
        break
    all_posts.extend(items)
    print(f"Fetched posts page {page} (total {len(all_posts)})")
    time.sleep(0.8)

with open('data/posts.json', 'w', encoding='utf-8') as f:
    json.dump(all_posts, f, ensure_ascii=False, indent=2)
print(f"Total posts saved: {len(all_posts)}")

# 3. Download Majelis logos and WALUBI logo
print("--- Downloading Key Logos ---")
majelis_logos = [
    ("walubi-logo.png", "https://walubi.or.id/wp-content/uploads/2018/11/logo-new-withbgwhite-e1542022111408.png"),
    ("walubi-icon.png", "https://walubi.or.id/wp-content/uploads/2026/02/cropped-logowalubi250x250.png"),
    ("01-majubuthi.png", "https://walubi.or.id/wp-content/uploads/2018/11/01-Majubuthi-150x150.png"),
    ("02-majubumi.png", "https://walubi.or.id/wp-content/uploads/2018/11/02-Majubumi-150x150.png"),
    ("03-mahabudhi.png", "https://walubi.or.id/wp-content/uploads/2018/11/03-Mahabudhi-150x150.png"),
    ("04-muni.png", "https://walubi.or.id/wp-content/uploads/2023/11/Muni-Kecil.png"),
    ("05-majabumi-ts.png", "https://walubi.or.id/wp-content/uploads/2018/11/04-Majabumi-TS-150x150.png"),
    ("06-martrisia.png", "https://walubi.or.id/wp-content/uploads/2018/11/05-Martrisia-150x150.png"),
    ("07-mapanbumi.png", "https://walubi.or.id/wp-content/uploads/2018/11/06-Mapanbumi-150x150.png"),
    ("08-pbdnsi.png", "https://walubi.or.id/wp-content/uploads/2018/11/07-PBDNSI-e1726724437637-150x150.png"),
    ("09-zfz-kasogatan.png", "https://walubi.or.id/wp-content/uploads/2018/11/10-ZFZ-Kasogatan-150x150.png"),
    ("10-madhatantri.png", "https://walubi.or.id/wp-content/uploads/2018/11/11-Madhatantri-150x150.png"),
    ("11-lkbi.png", "https://walubi.or.id/wp-content/uploads/2018/11/12-LKBI-150x150.png"),
    ("12-mbmi.png", "https://walubi.or.id/wp-content/uploads/2018/11/13-MBMI-150x150.png"),
    ("13-guangji.png", "https://walubi.or.id/wp-content/uploads/2020/07/GUANG-JI-INDONESIA-1-150x150.png"),
    ("14-palpung.png", "https://walubi.or.id/wp-content/uploads/2023/11/Palpung-Kecil.png")
]

for filename, url in majelis_logos:
    target = os.path.join('public/logos', filename)
    success = download_file(url, target)
    print(f"Downloaded {filename}: {'OK' if success else 'FAIL'}")

print("--- Data cloning completed successfully ---")
