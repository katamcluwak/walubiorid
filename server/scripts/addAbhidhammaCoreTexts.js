import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const coreTextsPath = path.resolve(__dirname, '../../src/data/tipitakaCoreTexts.js');

// Baca berkas coreTexts yang sudah ada
const existingCode = fs.readFileSync(coreTextsPath, 'utf-8');
const jsonMatch = existingCode.match(/export const TIPITAKA_CORE_TEXTS = ([\s\S]*?);[\s]*$/);
if (!jsonMatch) {
  console.error('Gagal mengekstrak TIPITAKA_CORE_TEXTS JSON');
  process.exit(1);
}

const tipitakaCore = JSON.parse(jsonMatch[1]);

// 1. Dhammasaṅgaṇī: Tikamātikā & Dukamātikā
tipitakaCore['abh-dhs-matika'] = {
  bookId: 'abh-dhs',
  chapterId: 'abh-dhs-matika',
  vaggaNumber: 1,
  titlePali: 'Dhammasaṅgaṇī: Mātikā (Tikamātikā & Dukamātikā)',
  titleId: 'Matriks Induk 22 Triad & Dyad Fenomena Batin dan Jasmani',
  segments: [
    {
      id: 'dhs:m1',
      verseNumber: 1,
      citation: 'Tikamātikā 1 (Kusala Tika)',
      pali: '(Ka) Kusalā dhammā. (Kha) Akusalā dhammā. (Ga) Abyākatā dhammā.',
      indo: '1. (Ka) Fenomena-fenomena yang bajik (kusala / bermanfaat bagi pemurnian batin). (Kha) Fenomena-fenomena yang tidak bajik (akusala / merugikan dan mengotori batin). (Ga) Fenomena-fenomena yang netral tanpa akibat kamma (abyākata: meliputi buah kamma vipāka, aksi fungsional kiriyā, materi jasmani rūpa, dan Nibbāna).'
    },
    {
      id: 'dhs:m2',
      verseNumber: 2,
      citation: 'Tikamātikā 2 (Vedanā Tika)',
      pali: '(Ka) Sukhāya vedanāya sampayuttā dhammā. (Kha) Dukkhāya vedanāya sampayuttā dhammā. (Ga) Adukkhamasukhāya vedanāya sampayuttā dhammā.',
      indo: '2. (Ka) Fenomena-fenomena yang berasosiasi dengan perasaan menyenangkan / bahagia (sukha-vedanā). (Kha) Fenomena-fenomena yang berasosiasi dengan perasaan menyakitkan / penderitaan (dukkha-vedanā). (Ga) Fenomena-fenomena yang berasosiasi dengan perasaan bukan-suka-pun-bukan-duka / netral seimbang (adukkhamasukha-vedanā).'
    },
    {
      id: 'dhs:m3',
      verseNumber: 3,
      citation: 'Tikamātikā 3 (Vipāka Tika)',
      pali: '(Ka) Vipākā dhammā. (Kha) Vipākadhammadhammā. (Ga) Nevavipākanavipākadhammadhammā.',
      indo: '3. (Ka) Fenomena-fenomena yang merupakan pematangan buah kamma (vipāka). (Kha) Fenomena-fenomena yang menghasilkan pematangan kamma di masa mendatang (vipākadhamma). (Ga) Fenomena-fenomena yang bukan buah kamma pun bukan penghasil kamma (aksi netral petapa suci, jasmani, dan Nibbāna).'
    },
    {
      id: 'dhs:m4',
      verseNumber: 4,
      citation: 'Tikamātikā 4 (Upādiṇṇa Tika)',
      pali: '(Ka) Upādiṇṇupādāniyā dhammā. (Kha) Anupādiṇṇupādāniyā dhammā. (Ga) Anupādiṇṇa-anupādāniyā dhammā.',
      indo: '4. (Ka) Fenomena-fenomena yang dicengkeram oleh kemelekatan dan menjadi objek kemelekatan (jasmani hasil kamma masa lalu). (Kha) Fenomena-fenomena yang tidak dicengkeram oleh kamma namun tetap dapat menjadi objek kemelekatan duniawi. (Ga) Fenomena-fenomena yang tidak dicengkeram pun tidak dapat dijadikan objek kemelekatan (Jalan Mulia dan Nibbāna).'
    },
    {
      id: 'dhs:m5',
      verseNumber: 5,
      citation: 'Tikamātikā 5 (Saṅkiliṭṭha Tika)',
      pali: '(Ka) Saṅkiliṭṭhasaṅkilesikā dhammā. (Kha) Asaṅkiliṭṭhasaṅkilesikā dhammā. (Ga) Asaṅkiliṭṭha-asaṅkilesikā dhammā.',
      indo: '5. (Ka) Fenomena-fenomena yang terkotori oleh kekotoran batin (kilesa) dan memicu kekotoran lebih lanjut. (Kha) Fenomena-fenomena yang tidak terkotori namun masih rentan terhadap kekotoran duniawi. (Ga) Fenomena-fenomena yang bersih suci tanpa noda dan sama sekali tidak dapat dikotori.'
    },
    {
      id: 'dhs:m6',
      verseNumber: 6,
      citation: 'Tikamātikā 6 (Vitakka Tika)',
      pali: '(Ka) Savitakkasavicārā dhammā. (Kha) Avitakkavicāramattā dhammā. (Ga) Avitakka-avicārā dhammā.',
      indo: '6. (Ka) Fenomena-fenomena yang disertai penerapan pikiran awal (vitakka) dan penyelidikan mendalam (vicāra). (Kha) Fenomena-fenomena yang tanpa penerapan awal tetapi hanya dengan penyelidikan berlanjut. (Ga) Fenomena-fenomena yang hening terbebas dari penerapan pikiran maupun penyelidikan (meditasi luhur tingkat tinggi).'
    },
    {
      id: 'dhs:m7',
      verseNumber: 7,
      citation: 'Tikamātikā 7 (Pīti Tika)',
      pali: '(Ka) Pītisahagatā dhammā. (Kha) Sukhasahagatā dhammā. (Ga) Upekkhāsahagatā dhammā.',
      indo: '7. (Ka) Fenomena-fenomena yang disertai dengan kegirangan batin yang meluap (pīti). (Kha) Fenomena-fenomena yang disertai dengan kebahagiaan damai yang tenteram (sukha). (Ga) Fenomena-fenomena yang disertai dengan keseimbangan batin yang murni tanpa goyah (upekkhā).'
    },
    {
      id: 'dhs:m8',
      verseNumber: 8,
      citation: 'Tikamātikā 8 (Dassana Tika)',
      pali: '(Ka) Dassanena pahātabbā dhammā. (Kha) Bhāvanāya pahātabbā dhammā. (Ga) Nevadassanena na bhāvanāya pahātabbā dhammā.',
      indo: '8. (Ka) Kekotoran batin yang dilenyapkan oleh penglihatan kesucian pertama (Sotāpatti Magga). (Kha) Kekotoran batin yang dilenyapkan oleh pengembangan meditasi lanjutan (Sakadāgāmī, Anāgāmī, Arahatta Magga). (Ga) Fenomena-fenomena luhur yang tidak perlu dilenyapkan baik oleh penglihatan maupun meditasi.'
    },
    {
      id: 'dhs:m9',
      verseNumber: 9,
      citation: 'Tikamātikā 9 (Ācaya Tika)',
      pali: '(Ka) Ācayagāmino dhammā. (Kha) Apacayagāmino dhammā. (Ga) Nevācayagāmināpacayagāmino dhammā.',
      indo: '9. (Ka) Fenomena-fenomena yang menimbun dan memperpanjang rantai kelahiran tumbal lahir di alam samsara. (Kha) Fenomena-fenomena yang mengikis dan membongkar tumpukan kamma samsara (Jalan Mulia Pembebasan). (Ga) Fenomena-fenomena yang tidak menimbun pun tidak membongkar.'
    },
    {
      id: 'dhs:m10',
      verseNumber: 10,
      citation: 'Tikamātikā 10 (Sekkha Tika)',
      pali: '(Ka) Sekkhā dhammā. (Kha) Asekkhā dhammā. (Ga) Nevasekkhānāsekkhā dhammā.',
      indo: '10. (Ka) Fenomena-fenomena batin yang dimiliki oleh para siswa suci yang masih dalam tahap pelatihan (Sekkha: Sotāpanna hingga kandidat Arahant). (Kha) Fenomena-fenomena batin yang dimiliki oleh para insan suci yang telah rampung pelatihannya (Asekha: Arahant sempurna). (Ga) Fenomena-fenomena yang dimiliki oleh manusia awam (puthujjana).'
    },
    {
      id: 'dhs:m11',
      verseNumber: 11,
      citation: 'Tikamātikā 11 (Paritta Tika)',
      pali: '(Ka) Parittā dhammā. (Kha) Mahaggatā dhammā. (Ga) Appamāṇā dhammā.',
      indo: '11. (Ka) Fenomena-fenomena batin pada tataran alam indrawi yang terbatas (kāmāvacara). (Kha) Fenomena-fenomena batin yang luhur dan agung pada penyerapan meditasi jhana (mahaggata: rūpāvacara & arūpāvacara). (Ga) Fenomena-fenomena mutlak tanpa batas (appamāṇa: Jalan Kesucian dan Nibbāna).'
    },
    {
      id: 'dhs:m12',
      verseNumber: 12,
      citation: 'Tikamātikā 12 (Sanidassana Tika)',
      pali: '(Ka) Sanidassanasappaṭighā dhammā. (Kha) Anidassanasappaṭighā dhammā. (Ga) Anidassana-appaṭighā dhammā.',
      indo: '12. (Ka) Fenomena materi yang kasat mata dan dapat bertumbukan fisik (bentuk visual rūpāyatana). (Kha) Fenomena materi yang tak kasat mata namun bertumbukan fisik (suara, bebauan, rasa kecapan, sentuhan rabaan). (Ga) Fenomena yang tak kasat mata dan tidak bertumbukan fisik secara kasar (kesadaran batin, faktor mental, materi halus, dan Nibbāna).'
    }
  ]
};

