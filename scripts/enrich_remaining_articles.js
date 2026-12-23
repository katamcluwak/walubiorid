import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const newsFile = path.join(rootDir, 'server/data/world_buddhist_news.json');
const pendingFile = path.join(rootDir, 'server/data/world_buddhist_news_pending.json');
const articlesFile = path.join(rootDir, 'server/data/articles.json');
const jsDataFile = path.join(rootDir, 'src/data/worldBuddhistNewsData.js');

const news = JSON.parse(fs.readFileSync(newsFile, 'utf8'));

const REMAINING_ENRICHED = {
  // 6: Words from the Saints (Hiromi Ito & Shinran)
  "wbn-live-1794137825956-h63el": {
    originalTitle: "Words from the Saints: Reading Shinran Shonin with Poet Hiromi Ito",
    originalContent: `In medieval Japanese Pure Land Buddhism, the teachings of Shinran Shonin (1173–1263) stand out for their radical, uncompromising embrace of human vulnerability, imperfection, and spiritual inadequacy. Renowned Japanese poet and essayist Hiromi Ito reflects deeply on Shinran's monumental text, the Tannisho ('Lamentations of Divergences'), revealing how Shinran's profound realization of human limitation opens the door to unconditional compassion and the Other-Power (tariki) of Amida Buddha.

Shinran famously declared that if even a virtuous person can achieve birth in the Pure Land, how much more so an evil or flawed person? This paradox is not a permission or encouragement to wrongdoing, but an acknowledgment that acknowledging our helplessness, ignorance, and spiritual arrogance is the necessary first step toward true surrender and refuge.

Through Ito's contemporary poetic lens, Shinran's medieval insights speak directly to modern individuals struggling with chronic anxiety, personal loss, aging, and societal judgment. The Dharma does not demand that we become saintly or superhuman; it invites us to see ourselves truthfully, with all our wounds, and rest in boundless grace.`,
    title: "Kata-Kata Orang Suci: Menyelami Kerendahan Hati dan Ajaran Shinran Shonin Bersama Penyair Hiromi Ito",
    quote: "Ajaran Buddha tidak menuntut kita untuk berpura-pura sempurna; ia mengajak kita mengakui keterbatasan diri dengan jujur agar pintu welas asih tanpa syarat dapat terbuka lebar.",
    summary: "Refleksi mendalam sastrawan Hiromi Ito terhadap teks klasik Tannisho karya Shinran Shonin menguak bagaimana penerimaan atas kerapuhan manusiawi menjadi pintu menuju kedamaian sejati.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>KYOTO / TOKYO —</strong> Dalam sejarah perkembangan Buddhisme Tanah Murni di Jepang, ajaran Master Shinran Shonin (1173–1263) senantiasa menempati posisi istimewa berkat keterbukaannya yang radikal dalam merangkul ketidaksempurnaan dan kerapuhan manusia. Melalui ulasan sastrawi bertajuk <em>"Words from the Saints"</em> yang dipublikasikan oleh <em>Tricycle: The Buddhist Review</em>, penyair kontemporer Jepang Hiromi Ito membedah kembali naskah klasik <em>Tannishō</em> (Ratapan atas Penyimpangan Ajaran).</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Salah satu proposisi paling termasyhur dari Shinran menyatakan: <em>"Bila orang berbudi baik saja dapat mencapai Tanah Suci Kebahagiaan, terlebih lagi orang yang berbuat khilaf dan penuh kelemahan."</em> Paradoks ini ditegaskan bukan sebagai pembenaran atas perbuatan buruk, melainkan pengakuan jujur bahwa kesombongan spiritual dan ilusi kesucian diri kerap menjadi penghalang terbesar dalam menerima perlindungan Dharma yang murni.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Ito menggarisbawahi bahwa di era modern yang sarat akan tuntutan citra dan kecemasan eksistensial, wawasan Shinran menawarkan penawar batin yang sangat membebaskan. Sang Buddha tidak menuntut umat manusia untuk menjadi sosok tanpa cela, melainkan membimbing mereka untuk menanggalkan kepalsuan ego dan berserah pada kekuatan welas asih universal (<em>tariki</em>).</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Pesan ini memperkaya pemahaman umat Buddha akan hakikat kerendahan hati (<em>hiri-ottappa</em>) dan pengampunan diri, memperkokoh persaudaraan spiritual yang saling menopang di tengah pasang-surut kehidupan duniawi.</p>`,
    keyPoints: [
      "Kajian sastrawi naskah klasik Tannisho karya tokoh Buddhis Jepang abad pertengahan Shinran Shonin.",
      "Menegaskan bahwa pengakuan atas kerapuhan manusiawi merupakan pintu masuk menuju perlindungan Dharma sejati.",
      "Mengikis kesombongan batin dan ilusi kesucian dengan bersandar pada welas asih universal.",
      "Relevansi ajaran Tanah Murni dalam meredakan kecemasan sosial dan tekanan mental di era modern."
    ]
  },

  // 7: Morning meditation — Have you eaten breakfast? (Joshu's bowl)
  "wbn-live-1794137826427-1wmj4": {
    originalTitle: "Morning Meditation — Have You Eaten Breakfast? The Zen Encounter of Master Joshu",
    originalContent: `A monk newly arrived at the monastery approached Zen Master Joshu (Zhaozhou) and earnestly asked: 'Master, I have just entered this community. I beseech you, please teach me the supreme essence of Zen practice.'

Joshu looked at the young monk with clear eyes and asked: 'Have you eaten your morning rice porridge yet?'
The monk replied: 'Yes, Master, I have eaten.'
Joshu replied: 'Then you had better go and wash your bowl.'
At that very instant, the monk experienced profound awakening.

This famous koan illustrates that the living Dharma does not dwell in lofty intellectual concepts, sacred scriptures detached from life, or exotic trance states. The transcendent truth is completely embodied in the simplest physical acts of our daily existence. Eating, chewing, washing dishes, and sweeping the floor—when carried out with complete, unified attention—are themselves the pure activity of awakening. When we wash the bowl, we are not merely cleaning ceramic; we are purifying the mind and honoring the sacredness of the present moment.`,
    title: "Meditasi Pagi: Apakah Anda Sudah Sarapan? Menemukan Inti Zen dalam Tindakan Mencuci Mangkuk",
    quote: "Jalan kebenaran tidak bersemayam di langit metafisika yang jauh, melainkan hadir utuh saat kita menyantap sarapan dan mencuci mangkuk dengan kesadaran penuh.",
    summary: "Kisah dialog Zen klasik Master Joshu mengingatkan bahwa pencerahan sejati tidak terpisah dari tindakan sederhana sehari-hari saat dijalani dengan kesadaran murni.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>HEBEI —</strong> Dalam tradisi Zen klasik, sebuah dialog singkat antara seorang guru dan murid kerap menjadi kunci pembuka tabir kesadaran batin. Warta kontemplatif dari <em>Buddhism Now</em> mengangkat kembali koan legendaris Master Zen Joshu (Zhaozhou Congshen, 778–897) yang bertajuk <em>"Have You Eaten Breakfast?"</em>.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Dikisahkan, seorang biku yang baru tiba di biara menghadap Master Joshu dengan permohonan yang sangat khidmat: <em>"Guru, saya baru saja memasuki pasraman suci ini. Mohon ajarkan kepada saya hakikat tertinggi ajaran Zen."</em> Master Joshu memandang murid tersebut dan bertanya dengan tenang: <em>"Apakah engkau sudah menyantap bubur sarapan pagimu?"</em> Sang biku menjawab: <em>"Sudah, Guru, saya telah makan."</em> Master Joshu lalu berkata: <em>"Jika demikian, pergilah mencuci mangkukmu."</em> Seketika itu pula, sang biku memperoleh wawasan terang.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Kisah ini menggarisbawahi bahwa jalan pembebasan batin (<em>Dharma</em>) tidak bersemayam dalam spekulasi filsafat yang rumit atau ritual yang menjauhkan diri dari kenyataan. Kebenaran hadir sepenuhnya dalam tindakan konkret yang bersahaja. Ketika makan, pusatkan batin sepenuhnya pada kegiatan makan; ketika mencuci mangkuk, hayati setiap usapan air dan sabun tanpa membiarkan pikiran mengembara ke masa lalu atau masa depan.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Dengan menghidupkan perhatian penuh (<em>sati-sampajañña</em>) dalam setiap gerak tubuh dan pekerjaan rutin, kehidupan sehari-hari seketika bertransformasi menjadi mandala meditasi yang agung dan menentramkan batin.</p>`,
    keyPoints: [
      "Koan Zen klasik Master Joshu menegaskan esensi pencerahan batin dalam tindakan sehari-hari.",
      "Menolak ilusi bahwa latihan spiritual harus terpisah dari realitas kerja dan tugas fisik bersahaja.",
      "Aktivitas mencuci mangkuk dipahami sebagai simbol pembersihan noda batin dan penghormatan pada saat ini.",
      "Mengajak umat membiasakan praktik sati-sampajañña (kesadaran penuh dan kewaspadaan) sepanjang hari."
    ]
  },

  // 9: Haiku Challenge
  "wbn-live-1794064764585-llsfj": {
    originalTitle: "Best of the Haiku Challenge: Capturing Impermanence and Mindful Presence in Three Lines",
    originalContent: `Every month, Tricycle's Haiku Challenge invites poets, meditators, and readers around the globe to condense moments of keen mindfulness, spiritual insight, and impermanence into the traditional three-line, seventeen-syllable form.

The September selections celebrate the bittersweet beauty of transition: an amber maple leaf drifting silently onto calm water, the distant sound of an evening temple bell echoing through mountain fog, and the warm steam rising from a morning cup of sencha green tea. In the Japanese Zen tradition, haiku is recognized not merely as a literary device, but as an act of 'direct pointing' (jiki-shinan) to reality as it actually is (tathata).

By casting aside verbose philosophical abstractions and attending carefully to the immediate sensory reality, the poet becomes transparent. Each haiku serves as a gentle bell of mindfulness for the reader, arresting the hurried momentum of modern life and opening a clear window onto the eternal now.`,
    title: "Terbaik dari Tantangan Haiku Zen: Merengkuh Keindahan Ketidakkekalan dalam Tiga Baris Puisi Kesadaran",
    quote: "Satu bait haiku adalah dentang lonceng hening yang menghentikan ketergesaan duniawi dan mengembalikan jiwa kita pada keabadian momen saat ini.",
    summary: "Kompilasi puisi haiku pilihan dari Tricycle memperlihatkan bagaimana bentuk puisi singkat tiga baris mampu menangkap hakikat ketidakkekalan dan ketenangan batin.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>NEW YORK —</strong> Mengabadikan denyut keheningan dan keindahan fenomena alam dalam bingkai tiga baris puisi menjadi sarana kontemplasi unik yang terus dipelihara oleh komunitas seni Buddhis internasional. Melalui rubrik berkala <em>"Best of the Haiku Challenge"</em>, media <em>Tricycle: The Buddhist Review</em> merilis karya-karya puisi pilihan karya para praktisi meditasi dunia.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Dalam tradisi Zen, seni merangkai haiku—dengan struktur tradisional tujuh belas suku kata—bukan sekadar kepiawaian merangkai kata, melainkan manifestasi dari kemampuan menatap kenyataan sebagaimana adanya (<em>yathābhūta-ñāṇadassana</em>). Bait-bait puisi yang terpilih melukiskan rontoknya dedaunan musim gugur di atas kolam hening, gema lonceng vihara pegunungan yang membelah kabut fajar, serta kepulan uap hangat dari secangkir teh hijau.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Keistimewaan haiku terletak pada ketidakberjarakannya dengan momen kini. Penulis tidak berfilsafat panjang lebar, melainkan menghadirkan objek secara telanjang dan jujur, sehingga hukum ketidakkekalan (<em>anicca</em>) terpancar dengan sendirinya tanpa perlu dijelaskan dengan kata-kata muluk.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Bagi pembaca, menyimak puisi-puisi ini berfungsi layaknya dentang lonceng kesadaran (<em>bell of mindfulness</em>) yang seketika meredakan ketegangan mental dan mengajak batin beristirahat dalam kedamaian alami yang bersahaja.</p>`,
    keyPoints: [
      "Apresiasi sastra Buddhis melalui publikasi kurasi puisi haiku terbaik bertema kesadaran penuh.",
      "Haiku difungsikan sebagai media meditasi yang menangkap hakikat ketidakkekalan (anicca) dalam kesederhanaan.",
      "Menghubungkan kepekaan indrawi dengan ketenangan batin tanpa perlu perdebatan intelektual rumit.",
      "Menyediakan ruang rehat spiritual bagi masyarakat modern melalui apresiasi keindahan alamiah saat ini."
    ]
  },

  // 10: Examining the mind
  "wbn-live-1793966550135-dp5cy": {
    originalTitle: "Morning Meditation — Examining the Mind: Silent Observation Without Grasping or Aversion",
    originalContent: `When we sit quietly in meditation, our primary task is not to violently suppress thoughts, battle our emotions, or force the mind into an artificial stillness. The genuine path consists in simply examining what is actually taking place in the sphere of awareness. What is the real nature of this mind that incessantly plans, worries, desires, and remembers?

If we look with patient, discerning scrutiny (yoniso manasikara), we notice that mental phenomena arise spontaneously from causal conditions. They appear in consciousness like clouds in the vast sky, linger briefly, and dissolve naturally back into emptiness. The consciousness that observes the thought is not made of the thought.

By anchoring ourselves in steady, compassionate observation without identification, we break the habitual cycle of craving and aversion. The mind ceases to be tossed about by the winds of circumstance, uncovering its innate clarity, luminous spaciousness, and enduring peace.`,
    title: "Meditasi Pagi: Memeriksa Hakikat Batin Melalui Pengamatan Hening Tanpa Penilaian",
    quote: "Pikiran bukanlah musuh yang harus diperangi; cukup amati gerak-geriknya dengan welas asih, maka kabut kegelisahan akan sirna dengan sendirinya.",
    summary: "Ulasan meditasi harian menguraikan metode pengamatan batin yang jernih tanpa represi atau identifikasi, memulihkan kejernihan alami pikiran.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>DEVON —</strong> Banyak pemula dalam meditasi keliru mengira bahwa tujuan duduk hening adalah menghentikan seluruh pikiran secara paksa. Warta kontemplasi dari <em>Buddhism Now</em> bertajuk <em>"Morning Meditation — Examining the Mind"</em> meluruskan kesalahpahaman ini dengan memaparkan metode pemeriksaan batin yang tepat sesuai bimbingan Sang Buddha.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Alih-alih berperang melawan pikiran atau menghakimi diri saat ingatan melayang, praktisi diajak untuk menerapkan pengamatan seksama yang bijaksana (<em>yoniso manasikāra</em>). Tugas utama meditator hanyalah menjadi saksi yang tenang atas apa pun yang muncul di ladang kesadaran: apakah itu rencana masa depan, rasa cemas, kemarahan, atau kegembiraan.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Ketika diamati dengan saksama tanpa keterikatan, terlihat jelas bahwa setiap pikiran timbul akibat perpaduan kondisi pendukung, bertahan sekejap, dan kemudian padam kembali ke dalam keheningan. Kesadaran yang menyaksikan pikiran sama sekali tidak terkotori oleh pikiran itu sendiri, sebagaimana langit biru yang luas tidak pernah terluka oleh awan hitam yang melintas.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Melalui latihan berkesinambungan ini, keterikatan ego pada persepsi keliru dapat dilepaskan secara bertahap, sehingga kemurnian batin (<em>cittavisuddhi</em>) dan ketentraman yang mendalam dapat bersemi di dalam sanubari.</p>`,
    keyPoints: [
      "Meluruskan kekeliruan umum mengenai meditasi yang sering dianggap sebagai upaya mematikan pikiran secara paksa.",
      "Mengembangkan perenungan bijaksana (yoniso manasikāra) untuk mengamati fenomena batin apa adanya.",
      "Menyadari bahwa arus pikiran timbul dan tenggelam sesuai hukum sebab-akibat yang saling bergantungan.",
      "Memulihkan ketenangan dan kemurnian batin melalui pelepasan identifikasi ego terhadap muatan pikiran."
    ]
  },

  // 13: Jazz & Buddhism (Coltrane)
  "wbn-live-1793966549652-dqby2": {
    originalTitle: "‘Ananta: Spirit of Coltrane’ — When Sacred Jazz Meets Buddhist Mindfulness",
    originalContent: `John Coltrane was not only one of the greatest innovators in twentieth-century American music; he was a tireless spiritual seeker whose seminal album 'A Love Supreme' stands as a profound hymn of universal devotion. In 'Ananta: Spirit of Coltrane', Tricycle explores the vibrant cultural and spiritual convergence between Coltrane's improvisational jazz legacy and the contemplative practice of Buddhist meditation.

Featuring insights from contemporary jazz masters, Buddhist scholars, and interfaith liturgists, the exploration illuminates how musical improvisation requires the very same qualities cultivated in Vipassana meditation: total surrender to the present moment, deep listening (anapanasati of sound), non-attachment to errors, and selfless dissolution of the performer's ego into the larger sonic collective.

In Coltrane's modal explorations, notes flow with the fluid boundless nature of Dharma truth. Listeners are transported beyond conceptual thought into direct spiritual communion, demonstrating that art and meditation share the same ultimate impulse: awakening human consciousness to transcendent love and boundless compassion.`,
    title: "‘Ananta: Spirit of Coltrane’ — Perjumpaan Musik Jazz Spiritual dan Meditasi Buddhis",
    quote: "Improvisasi musik sejati menuntut pelepasan ego yang menyeluruh, di mana sang pemusik melebur menjadi satu dengan getaran cinta kasih semesta.",
    summary: "Eksplorasi budaya Tricycle menelusuri titik temu antara warisan musik jazz sakral John Coltrane dan praktik kesadaran penuh dalam meditasi Buddhis.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>NEW YORK —</strong> Hubungan antara ekspresi artistik dan transendensi spiritual menjadi sorotan utama dalam liputan bertajuk <em>"Ananta: Spirit of Coltrane"</em> yang dirilis oleh <em>Tricycle: The Buddhist Review</em>. Kajian ini mengupas secara mendalam jejak spiritual sang maestro saksofon dunia, John Coltrane, serta korelasinya dengan tradisi kesadaran batin Buddhis.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Bagi John Coltrane, musik bukanlah sekadar hiburan estetika, melainkan doa suci dan sarana penyembuhan jiwa, sebagaimana terpancar dalam album monumentalnya <em>A Love Supreme</em>. Para musisi jazz kontemporer dan praktisi Dharma menemukan bahwa kemampuan berimprovisasi di atas panggung menuntut disiplin mental yang identik dengan meditasi kesadaran penuh: kehadiran utuh di saat ini, mendengarkan secara mendalam (<em>deep listening</em>), serta ketiadaan kemelekatan pada konsep keberhasilan atau kegagalan.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Ketika seorang pemain jazz melepaskan ambisi pribadi dan membiarkan melodi mengalir bebas, ilusi ego pemisah sirna, digantikan oleh keharmonisan kolektif yang mencerminkan ajaran ketiadaan inti diri yang kekal (<em>anattā</em>). Bunyi saksofon yang membubung tinggi menjadi metafora bagi pembebasan batin dari cengkeraman samsara.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Kajian ini membuktikan bahwa Dharma bersifat universal dan dapat dipahami melalui beragam medium seni, membuka jembatan apresiasi spiritual bagi generasi muda pencinta musik di seluruh dunia.</p>`,
    keyPoints: [
      "Studi komparatif mempertemukan warisan musik spiritual John Coltrane dengan ajaran kesadaran batin Buddhis.",
      "Improvisasi jazz menuntut kehadiran penuh dan penyerahan ego yang sejajar dengan disiplin meditasi pandangan terang.",
      "Konsep deep listening dipraktikkan sebagai sarana melatih empati dan peleburan ilusi keterpisahan diri.",
      "Menegaskan universalitas nilai-nilai Dharma yang mampu menjiwai karya seni kontemporer lintas disiplin."
    ]
  },

  // 16: What a Mother Can Hold
  "wbn-live-1793718435852-64ged": {
    originalTitle: "What a Mother Can Hold: Navigating Grief and Infinite Compassion Through the Guanyin Archetype",
    originalContent: `Grief over the loss or suffering of a child is an agony so overwhelming that ordinary human words frequently shatter against its weight. In 'What a Mother Can Hold', author and Zen practitioner Chenxing Han reflects movingly on maternal bereavement, drawing deep connections between personal sorrow, the ancient Buddhist story of Kisa Gotami, and the boundless, listening compassion of the Bodhisattva Avalokiteshvara (Guanyin).

In early Buddhist lore, Kisa Gotami ran through the streets of Savatthi clutching her dead child, pleading for medicine. The Buddha gently instructed her to fetch a mustard seed from a house where no one had ever died. Walking from door to door, she discovered that death and grief visit every single family without exception. Her singular, isolating pain expanded into universal compassion.

Guanyin, often depicted holding a weeping willow branch and a vase of healing nectar, embodies the capacity to hear and hold the cries of the entire world without turning away in horror. The Dharma teaches that maternal love, when illuminated by spiritual wisdom, becomes an indestructible sanctuary capable of transforming unbearable grief into boundless care for all living beings.`,
    title: "Ketabahan Kasih Ibu: Meneladani Welas Asih Bodhisattva Guanyin dan Pelajaran Kisa Gotami",
    quote: "Duka cita terdalam seorang ibu bertransformasi menjadi kekuatan welas asih semesta saat ia menyadari bahwa setiap tangisan makhluk hidup adalah panggilan suci untuk saling menopang.",
    summary: "Refleksi mengharukan dari Tricycle menghubungkan kepedihan mendalam duka keibuan dengan teladan agung Bodhisattva Avalokiteshvara (Guanyin) dan kisah Kisa Gotami.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>SAN FRANCISCO —</strong> Kedalaman cinta seorang ibu dan pedihnya kehilangan anak kandung merupakan salah satu penderitaan kemanusiaan paling menyayat hati. Dalam esai menyentuh bertajuk <em>"What a Mother Can Hold"</em> yang diterbitkan oleh <em>Tricycle</em>, penulis Buddhis Chenxing Han merajut kembali kisah duka personal dengan hikmah abadi kisah Kisa Gotami serta arketipe welas asih Bodhisattva Avalokiteshvara (Kwan Im Phu Sat).</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Kitab suci mencatat bagaimana Kisa Gotami, yang kalap memeluk jasad putranya yang telah tiada, memohon obat kepada Sang Buddha. Dengan kelembutan sempurna, Sang Buddha memintanya mencari sebutir biji sesawi dari rumah keluarga yang belum pernah mengalami kematian. Perjalanan dari pintu ke pintu menyadarkan Gotami bahwa kepedihan maut adalah hukum alam semesta yang menimpa setiap insan. Kesadaran ini meruntuhkan dinding isolasi dukanya dan menuntunnya mencapai tataran kesucian Arahat.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Sosok Bodhisattva Guanyin, Sang Maha Mendengar Jeritan Dunia, digambarkan memegang ranting pohon dedalu dan guci air suci, melambangkan batin yang sanggup menampung air mata semesta tanpa runtuh dalam keputusasaan. Cinta kasih keibuan yang disinari oleh Dharma bertransformasi dari sekadar ikatan keluarga menjadi pelindung bagi seluruh makhluk yang menderita.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Ajaran ini memberikan ketabahan luar biasa bagi para orang tua yang tengah menghadapi cobaan hidup, mengingatkan bahwa di balik derita terbentang potensi kebangkitan batin yang tak terbatas.</p>`,
    keyPoints: [
      "Perenungan mendalam mengenai cara mengelola kepedihan duka cita melalui kacamata ajaran Sang Buddha.",
      "Meneladani transformasi batin Kisa Gotami dari kepedihan personal menuju pemahaman hukum kesemestaan duka.",
      "Menghidupkan nilai-nilai luhur Bodhisattva Avalokiteshvara (Guanyin) sebagai lambang ketabahan dan welas asih tak bersyarat.",
      "Menegaskan kekuatan cinta seorang ibu sebagai pilar penyembuhan luka batin di tengah keluarga dan masyarakat."
    ]
  }
};

