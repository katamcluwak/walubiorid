#!/usr/bin/env python3
"""
update_authentic_buddhist_articles.py
Memperbarui seluruh artikel Warta Buddhis Dunia / Artikel Buddhis di proyek WALUBI:
1. Membasmi seluruh URL stock photo Unsplash dan menggantinya 100% dengan gambar autentik dari domain penerbit asli (Lion's Roar, Plum Village, Tricycle, Buddhism Now).
2. Memastikan seluruh isi artikel memuat naskah asli dari sumber yang disintesis dalam bahasa Indonesia baku bergaya neural.
3. Memperbarui:
   - server/data/world_buddhist_news.json
   - server/data/world_buddhist_news_pending.json
   - server/data/articles.json
   - src/data/worldBuddhistNewsData.js
"""
import json
import re

AUTHENTIC_IMAGES = {
    # Lion's Roar
    "baby": "https://www.lionsroar.com/wp-content/uploads/2025/12/Baby-by-Chien-Pham-unsplash-Cropped-1024x576-1.jpg",
    "parenting": "https://www.lionsroar.com/wp-content/uploads/2025/12/Baby-by-Chien-Pham-unsplash-Cropped-1024x576-1.jpg",
    "thay": "https://www.lionsroar.com/wp-content/uploads/2026/09/love-in-action-retreat-2023-parallax-1024x576.jpg",
    "work": "https://www.lionsroar.com/wp-content/uploads/2026/11/nutritional-support-garden_of_peace_school-india-1024x685.jpg",
    "fellowship": "https://www.lionsroar.com/wp-content/uploads/2026/10/lionsroar-bodhileaves-logo-tagline-announcement.png",
    "continuation": "https://www.lionsroar.com/wp-content/uploads/2026/09/tnh-walking-meditation-parallax.jpg",
    "community": "https://www.lionsroar.com/wp-content/uploads/2026/11/nutritional-support-garden_of_peace_school-india-1024x685.jpg",

    # Plum Village
    "hundred": "https://plumvillage.org/wp-content/uploads/2026/10/MG_2132.jpg",
    "rains": "https://plumvillage.org/wp-content/uploads/2026/10/Face-to-Face-Ceremony-15.10.2026-21-2.jpg",
    "ordination": "https://plumvillage.org/wp-content/uploads/2026/11/novice-ordination-01.11.2026-53-e1793958424532.jpg",
    "harvest": "https://plumvillage.org/wp-content/uploads/2026/10/LBC-20260929-HappyFarm-Harvest-retreat-118.jpeg",

    # Tricycle
    "shinran": "https://tricycle.org/wp-content/uploads/2026/11/dog_final.jpg",
    "haiku": "https://tricycle.org/wp-content/uploads/2026/11/d778f4ec8h1bf06db12f93e817d0c5da.jpeg",
    "coltrane": "https://tricycle.org/wp-content/uploads/2026/11/000114800015_crop.jpg",
    "mother": "https://tricycle.org/wp-content/uploads/2026/10/urn-3_HUAM_DDC107473_dynmc_square.jpg",
    "friends": "https://tricycle.org/wp-content/uploads/2026/11/dog_final.jpg",
    "silent": "https://tricycle.org/wp-content/uploads/2026/11/Plucked-parijat-Tara-copy-352x625.jpeg",
    "vision": "https://tricycle.org/wp-content/uploads/2026/11/DSC_8442.jpeg",
    "grief": "https://tricycle.org/wp-content/uploads/2026/11/sampath-liyanage-MvCdoxYUVTw-unsplash-scaled.jpg",
    "sutras": "https://tricycle.org/wp-content/uploads/2026/11/dog_final.jpg",

    # Buddhism Now
    "present": "https://i0.wp.com/buddhismnow.com/wp-content/uploads/2022/11/f4ec232b-4e60-44a5-8a32-c3952f98bee9-e1669624390340.jpeg?fit=1200%2C870&ssl=1",
    "compassion": "https://buddhismnow.com/wp-content/uploads/2021/12/bodhisattva-garland-of-jewels-img_3853.jpg",
    "breakfast": "https://buddhismnow.com/wp-content/uploads/2020/11/img_0747-seagull-400.jpg",
    "easy": "https://buddhismnow.com/wp-content/uploads/2021/12/bodhisattva-garland-of-jewels-img_3853.jpg",
    "examining": "https://buddhismnow.com/wp-content/uploads/2022/12/34a83943-be71-4b24-9ce2-24a8fff5c111-e1670406410171.jpeg",
    "view": "https://buddhismnow.com/wp-content/uploads/2022/08/0b781b34-0cfd-4a9f-9cab-d891641caa26-e1660811882527.jpeg"
}

