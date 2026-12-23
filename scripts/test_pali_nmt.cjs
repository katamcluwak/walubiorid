
async function translatePaliToIndonesianNMT(paliText) {
  if (!paliText || typeof paliText !== 'string' || !paliText.trim()) return '';
  const trimmed = paliText.trim();

  // 1. Coba Pivot: Pali (Latin/Pali) -> English -> Indonesian (Google NMT)
  try {
    const resEn = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=la|en`, {
      headers: { 'User-Agent': 'WALUBI-Pali-NMT/2.0' }
    });
    if (resEn.ok) {
      const dataEn = await resEn.json();
      const en = dataEn.responseData?.translatedText;
      if (en && en.toLowerCase() !== trimmed.toLowerCase() && !en.startsWith('MYMEMORY WARNING')) {
        const resId = await fetch(`https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=id&q=${encodeURIComponent(en)}`, {
          headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        if (resId.ok) {
          const dataId = await resId.json();
          const indo = Array.isArray(dataId) ? dataId.join('') : String(dataId || '');
          if (indo && indo.toLowerCase() !== trimmed.toLowerCase()) {
            return indo.trim();
          }
        }
      }
    }
  } catch (err) {}

  // 2. Fallback: Langsung Pali (Latin) -> Indonesian via MyMemory
  try {
    const resDirect = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=la|id`, {
      headers: { 'User-Agent': 'WALUBI-Pali-NMT/2.0' }
    });
    if (resDirect.ok) {
      const dataDirect = await resDirect.json();
      const directId = dataDirect.responseData?.translatedText;
      if (directId && directId.toLowerCase() !== trimmed.toLowerCase() && !directId.startsWith('MYMEMORY WARNING')) {
        return directId.trim();
      }
    }
  } catch (err) {}

  // 3. Fallback: Google NMT langsung dengan source auto
  try {
    const resG = await fetch(`https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=id&q=${encodeURIComponent(trimmed)}`);
    if (resG.ok) {
      const dataG = await resG.json();
      const gId = Array.isArray(dataG) ? dataG.join('') : String(dataG || '');
      if (gId && gId.toLowerCase() !== trimmed.toLowerCase()) {
        return gId.trim();
      }
    }
  } catch (err) {}

  return trimmed;
}

async function run() {
  const samples = [
    "Tena samayena buddho bhagavā verañjāyaṃ viharati naḷerupucimandamūle mahatā bhikkhusaṅghena saddhiṃ.",
    "Atha kho verañjo brāhmaṇo yena bhagavā tenupasaṅkami; upasaṅkamitvā bhagavatā saddhiṃ sammodi.",
    "Evaṃ anekaguṇasaṅgāhakena sīlasamādhipaññāmukhena desitopi panesa visuddhimaggo.",
    "Dhammo have rakkhati dhammacārī."
  ];

  for (const s of samples) {
    console.log("\n[PALI]:", s);
    const id = await translatePaliToIndonesianNMT(s);
    console.log("[INDO]:", id);
    console.log("[BERHASIL DITERJEMAHKAN?]:", id.toLowerCase() !== s.toLowerCase());
  }
}

run();
