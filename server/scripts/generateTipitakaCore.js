import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';
import { translateTextNMT } from '../buddhistNewsFetcher.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VAGGAS = [
  { id: 'dhp-v1', uid: 'dhp1-20', number: 1, titlePali: 'Yamakavagga', titleId: 'Bait Berpasangan' },
  { id: 'dhp-v2', uid: 'dhp21-32', number: 2, titlePali: 'Appamādavagga', titleId: 'Kewaspadaan Batin' },
  { id: 'dhp-v3', uid: 'dhp33-43', number: 3, titlePali: 'Cittavagga', titleId: 'Karakteristik Pikiran' },
  { id: 'dhp-v4', uid: 'dhp44-59', number: 4, titlePali: 'Pupphavagga', titleId: 'Bunga Kehidupan' },
  { id: 'dhp-v5', uid: 'dhp60-75', number: 5, titlePali: 'Bālavagga', titleId: 'Orang Lengah / Bodoh' },
  { id: 'dhp-v6', uid: 'dhp76-89', number: 6, titlePali: 'Paṇḍitavagga', titleId: 'Orang Bijaksana' },
  { id: 'dhp-v7', uid: 'dhp90-99', number: 7, titlePali: 'Arahantavagga', titleId: 'Sosok Suci Yang Bebas' },
  { id: 'dhp-v8', uid: 'dhp100-115', number: 8, titlePali: 'Sahassavagga', titleId: 'Kebaikan Ribuan Kata' },
  { id: 'dhp-v9', uid: 'dhp116-128', number: 9, titlePali: 'Pāpavagga', titleId: 'Kejahatan & Dampaknya' },
  { id: 'dhp-v10', uid: 'dhp129-145', number: 10, titlePali: 'Daṇḍavagga', titleId: 'Hukuman & Kekerasan' },
  { id: 'dhp-v11', uid: 'dhp146-156', number: 11, titlePali: 'Jarāvagga', titleId: 'Kerapuhan Usia Tua' },
  { id: 'dhp-v12', uid: 'dhp157-166', number: 12, titlePali: 'Attavagga', titleId: 'Menaklukkan Diri Sendiri' },
  { id: 'dhp-v13', uid: 'dhp167-178', number: 13, titlePali: 'Lokavagga', titleId: 'Dunia & Keterikatan' },
  { id: 'dhp-v14', uid: 'dhp179-196', number: 14, titlePali: 'Buddhavagga', titleId: 'Kualitas Sang Buddha' },
  { id: 'dhp-v15', uid: 'dhp197-208', number: 15, titlePali: 'Sukhavagga', titleId: 'Kebahagiaan Sejati' },
  { id: 'dhp-v16', uid: 'dhp209-220', number: 16, titlePali: 'Piyavagga', titleId: 'Kecintaan & Kemelekatan' },
  { id: 'dhp-v17', uid: 'dhp221-234', number: 17, titlePali: 'Kodhavagga', titleId: 'Kemarahan & Kebencian' },
  { id: 'dhp-v18', uid: 'dhp235-255', number: 18, titlePali: 'Malavagga', titleId: 'Noda & Kekotoran Batin' },
  { id: 'dhp-v19', uid: 'dhp256-272', number: 19, titlePali: 'Dhammaṭṭhavagga', titleId: 'Tegak di Atas Dharma' },
  { id: 'dhp-v20', uid: 'dhp273-289', number: 20, titlePali: 'Maggavagga', titleId: 'Jalan Mulia Berunsur Delapan' },
  { id: 'dhp-v21', uid: 'dhp290-305', number: 21, titlePali: 'Pakiṇṇakavagga', titleId: 'Untaian Renungan Beragam' },
  { id: 'dhp-v22', uid: 'dhp306-319', number: 22, titlePali: 'Nirayavagga', titleId: 'Kondisi Runtuh / Neraka' },
  { id: 'dhp-v23', uid: 'dhp320-333', number: 23, titlePali: 'Nāgavagga', titleId: 'Kekuatan Gajah Luhur' },
  { id: 'dhp-v24', uid: 'dhp334-359', number: 24, titlePali: 'Taṇhāvagga', titleId: 'Jerat Keinginan Rendahan' },
  { id: 'dhp-v25', uid: 'dhp360-382', number: 25, titlePali: 'Bhikkhuvagga', titleId: 'Sang Petapa Sejati' },
  { id: 'dhp-v26', uid: 'dhp383-423', number: 26, titlePali: 'Brāhmaṇavagga', titleId: 'Insan Suci Brahmana Sejati' }
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

function refineIndonesianText(text) {
  if (!text) return '';
  return text
    .replace(/\bpengemis\b/gi, 'bhikkhu')
    .replace(/\bpara pengemis\b/gi, 'para bhikkhu')
    .replace(/\byang terberkahi\b/gi, 'Sang Bhagavā')
    .replace(/\bOrang Yang Terberkahi\b/gi, 'Sang Bhagavā')
    .replace(/\btak bertuan\b/gi, 'tanpa-diri (anattā)')
    .replace(/\bketidakkekalan\b/gi, 'ketidakkekalan (anicca)')
    .replace(/\bpenderitaan\b/gi, 'penderitaan (dukkha)')
    .replace(/\bhaus\b/gi, 'kehausan nafsu (taṇhā)')
    .trim();
}

