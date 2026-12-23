const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://tipitaka.app/api/children?key=';

async function fetchChildren(key, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`${BASE_URL}${encodeURIComponent(key)}`, {
        headers: { 'User-Agent': 'WALUBI-Tipitaka-Clone/2.0' }
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      if (attempt === retries) throw e;
      await new Promise(r => setTimeout(r, 200 * attempt));
    }
  }
  return [];
}

async function run() {
  console.log("Mulai pengunduhan seluruh struktur Tipiṭaka Chaṭṭha Saṅgāyana (tipitaka.app)...");
  const strataRaw = await fetchChildren("");
  
  const fullTree = [];

  for (const s of strataRaw) {
    console.log(`Stratum: [${s.key}] ${s.title}`);
    const stratumObj = {
      key: s.key,
      title: s.title,
      kind: s.kind,
      collections: []
    };

    const colls = await fetchChildren(s.key);
    for (const c of colls) {
      console.log(`  -> Koleksi: [${c.key}] ${c.title}`);
      const collObj = {
        key: c.key,
        title: c.title,
        kind: c.kind,
        books: []
      };

      const books = await fetchChildren(c.key);
      for (const b of books) {
        process.stdout.write(`    -> Kitab: [${b.key}] ${b.title}... `);
        const bookObj = {
          key: b.key,
          title: b.title,
          kind: b.kind,
          childrenCount: b.children || 0,
          sections: []
        };

        if (b.children > 0) {
          try {
            const sections = await fetchChildren(b.key);
            bookObj.sections = sections.map((sec, idx) => ({
              id: sec.key,
              number: idx + 1,
              titlePali: sec.title,
              titleId: `Naskah ${sec.title}`,
              verses: `Bagian ${idx + 1}`
            }));
            process.stdout.write(`(${bookObj.sections.length} bagian)\n`);
          } catch (secErr) {
            process.stdout.write(`(gagal ambil bagian: ${secErr.message})\n`);
          }
        } else {
          process.stdout.write(`(leaf node)\n`);
        }

        collObj.books.push(bookObj);
      }

      stratumObj.collections.push(collObj);
    }

    fullTree.push(stratumObj);
  }

  const outPath = path.resolve(__dirname, '..', 'server', 'data', 'tipitaka_complete_tree.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(fullTree, null, 2), 'utf-8');
  console.log(`\nBERHASIL! Seluruh pohon Tipiṭaka tersimpan di: ${outPath}`);
}

run().catch(err => {
  console.error("FATAL ERROR:", err);
  process.exit(1);
});