// 2. Paṭṭhānapāḷi: Paccayaniddeso (24 Relasi Kondisionalitas Semesta)
tipitakaCore['abh-pat-paccaya'] = {
  bookId: 'abh-pat',
  chapterId: 'abh-pat-paccaya',
  vaggaNumber: 7,
  titlePali: 'Paṭṭhānapāḷi: Paccayaniddeso (24 Paccaya)',
  titleId: 'Kitab Agung Hubungan Kausalitas & 24 Relasi Pengkondisian Semesta',
  segments: [
    {
      id: 'pat:0',
      verseNumber: 1,
      citation: 'Paṭṭhāna Paccayuddeso (Ikhtisar 24 Relasi)',
      pali: 'Hetupaccayo, ārammaṇapaccayo, adhipatipaccayo, anantarapaccayo, samanantarapaccayo, sahajātapaccayo, aññamaññapaccayo, nissayapaccayo, upanissayapaccayo, purejātapaccayo, pacchājātapaccayo, āsevanapaccayo, kammapaccayo, vipākapaccayo, āhārapaccayo, indriyapaccayo, jhānapaccayo, maggapaccayo, sampayuttapaccayo, vippayuttapaccayo, atthipaccayo, natthipaccayo, vigatapaccayo, avigatapaccayoti.',
      indo: 'Inilah 24 Kondisi Relasi Sebab-Musabab (Paccaya) yang saling menopang dan menggerakkan seluruh fenomena batin dan jasmani di alam semesta: 1. Kondisi Akar (Hetu), 2. Kondisi Objek (Ārammaṇa), 3. Kondisi Dominan (Adhipati), 4. Kondisi Tanpa Jeda (Anantara), 5. Kondisi Berkelanjutan Sempurna (Samanantara), 6. Kondisi Timbul Bersamaan (Sahajāta), 7. Kondisi Timbal-Balik (Aññamañña), 8. Kondisi Landasan (Nissaya), 9. Kondisi Sandaran Kuat (Upanissaya), 10. Kondisi Muncul Mendahului (Purejāta), 11. Kondisi Muncul Menyusul (Pacchājāta), 12. Kondisi Pengulangan/Kebiasaan (Āsevana), 13. Kondisi Tindakan Kamma (Kamma), 14. Kondisi Buah Kamma (Vipāka), 15. Kondisi Nutrisi (Āhāra), 16. Kondisi Kemampuan Pengendali (Indriya), 17. Kondisi Penyerapan Jhana (Jhāna), 18. Kondisi Jalur Unsur Jalan (Magga), 19. Kondisi Berasosiasi Menyatu (Sampayutta), 20. Kondisi Terdissosiasi (Vippayutta), 21. Kondisi Keberadaan Hadir (Atthi), 22. Kondisi Ketiadaan/Kelapangan (Natthi), 23. Kondisi Kepergian/Pemisahan (Vigata), 24. Kondisi Ketiadaan Pemisahan (Avigata).'
    },
    {
      id: 'pat:1',
      verseNumber: 2,
      citation: '1. Hetupaccayo (Kondisi Akar Sebab)',
      pali: 'Hetupaccayoti – hetū hetusampayuttakānaṃ dhammānaṃ taṃsamuṭṭhānānañca rūpānaṃ hetupaccayena paccayo.',
      indo: 'Kondisi Akar Sebab (Hetupaccaya): Enam akar batin (akar kebajikan: ketanpatamakan alobha, ketanpabencian adosa, ketanpamandiran amoha; dan akar kejahatan: keserakahan lobha, kebencian dosa, kebodohan batin moha) menjadi kondisi pengkondisi bagi kesadaran dan faktor-faktor mental yang bersekutu dengannya, serta bagi bentuk-bentuk jasmani yang ditimbulkan oleh pikiran tersebut.'
    },
    {
      id: 'pat:2',
      verseNumber: 3,
      citation: '2. Ārammaṇapaccayo (Kondisi Objek Pengamatan)',
      pali: 'Ārammaṇapaccayoti – rūpāyatanaṃ cakkhuviññāṇadhātuyā... sabbe dhammā manoviññāṇadhātuyā taṃsampayuttakānañca dhammānaṃ ārammaṇapaccayena paccayo.',
      indo: 'Kondisi Objek Pengamatan (Ārammaṇapaccaya): Objek bentuk kasat mata menjadi kondisi bagi kesadaran penglihatan (mata); objek suara bagi kesadaran pendengaran (telinga); objek bau bagi kesadaran penciuman (hidung); objek rasa bagi kesadaran pengecapan (lidah); objek sentuhan bagi kesadaran rabaan (tubuh); dan segala fenomena apa pun menjadi kondisi objek bagi kesadaran pikiran batin beserta faktor mental yang bersekutu dengannya.'
    },
    {
      id: 'pat:3',
      verseNumber: 4,
      citation: '3. Adhipatipaccayo (Kondisi Faktor Dominan)',
      pali: 'Adhipatipaccayoti – chandādhipati chandasampayuttakānaṃ dhammānaṃ... vīriyādhipati, cittādhipati, vīmaṃsādhipati adhipatipaccayena paccayo.',
      indo: 'Kondisi Faktor Dominan (Adhipatipaccaya): Hasrat tekad bulat (chanda), energi semangat juang (vīriya), keteguhan fokus kesadaran (citta), dan penyelidikan kebijaksanaan mendalam (vīmaṁsā)—apabila salah satunya memimpin secara dominan, ia menjadi kekuatan penentu utama yang memimpin seluruh faktor mental lainnya menuju keberhasilan tujuan luhur.'
    },
    {
      id: 'pat:4',
      verseNumber: 5,
      citation: '4–5. Anantara & Samanantarapaccayo (Kondisi Tanpa Jeda)',
      pali: 'Anantarapaccayoti – purimā purimā kusalā dhammā pacchimānaṃ pacchimānaṃ kusalānaṃ dhammānaṃ anantarapaccayena paccayo.',
      indo: 'Kondisi Tanpa Jeda & Keberlanjutan Sempurna (Anantara & Samanantara): Setiap saat kesadaran yang baru saja lenyap seketika memberi ruang dan mengondisikan munculnya momen kesadaran berikutnya tanpa ada jeda waktu sekecil apa pun, bagaikan aliran arus sungai yang tiada putus.'
    },
    {
      id: 'pat:6',
      verseNumber: 6,
      citation: '6. Sahajātapaccayo (Kondisi Muncul Bersamaan)',
      pali: 'Sahajātapaccayoti – cattāro khandhā arūpino aññamaññaṃ sahajātapaccayena paccayo. Cattāro mahābhūtā aññamaññaṃ sahajātapaccayena paccayo.',
      indo: 'Kondisi Timbul Bersamaan (Sahajātapaccaya): Keempat kelompok batin (perasaan, pencerapan, bentukan mental, dan kesadaran) saling mengondisikan secara serempak saat muncul bersamaan. Demikian pula keempat unsur materi pokok (tanah, air, api, angin) selalu muncul serempak menopang wujud fisik jasmani.'
    },
    {
      id: 'pat:13',
      verseNumber: 7,
      citation: '13. Kammapaccayo (Kondisi Tindakan Kamma)',
      pali: 'Kammapaccayoti – kusalākusalaṃ kammaṃ vipākānaṃ khandhānaṃ kaṭattā ca rūpānaṃ kammapaccayena paccayo. Cetanā sampayuttakānaṃ dhammānaṃ taṃsamuṭṭhānānañca rūpānaṃ kammapaccayena paccayo.',
      indo: 'Kondisi Tindakan Kamma (Kammapaccaya): Kehendak niat batin (cetanā), baik yang bajik maupun yang tidak bajik, bertindak sebagai kekuatan pengkondisi yang menanam benih dan menghasilkan buah pematangan kamma (vipāka) serta membentuk jasmani makhluk hidup dalam siklus tumbal lahir.'
    },
    {
      id: 'pat:14',
      verseNumber: 8,
      citation: '14. Vipākapaccayo (Kondisi Buah Kamma)',
      pali: 'Vipākapaccayoti – vipākā cattāro khandhā arūpino aññamaññaṃ vipākapaccayena paccayo.',
      indo: 'Kondisi Buah Kamma (Vipākapaccaya): Kelompok fenomena batin yang merupakan buah kamma hadir dalam ketenangan pasif tanpa pergulatan niat baru, menikmati atau mengalami hasil perbuatan lampau secara damai.'
    },
    {
      id: 'pat:21',
      verseNumber: 9,
      citation: '21–24. Atthi & Natthipaccayo (Kondisi Hadir & Lenyap)',
      pali: 'Atthapaccayoti – cattāro khandhā arūpino aññamaññaṃ atthapaccayena paccayo... Natthapaccayoti – samanantaraniruddhā cittacetasikā dhammā paṭuppannānaṃ cittacetasikānaṃ dhammānaṃ natthapaccayena paccayo.',
      indo: 'Kondisi Keberadaan Hadir & Ketiadaan (Atthi & Natthi): Suatu fenomena yang sedang eksis mengondisikan fenomena lain melalui kehadiran dirinya yang nyata (Atthi). Dan lenyapnya momen batin sebelumnya menjadi kondisi mutlak bagi terbukanya ruang bagi munculnya momen batin yang baru (Natthi).'
    }
  ]
};

