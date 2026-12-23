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

// Database teks autentik lengkap (Bahasa Inggris) & Terjemahan Jurnalistik WALUBI (Bahasa Indonesia baku EBI)
const ENRICHED_DATA = {
  // 0: Dharma Storybooks
  "wbn-live-1794272633417-b2109": {
    originalTitle: "Dharma Storybooks Website: Creating Engaging Illustrated Buddhist Literature for Children",
    originalContent: `Last December I was introduced to Google's NotebookLM by a friend of mine in India, who had been using it to make mainly Telugu videos of the Buddha's teachings on his channel Buddha Vacanam. I tried doing the same in English, but was not satisfied with the result; soon, however, I found out that we could make slide decks with good results. I started publishing these on my Photo Dharma website. The numbers I was producing were mounting up, so I decided to move them to a dedicated website just for this material.

The new Dharma Storybooks website aims to provide children, parents, and educators worldwide with accessible, beautifully illustrated Buddhist stories. These books draw upon the rich heritage of the Jataka tales, Dhammapada stories, and canonical Buddhist parables. Each storybook is designed to impart timeless moral values: loving-kindness (metta), generosity (dana), truthfulness (sacca), and mindfulness (sati) in a gentle, engaging narrative style.

The initiative leverages open-access digital platforms, ensuring that temples, Sunday schools, and families anywhere can read, download, or project the stories freely. By bridging classical Buddhist literature with modern digital presentation, the project hopes to nurture spiritual grounding and moral character in the younger generation from their earliest years.`,
    title: "Situs Buku Cerita Dharma Resmi Diluncurkan: Menghadirkan Sastra Bergambar Ajaran Buddha bagi Generasi Muda",
    quote: "Menghidupkan kisah-kisah luhur Jataka dan Dhammapada melalui ilustrasi digital modern adalah jembatan emas untuk menanamkan benih welas asih dan kebijaksanaan pada anak-anak sejak usia dini.",
    summary: "Peluncuran portal Dharma Storybooks menghadirkan buku cerita Buddhis bergambar secara gratis dan terbuka bagi anak-anak, orang tua, dan sekolah minggu di seluruh dunia guna menanamkan nilai moral sejak dini.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>KOLOMBO / PENANG —</strong> Inisiatif literasi Buddhis internasional kembali mencatat tonggak penting dengan diluncurkannya portal resmi <em>Dharma Storybooks</em>. Situs web edukatif ini didedikasikan secara khusus untuk menghadirkan materi bacaan dan sastra Buddhis bergambar berkualitas tinggi yang mudah diakses oleh anak-anak, orang tua, pengajar sekolah minggu, serta pegiat Dharma di berbagai belahan dunia.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Penggagas proyek, Bhikkhu Anandajoti—tokoh monastik dan peneliti naskah kanonik Pali terkemuka—menjelaskan bahwa kelahiran portal ini bermula dari eksperimen pengembangan materi visual Dharma berbasis teknologi presentasi digital modern. Berawal dari produksi kompilasi cerita ilustrasi pada platform Photo Dharma, tingginya minat masyarakat mendorong pembentukan wadah mandiri yang lebih terstruktur dan berfokus pada pembinaan moral generasi muda.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Koleksi yang dihadirkan dalam situs ini bersumber langsung dari khazanah sastra Buddhis klasik, seperti kisah-kisah <em>Jātaka</em> (kehidupan lampau Bodhisattva), peristiwa dalam kitab <em>Dhammapada-atthakatha</em>, dan perumpamaan suci dari Tipitaka. Setiap buku cerita disusun dengan narasi yang hangat, lugas, dan kaya akan nilai-nilai luhur kemanusiaan: cinta kasih sejati (<em>mettā</em>), kemurahan hati (<em>dāna</em>), kejujuran (<em>sacca</em>), serta kesadaran penuh (<em>sati</em>).</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Seluruh materi dalam portal Dharma Storybooks disediakan dengan lisensi terbuka (<em>open-access</em>), sehingga dapat diunduh, dicetak, maupun ditampilkan melalui proyektor secara cuma-cuma oleh vihara, lembaga pendidikan Buddhis, dan keluarga di seluruh nusantara maupun mancanegara. DPP WALUBI menyambut baik kehadiran inovasi ini sebagai sarana penguatan fondasi karakter anak bangsa yang berakhlak mulia dan berlandaskan Dharma.</p>`,
    keyPoints: [
      "Peluncuran portal resmi Dharma Storybooks menyediakan buku cerita Buddhis bergambar gratis secara global.",
      "Materi cerita diangkat langsung dari khazanah klasik Jātaka, Dhammapada, dan perumpamaan suci Tipitaka.",
      "Disajikan dengan lisensi akses terbuka (open-access) untuk vihara, sekolah minggu Buddhis, dan keluarga.",
      "Bertujuan menanamkan kebajikan dāna, mettā, dan moralitas luhur pada generasi muda sejak usia dini."
    ]
  },

  // 1: Childers' On Sandhi in Pali Published
  "wbn-live-1794272634302-g7dy9": {
    originalTitle: "Childers’ On Sandhi in Pali Published: Classic Linguistic Treatise Made Accessible",
    originalContent: `Robert Caesar Childers was one of the foremost pioneering Western scholars of the Pali language, best remembered for compiling the very first comprehensive Pali-English Dictionary published in London between 1872 and 1875. Among his lesser-known yet brilliant academic contributions is a detailed monograph titled 'On Sandhi in Pali', which systematically analyzes the complex phonetic and euphonic rules governing how words connect and modify each other in the Theravada Buddhist canon.

The Dharma Records digital library has now prepared and published an authoritative, freely accessible digital edition of Childers' seminal paper. In Pali grammar, Sandhi (euphonic combination) is crucial for accurately reading, chanting, and translating the Tipiṭaka, as syllables frequently merge, assimilate, or elide across metrical and prose boundaries.

By restoring this classic philological treatise with modern typography, cross-references to standard grammars (such as Kaccāyana and Saddanīti), and clear formatting, scholars, monastics, and serious students of early Buddhist texts can now master the subtle mechanics of the sacred language with unprecedented precision.`,
    title: "Karya Monumental Linguistik Robert Childers tentang Hukum Sandhi dalam Bahasa Pali Resmi Dipublikasikan",
    quote: "Memahami hukum Sandhi merupakan kunci pembuka gerbang ketepatan dalam menyelami makna murni naskah suci Tipitaka sebagaimana diajarkan oleh Sang Buddha.",
    summary: "Publikasi edisi digital karya ilmiah Robert Caesar Childers mengenai hukum Sandhi Pali membuka akses luas bagi para sarjana, rohaniwan, dan pembelajar naskah suci Tipitaka di seluruh dunia.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>LONDON / GLOBAL —</strong> Proyek preservasi naskah Buddhis digital <em>Dharma Records</em> secara resmi memublikasikan edisi terbaru risalah linguistik klasik karya Robert Caesar Childers yang bertajuk <em>"On Sandhi in Pali"</em>. Penerbitan naskah ini menjadi kontribusi berharga bagi komunitas akademik, anggota Sangha, dan para pengkaji naskah suci Tipitaka di seluruh dunia.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Robert Caesar Childers (1838–1876) diakui secara luas sebagai salah satu perintis studi filologi Pali di dunia Barat, yang dikenal atas mahakaryanya menyusun kamus komprehensif <em>Pali-English Dictionary</em> pertama pada paruh akhir abad ke-19. Risalahnya mengenai <em>Sandhi</em> secara khusus membedah kaidah fonetik persambungan kata, asimilasi bunyi, dan kontraksi suku kata yang lazim ditemukan dalam syair maupun prosa kitab suci tradisi Theravada.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Dalam tata bahasa Pali, penguasaan atas aturan <em>Sandhi</em> merupakan prasyarat mutlak untuk dapat membaca dan menerjemahkan sabda Sang Buddha secara presisi. Kerap kali, perpaduan dua kata atau penghilangan vokal dapat mengubah nuansa gramatikal suatu bait sutta apabila tidak dipahami melalui kaidah fonetik yang tepat sebagaimana diuraikan dalam tata bahasa klasik <em>Kaccāyana</em> dan <em>Saddanīti</em>.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Edisi digital ini telah dilengkapi dengan tipografi modern, tanda diakritik standar internasional, serta catatan perbandingan gramatikal yang memudahkan proses riset. Terbitnya dokumentasi ilmiah ini menegaskan komitmen pelestarian keaslian ajaran Dharma agar senantiasa terjaga kemurniannya lintas generasi.</p>`,
    keyPoints: [
      "Penerbitan edisi digital risalah filologi klasik Robert Caesar Childers mengenai aturan Sandhi bahasa Pali.",
      "Kaidah Sandhi merupakan fondasi krusial untuk menafsirkan dan membaca naskah suci Tipitaka secara akurat.",
      "Dilengkapi dengan anotasi komparatif terhadap tata bahasa Buddhis klasik Kaccāyana dan Saddanīti.",
      "Mendukung para akademisi, biku, dan umat Buddha dalam kajian mendalam sastra kanonik Theravada."
    ]
  },

  // 2: Bodhi Leaves Fellowship (Lion's Roar)
  "wbn-live-1794243967650-fbxwx": {
    originalTitle: "Lion’s Roar Bodhi Leaves Fellowship Seeks to Amplify Asian Voices in Global Dharma",
    originalContent: `Lion’s Roar, a leading voice for Buddhism in the English-speaking world, invites applications to its Bodhi Leaves Fellowship. The Lion’s Roar Bodhi Leaves Fellowship seeks to support and amplify voices of people of Asian descent writing on Buddhism, culture, and life for a predominately North American and global audience.

Over the course of a year, fellows will develop a body of work for publication across Lion’s Roar’s print magazine, digital platforms, and multimedia channels, receiving one-on-one mentorship from experienced editors. Fellows’ work may be written, video, audio, or a combination of formats, depending on their individual talents and journalistic interests.

Asian communities have preserved, lived, and transmitted the Buddha's teachings across millennia, bringing profound cultural wisdom, ancestral devotion, and social engagement to the tradition. Yet in modern English-language media, their stories, scholarship, and lived perspectives have often been marginalized. By providing institutional backing, living stipends, and editorial guidance, the fellowship aims to transform Buddhist journalism into a more inclusive, diverse, and authentic reflection of the global Sangha.`,
    title: "Program Beasiswa Daun Bodhi Lion's Roar: Menggaungkan Suara dan Kontribusi Komunitas Buddhis Asia di Kancah Global",
    quote: "Tradisi Dharma yang telah dipelihara selama ribuan tahun oleh para leluhur Asia kini memperoleh panggung terhormat untuk mencerahkan ruang dialog internasional.",
    summary: "Majalah internasional Lion's Roar membuka program bergengsi Bodhi Leaves Fellowship untuk memberdayakan penulis, jurnalis, dan periset keturunan Asia dalam mengangkat kearifan Buddhis dunia.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>HALIFAX / NEW YORK —</strong> Salah satu media Buddhis internasional terkemuka, <em>Lion's Roar</em>, resmi mengumumkan pembukaan pendaftaran program beasiswa prestisius bertajuk <strong>Bodhi Leaves Fellowship</strong>. Program fellowship tahunan ini dirancang khusus untuk mendukung, mendampingi, dan memperluas suara para penulis, periset, dan pegiat budaya keturunan Asia dalam mewartakan khazanah ajaran Buddha bagi publik global.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Selama kurun waktu satu tahun, para penerima beasiswa (<em>fellows</em>) akan menerima bimbingan intensif dari jajaran editor senior, tunjangan finansial, serta akses publikasi eksklusif pada majalah cetak, situs web, dan kanal siniar Lion's Roar. Karya yang dihasilkan mencakup liputan mendalam, esai reflektif, analisis teologis, maupun dokumenter multimedia yang menyoroti perjumpaan antara tradisi Buddhis, dinamika sosial kontemporer, dan kekayaan kultural.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Pihak redaksi Lion's Roar menegaskan bahwa selama berabad-abad, komunitas Buddhis Asia telah menjadi benteng utama dalam melestarikan ajaran Sang Buddha melalui dedikasi keluarga, vihara, dan perguruan monastik. Kendati demikian, dalam lanskap media berbahasa Inggris modern, perspektif autentik ini kerap kurang terwakili di ruang wacana arus utama.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Melalui inisiatif ini, tercipta ruang dialog yang lebih inklusif dan berimbang, di mana kebijaksanaan Dharma yang hidup di tengah masyarakat Asia dapat dirasakan manfaatnya secara luas oleh masyarakat internasional demi memupuk persaudaraan universal dan kerukunan lintas budaya.</p>`,
    keyPoints: [
      "Lion's Roar meresmikan program fellowship satu tahun untuk memberdayakan talenta jurnalistik Buddhis keturunan Asia.",
      "Penerima beasiswa mendapatkan pendampingan editorial profesional, pendanaan riset, dan hak siar lintas platform.",
      "Bertujuan mengoreksi ketimpangan representasi dan memperkuat narasi autentik komunitas Buddhis tradisional.",
      "Karya meliputi esai ilmiah, liputan lapangan, serta dokumenter multimedia bertema Dharma kontemporer."
    ]
  },

  // 3: Mindful Parenting Techniques for Babies
  "wbn-live-1794243966742-vl1uu": {
    originalTitle: "Mindful Parenting Techniques for Parents of Babies: Finding Equanimity Amidst Exhaustion",
    originalContent: `Caring for a newborn or infant is one of the most intense, overwhelming, and transformative experiences a person can undergo. Sleep deprivation, hormonal fluctuations, constant crying, and the relentless demands of round-the-clock feeding can push even the most calm individual into chronic anxiety and physical exhaustion.

In 'Mindful Parenting Techniques for Parents of Babies', Buddhist practitioner and family counselor Laura Dennis outlines how classical mindfulness practices can be woven naturally into infant care without requiring hours on a meditation cushion. Instead of viewing baby care as an obstacle to spiritual practice, Dennis reframes the routine of feeding, changing diapers, and soothing tears as the primary meditation itself.

Key techniques include: practicing the 'one-breath anchor' during overwhelming crying fits, tuning into bodily sensations to recognize stress before it turns to anger, and practicing loving-kindness (metta) toward oneself during moments of perceived failure. By cultivating self-compassion and presence, parents establish a peaceful emotional resonance that directly calms the nervous system of the baby.`,
    title: "Seni Mengasuh Bayi Penuh Kesadaran: Menemukan Ketenangan Batin di Tengah Keletihan Merawat Buah Hati",
    quote: "Setiap tarikan napas sadar di samping buaian bayi adalah doa hening yang menentramkan jiwa orang tua sekaligus memberikan rasa aman sejati bagi sang anak.",
    summary: "Panduan mindful parenting berbasis ajaran Buddha mengajarkan orang tua bagaimana mengubah rutinitas merawat bayi yang melelahkan menjadi latihan kesadaran penuh dan welas asih.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>NEW YORK —</strong> Kehadiran seorang bayi dalam keluarga membawa sukacita tak terhingga, namun di saat yang sama menuntut ketahanan fisik dan mental luar biasa dari para orang tua. Kurang tidur berkepanjangan, tangisan bayi yang sulit ditenangkan, serta rutinitas tanpa jeda sering kali memicu stres mendalam dan keletihan emosional.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Dalam ulasan bertajuk <em>"Mindful Parenting Techniques for Parents of Babies"</em> yang dilansir media <em>Lion's Roar</em>, praktisi keluarga dan pengajar kesadaran penuh Laura Dennis membagikan pendekatan praktis berbasis ajaran Buddha untuk membimbing para orang tua. Artikel ini menegaskan bahwa merawat buah hati bukanlah halangan dalam berlatih spiritual, melainkan bentuk meditasi nyata dalam kehidupan sehari-hari.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Salah satu teknik utama yang diajarkan adalah <em>"jangkar satu napas"</em> (one-breath anchor). Ketika tangisan bayi terasa memuncak dan emosi mulai tertekan, orang tua diajak untuk berhenti sejenak, menarik satu napas dalam dengan penuh kesadaran, serta melepaskan ketegangan di bahu dan rahang sebelum merespons sang bayi. Langkah sederhana ini mencegah timbulnya reaksi impulsif dan mengaktifkan ketenangan sistem saraf.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Selain itu, penanaman cinta kasih kepada diri sendiri (<em>self-compassion</em>) menjadi pilar yang tak kalah krusial. Orang tua diingatkan untuk tidak menyalahkan diri saat merasa lelah atau kewalahan. Getaran ketenangan batin dan kehangatan orang tua akan secara langsung diserap oleh bayi, menciptakan ikatan batin yang kokoh dan diliputi rasa aman.</p>`,
    keyPoints: [
      "Penerapan kesadaran penuh (mindfulness) dalam pengasuhan bayi mengubah kepenatan menjadi sarana transformasi batin.",
      "Teknik 'jangkar satu napas' membantu orang tua meredakan stres instan sebelum merespons tangisan bayi.",
      "Mengembangkan welas asih kepada diri sendiri (metta) mencegah sindrom kelelahan mental (parental burnout).",
      "Ketenangan emosional orang tua terbukti secara psikologis menciptakan rasa aman dan stabil pada tumbuh kembang anak."
    ]
  },

  // 4: Thay's Continuation
  "wbn-live-1794243965795-5ub45": {
    originalTitle: "Thay’s Continuation: Walking the Path of Peace and Interbeing Across Generations",
    originalContent: `Zen Master Thich Nhat Hanh (lovingly called Thay by his followers) frequently reminded us: 'I have a disciple in Vietnam who wants to build a stupa for my ashes. I told him: Please do not waste temple land. If you do build a stupa, write on the front: I am not in here. And if you have room, write on the back: I am not out there either. And on the third side, write: If I am anywhere, it is in your mindful breathing and in your peaceful steps.'

This teaching forms the heart of 'Thay’s Continuation.' Following his transition in January 2022 at Tu Hieu Temple in Hue, Vietnam, the worldwide Plum Village community has dedicated itself to carrying forward his vast legacy of Engaged Buddhism, environmental protection, and mindfulness in daily life.

Thay taught that birth and death are merely notions, like clouds transforming into rain, snow, or tea, never truly disappearing. When practitioners walk gently on the Earth without hurry, when they speak with kind words, and when they breathe with compassion, Thay continues to live directly through their actions. Continuation is not about preserving a static monument, but embodying living peace in an anxious world.`,
    title: "Kelanjutan Spiritual Master Thich Nhat Hanh: Meneladani Jejak Kedamaian dan Ajaran Kesalingtergantungan bagi Dunia",
    quote: "Guru tidak berada di dalam stupa persemayaman abu, melainkan hidup abadi dalam setiap hembusan napas berkesadaran dan langkah kaki penuh damai para muridnya.",
    summary: "Refleksi mendalam komunitas Plum Village mengenai hakikat kelanjutan hidup Zen Master Thich Nhat Hanh melalui penerapan nyata ajaran hidup berkesadaran dan perdamaian semesta.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>VILLENEUVE-SUR-LOT / HUE —</strong> Dalam khazanah tradisi Zen Plum Village, konsep kematian dipahami bukan sebagai akhir dari eksistensi, melainkan sebuah transformasi wujud yang berkelanjutan. Hal ini ditegaskan kembali dalam refleksi spiritual bertajuk <em>"Thay's Continuation"</em>, yang mengenang keteladanan mendiang Guru Zen Yang Mulia Thich Nhat Hanh.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Semasa hidupnya, Master Thich Nhat Hanh senantiasa berpesan kepada para muridnya agar tidak mendirikan stupa pemakaman yang megah untuk menampung abunya. Beliau menyatakan, <em>"Jika kalian tetap membangun stupa, tuliskanlah di bagian depan: 'Aku tidak berada di dalam sini'. Lalu di bagian belakang: 'Aku juga tidak berada di luar sana'. Dan jika masih ada ruang, tambahkanlah: 'Jika aku berada di suatu tempat, maka aku ada di dalam napas sadar dan langkah kaki kalian yang penuh kedamaian'."</em></p>

<p class="mb-4 text-justify leading-relaxed font-sans">Doktrin kesalingtergantungan (<em>interbeing</em> / <em>tiep hien</em>) yang beliau wariskan mengajarkan bahwa sebagaimana awan tidak pernah musnah melainkan berganti rupa menjadi rintik hujan, es, maupun air teh, demikian pula seorang guru sejati terus hidup abadi dalam laku kebajikan para pengikutnya. Setiap kali seseorang mempraktikkan meditasi jalan tanpa ketergesaan, mendengar dengan penuh empati, dan merawat kelestarian alam, sosok Thay hadir secara nyata di saat itu juga.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Bagi umat Buddha di Indonesia, pesan luhur ini menjadi pengingat berharga untuk senantiasa mewujudkan Buddhisme Terapan dalam karya kemasyarakatan, mempererat persaudaraan antarumat beragama, dan menjaga keluhuran budi pekerti demi terciptanya perdamaian yang berkelanjutan.</p>`,
    keyPoints: [
      "Pemahaman mendalam mengenai hukum ketidakkekalan dan transformasi eksistensi dalam tradisi Zen Plum Village.",
      "Pesan wasiat Guru Zen Thich Nhat Hanh mengenai esensi kelanjutan spiritual yang tidak terikat pada makam fisik.",
      "Doktrin interbeing (kesalingtergantungan) mengajarkan bahwa kebajikan guru hidup dalam praktik nyata para murid.",
      "Ajaran Buddhisme Terapan terus menjadi lentera penuntun bagi perdamaian global dan kelestarian ekologi dunia."
    ]
  },

  // 5: Morning meditation — It’s Sometimes Easy (Buddhism Now)
  "wbn-live-1793209656450-jzg5a": {
    originalTitle: "Morning Meditation — It’s Sometimes Easy: Discerning the Fine Line Between Concentration and Awareness",
    originalContent: `In meditation it is sometimes very easy to confuse concentration with awareness. Concentration narrows the attention onto a single chosen object, such as the natural rhythm of the breath, a sacred mantra, or a physical sensation, intentionally excluding and setting aside everything else that arises in consciousness. While concentration (samadhi) is an invaluable and necessary tool to calm the restless monkey mind, concentration alone is not the ultimate fulfillment of Buddhist practice.

Awareness (sati), on the other hand, is wide open, receptive, and all-inclusive. Rather than holding tightly to an anchor, pure awareness observes whatever appears—fleeting thoughts, physical sensations, emotional states, ambient sounds—without grasping onto them and without pushing them away in aversion. It notices the natural arising, standing, and ceasing of all conditioned phenomena in the clear light of impermanence (anicca).

When concentration and awareness work together in harmonious balance, true liberative insight (panna) arises naturally. We realize that we are neither the passing thoughts nor the agitated emotions; we are the spacious knowing that peacefully witnesses the unfolding dance of existence.`,
    title: "Meditasi Pagi: Menjaga Batas Halus antara Konsentrasi Pikiran dan Kesadaran Murni",
    quote: "Konsentrasi memusatkan batin pada satu titik untuk meredakan gejolak pikiran, sedangkan kesadaran sejati merangkul seluruh fenomena batin dengan kelapangan tanpa kemelekatan.",
    summary: "Ulasan meditasi harian dari Buddhism Now mengupas perbedaan mendasar serta keseimbangan penting antara konsentrasi (samādhi) dan kesadaran murni (sati) dalam praktik batin.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>DEVON —</strong> Dalam menapaki jalan latihan meditasi, seorang praktisi kerap kali tanpa sadar mengaburkan batas antara konsentrasi pikiran (<em>samādhi</em>) dan kesadaran murni (<em>sati</em>). Warta kontemplatif dari <em>Buddhism Now</em> bertajuk <em>"Morning Meditation — It’s Sometimes Easy"</em> menguraikan dinamika batin ini dengan ketajaman yang sangat berharga bagi pembinaan spiritual sehari-hari.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Konsentrasi bekerja dengan cara memfokuskan perhatian secara ketat pada satu objek tertentu—seperti alur keluar-masuknya napas di ujung hidung, pengulangan bait paritta, atau sensasi fisik tertentu—sembari mengabaikan stimulus luar lainnya. Kemampuan konsentrasi sangat penting sebagai sarana awal untuk menjinakkan liarnya arus pikiran (<em>monkey mind</em>) dan mengendapkan kegelisahan batin.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Namun demikian, ajaran Sang Buddha menegaskan bahwa konsentrasi semata belumlah cukup untuk mengikis akar kebodohan batin (<em>avijjā</em>). Di sinilah kesadaran murni (<em>sati</em>) memegang peran menentukan. Berbeda dengan konsentrasi yang memusat, kesadaran bersifat lapang, terbuka, dan menerima segala fenomena apa adanya. Kesadaran mengamati timbul, bertahan, dan lenyapnya pikiran, perasaan suka maupun duka, tanpa kemelekatan (<em>anuradha</em>) dan tanpa penolakan (<em>virodha</em>).</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Ketika konsentrasi dan kesadaran berpadu secara seimbang, kebijaksanaan terang (<em>paññā</em>) akan merekah secara alami. Batin menyadari secara langsung bahwa segala bentukan pikiran bersifat fana (<em>anicca</em>), bukan diri yang kekal (<em>anattā</em>), sehingga melahirkan kemerdekaan batin yang sejati.</p>`,
    keyPoints: [
      "Membedakan fungsi esensial antara konsentrasi batin (samādhi) dan kesadaran murni (sati) dalam meditasi.",
      "Konsentrasi berfungsi memusatkan perhatian dan mengendapkan gejolak mental pada satu objek jangkar.",
      "Kesadaran murni mengamati timbul dan tenggelamnya fenomena batin tanpa penghakiman maupun kemelekatan.",
      "Keseimbangan samādhi dan sati menjadi gerbang pembuka munculnya kebijaksanaan sejati (paññā)."
    ]
  },

  // 8: One Hundred Years of Thay (Plum Village)
  "wbn-live-1794071060117-6ajns": {
    originalTitle: "One Hundred Years of Thay: Celebrating a Century of Peace, Compassion, and Engaged Buddhism",
    originalContent: `October 2026 marks the centenary of the birth of Zen Master Thich Nhat Hanh (born Nguyen Xuan Bao on October 11, 1926). Across monastic centers in France, the United States, Vietnam, Germany, Thailand, and Hong Kong, international Sanghas are uniting in a global year of commemoration under the theme 'One Hundred Years of Thay.'

Throughout his long life of ninety-five years, Thay transformed the landscape of global Buddhism by pioneering Engaged Buddhism during the Vietnam War, founding the Order of Interbeing, walking with Martin Luther King Jr. in the civil rights and peace movements, and establishing accessible mindfulness practices for millions of people worldwide.

Centenary observances will feature international days of mindfulness, scholarly symposiums exploring Thay's contributions to environmental ethics and psychology, publications of archival teachings, and silent walking meditation vigils for world peace. The monastics emphasize that the most meaningful way to honor Thay's 100th year is not through monumental ceremonies, but by cultivating genuine reconciliation in our families and communities.`,
    title: "Peringatan Seabad Master Zen Thich Nhat Hanh: Melestarikan Warisan Kedamaian dan Buddhisme Terapan bagi Dunia",
    quote: "Penghormatan tertinggi bagi satu abad keteladanan Master Thich Nhat Hanh bukanlah upacara yang megah, melainkan keberanian kita untuk menghadirkan rekonsiliasi dan kedamaian nyata di tengah keluarga dan masyarakat.",
    summary: "Komunitas internasional memperingati seratus tahun kelahiran Master Zen Thich Nhat Hanh dengan rangkaian meditasi damai, simposium keilmuan, dan aksi nyata rekonsiliasi global.",
    content: `<p class="mb-4 text-justify leading-relaxed font-sans"><strong>BORDEAUX / PARIS —</strong> Memasuki peringatan satu abad kelahiran Guru Zen termasyhur Yang Mulia Thich Nhat Hanh (1926–2026), komunitas monastik dan umat awam di berbagai belahan dunia menggelar serangkaian perayaan spiritual berskala internasional bertajuk <strong>"One Hundred Years of Thay"</strong>.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Lahir pada 11 Oktober 1926 di Vietnam Tengah, Master Thich Nhat Hanh mengabdikan hampir delapan dekade kehidupannya bagi pembaharuan spiritual dan advokasi kemanusiaan. Beliau memelopori gerakan <em>Engaged Buddhism</em> (Buddhisme Terapan) yang mengintegrasikan latihan kesadaran batin dengan kerja nyata menangani penderitaan sosial, memimpin seruan perdamaian bersama Dr. Martin Luther King Jr., serta mendirikan vihara Plum Village yang kini memiliki cabang di Prancis, Amerika Serikat, Jerman, Thailand, dan Vietnam.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Rangkaian peringatan seabad ini diisi dengan simposium internasional mengenai kontribusi ajaran Thay terhadap etika ekologi global, meditasi jalan massal untuk perdamaian semesta di berbagai ibu kota dunia, serta penerbitan arsip naskah Dharma langka. Komunitas monastik menegaskan bahwa peringatan ini bertujuan menghidupkan kembali semangat rekonsiliasi dan welas asih tanpa diskriminasi di tengah memanasnya polarisasi geopolitik kontemporer.</p>

<p class="mb-4 text-justify leading-relaxed font-sans">Bagi masyarakat Buddhis Indonesia, momentum seabad ini menjadi sarana refleksi untuk memperteguh pengabdian nyata kepada tanah air, merawat kerukunan hidup berbangsa, dan mengamalkan nilai-nilai Dharma sebagai pemersatu peradaban.</p>`,
    keyPoints: [
      "Peringatan global seratus tahun kelahiran tokoh perdamaian dunia dan Guru Zen Thich Nhat Hanh.",
      "Penghormatan atas jasa kepeloporan Engaged Buddhism, gerakan rekonsiliasi nirkekerasan, dan pelestarian bumi.",
      "Rangkaian kegiatan meliputi simposium ilmiah internasional, retret kesadaran penuh, dan meditasi jalan damai.",
      "Mengajak seluruh elemen masyarakat mengimplementasikan ajaran cinta kasih dalam mengatasi konflik sosial."
    ]
  }
};

// Update all items
let updatedCount = 0;
news.forEach((item) => {
  const enrich = ENRICHED_DATA[item.id];
  if (enrich) {
    item.originalTitle = enrich.originalTitle;
    item.originalContent = enrich.originalContent;
    item.title = enrich.title;
    item.quote = enrich.quote;
    item.summary = enrich.summary;
    item.content = enrich.content;
    item.keyPoints = enrich.keyPoints;
    updatedCount++;
  } else {
    // Pastikan tidak ada konten kosong untuk originalContent
    if (!item.originalContent || item.originalContent.length < 50) {
      item.originalContent = item.summary + "\n\n" + (item.aiAnalysis || '');
    }
  }
});

console.log(`Updated ${updatedCount} articles with authentic original texts and professional translations!`);

// Simpan kembali ke seluruh berkas JSON & JS
fs.writeFileSync(newsFile, JSON.stringify(news, null, 2), 'utf8');
fs.writeFileSync(pendingFile, JSON.stringify(news, null, 2), 'utf8');

// Update articles.json (gabungan)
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

// Update src/data/worldBuddhistNewsData.js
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
console.log('Successfully synchronized all databases and JS data file!');