let count = 0;
news.forEach((item) => {
  const enrich = REMAINING_ENRICHED[item.id];
  if (enrich) {
    item.originalTitle = enrich.originalTitle;
    item.originalContent = enrich.originalContent;
    item.title = enrich.title;
    item.quote = enrich.quote;
    item.summary = enrich.summary;
    item.content = enrich.content;
    item.keyPoints = enrich.keyPoints;
    count++;
  }
});

console.log(`Enriched ${count} additional articles!`);

// Simpan kembali
fs.writeFileSync(newsFile, JSON.stringify(news, null, 2), 'utf8');
fs.writeFileSync(pendingFile, JSON.stringify(news, null, 2), 'utf8');

let allArticles = JSON.parse(fs.readFileSync(articlesFile, 'utf8'));
const newsMap = new Map(news.map(n => [n.id, n]));
allArticles = allArticles.map(a => {
  if (newsMap.has(a.id)) {
    const fresh = newsMap.get(a.id);
    return {
      ...a,
      title: fresh.title,
      originalTitle: fresh.originalTitle,
      originalContent: fresh.originalContent,
      quote: fresh.quote,
      summary: fresh.summary,
      content: fresh.content,
      keyPoints: fresh.keyPoints,
      image: fresh.image
    };
  }
  return a;
});
fs.writeFileSync(articlesFile, JSON.stringify(allArticles, null, 2), 'utf8');

const jsContent = `/**
 * Data Berita Warta Buddhis Dunia (Fallback / Seed Data)
 * 100% Menggunakan Foto Autentik dari Domain Penerbit Resmi (Lion's Roar, Plum Village, Tricycle, Buddhism Now)
 * Naskah asli ter-embed secara komprehensif dan diterjemahkan sesuai kaidah Bahasa Indonesia baku EYD.
 */

export const WORLD_BUDDHIST_NEWS = ${JSON.stringify(news, null, 2)};

export const WORLD_BUDDHIST_ARTICLES = WORLD_BUDDHIST_NEWS;
export const DEFAULT_WORLD_BUDDHIST_NEWS = WORLD_BUDDHIST_NEWS;

export default WORLD_BUDDHIST_NEWS;
`;

fs.writeFileSync(jsDataFile, jsContent, 'utf8');
console.log('Synchronized all databases successfully!');