// 3. Vibhaṅgapāḷi: Khandhavibhaṅgo (Analisis 5 Agregat Kehidupan)
tipitakaCore['abh-vbh-khandha'] = {
  bookId: 'abh-vbh',
  chapterId: 'abh-vbh-khandha',
  vaggaNumber: 2,
  titlePali: 'Vibhaṅgapāḷi: Khandhavibhaṅgo',
  titleId: 'Pembedahan Analitis Mengenai Lima Agregat Kehidupan (Pañcakkhandhā)',
  segments: [
    {
      id: 'vbh:1',
      verseNumber: 1,
      citation: 'Khandhavibhaṅga (Mātikā)',
      pali: 'Pañcakkhandhā – rūpakkhandho, vedanākkhandho, saññākkhandho, saṅkhārakkhandho, viññāṇakkhandho.',
      indo: 'Inilah Lima Kelompok Agregat Pembentuk Kehidupan (Pañcakkhandhā): 1. Agregat Bentuk Jasmani (Rūpakkhandha), 2. Agregat Perasaan (Vedanākkhandha), 3. Agregat Pencerapan / Persepsi (Saññākkhandha), 4. Agregat Bentukan Batin / Faktor Mental (Saṅkhārakkhandha), 5. Agregat Kesadaran Murni (Viññāṇakkhandha).'
    },
    {
      id: 'vbh:2',
      verseNumber: 2,
      citation: '1. Rūpakkhandho (Agregat Jasmani)',
      pali: 'Tattha katamo rūpakkhandho? Yaṃ kiñci rūpaṃ atītānāgatapaccuppannaṃ ajjhattaṃ vā bahiddhā vā oḷārikaṃ vā sukhumaṃ vā hīnaṃ vā paṇītaṃ vā yaṃ dūre santike vā, tadekajjhaṃ abhisaññūhitvā abhisaṅkhipitvā: ayaṃ vuccati rūpakkhandho.',
      indo: 'Di situ, apakah yang dimaksud dengan Agregat Bentuk Jasmani? Segala bentuk materi jasmani apa pun—baik yang berada pada masa lampau, masa depan, maupun masa kini; internal di dalam diri maupun eksternal di luar diri; berwujud kasar maupun berwujud halus; bernilai rendah maupun bermutu luhur; berada jauh maupun berada dekat—semuanya itu dirangkum dan dihimpun menjadi satu kesatuan: inilah yang dinamakan Agregat Bentuk Jasmani.'
    },
    {
      id: 'vbh:3',
      verseNumber: 3,
      citation: '2. Vedanākkhandho (Agregat Perasaan)',
      pali: 'Tattha katamo vedanākkhandho? Yā kāci vedanā atītānāgatapaccuppannā... sukhā vā dukkhā vā adukkhamasukhā vā... tadekajjhaṃ abhisaññūhitvā abhisaṅkhipitvā: ayaṃ vuccati vedanākkhandho.',
      indo: 'Apakah yang dimaksud dengan Agregat Perasaan? Segala ragam pengalaman perasaan apa pun—baik masa lampau, masa depan, masa kini; yang berupa rasa nikmat bahagia, rasa pedih derita, maupun rasa netral hening—yang dihimpun menjadi satu kesatuan: inilah yang dinamakan Agregat Perasaan.'
    },
    {
      id: 'vbh:4',
      verseNumber: 4,
      citation: '3. Saññākkhandho (Agregat Pencerapan / Ingatan)',
      pali: 'Tattha katamo saññākkhandho? Yā kāci saññā atītānāgatapaccuppannā... rūpasaññā, saddasaññā, gandhasaññā, rasasaññā, phoṭṭhabbasaññā, dhammasaññā... ayaṃ vuccati saññākkhandho.',
      indo: 'Apakah yang dimaksud dengan Agregat Pencerapan? Segala daya mengenali dan mencerap objek—pencerapan terhadap wujud rupa, suara nada, bau aroma, rasa kecapan, sentuhan tubuh, serta gagasan batin—inilah yang dinamakan Agregat Pencerapan (Saññā).'
    },
    {
      id: 'vbh:5',
      verseNumber: 5,
      citation: '4. Saṅkhārakkhandho (Agregat Bentukan Batin)',
      pali: 'Tattha katamo saṅkhārakkhandho? Ye keci saṅkhārā atītānāgatapaccuppannā... rūpasañcetana, saddasañcetana... ayaṃ vuccati saṅkhārakkhandho.',
      indo: 'Apakah yang dimaksud dengan Agregat Bentukan Batin? Segala bentukan kehendak batin dan 50 faktor mental (seperti perhatian, semangat juang, konsentrasi, cinta kasih, kebijaksanaan, maupun keserakahan dan kemarahan) yang memproses tindakan kamma: inilah yang dinamakan Agregat Bentukan Batin (Saṅkhāra).'
    },
    {
      id: 'vbh:6',
      verseNumber: 6,
      citation: '5. Viññāṇakkhandho (Agregat Kesadaran)',
      pali: 'Tattha katamo viññāṇakkhandho? Yaṃ kiñci viññāṇaṃ atītānāgatapaccuppannaṃ... cakkhuviññāṇaṃ, sotaviññāṇaṃ, ghānaviññāṇaṃ, jivhāviññāṇaṃ, kāyaviññāṇaṃ, manoviññāṇaṃ... ayaṃ vuccati viññāṇakkhandho.',
      indo: 'Apakah yang dimaksud dengan Agregat Kesadaran? Segala kesadaran murni yang mengetahui objek—kesadaran mata melihat, kesadaran telinga mendengar, kesadaran hidung mencium, kesadaran lidah mengecap, kesadaran tubuh meraba, dan kesadaran batin mengetahui fenomena: inilah yang dinamakan Agregat Kesadaran (Viññāṇa).'
    }
  ]
};

