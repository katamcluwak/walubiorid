import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchFullArticleText } from '../server/buddhistNewsFetcher.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const newsPath = path.join(rootDir, 'server/data/world_buddhist_news.json');
const rawData = JSON.parse(fs.readFileSync(newsPath, 'utf8'));

console.log(`Analyzing ${rawData.length} articles...`);

async function run() {
  for (let i = 0; i < rawData.length; i++) {
    const item = rawData[i];
    console.log(`[${i+1}/${rawData.length}] Checking: ${item.title.slice(0, 40)} (${item.sourceUrl})`);
    if (item.sourceUrl && item.sourceUrl.startsWith('http')) {
      try {
        const text = await fetchFullArticleText(item.sourceUrl);
        if (text && text.length > 200) {
          console.log(`  -> Fetched ${text.length} chars of real text!`);
          item.originalContent = text;
        } else {
          console.log(`  -> Web fetch empty or short (${text ? text.length : 0} chars)`);
        }
      } catch (e) {
        console.log(`  -> Error fetching: ${e.message}`);
      }
    }
  }
}

run();