async function run() {
  console.log('Generating complete Tipitaka Core Texts...');
  const tipitakaCore = {};

  for (const vagga of VAGGAS) {
    console.log(`Fetching ${vagga.uid} (${vagga.titlePali})...`);
    try {
      const data = await fetchJson(`https://suttacentral.net/api/bilarasuttas/${vagga.uid}/sujato`);
      const versesMap = {};

      for (const [key, text] of Object.entries(data.root_text || {})) {
        if (key.includes(':0.')) continue;
        const [vId] = key.split(':');
        if (!versesMap[vId]) {
          versesMap[vId] = {
            id: vId,
            paliLines: [],
            enLines: []
          };
        }
        versesMap[vId].paliLines.push(text.trim());
        if (data.translation_text && data.translation_text[key]) {
          versesMap[vId].enLines.push(data.translation_text[key].trim());
        }
      }

      const segments = [];
      const vIds = Object.keys(versesMap);

      for (const vId of vIds) {
        const item = versesMap[vId];
        const verseNumber = vId.replace('dhp', '');
        const paliText = item.paliLines.join(' ');
        const enText = item.enLines.join(' ');
        
        let idText = '';
        if (enText) {
          try {
            const rawId = await translateTextNMT(enText);
            idText = refineIndonesianText(rawId);
          } catch (e) {
            idText = refineIndonesianText(enText);
          }
        }

        segments.push({
          id: vId,
          verseNumber: parseInt(verseNumber, 10) || 1,
          citation: `Dhammapada ${verseNumber}`,
          pali: paliText,
          indo: idText || 'Terjemahan bahasa Indonesia sedang diverifikasi.'
        });
      }

      tipitakaCore[vagga.id] = {
        bookId: 'kn-dhp',
        chapterId: vagga.id,
        vaggaNumber: vagga.number,
        titlePali: vagga.titlePali,
        titleId: vagga.titleId,
        segments
      };

      console.log(`Saved ${vagga.id}: ${segments.length} verses.`);
    } catch (err) {
      console.error(`Failed ${vagga.uid}:`, err.message);
    }
  }

  // Add the Essential Parittas
  console.log('Adding Essential Parittas...');
  
  // 1. Maṅgala Sutta
  tipitakaCore['paritta-manggala'] = {
    bookId: 'kn-paritta',
    chapterId: 'paritta-manggala',
    vaggaNumber: 1,
    titlePali: 'Maṅgala Sutta (Khp 5 / Sn 2.4)',
    titleId: '38 Berkah Hidup Tertinggi',
    segments: [
      {
        id: 'khp5:1',
        verseNumber: 1,
        citation: 'Maṅgala Sutta 1 (Nidāna)',
        pali: 'Evaṁ me sutaṁ— ekaṁ samayaṁ bhagavā sāvatthiyaṁ viharati jetavane anāthapiṇḍikassa ārāme. Atha kho aññatarā devatā abhikkantāya rattiyā abhikkantavaṇṇā kevalakappaṁ jetavanaṁ obhāsetvā yena bhagavā tenupasaṅkami; upasaṅkamitvā bhagavantaṁ abhivādetvā ekamantaṁ aṭṭhāsi. Ekamantaṁ ṭhitā kho sā devatā bhagavantaṁ gāthāya ajjhabhāsi:',
        indo: 'Demikianlah yang telah saya dengar: Pada suatu ketika Sang Bhagavā berdiam di dekat kota Sāvatthī, di Hutan Jeta, di vihāra Anāthapiṇḍika. Menjelang fajar, sesosok dewa dengan kecemerlangan yang amat indah menerangi seluruh Hutan Jeta, mendekati Sang Bhagavā. Setelah mendekati dan menghormat Sang Bhagavā, ia berdiri di satu sisi yang pantas dan memohon dengan syair gāthā:'
      },
      {
        id: 'khp5:2',
        verseNumber: 2,
        citation: 'Maṅgala Sutta 2',
        pali: '“Bahū devā manussā ca, maṅgalāni acintayuṁ; Ākaṅkhamānā sotthānaṁ, brūhi maṅgalamuttamaṁ”.',
        indo: '“Banyak dewa dan manusia yang mendambakan kebahagiaan dan kesejahteraan telah memikirkan tentang apakah sesungguhnya berkah itu. Mohon babarkanlah kepada kami, ya Bhagavā, apakah berkah utama yang tertinggi itu.”'
      },
      {
        id: 'khp5:3',
        verseNumber: 3,
        citation: 'Maṅgala Sutta 3 (Berkah 1–3)',
        pali: '“Asevanā ca bālānaṁ, paṇḍitānañca sevanā; Pūjā ca pūjanīyānaṁ, etaṁ maṅgalamuttamaṁ.',
        indo: '“Tak bergaul dengan orang-orang yang bodoh dan lengah, bergaul erat dengan orang-orang yang bijaksana, serta menghormati dan memuliakan mereka yang patut dihormati; inilah Berkah Utama.”'
      },
      {
        id: 'khp5:4',
        verseNumber: 4,
        citation: 'Maṅgala Sutta 4 (Berkah 4–6)',
        pali: 'Patirūpadesavāso ca, pubbe ca katapuññatā; Attasammāpaṇidhi ca, etaṁ maṅgalamuttamaṁ.',
        indo: '“Tinggal di lingkungan dan tempat yang sesuai, telah menanam banyak kebajikan pada masa lampau, serta membimbing dan mengarahkan diri sendiri ke jalan yang benar; inilah Berkah Utama.”'
      },
      {
        id: 'khp5:5',
        verseNumber: 5,
        citation: 'Maṅgala Sutta 5 (Berkah 7–10)',
        pali: 'Bāhusaccañca sippañca, vinayo ca susikkhito; Subhāsitā ca yā vācā, etaṁ maṅgalamuttamaṁ.',
        indo: '“Memiliki pengetahuan luas, menguasai keterampilan yang bermanfaat, terlatih baik dalam disiplin moral (vinaya), serta memiliki tutur kata yang santun dan benar; inilah Berkah Utama.”'
      },
      {
        id: 'khp5:6',
        verseNumber: 6,
        citation: 'Maṅgala Sutta 6 (Berkah 11–14)',
        pali: 'Mātāpitu-upaṭṭhānaṁ, puttadārassa saṅgaho; Anākulā ca kammantā, etaṁ maṅgalamuttamaṁ.',
        indo: '“Berbakti dan merawat ayah dan ibu dengan tulus, menyantuni dan membahagiakan anak dan istri tercinta, serta tekun melakukan pekerjaan yang tertib tanpa merugikan siapa pun; inilah Berkah Utama.”'
      },
      {
        id: 'khp5:7',
        verseNumber: 7,
        citation: 'Maṅgala Sutta 7 (Berkah 15–18)',
        pali: 'Dānañca dhammacariyā ca, ñātakānañca saṅgaho; Anavajjāni kammāni, etaṁ maṅgalamuttamaṁ.',
        indo: '“Gemar berdana dengan murah hati, hidup selaras dalam Dharma kebajikan, menolong dan menyokong sanak keluarga kerabat, serta melakukan karya dan perbuatan yang bersih tanpa cela; inilah Berkah Utama.”'
      },
      {
        id: 'khp5:8',
        verseNumber: 8,
        citation: 'Maṅgala Sutta 8 (Berkah 19–22)',
        pali: 'Āratī viratī pāpā, majjapānā ca saññamo; Appamādo ca dhammesu, etaṁ maṅgalamuttamaṁ.',
        indo: '“Menjauhi dan menahan diri dari segala bentuk kejahatan, berpantang dari minuman memabukkan yang merusak kesadaran, serta senantiasa waspada dan tidak lengah dalam mempraktikkan kebajikan; inilah Berkah Utama.”'
      },
      {
        id: 'khp5:9',
        verseNumber: 9,
        citation: 'Maṅgala Sutta 9 (Berkah 23–27)',
        pali: 'Gāravo ca nivāto ca, santuṭṭhī ca kataññutā; Kālena dhammassavanaṁ, etaṁ maṅgalamuttamaṁ.',
        indo: '“Memiliki rasa hormat yang mendalam, bersikap rendah hati tanpa keangkuhan, merasa puas dengan apa yang dimiliki (santuṭṭhī), tahu membalas budi dan berterima kasih (kataññutā), serta mendengarkan uraian Dhamma pada saat yang tepat; inilah Berkah Utama.”'
      },
      {
        id: 'khp5:10',
        verseNumber: 10,
        citation: 'Maṅgala Sutta 10 (Berkah 28–31)',
        pali: 'Khantī ca sovaccassatā, samaṇānañca dassanaṁ; Kālena dhammasākacchā, etaṁ maṅgalamuttamaṁ.',
        indo: '“Memiliki kesabaran yang teguh, mudah dibimbing dan dinasihati, mengunjungi dan bergaul dengan para petapa suci (samaṇa), serta berdiskusi Dhamma pada kesempatan yang baik; inilah Berkah Utama.”'
      },
      {
        id: 'khp5:11',
        verseNumber: 11,
        citation: 'Maṅgala Sutta 11 (Berkah 32–35)',
        pali: 'Tapo ca brahmacariyañca, ariyasaccāna dassanaṁ; Nibbānasacchikiriyā ca, etaṁ maṅgalamuttamaṁ.',
        indo: '“Bersemangat dalam mengendalikan nafsu indra (tapa), menjalankan kehidupan suci yang luhur (brahmacariya), menembus Empat Kesunyataan Mulia dengan batin terang, serta merealisasikan Nibbāna mutlak; inilah Berkah Utama.”'
      },
      {
        id: 'khp5:12',
        verseNumber: 12,
        citation: 'Maṅgala Sutta 12 (Berkah 36–38 & Kesimpulan)',
        pali: 'Phuṭṭhassa lokadhammehi, cittaṁ yassa na kampati; Asokaṁ virajaṁ khemaṁ, etaṁ maṅgalamuttamaṁ. Etādisāni katvāna, sabbatthamaparājitā; Sabbattha sotthiṁ gacchanti, tantaṁ tesaṁ maṅgalamuttamanti.',
        indo: '“Meskipun tersentuh oleh delapan gelombang kondisi duniawi (laba dan rugi, masyhur dan tercela, pujian dan cercaan, suka dan duka), batinnya tetap tenang kokoh tak tergoyahkan, bebas dari kepedihan duka, bersih dari debu noda, dan aman sentosa; inilah Berkah Utama. Mereka yang telah melaksanakan kebajikan-kebajikan ini tidak akan pernah terkalahkan di mana pun, mereka senantiasa hidup damai dan sejahtera di setiap penjuru; itulah Berkah Tertinggi bagi mereka.”'
      }
    ]
  };

  // 2. Karaṇīya Mettā Sutta
  tipitakaCore['paritta-metta'] = {
    bookId: 'kn-paritta',
    chapterId: 'paritta-metta',
    vaggaNumber: 3,
    titlePali: 'Karaṇīya Mettā Sutta (Khp 9 / Sn 1.8)',
    titleId: 'Syair Pancaran Kasih Sayang Universal',
    segments: [
      {
        id: 'khp9:1',
        verseNumber: 1,
        citation: 'Karaṇīya Mettā Sutta 1',
        pali: 'Karaṇīyamatthakusalena, yanta santaṁ padaṁ abhisamecca; Sakko ujū ca sūjū ca, suvaco cassa mudu anatimānī.',
        indo: 'Inilah yang patut dikerjakan oleh orang yang cakap dalam kebajikan untuk mencapai keadaan Kedamaian (Nibbāna): Hendaklah ia berkemampuan, jujur, sungguh-sungguh lurus, mudah dinasihati, lemah lembut, dan tidak sombong.'
      },
      {
        id: 'khp9:2',
        verseNumber: 2,
        citation: 'Karaṇīya Mettā Sutta 2',
        pali: 'Santussako ca subharo ca, appakicco ca sallahukavutti; Santindriyo ca nipako ca, appagabbho kulesvananugiddho.',
        indo: 'Merasa puas dengan apa yang ada, mudah dirawat dan disokong, tidak banyak urusan, bersahaja dalam penghidupan, terkendali indranya, bijaksana, bersikap santun tanpa kelancangan, dan tidak melekat membabi buta pada keluarga penyokong.'
      },
      {
        id: 'khp9:3',
        verseNumber: 3,
        citation: 'Karaṇīya Mettā Sutta 3',
        pali: 'Na ca khuddamācare kiñci, yena viññū pare upavadeyyuṁ; Sukhino va khemino hontu, sabbasattā bhavantu sukhitattā.',
        indo: 'Jangan melakukan perbuatan tercela sekecil apa pun yang dapat dicela oleh para bijaksana. Semoga semua makhluk hidup berbahagia dan aman tenteram; semoga batin mereka senantiasa diliputi kebahagiaan sejati.'
      },
      {
        id: 'khp9:4',
        verseNumber: 4,
        citation: 'Karaṇīya Mettā Sutta 4',
        pali: 'Ye keci pāṇabhūtatthi, tasā vā thāvarā vanavasesā; Dīghā vā yeva mahantā, majjhimā rassakā aṇukathūlā.',
        indo: 'Makhluk hidup apa pun yang bernapas—baik yang lemah maupun yang perkasa tanpa kecuali, yang berbadan panjang atau bertubuh besar, yang berukuran sedang, pendek, renik, maupun yang gemuk;'
      },
      {
        id: 'khp9:5',
        verseNumber: 5,
        citation: 'Karaṇīya Mettā Sutta 5',
        pali: 'Diṭṭhā vā yeva adiṭṭhā, ye va dūre vasanti avidūre; Bhūtā va sambhavesī va, sabbasattā bhavantu sukhitattā.',
        indo: 'Yang tampak maupun yang tak kasat mata, yang berdiam jauh maupun yang berdiam dekat, yang telah lahir maupun yang sedang mencari kelahiran; semoga semua makhluk hidup tanpa kecuali senantiasa berbahagia.'
      },
      {
        id: 'khp9:6',
        verseNumber: 6,
        citation: 'Karaṇīya Mettā Sutta 6',
        pali: 'Na paro paraṁ nikubbetha, nātimaññetha katthaci na kiñci; Byārosanā paṭīghasaññā, nāññamaññassa dukkhamiccheyya.',
        indo: 'Janganlah seseorang menipu orang lain, atau meremehkan siapa pun di mana pun berada. Janganlah karena kemarahan atau rasa benci berniat mengharapkan orang lain celaka atau tertimpa penderitaan.'
      },
      {
        id: 'khp9:7',
        verseNumber: 7,
        citation: 'Karaṇīya Mettā Sutta 7',
        pali: 'Mātā yathā检测 niyampi puttamanurakkhe; Evampi sabbabhūtesu, mānasaṁ bhāvaye aparimāṇaṁ.',
        indo: 'Bagaikan seorang ibu yang mempertaruhkan nyawanya sendiri untuk melindungi anak tunggalnya tercinta; demikian pulalah hendaknya seseorang memancarkan cinta kasih yang tanpa batas kepada segenap makhluk hidup di semesta alam.'
      },
      {
        id: 'khp9:8',
        verseNumber: 8,
        citation: 'Karaṇīya Mettā Sutta 8',
        pali: 'Mettañca sabbalokasmi, mānasaṁ bhāvaye aparimāṇaṁ; Uddhaṁ adho ca tiriyañca, asambādhaṁ averamasapattaṁ.',
        indo: 'Pancarkanlah pikiran cinta kasih tanpa batas ke seluruh penjuru alam semesta—ke atas, ke bawah, dan ke sekeliling tanpa rintangan, terbebas dari dendam permusuhan dan kebencian.'
      },
      {
        id: 'khp9:9',
        verseNumber: 9,
        citation: 'Karaṇīya Mettā Sutta 9',
        pali: 'Tiṭṭhaṁ caraṁ nisinno va, sayāno yāvatāssa vitamiddho; Etaṁ satiṁ adhiṭṭheyya, brahmametaṁ vihāramidhamāhu.',
        indo: 'Baik saat berdiri, berjalan, duduk, atau berbaring selama ia terjaga dari tidur; hendaklah ia menetapkan kesadaran penuh kasih ini. Keadaan berdiam dalam cinta kasih inilah yang disebut sebagai ‘Kediaman Luhur Para Brahma’ di alam kehidupan ini.'
      },
      {
        id: 'khp9:10',
        verseNumber: 10,
        citation: 'Karaṇīya Mettā Sutta 10',
        pali: 'Diṭṭhiñca anupaggamma, sīlavā dassanena sampanno; Kāmesu vineyya gedhaṁ, na hi jātuggabbhaseyya punaretīti.',
        indo: 'Dengan tidak terjerumus ke dalam pandangan salah spekulatif, teguh dalam kemurnian sila moral, dilengkapi dengan pandangan terang kebijaksanaan, serta telah melenyapkan seluruh kemelekatan pada nafsu indrawi; maka ia takkan pernah lagi terlahir ke dalam rahim alam samsara mana pun.'
      }
    ]
  };

  // 3. Ratana Sutta
  tipitakaCore['paritta-ratana'] = {
    bookId: 'kn-paritta',
    chapterId: 'paritta-ratana',
    vaggaNumber: 2,
    titlePali: 'Ratana Sutta (Khp 6 / Sn 2.1)',
    titleId: 'Syair Kemuliaan Permata Suci Tiga Mustika',
    segments: [
      {
        id: 'khp6:1',
        verseNumber: 1,
        citation: 'Ratana Sutta 1',
        pali: 'Yānīdha bhūtāni samāgatāni, bhummāni vā yāni va antalikkhe; Sabbeva bhūtā sumanā bhavantu, athopi sakkacca suṇantu bhāsitaṁ.',
        indo: 'Makhluk-makhluk halus apa pun yang berkumpul di sini, baik yang berdiam di bumi maupun yang berada di angkasa; semoga kalian semua bergembira batinnya dan mendengarkan sabda suci ini dengan penuh perhatian.'
      },
      {
        id: 'khp6:2',
        verseNumber: 2,
        citation: 'Ratana Sutta 2',
        pali: 'Tasmā hi bhūtā nisāmetha sabbe, mettaṁ karotha mānusiyā pajāya; Divā ca ratto ca haranti ye baliṁ, tasmā hi ne rakkhatha appamattā.',
        indo: 'Oleh karena itu wahai sekalian para makhluk halus, perhatikanlah dengan saksama: tebarkanlah cinta kasih kalian kepada umat manusia yang siang dan malam mempersembahkan kebajikan kepada kalian; lindungilah mereka dengan penuh kesadaran.'
      },
      {
        id: 'khp6:3',
        verseNumber: 3,
        citation: 'Ratana Sutta 3 (Kemuliaan Buddha)',
        pali: 'Yaṁ kiñci vittaṁ idha vā huraṁ vā, saggesu vā yaṁ ratanaṁ paṇītaṁ; Na no samaṁ atthi tathāgatena, idampi buddhe ratanaṁ paṇītaṁ; Etena saccena suvatthi hotu.',
        indo: 'Harta kekayaan apa pun yang ada di dunia ini atau di alam lain, atau mustika permata indah apa pun yang ada di alam surga; tiada satu pun yang dapat menyamai keagungan Sang Tathāgata Buddha. Inilah permata mustika yang tiada bandingnya pada Sang Buddha; Berkat kebenaran ini, semoga tercapailah kesejahteraan dan kedamaian!'
      },
      {
        id: 'khp6:4',
        verseNumber: 4,
        citation: 'Ratana Sutta 4 (Kemuliaan Nibbāna)',
        pali: 'Khayaṁ virāgaṁ amataṁ paṇītaṁ, yadajjhagā sakyamunī samāhito; Na tena dhammena samatthi kiñci, idampi dhamme ratanaṁ paṇītaṁ; Etena saccena suvatthi hotu.',
        indo: 'Keadaan lenyapnya kekotoran batin, ketiadaan nafsu kebebasan, keabadian agung yang telah direalisasikan oleh Sang Sakyamuni dalam samādhi hening; tiada apa pun yang sebanding dengan Dhamma itu. Inilah permata mustika agung pada Dhamma; Berkat kebenaran ini, semoga tercapailah kesejahteraan dan kedamaian!'
      },
      {
        id: 'khp6:5',
        verseNumber: 5,
        citation: 'Ratana Sutta 5 (Kemuliaan Saṅgha)',
        pali: 'Yaṁ buddhaseṭṭho parivaṇṇayī suciṁ, samādhimānantarikaññamāhu; Samādhinā tena samo na vijjati, idampi dhamme ratanaṁ paṇītaṁ; Etena saccena suvatthi hotu.',
        indo: 'Kemurnian yang dipuji oleh Sang Buddha Yang Maha Utama, konsentrasi yang menghasilkan buah pembebasan seketika; tiada yang menyamai samādhi itu. Inilah permata mustika agung pada Dhamma; Berkat kebenaran ini, semoga tercapailah kesejahteraan dan kedamaian!'
      },
      {
        id: 'khp6:6',
        verseNumber: 6,
        citation: 'Ratana Sutta 6 (Empat Pasang Siswa Suci)',
        pali: 'Ye puggalā aṭṭha sataṁ pasatthā, cattāri etāni yugāni honti; Te dakkhiṇeyyā sugatassa sāvakā, etesu dinnāni mahapphalāni; Idampi saṅghe ratanaṁ paṇītaṁ; Etena saccena suvatthi hotu.',
        indo: 'Delapan pribadi suci yang dipuji oleh para bijaksana, membentuk empat pasang siswa luhur; mereka adalah para siswa Sang Sugata yang patut menerima persembahan dana; berdana kepada mereka menghasilkan pahala yang berlimpah. Inilah permata mustika luhur pada Sang Saṅgha; Berkat kebenaran ini, semoga tercapailah kesejahteraan dan kedamaian!'
      }
    ]
  };

  // 4. Dhammacakkappavattana Sutta
  tipitakaCore['sutta-dhammacakka'] = {
    bookId: 'kn-paritta',
    chapterId: 'sutta-dhammacakka',
    vaggaNumber: 4,
    titlePali: 'Dhammacakkappavattana Sutta (SN 56.11)',
    titleId: 'Pemutaran Roda Dhamma Perdana (Isipatana Migadāya)',
    segments: [
      {
        id: 'sn56.11:1',
        verseNumber: 1,
        citation: 'SN 56.11 Segmen 1 (Pendahuluan)',
        pali: 'Evaṁ me sutaṁ— ekaṁ samayaṁ bhagavā bārāṇasiyaṁ viharati isipatane migadāye. Tatra kho bhagavā pañcavaggiye bhikkhū āmantesi:',
        indo: 'Demikianlah yang telah kudengar: Pada suatu ketika Sang Bhagavā berdiam di dekat kota Bārāṇasī, di Taman Rusa Isipatana. Di sanalah Sang Bhagavā menyapa kelompok lima orang bhikkhu (Pañcavaggiya):'
      },
      {
        id: 'sn56.11:2',
        verseNumber: 2,
        citation: 'SN 56.11 Segmen 2 (Dua Ekstrem)',
        pali: '“Dveme, bhikkhave, antā pabbajitena na sevitabbā. Katame dve? Yo cāyaṁ kāmesu kāmasukhallikānuyogo hīno gammo pothujjaniko anariyo anatthasañhito, yo cāyaṁ attakilamathānuyogo dukkho anariyo anatthasañhito.',
        indo: '“Ada dua jalan ekstrem, wahai para bhikkhu, yang tidak patut dijalani oleh seseorang yang telah meninggalkan keduniawian. Apakah dua ekstrem itu? Yaitu penyerahan diri pada pemuasan nafsu indrawi—yang rendah, kasar, milik orang awam, tidak mulia, dan tidak membawa manfaat sejati; dan penyerahan diri pada penyiksaan diri sendiri—yang menyakitkan, tidak mulia, dan tidak membawa manfaat.”'
      },
      {
        id: 'sn56.11:3',
        verseNumber: 3,
        citation: 'SN 56.11 Segmen 3 (Jalan Tengah / Majjhimā Paṭipadā)',
        pali: 'Ete te, bhikkhave, ubho ante anupagamma majjhimā paṭipadā tathāgatena abhisambuddhā cakkhukaraṇī ñāṇakaraṇī upasamāya abhiññāya sambodhāya nibbānāya saṁvattati. Katamā ca sā, bhikkhave, majjhimā paṭipadā...? Ayameva ariyo aṭṭhaṅgiko maggo, seyyathidaṁ—sammādiṭṭhi sammāsaṅkappo sammāvācā sammākammanto sammā-ājīvo sammāvāyāmo sammāsati sammāsamādhi.',
        indo: '“Dengan menghindari kedua ekstrem tersebut, wahai para bhikkhu, Sang Tathāgata telah menembus Jalan Tengah (Majjhimā Paṭipadā) yang membuka mata batin, menumbuhkan pengetahuan, membimbing menuju ketenangan hening, pemahaman luhur, pencerahan sempurna, dan Nibbāna. Apakah Jalan Tengah itu? Tiada lain adalah Jalan Mulia Berunsur Delapan (Ariyo Aṭṭhaṅgiko Maggo), yaitu: Pandangan Benar, Pikiran Benar, Ucapan Benar, Perbuatan Benar, Penghidupan Benar, Daya-Upaya Benar, Perhatian Benar, dan Konsentrasi Benar.”'
      },
      {
        id: 'sn56.11:4',
        verseNumber: 4,
        citation: 'SN 56.11 Segmen 4 (Empat Kesunyataan Mulia)',
        pali: 'Idaṁ kho pana, bhikkhave, dukkhaṁ ariyasaccaṁ: jātipi dukkhā, jarāpi dukkhā, maraṇampi dukkhaṁ... saṅkhittena pañcupādānakkhandhā dukkhā. Idaṁ kho pana, bhikkhave, dukkhasamudayo ariyasaccaṁ: yāyaṁ taṇhā ponobbhavikā... Idaṁ kho pana, bhikkhave, dukkhanirodho ariyasaccaṁ: yo tassāyeva taṇhāya asesavirāganirodho cāgo paṭinissaggo mutti anālayo. Idaṁ kho pana, bhikkhave, dukkhanirodhagāminī paṭipadā ariyasaccaṁ: ayameva ariyo aṭṭhaṅgiko maggo.',
        indo: '“Inilah Kesunyataan Mulia tentang Penderitaan (Dukkha Ariyasacca): Kelahiran adalah penderitaan, usia tua adalah penderitaan, kematian adalah penderitaan, bersedih, meratap, sakit, putus asa adalah penderitaan; berkumpul dengan yang dibenci adalah penderitaan, berpisah dari yang dicintai adalah penderitaan, tidak memperoleh apa yang diinginkan adalah penderitaan; singkatnya, kelima agregat kemelekatan (pañcupādānakkhandha) adalah penderitaan. Inilah Kesunyataan Mulia tentang Asal-Mula Penderitaan (Samudaya): Nafsu keinginan (taṇhā) yang melahirkan kembali. Inilah Kesunyataan Mulia tentang Lenyapnya Penderitaan (Nirodha): Padamnya nafsu keinginan tanpa sisa. Inilah Kesunyataan Mulia tentang Jalan Menuju Lenyapnya Penderitaan (Magga): Jalan Mulia Berunsur Delapan.”'
      }
    ]
  };

  // 5. Anattalakkhaṇa Sutta
  tipitakaCore['sutta-anattalakkhana'] = {
    bookId: 'kn-paritta',
    chapterId: 'sutta-anattalakkhana',
    vaggaNumber: 5,
    titlePali: 'Anattalakkhaṇa Sutta (SN 22.59)',
    titleId: 'Karakteristik Tanpa-Diri (Pencerahan Penuh 5 Bhikkhu)',
    segments: [
      {
        id: 'sn22.59:1',
        verseNumber: 1,
        citation: 'SN 22.59 Segmen 1 (Bentuk Fisik / Rūpa)',
        pali: '“Rūpaṁ, bhikkhave, anattā. Rūpañca hidaṁ, bhikkhave, attā abhavissa, nayidaṁ rūpaṁ ābādhāya saṁvatteyya, labbhetha ca rūpe: ‘evaṁ me rūpaṁ hotu, evaṁ me rūpaṁ mā ahosī’ti. Yasmā ca kho, bhikkhave, rūpaṁ anattā, tasmā rūpaṁ ābādhāya saṁvattati, na ca labbhati rūpe: ‘evaṁ me rūpaṁ hotu, evaṁ me rūpaṁ mā ahosī’ti.',
        indo: '“Bentuk jasmani (rūpa), wahai para bhikkhu, bukanlah diri kekal (anattā). Seandainya bentuk jasmani ini adalah diri kekal, maka ia takkan mengalami sakit dan penderitaan, dan orang akan dapat mengatur bentuk jasmaninya sesuka hati: ‘Biarlah jasmaniku menjadi seperti ini, janganlah jasmaniku menjadi seperti itu.’ Namun karena bentuk jasmani ini bukan diri kekal, maka ia rentan terhadap sakit dan lapuk, dan tiada seorang pun yang dapat mengatur jasmaninya sesuka hatinya.”'
      },
      {
        id: 'sn22.59:2',
        verseNumber: 2,
        citation: 'SN 22.59 Segmen 2 (Empat Agregat Mental)',
        pali: '“Vedanā anattā... Saññā anattā... Saṅkhārā anattā... Viññāṇaṁ anattā. Viññāñañca hidaṁ, bhikkhave, attā abhavissa, nayidaṁ viññāṇaṁ ābādhāya saṁvatteyya... Yasmā ca kho viññāṇaṁ anattā, tasmā viññāṇaṁ ābādhāya saṁvattati.',
        indo: '“Perasaan (vedanā) bukanlah diri kekal. Persepsi atau pencerapan (saññā) bukanlah diri kekal. Bentukan-bentukan mental (saṅkhāra) bukanlah diri kekal. Kesadaran batin (viññāṇa) bukanlah diri kekal. Seandainya kesadaran ini adalah diri kekal, ia takkan tunduk pada ketidakpuasan dan kepedihan...”'
      },
      {
        id: 'sn22.59:3',
        verseNumber: 3,
        citation: 'SN 22.59 Segmen 3 (Ketidakkekalan & Pembebasan)',
        pali: '“Taṁ kiṁ maññatha, bhikkhave, rūpaṁ niccaṁ vā aniccaṁ vā”ti? “Aniccaṁ, bhante”. “Yaṁ panāniccaṁ dukkhaṁ vā taṁ sukhaṁ vā”ti? “Dukkhaṁ, bhante”. “Yaṁ panāniccaṁ dukkhaṁ vipariṇāmadhammaṁ, kallaṁ nu taṁ samanupassituṁ: ‘etaṁ mama, esohamasmi, eso me attā’”ti? “No hetaṁ, bhante”. “Tasmātiha, bhikkhave... ‘netaṁ mama, nesohamasmi, na meso attā’ti evametaṁ yathābhūtaṁ sammappaññāya daṭṭhabbaṁ. Evaṁ passaṁ, bhikkhave, sutavā ariyasāvako rūpasmimpi nibbindati... vimuttasmiṁ vimuttamiti ñāṇaṁ hoti: ‘khīṇā jāti, vusitaṁ brahmacariyaṁ, kataṁ karaṇīyaṁ, nāparaṁ itthattāyā’ti pajānātī”ti.',
        indo: '“Bagaimanakah menurut kalian, para bhikkhu: Apakah bentuk jasmani ini kekal atau tidak kekal?” — “Tidak kekal, Yang Mulia.” — “Apakah yang tidak kekal itu membawa kebahagiaan atau penderitaan?” — “Penderitaan, Yang Mulia.” — “Maka, apakah patut menganggap apa yang tidak kekal, menderita, dan selalu berubah itu sebagai: ‘Ini milikku, inilah aku, inilah diriku yang sejati’?” — “Tentu tidak, Yang Mulia.” — “Oleh karena itu, para bhikkhu, dengan kebijaksanaan benar hendaklah dipahami sebagaimana adanya: ‘Ini bukan milikku, ini bukan aku, ini bukan diriku.’ Memahami hal ini, siswa mulia menjadi jemu terhadap jasmani, perasaan, pencerapan, bentukan batin, dan kesadaran; batinnya terbebas sempurna dari kemelekatan; dan timbullah pengetahuan pembebasan: ‘Kelahiran telah berakhir, kehidupan suci telah diselesaikan, apa yang harus dikerjakan telah terlaksana, dan tiada lagi kelahiran ke dalam kondisi samsara ini.’”'
      }
    ]
  };

  // 6. Kālāma Sutta
  tipitakaCore['sutta-kalama'] = {
    bookId: 'kn-paritta',
    chapterId: 'sutta-kalama',
    vaggaNumber: 6,
    titlePali: 'Kālāma Sutta / Kesamutti (AN 3.65)',
    titleId: 'Pedoman Menimbang Ajaran Bebas Fanatisme Dogma',
    segments: [
      {
        id: 'an3.65:1',
        verseNumber: 1,
        citation: 'AN 3.65 Segmen 1 (Keraguan Warga Kālāma)',
        pali: 'Atha kho kesamuttiyā kālāmā yena bhagavā tenupasaṅkamiṁsu... Ekamantaṁ nisinnā kho te kālāmā bhagavantaṁ etadavocuṁ: “Santi, bhante, eke samaṇabrāhmaṇā kesamuttaṁ āgacchanti. Te sakaṁyeva vādaṁ dīpenti jotenti, paravādaṁ pana khādanti nindanti... Tesaṁ no, bhante, amhākaṁ hoti saṁsayo, hoti vicikicchā: ‘ko su nāma imesaṁ bhovantānaṁ samaṇabrāhmaṇānaṁ saccaṁ āha, ko musā’”ti?',
        indo: 'Maka warga suku Kālāma dari Kesamutta menghadap Sang Bhagavā... Setelah duduk di satu sisi, mereka berkata: “Yang Mulia, beberapa petapa dan brahmana datang ke Kesamutta. Mereka memuji dan mengagungkan ajaran mereka sendiri, namun mencela, menghina, dan meremehkan ajaran orang lain... Mendengar itu, kami menjadi bimbang dan ragu-ragu: ‘Siapakah di antara para petapa dan brahmana ini yang berbicara benar, dan siapakah yang berdusta?’”'
      },
      {
        id: 'an3.65:2',
        verseNumber: 2,
        citation: 'AN 3.65 Segmen 2 (10 Tolok Ukur yang Jangan Ditelan Buta)',
        pali: '“Alañhi vo, kālāmā, kaṅkhituṁ, alaṁ vicikicchituṁ; kaṅkhanīye va pana vo ṭhāne vicikicchā uppannā. Etha tumhe, kālāmā, mā anussavena, mā paramparāya, mā itikirāya, mā piṭakasampadānena, mā takkahetu, mā nayahetu, mā ākāraparivitakkena, mā diṭṭhinijjhānakkhantiyā, mā bhabbarūpatāya, mā ‘samaṇo no garū’ti.',
        indo: '“Sudah selayaknya kalian bimbang dan ragu-ragu, wahai suku Kālāma; keraguan kalian timbul pada persoalan yang memang menimbulkan keraguan. Dengarlah, wahai suku Kālāma: Jangan percaya hanya karena kabar burung atau cerita yang sering terdengar; jangan percaya hanya karena tradisi turun-temurun; jangan percaya hanya karena desas-desus umum; jangan percaya hanya karena tertulis dalam kitab-kitab suci; jangan percaya hanya karena penalaran logika spekulatif semata; jangan percaya hanya karena kesimpulan deduktif filsafat; jangan percaya hanya karena cocok dengan prasangka pandangan pribadi; jangan percaya hanya karena pembicara tampak meyakinkan dan berwibawa; jangan percaya hanya karena berpikir: ‘Petapa itu adalah guru kami yang dihormati.’”'
      },
      {
        id: 'an3.65:3',
        verseNumber: 3,
        citation: 'AN 3.65 Segmen 3 (Verifikasi Pribadi & Kebijaksanaan Nyata)',
        pali: 'Yadā tumhe, kālāmā, attanāva jāneyyātha: ‘Ime dhammā akusalā, ime dhammā sāvajjā, ime dhammā viññugarahitā, ime dhammā samattā samādinnā ahitāya dukkhāya saṁvattantī’ti, atha tumhe, kālāmā, pajaheyyātha... Yadā pana tumhe, kālāmā, attanāva jāneyyātha: ‘Ime dhammā kusalā, ime dhammā anavajjā, ime dhammā viññuppasatthā, ime dhammā samattā samādinnā hitāya sukhāya saṁvattantī’ti, atha tumhe, kālāmā, upasampajja vihareyyāthāti.',
        indo: '“Namun wahai suku Kālāma, manakala kalian mengetahui dan membuktikan sendiri secara nyata di dalam batin kalian: ‘Kondisi-kondisi ini tidak baik (akusala), tercela, dicela oleh para bijaksana; hal-hal ini jika dipraktikkan akan menuntun pada bencana dan penderitaan (seperti keserakahan, kebencian, dan kebodohan batin)’; maka tinggalkanlah hal-hal itu! Sebaliknya, manakala kalian mengetahui dan membuktikan sendiri dalam hidup kalian: ‘Kondisi-kondisi ini bajik (kusala), bersih tanpa cela, dipuji oleh para bijaksana; hal-hal ini jika dijalankan akan menuntun pada kesejahteraan, kedamaian, dan kebahagiaan sejati’; maka peliharalah, hayati, dan hiduplah sesuai dengannya!”'
      }
    ]
  };

  const outputPath = path.resolve(__dirname, '../../src/data/tipitakaCoreTexts.js');
  const code = `/**
 * TIPITAKA CORE TEXTS DATA
 * Teks Kanonika Pāḷi Chaṭṭha Saṅgāyana & Terjemahan Bahasa Indonesia Baku
 * Tersedia Offline Langsung untuk Pengalaman Baca Cepat Tanpa Beban Jaringan
 */

export const TIPITAKA_CORE_TEXTS = ${JSON.stringify(tipitakaCore, null, 2)};
`;

  fs.writeFileSync(outputPath, code, 'utf-8');
  console.log(`Successfully generated tipitakaCoreTexts.js at ${outputPath} (${(fs.statSync(outputPath).size / 1024).toFixed(1)} KB)`);
}

run().catch(console.error);