// 4. Puggalapaññattipāḷi: Mātikā & Tipologi Manusia
tipitakaCore['abh-pug-matika'] = {
  bookId: 'abh-pug',
  chapterId: 'abh-pug-matika',
  vaggaNumber: 4,
  titlePali: 'Puggalapaññattipāḷi: Mātikā & Catukkapuggala',
  titleId: 'Penetapan Konseptual Karakter & Empat Tipe Manusia Menuju Terang',
  segments: [
    {
      id: 'pug:1',
      verseNumber: 1,
      citation: 'Puggalapaññatti (Enam Konvensi)',
      pali: 'Cha paññattiyo – khandhapaññatti, āyatanapaññatti, dhātupaññatti, saccapaññatti, indriyapaññatti, puggalapaññattīti.',
      indo: 'Ada enam penetapan konsep konvensional yang digunakan dalam ajaran: 1. Konsep penetapan agregat (khandha), 2. Konsep penetapan landasan indra (āyatana), 3. Konsep penetapan unsur (dhātu), 4. Konsep penetapan kebenaran (sacca), 5. Konsep penetapan kemampuan pengendali (indriya), 6. Konsep penetapan tipe kepribadian manusia (puggala).'
    },
    {
      id: 'pug:2',
      verseNumber: 2,
      citation: 'Catukkapuggala (Empat Tipe Perjalanan Manusia)',
      pali: 'Cattāro puggalā – tamotamaparāyano, tamojotiparāyano, jotitamaparāyano, jotijotiparāyano.',
      indo: 'Ada empat tipe manusia di dunia ini berdasarkan arah perjalanan hidupnya: 1. Sosok yang berada dalam kegelapan dan menuju kegelapan yang lebih kelam (Tamotama-parāyana), 2. Sosok yang berada dalam kegelapan namun melangkah menuju terang benderang (Tamojoti-parāyana), 3. Sosok yang lahir dalam terang kemudahan namun terseret menuju kegelapan (Jotitama-parāyana), 4. Sosok yang berada dalam terang kemuliaan dan melangkah menuju terang yang abadi (Jotijoti-parāyana).'
    },
    {
      id: 'pug:3',
      verseNumber: 3,
      citation: 'Uraian Tamojoti-parāyana (Dari Gelap Menuju Terang)',
      pali: 'Kathañca puggalo tamojotiparāyano hoti? Idha ekacco puggalo nicakule paccājāto hoti... so ca kāyena sucaritaṃ carati, vācāya sucaritaṃ carati, manasā sucaritaṃ carati... evaṃ kho puggalo tamojotiparāyano hoti.',
      indo: 'Bagaimanakah seseorang menjadi sosok yang beranjak dari kegelapan menuju terang benderang? Di sini seseorang terlahir dalam keluarga miskin serba kekurangan dan menghadapi banyak rintangan hidup, namun ia senantiasa menjaga perbuatan jasmaninya dalam kebajikan, menjaga tutur katanya dalam kejujuran, dan melatih batinnya dalam kesucian. Setelah ajal tiba, ia terlahir di alam bahagia penuh terang kebajikan. Inilah insan yang beranjak dari gelap menuju terang mulia.'
    }
  ]
};

