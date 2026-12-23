const fs = require('fs');
const path = require('path');

const cacheDir = path.resolve(__dirname, '..', 'server', 'cache', 'tipitaka');

async function main() {
  const { translatePaliSegment, translatePaliTitle } = await import('../server/tipitakaTranslator.js');

  const files = fs.readdirSync(cacheDir).filter(f => f.endsWith('.json'));
  console.log(`Menemukan ${files.length} file di ${cacheDir}`);

  let totalUpdated = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const filePath = path.join(cacheDir, file);

    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      const segs = data.segments || [];
      if (segs.length === 0) continue;

      let needTranslateCount = 0;
      for (const s of segs) {
        if (!s.indo || s.indo.trim().toLowerCase() === s.pali.trim().toLowerCase()) {
          needTranslateCount++;
        }
      }

      if (needTranslateCount === 0) {
        continue;
      }

      console.log(`[${i + 1}/${files.length}] Memperbaiki ${file} (${needTranslateCount}/${segs.length} belum terjemah)...`);

      // Perbaiki judul jika masih sama dengan Pali
      if (!data.titleId || data.titleId.includes('Naskah') || data.titleId.includes(data.titlePali)) {
        data.titleId = `${translatePaliTitle(data.titlePali)} - ${data.titleId?.split(' - ')[1] || 'Tipiṭaka'}`;
      }

      // Terjemahkan segmen yang belum terjemah
      const batchSize = 6;
      for (let j = 0; j < segs.length; j += batchSize) {
        const batch = segs.slice(j, j + batchSize);
        await Promise.all(
          batch.map(async (s) => {
            if (!s.indo || s.indo.trim().toLowerCase() === s.pali.trim().toLowerCase()) {
              try {
                const trans = await translatePaliSegment(s.pali, data.titlePali);
                if (trans && trans.toLowerCase() !== s.pali.toLowerCase()) {
                  s.indo = trans;
                } else {
                  s.indo = translatePaliTitle(s.pali);
                }
              } catch (e) {
                s.indo = translatePaliTitle(s.pali);
              }
            }
          })
        );
      }

      data.cachedAt = new Date().toISOString();
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
      totalUpdated++;
      console.log(`  -> Berhasil memperbarui ${file}`);
    } catch (err) {
      console.warn(`  -> Gagal memproses ${file}:`, err.message);
    }
  }

  console.log(`\nSelesai! Berhasil memperbarui ${totalUpdated} file cache Tipitaka.`);
}

main().catch(console.error);