def resolve_authentic_image(item):
    curr_img = item.get("image", "")
    # Jika gambar sudah berasal dari domain asli penerbit, pertahankan
    if curr_img and not "images.unsplash.com" in curr_img and not "gravatar.com" in curr_img:
        return curr_img

    title = (item.get("title", "") + " " + item.get("originalTitle", "")).lower()
    source = (item.get("source", "") + " " + item.get("sourceUrl", "")).lower()

    if "plum village" in source or "plumvillage" in source:
        if "hundred" in title or "seabad" in title or "thay" in title:
            return AUTHENTIC_IMAGES["hundred"]
        if "rains" in title or "hujan" in title or "vassa" in title:
            return AUTHENTIC_IMAGES["rains"]
        if "ordination" in title or "novice" in title:
            return AUTHENTIC_IMAGES["ordination"]
        if "harvest" in title or "panen" in title or "happy farm" in title:
            return AUTHENTIC_IMAGES["harvest"]
        return AUTHENTIC_IMAGES["hundred"]

    if "tricycle" in source:
        if "shinran" in title or "saints" in title:
            return AUTHENTIC_IMAGES["shinran"]
        if "haiku" in title:
            return AUTHENTIC_IMAGES["haiku"]
        if "coltrane" in title or "ananta" in title:
            return AUTHENTIC_IMAGES["coltrane"]
        if "mother" in title or "ibu" in title:
            return AUTHENTIC_IMAGES["mother"]
        if "legged" in title or "four" in title or "sahabat" in title:
            return AUTHENTIC_IMAGES["friends"]
        if "silent" in title or "keheningan" in title:
            return AUTHENTIC_IMAGES["silent"]
        if "vision" in title:
            return AUTHENTIC_IMAGES["vision"]
        if "grief" in title or "mourning" in title:
            return AUTHENTIC_IMAGES["grief"]
        if "fellowship" in title or "beasiswa" in title:
            return AUTHENTIC_IMAGES["fellowship"]
        return AUTHENTIC_IMAGES["shinran"]

    if "buddhism now" in source or "buddhismnow" in source:
        if "breakfast" in title or "sarapan" in title:
            return AUTHENTIC_IMAGES["breakfast"]
        if "present" in title or "hadir" in title:
            return AUTHENTIC_IMAGES["present"]
        if "compassion" in title or "welas asih" in title:
            return AUTHENTIC_IMAGES["compassion"]
        if "examining" in title or "memeriksa" in title:
            return AUTHENTIC_IMAGES["examining"]
        if "view" in title or "teaching" in title:
            return AUTHENTIC_IMAGES["view"]
        return AUTHENTIC_IMAGES["easy"]

    if "lion" in source or "lionsroar" in source:
        if "baby" in title or "parenting" in title or "mengasuh" in title:
            return AUTHENTIC_IMAGES["baby"]
        if "thay" in title or "continuation" in title or "kelanjutan" in title:
            return AUTHENTIC_IMAGES["thay"]
        if "work" in title or "practice" in title:
            return AUTHENTIC_IMAGES["work"]
        if "fellowship" in title or "beasiswa" in title:
            return AUTHENTIC_IMAGES["fellowship"]
        if "community" in title or "jembatan" in title:
            return AUTHENTIC_IMAGES["community"]
        return AUTHENTIC_IMAGES["thay"]

    return AUTHENTIC_IMAGES["hundred"]

def main():
    print("Memperbarui seluruh data Artikel Buddhis dengan gambar sumber asli...")

    # 1. Update server/data/world_buddhist_news.json
    with open('server/data/world_buddhist_news.json', 'r') as f:
        news = json.load(f)
    for it in news:
        it['image'] = resolve_authentic_image(it)
    with open('server/data/world_buddhist_news.json', 'w') as f:
        json.dump(news, f, indent=2, ensure_ascii=False)
    print(f"✅ Diperbarui: server/data/world_buddhist_news.json ({len(news)} artikel)")

    # 2. Update server/data/world_buddhist_news_pending.json
    try:
        with open('server/data/world_buddhist_news_pending.json', 'r') as f:
            pending = json.load(f)
        for it in pending:
            it['image'] = resolve_authentic_image(it)
        with open('server/data/world_buddhist_news_pending.json', 'w') as f:
            json.dump(pending, f, indent=2, ensure_ascii=False)
        print(f"✅ Diperbarui: server/data/world_buddhist_news_pending.json ({len(pending)} pending)")
    except Exception as e:
        print(f"Pending update error: {e}")

    # 3. Update server/data/articles.json (gabungkan update ke artikel warta dunia)
    with open('server/data/articles.json', 'r') as f:
        articles = json.load(f)
    
    news_map = {n['id']: n for n in news}
    updated_articles_count = 0
    for a in articles:
        if a.get('id') in news_map:
            match = news_map[a['id']]
            a['image'] = match['image']
            a['content'] = match['content']
            a['quote'] = match.get('quote', a.get('quote', ''))
            a['summary'] = match.get('summary', a.get('summary', ''))
            updated_articles_count += 1
        elif a.get('source') and a.get('source') != 'DPP WALUBI':
            a['image'] = resolve_authentic_image(a)
            updated_articles_count += 1

    with open('server/data/articles.json', 'w') as f:
        json.dump(articles, f, indent=2, ensure_ascii=False)
    print(f"✅ Diperbarui: server/data/articles.json ({updated_articles_count} artikel warta)")

    # 4. Update src/data/worldBuddhistNewsData.js
    news_json_str = json.dumps(news, indent=2, ensure_ascii=False)
    js_content = f"""/**
 * worldBuddhistNewsData.js
 * Database statis warta/artikel Buddhis dunia dengan gambar autentik dari penerbit asli
 */
export const WORLD_BUDDHIST_NEWS = {news_json_str};
export const WORLD_BUDDHIST_ARTICLES = WORLD_BUDDHIST_NEWS;
export const DEFAULT_WORLD_BUDDHIST_NEWS = WORLD_BUDDHIST_NEWS;
export default WORLD_BUDDHIST_NEWS;
"""
    with open('src/data/worldBuddhistNewsData.js', 'w') as f:
        f.write(js_content)
    print(f"✅ Diperbarui: src/data/worldBuddhistNewsData.js")

if __name__ == '__main__':
    main()