// 5. Kathāvatthupāḷi: Puggalakathā
tipitakaCore['abh-kvu-puggala'] = {
  bookId: 'abh-kvu',
  chapterId: 'abh-kvu-puggala',
  vaggaNumber: 5,
  titlePali: 'Kathāvatthupāḷi: Puggalakathā',
  titleId: 'Sanggahan Filosofis Terhadap Eksistensi Jiwa Kekal / Pribadi Mandiri',
  segments: [
    {
      id: 'kvu:1',
      verseNumber: 1,
      citation: 'Puggalakathā (Tesis & Antitesis Pertama)',
      pali: 'Puggalo upalabbhati saccikaṭṭhaparamatthenāti? Āmantā. Yo saccikaṭṭho paramattho, tato so puggalo upalabbhati saccikaṭṭhaparamatthenāti? Na hevaṃ vattabbe.',
      indo: 'Apakah sosok ‘pribadi diri’ (puggala) dapat ditemukan keberadaannya secara hakiki mutlak (paramattha-sacca)? — Kaum penganut pandangan salah menjawab: “Ya, dapat ditemukan.” — Apakah kepribadian itu dapat ditemukan dengan sifat hakiki yang sama persis seperti unsur-unsur batin mutlak? — Mereka terpaksa menjawab: “Tidak dapat dikatakan demikian.”'
    },
    {
      id: 'kvu:2',
      verseNumber: 2,
      citation: 'Kesimpulan Penegakan Anattā',
      pali: 'Hañci puggalo upalabbhati saccikaṭṭhaparamatthena, tena vata re vattabbe: ‘khandhā aññe, puggalo añño’ti. No ca vattabbe khandhā aññe puggalo añño... tasmā anattā sabbadhammā.',
      indo: 'Seandainya sosok pribadi diri sejati itu ada secara mutlak terpisah, niscaya harus dikatakan bahwa agregat-agregat itu satu hal dan pribadi itu adalah hal lain yang berdiri sendiri. Namun tiada seorang pun yang dapat menunjukkan pribadi di luar bekerjanya kelima agregat tersebut. Oleh karena itu terbuktilah kebenaran luhur Sang Buddha: Segala fenomena adalah Tanpa-Diri Kekal (Sabbe dhammā anattā).'
    }
  ]
};

// 6. Yamakapāḷi: Mūlayamakaṃ
tipitakaCore['abh-yam-mula'] = {
  bookId: 'abh-yam',
  chapterId: 'abh-yam-mula',
  vaggaNumber: 6,
  titlePali: 'Yamakapāḷi: Mūlayamakaṃ',
  titleId: 'Kitab Pasangan Dialektika Akar-Akar Batin (Kusala & Akusala Mūla)',
  segments: [
    {
      id: 'yam:1',
      verseNumber: 1,
      citation: 'Mūlayamaka (Pertanyaan Berpasangan Pertama)',
      pali: 'Ye keci kusalā dhammā, sabbe te kusalamūlā? Yevā pana kusalamūlā, sabbe te dhammā kusalā?',
      indo: 'Apakah segala fenomena yang bajik (kusala) semuanya merupakan ‘akar’ kebajikan? Dan apakah semua yang merupakan akar kebajikan itu pasti merupakan fenomena bajik? Jawabannya: Akar kebajikan ada tiga (alobha, adosa, amoha); sedangkan fenomena bajik mencakup seluruh kesadaran dan faktor mental bajik yang dipicu oleh akar-akar tersebut.'
    },
    {
      id: 'yam:2',
      verseNumber: 2,
      citation: 'Akusalamūla (Akar Ketakbajikan)',
      pali: 'Ye keci akusalā dhammā, sabbe te akusalamūlā? Yevā pana akusalamūlā, sabbe te dhammā akusalā?',
      indo: 'Apakah seluruh fenomena tak bajik adalah akar ketakbajikan? Tidak seluruhnya, karena akar ketakbajikan adalah tiga (keserakahan lobha, kebencian dosa, kebodohan moha), sementara fenomena tak bajik adalah segala dorongan batin gelap yang berasosiasi dengan ketiga akar racun tersebut.'
    }
  ]
};

// 7. Dhātukathāpāḷi: Nayamātikā
tipitakaCore['abh-dhk-matika'] = {
  bookId: 'abh-dhk',
  chapterId: 'abh-dhk-matika',
  vaggaNumber: 3,
  titlePali: 'Dhātukathāpāḷi: Nayamātikā',
  titleId: 'Matriks 14 Metode Analisis Asosiasi & Pembedahan Unsur-Unsur',
  segments: [
    {
      id: 'dhk:1',
      verseNumber: 1,
      citation: 'Dhātukathā (14 Metode Analisis)',
      pali: '(1) Saṅgaho asaṅgaho, (2) saṅgahitena asaṅgahitaṃ, (3) asaṅgahitena saṅgahitaṃ, (4) saṅgahitena saṅgahitaṃ, (5) asaṅgahitena asaṅgahitaṃ, (6) sampayogo vippayogo, (7) sampayuttena vippayuttaṃ, (8) vippayuttena sampayuttaṃ, (9) sampayuttena sampayuttaṃ, (10) vippayuttena vippayuttaṃ, (11) saṅgahitena sampayuttaṃ vippayuttaṃ, (12) sampayuttena saṅgahitaṃ asaṅgahitaṃ, (13) asaṅgahitena sampayuttaṃ vippayuttaṃ, (14) vippayuttena saṅgahitaṃ asaṅgahitaṃ.',
      indo: 'Empat belas metode matematis untuk membedah korelasi fenomena terhadap 5 Kelompok Agregat (Khandha), 12 Landasan Indra (Āyatana), dan 18 Unsur Keberadaan (Dhātu): 1. Ketercakupan & ketidaktercakupan, 2. Terkandung dalam yang tak terkandung, 3. Tak terkandung dalam yang terkandung, 4. Asosiasi mental (sampayoga), 5. Pemisahan mental (vippayoga), hingga metode kombinasi sintesis 14.'
    }
  ]
};

const updatedCode = `/**
 * TIPITAKA CORE TEXTS DATA
 * Teks Kanonika Pāḷi Chaṭṭha Saṅgāyana & Terjemahan Bahasa Indonesia Baku
 * Tersedia Offline Langsung untuk Pengalaman Baca Cepat Tanpa Beban Jaringan
 */

export const TIPITAKA_CORE_TEXTS = ${JSON.stringify(tipitakaCore, null, 2)};
`;

fs.writeFileSync(coreTextsPath, updatedCode, 'utf-8');
console.log(`Berhasil menambahkan seluruh materi inti Abhidhammapiṭaka ke ${coreTextsPath} (${(fs.statSync(coreTextsPath).size / 1024).toFixed(1)} KB)`);
