// Master Default Content for Organization, Waisak, Baksos, and Video Library
// Used for Admin editing & content management across all menus in WALUBI portal
import { YOUTUBE_WALUBI_VIDEOS, YOUTUBE_WALUBI_CHANNEL_URL } from './youtubeVideosData.js';

export const DEFAULT_ORGANIZATION_CONTENT = {
  profil: {
    title: "Perwakilan Umat Buddha Indonesia (WALUBI)",
    tagline: "Profil & Sejarah WALUBI",
    overview: "Perwakilan Umat Buddha Indonesia, yang disingkat WALUBI, adalah organisasi sosial keagamaan berbentuk wadah perwakilan organisasi-organisasi umat Buddha Indonesia. WALUBI menghimpun Majelis-Majelis Agama Buddha dan Lembaga Keagamaan Buddha bertaraf nasional dalam suatu wadah bersama yang mengedepankan persatuan, kerukunan, komunikasi, koordinasi, serta pengabdian kepada agama, masyarakat, bangsa, dan negara.",
    vision: "Terwujudnya persatuan dan kesatuan umat Buddha Indonesia yang kokoh, berwawasan kebangsaan, menjunjung tinggi nilai-nilai Dhamma Sang Buddha, serta berperan aktif dalam membangun masyarakat Indonesia yang adil, makmur, bermoral, dan berkeadaban luhur.",
    mission: [
      "Meningkatkan penghayatan dan pengamalan ajaran Buddha Dharma dalam kehidupan sehari-hari.",
      "Memelihara kerukunan inter dan antar umat beragama serta pemerintah.",
      "Melaksanakan karya nyata kemanusiaan, bakti kesehatan, penanggulangan bencana, dan pemberdayaan sosial.",
      "Melestarikan situs-situs suci dan cagar budaya Buddhis nusantara seperti Candi Borobudur dan Mendut."
    ],
    identity: {
      name: "Perwakilan Umat Buddha Indonesia (WALUBI)",
      nature: "Sosial Keagamaan & Nirlaba",
      basis: "Pancasila dan Buddha Dharma",
      secretariat: "Gedung BERCA Lt. 2, Jl. Abdul Muis No. 62 Jakarta Pusat 10160",
      founded: "20 Agustus 1998, DKI Jakarta",
      period: "Masa Bakti 2025–2030"
    },
    sections: [
      {
        id: "tentang",
        title: "Tentang WALUBI",
        content: "Perwakilan Umat Buddha Indonesia, yang disingkat WALUBI, adalah organisasi sosial keagamaan berbentuk wadah perwakilan organisasi-organisasi umat Buddha Indonesia. WALUBI menghimpun Majelis-Majelis Agama Buddha dan Lembaga Keagamaan Buddha bertaraf nasional dalam suatu wadah bersama yang mengedepankan persatuan, kerukunan, komunikasi, koordinasi, serta pengabdian kepada agama, masyarakat, bangsa, dan negara.\n\nSebagai wadah bersama, WALUBI menjalankan fungsi koordinatif dan konsultatif di antara para anggotanya. Organisasi ini juga menjadi sarana komunikasi internal umat Buddha, penghubung antara umat Buddha dengan umat beragama lainnya dan pemerintah, serta mitra pemerintah dalam pembinaan, pengembangan, dan pengayoman kehidupan umat Buddha Indonesia.\n\nWALUBI berlandaskan semangat kebersamaan dalam keberagaman tradisi dan tata cara keagamaan Buddha. Dengan menjunjung tinggi prinsip non-intervensi, WALUBI menghormati hak setiap anggota untuk menghayati dan mengamalkan Buddha Dharma sesuai dengan tradisi masing-masing, sekaligus menjaga keharmonisan dan persatuan dalam keluarga besar umat Buddha Indonesia."
      },
      {
        id: "sejarah",
        title: "Sejarah dan Pendirian",
        content: "WALUBI didirikan di DKI Jakarta pada 20 Agustus 1998, berdasarkan Konsensus Nasional Umat Buddha Indonesia. Pendirian ini merupakan perwujudan keinginan luhur umat Buddha untuk membangun wadah bersama yang mampu memperkuat persatuan, menjaga keharmonisan antarorganisasi keagamaan Buddha, serta mengoordinasikan pengabdian umat Buddha dalam kehidupan bermasyarakat, berbangsa, dan bernegara.\n\nDalam Anggaran Dasarnya, WALUBI ditetapkan sebagai organisasi yang berdiri untuk jangka waktu yang tidak ditentukan dan berkedudukan dalam wilayah hukum Negara Kesatuan Republik Indonesia, dengan Dewan Pengurus Pusat berkedudukan di ibu kota negara.\n\nSejak pendiriannya, landasan organisasi WALUBI menempatkan persatuan umat Buddha, penghormatan terhadap perbedaan tradisi, pengamalan Buddha Dharma, dan pelaksanaan Dharma Negara sebagai bagian penting dalam kehidupan organisasi."
      },
      {
        id: "landasan",
        title: "Landasan dan Asas Organisasi",
        content: "WALUBI berasaskan Pancasila dan Buddha Dharma. Kedua landasan ini menjadi pedoman dalam menjalankan kehidupan organisasi, membangun hubungan antaranggotanya, serta melaksanakan pengabdian kepada masyarakat, bangsa, dan negara.",
        values: [
          { term: "Maitri/Metta (Cinta Kasih)", desc: "Menumbuhkan kepedulian, keharmonisan, dan hubungan yang baik antarsesama." },
          { term: "Karuna (Welas Asih)", desc: "Mendorong kepedulian terhadap penderitaan dan kebutuhan orang lain." },
          { term: "Prajna/Panna (Kebijaksanaan)", desc: "Menjadi landasan dalam bersikap, mengambil keputusan, dan menjalankan kehidupan beragama." }
        ],
        note: "WALUBI juga menempatkan prinsip non-intervensi sebagai pedoman penting dalam menjaga keharmonisan. Prinsip ini menegaskan penghormatan terhadap hak setiap anggota untuk menjalankan ajaran dan tradisi keagamaannya tanpa mencampuri urusan internal anggota lainnya."
      },
      {
        id: "bentuk",
        title: "Bentuk, Sifat, dan Fungsi Organisasi",
        bentuk: "WALUBI merupakan wadah perwakilan organisasi-organisasi umat Buddha Indonesia yang mencakup Majelis-Majelis Agama Buddha, Lembaga Keagamaan Buddha, Vidyaka Sabha, Dewan Kehormatan, Dewan Penyantun, Dewan Pengawas, serta wadah kemasyarakatan yang bernapaskan agama Buddha.",
        sifat: "WALUBI merupakan organisasi yang bersifat sosial keagamaan. Dalam pelaksanaannya, WALUBI mengintegrasikan penguatan kehidupan keagamaan dengan kepedulian sosial dan pengabdian kepada masyarakat.",
        functions: [
          { no: 1, title: "Wadah Pemersatu Umat Buddha", desc: "Mempersatukan Majelis-Majelis Agama Buddha dan Lembaga Keagamaan Buddha dalam suasana rukun untuk menghayati dan mengamalkan Dharma Agama serta Dharma Negara." },
          { no: 2, title: "Wadah Perwakilan dan Kerja Sama", desc: "Mewakili Majelis-Majelis Agama Buddha dan Lembaga Keagamaan Buddha dalam menjalin kerja sama dengan pemerintah, majelis agama lainnya, serta masyarakat Buddhis di tingkat internasional." },
          { no: 3, title: "Sarana Komunikasi", desc: "Membangun komunikasi di antara umat Buddha, antarumat beragama, serta antara umat Buddha dan pemerintah." },
          { no: 4, title: "Penyerap dan Penyalur Aspirasi", desc: "Menampung dan memperjuangkan aspirasi serta kepentingan umat Buddha Indonesia yang layak diperjuangkan." },
          { no: 5, title: "Mitra Pemerintah", desc: "Mendukung pembinaan, pengembangan, dan pengayoman kehidupan umat Buddha Indonesia." }
        ]
      },
      {
        id: "tujuan",
        title: "Tujuan dan Usaha Organisasi",
        content: "Berdasarkan Pasal 6 dan Pasal 7 Anggaran Dasar, WALUBI memiliki tujuan untuk meningkatkan kualitas dan kemajuan umat Buddha dalam kehidupan beragama, bermasyarakat, berbangsa, dan bernegara sesuai dengan Buddha Dharma dan Pancasila.",
        goals: [
          "Mengembangkan kehidupan beragama umat Buddha Indonesia sesuai dengan tata cara dan tradisi masing-masing.",
          "Menghimpun umat Buddha dalam pengabdian kepada agama Buddha, masyarakat, bangsa, dan negara.",
          "Memperkuat pengamalan Dharma Agama dan Dharma Negara dalam kehidupan sehari-hari."
        ],
        efforts: [
          "Bimbingan, penyuluhan, dan penerangan mengenai agama Buddha secara berkesinambungan.",
          "Pengayoman umat Buddha serta partisipasi dalam memajukan kesejahteraan umum dan mencerdaskan kehidupan bangsa.",
          "Peningkatan kualitas kehidupan umat Buddha melalui penguatan keyakinan, pengamalan ajaran Buddha, pembentukan karakter luhur, dan pengembangan kepedulian sosial.",
          "Peningkatan kerja sama antar umat Buddha Indonesia dalam pengabdian kepada masyarakat melalui aksi sosial dan kemanusiaan sebagai pengamalan Dharma Negara."
        ]
      },
      {
        id: "keanggotaan",
        title: "Keanggotaan WALUBI",
        content: "Keanggotaan WALUBI terdiri atas Majelis-Majelis Agama Buddha dan Lembaga Keagamaan Buddha bertaraf nasional. Setiap anggota diwakili oleh Ketua Umum masing-masing Majelis atau Lembaga Keagamaan Buddha sesuai ketentuan Anggaran Dasar.",
        requirements: [
          "Mengajukan permohonan tertulis dan memperoleh persetujuan Dewan Pengurus Pusat WALUBI.",
          "Memiliki Dewan Pengurus Daerah Provinsi di sekurang-kurangnya enam provinsi di Indonesia.",
          "Membina sekurang-kurangnya enam vihara atau tempat ibadah agama Buddha yang tersebar di enam provinsi.",
          "Telah berdiri dan menjalankan fungsi organisasinya."
        ],
        rights: "Anggota memiliki hak untuk menyampaikan pendapat, mengajukan usulan, memilih dan dipilih, serta memperoleh perlindungan, pengayoman, bimbingan, dan pembinaan organisasi.",
        obligations: "Setiap anggota berkewajiban menaati ketentuan organisasi, menjaga persatuan, membantu pelaksanaan tugas organisasi, serta menghayati dan mengamalkan Buddha Dharma dan Pancasila."
      },
      {
        id: "struktur-jenjang",
        title: "Struktur dan Jenjang Organisasi",
        content: "WALUBI memiliki struktur organisasi berjenjang untuk mendukung koordinasi dan pelaksanaan program di berbagai wilayah Indonesia.",
        levels: [
          { level: "Dewan Pengurus Pusat (DPP WALUBI)", desc: "Penentu kebijakan, pembina, pengarah, dan penjaga keharmonisan antaranggota" },
          { level: "Dewan Pengurus Daerah Provinsi", desc: "Koordinasi organisasi di tingkat provinsi" },
          { level: "Dewan Pengurus Daerah Kabupaten/Kota", desc: "Koordinasi organisasi di tingkat kabupaten/kota" },
          { level: "Dewan Pengurus Kecamatan", desc: "Koordinasi organisasi di tingkat kecamatan" },
          { level: "Dewan Pengurus Kelurahan/Desa", desc: "Koordinasi organisasi di tingkat kelurahan/desa" }
        ],
        note: "Masa bakti kepengurusan WALUBI di setiap jenjang adalah lima tahun, sebagaimana diatur dalam Pasal 19 Anggaran Dasar."
      },
      {
        id: "perangkat",
        title: "Vidyaka Sabha dan Perangkat Organisasi",
        devices: [
          { name: "Vidyaka Sabha", role: "Memberikan pandangan, nasihat, dan petunjuk Dharma kepada Majelis dan Lembaga Keagamaan Buddha anggota WALUBI yang sealiran. Berfungsi sebagai narasumber, pembabar Dharma, pelestari Buddha Dharma, dan pembimbing umat." },
          { name: "Dewan Kehormatan", role: "Memberikan pandangan, nasihat, dan petunjuk Dharma Negara kepada Dewan Pengurus sesuai jenjangnya." },
          { name: "Dewan Penyantun", role: "Memberikan pandangan, nasihat, dan petunjuk Dharma Negara kepada Dewan Pengurus sesuai jenjangnya." },
          { name: "Dewan Pengawas", role: "Melaksanakan pengawasan serta memberikan pandangan, nasihat, dan petunjuk Dharma Negara kepada Dewan Pengurus." },
          { name: "Lembaga Keagamaan Buddha Indonesia", role: "Mewadahi organisasi, yayasan, dan tempat ibadah agama Buddha yang belum bergabung dalam salah satu Majelis anggota WALUBI, sesuai ketentuan AD/ART." },
          { name: "Wadah Kemasyarakatan Bernapaskan Agama Buddha", role: "Menjadi wadah kebersamaan berbagai kegiatan organisasi sosial kemanusiaan yang berlandaskan Buddha Dharma." }
        ]
      },
      {
        id: "non-intervensi",
        title: "Prinsip Non-Intervensi dan Keharmonisan",
        content: "Salah satu prinsip penting yang menjadi ciri WALUBI adalah non-intervensi, yaitu penghormatan terhadap kebebasan masing-masing anggota dalam menghayati dan mengamalkan Buddha Dharma sesuai dengan ajaran, tradisi, dan tata cara keagamaannya.\n\nPrinsip ini dilandasi kesadaran bahwa umat Buddha Indonesia dapat memiliki tradisi dan sekte yang berbeda, tetapi tetap merupakan satu keluarga besar yang memiliki Guru Agung yang sama, yaitu Sang Buddha Gotama atau Sang Buddha Sakyamuni.",
        commitments: [
          "Menghormati perbedaan tradisi dan praktik keagamaan.",
          "Menghindari ucapan dan tindakan yang dapat merugikan sekte atau kelompok lain.",
          "Mengutamakan kepentingan bersama dalam kegiatan keagamaan.",
          "Saling membantu dalam pengembangan sarana dan prasarana agama Buddha.",
          "Menjaga suasana kekeluargaan, persatuan, dan kerukunan antaranggota."
        ]
      },
      {
        id: "dharma",
        title: "Dharma Agama dan Dharma Negara",
        dharmaAgama: "Dharma Agama diwujudkan melalui penghayatan dan pengamalan ajaran Buddha, penguatan keyakinan, pembentukan budi pekerti luhur, serta penghormatan terhadap tradisi keagamaan masing-masing anggota.",
        dharmaNegara: "Dharma Negara diwujudkan melalui pengabdian umat Buddha kepada masyarakat, bangsa, dan negara, termasuk membangun kesadaran bermasyarakat, menjaga persatuan, meningkatkan kepedulian sosial, dan berpartisipasi dalam upaya memajukan kesejahteraan umum.",
        note: "Kedua landasan ini mencerminkan arah pengabdian WALUBI: memperkuat kehidupan spiritual umat Buddha sekaligus mendorong kontribusi positif dalam kehidupan kebangsaan."
      },
      {
        id: "tata-kelola",
        title: "Mekanisme Pengambilan Keputusan dan Tata Kelola",
        content: "Kedaulatan organisasi WALUBI berada di tangan anggota dan dilaksanakan sepenuhnya melalui Pasamuan Agung. Forum ini diselenggarakan setiap lima tahun sekali dan memiliki kewenangan untuk menetapkan atau menyempurnakan AD/ART, menetapkan program kerja organisasi, memilih Ketua Umum, serta mengangkat dan menetapkan Dewan Pengurus Pusat.\n\nSelain Pasamuan Agung, AD/ART mengatur Pasamuan Agung Luar Biasa, Pasamuan Provinsi, Pasamuan Kabupaten/Kota, Pasamuan Kecamatan, dan Pasamuan Kelurahan/Desa.\n\nUntuk menunjang pelaksanaan kegiatan organisasi, WALUBI juga menyelenggarakan sidang dan rapat, termasuk Sidang Paripurna dan Rapat Kerja Nasional. Pengambilan keputusan diupayakan melalui musyawarah untuk mufakat, dan apabila tidak tercapai, dapat dilakukan melalui suara terbanyak sesuai ketentuan organisasi."
      },
      {
        id: "komitmen",
        title: "Komitmen WALUBI bagi Masyarakat, Bangsa, dan Negara",
        content: "Berdasarkan tujuan, fungsi, dan usaha yang tercantum dalam AD/ART, WALUBI menempatkan pengabdian sosial sebagai bagian penting dari kehidupan umat Buddha Indonesia. Komitmen tersebut mencakup pengayoman umat Buddha, pengembangan kualitas kehidupan beragama, peningkatan kepedulian sosial, serta kerja sama antaranggotanya dalam kegiatan sosial kemanusiaan.\n\nDalam kerangka Dharma Negara, pengabdian umat Buddha tidak berhenti pada kehidupan internal organisasi, tetapi diarahkan pula pada partisipasi dalam memajukan kesejahteraan umum, mencerdaskan kehidupan bangsa, dan memperkuat persatuan dalam masyarakat Indonesia yang beragam.\n\nDengan landasan Pancasila, Buddha Dharma, cinta kasih, welas asih, kebijaksanaan, serta prinsip non-intervensi, WALUBI menegaskan perannya sebagai wadah pemersatu organisasi keagamaan Buddha dan mitra pemerintah dalam pembinaan kehidupan umat Buddha Indonesia."
      }
    ],
    closing: "Perwakilan Umat Buddha Indonesia (WALUBI) merupakan wadah sosial keagamaan yang dibangun atas semangat persatuan, penghormatan terhadap keberagaman tradisi, dan pengabdian kepada masyarakat, bangsa, dan negara. Melalui fungsi koordinatif dan konsultatif, WALUBI berupaya menjaga keharmonisan di antara Majelis-Majelis Agama Buddha dan Lembaga Keagamaan Buddha, menyalurkan aspirasi umat, memperkuat komunikasi lintas agama, serta mendukung pengembangan kehidupan keagamaan Buddha di Indonesia. WALUBI hadir sebagai wadah kebersamaan umat Buddha Indonesia untuk merawat persatuan, menjaga keharmonisan, dan mengabdikan nilai-nilai Dharma bagi kemanusiaan serta kemajuan bangsa."
  },
  adart: {
    title: "Pokok-Pokok Anggaran Dasar & Anggaran Rumah Tangga (AD/ART)",
    subtitle: "Ketetapan Musyawarah Nasional DPP WALUBI",
    chapters: [
      {
        id: "bab-1",
        chapter: "Bab I : Nama, Waktu dan Tempat Kedudukan",
        content: "Organisasi ini bernama Perwakilan Umat Buddha Indonesia disingkat WALUBI, didirikan untuk waktu yang tidak ditentukan dan berkedudukan di Ibukota Negara Republik Indonesia."
      },
      {
        id: "bab-2",
        chapter: "Bab II : Asas",
        content: "WALUBI berasaskan Pancasila sebagai satu-satunya asas dalam kehidupan bermasyarakat, berbangsa, dan bernegara."
      },
      {
        id: "bab-3",
        chapter: "Bab III : Bentuk, Sifat dan Fungsi",
        content: "WALUBI berbentuk wadah kebersamaan federasi majelis-majelis agama Buddha dan lembaga keagamaan Buddha di Indonesia yang bersifat kekeluargaan, independen, dan mengabdi untuk kemaslahatan umat manusia."
      },
      {
        id: "bab-4",
        chapter: "Bab IV : Tujuan dan Usaha",
        content: "Mewujudkan perpaduan potensi umat Buddha dalam mencapai kesejahteraan lahiriah dan ketenteraman batiniah berdasarkan Buddha Dharma, serta berpartisipasi aktif dalam pembangunan nasional."
      },
      {
        id: "bab-5",
        chapter: "Bab V : Prinsip, Kode Etik dan Kriteria",
        content: "Menghormati keragaman sekte/tradisi Buddhis, saling mengayomi, mengedepankan musyawarah mufakat, serta memelihara kesucian Triratna (Buddha, Dharma, Sangha)."
      }
    ]
  },
  struktur: {
    title: "Pengurus Pusat Perwakilan Umat Buddha Indonesia (WALUBI)",
    subtitle: "Masa Bakti Tahun 2025 - 2030",
    period: "2025 - 2030",
    pelaksanaHarian: {
      title: "Pelaksana Harian DPP WALUBI",
      subtitle: "Penanggung jawab operasional harian dan koordinasi antar majelis",
      members: [
        {
          id: "ph-1",
          role: "Pelaksana Harian",
          name: "Bhikkhu Srivisarn Mitgnam Mahathera",
          photo: "",
          description: "Operasional harian kepengurusan dan pembinaan keagamaan."
        },
        {
          id: "ph-2",
          role: "Wakil Pelaksana Harian",
          name: "Jeanne Widjaja",
          photo: "",
          description: "Koordinasi operasional harian dan kerja lintas bidang."
        }
      ]
    },
    leaders: [
      {
        id: "ketum",
        role: "Ketua Umum",
        name: "Dr. (H.C.) Dra. S. Hartati Murdaya",
        photo: "/images/leaders/hartati-murdaya.png",
        description: "Memimpin kebijakan organisasi, kemitraan pemerintah, dan hubungan internasional."
      },
      {
        id: "waketum",
        role: "Wakil Ketua Umum",
        name: "Karuna Murdaya, B.Sc., M.C.P.",
        photo: "/images/leaders/karuna-murdaya.jpg",
        description: "Mengkoordinasikan program strategis dan transformasi keumatan."
      },
      {
        id: "pelaksana-harian",
        role: "Pelaksana Harian",
        name: "Bhikkhu Srivisarn Mitgnam Mahathera",
        photo: "",
        description: "Operasional harian kepengurusan dan pembinaan keagamaan."
      },
      {
        id: "wakil-pelaksana-harian",
        role: "Wakil Pelaksana Harian",
        name: "Jeanne Widjaja",
        photo: "",
        description: "Koordinasi operasional harian dan kerja lintas bidang."
      },
      {
        id: "sekjen",
        role: "Sekretaris Jenderal",
        name: "YM. Bhikkhu Kamsai Sumano Mahathera",
        photo: "",
        description: "Tata kelola kesekretariatan dan administrasi organisasi."
      },
      {
        id: "bendum",
        role: "Bendahara Umum",
        name: "Kenneth Suhadi Purnama, S.E., M.M. (MAJUBUTHI)",
        photo: "",
        description: "Pengelolaan anggaran dan perbendaharaan organisasi."
      },
      {
        id: "wabendum-1",
        role: "Wakil Bendahara Umum",
        name: "Basli Khoo, S.E. (PALPUNG)",
        photo: "",
        description: "Pencatatan dan tata kelola perbendaharaan."
      },
      {
        id: "wabendum-2",
        role: "Wakil Bendahara Umum",
        name: "Mellyana Handoko (PALPUNG)",
        photo: "",
        description: "Administrasi perbendaharaan program keumatan."
      }
    ],
    wasekjen: [
      { no: 1, majelis: "Mapanbumi", name: "Yandi, S.Ag., M.LAP., M.Sos" },
      { no: 2, majelis: "Majubuthi", name: "Rusidi, S.Ag., M.Pd." },
      { no: 3, majelis: "Majubumi", name: "Lili Djayadi" },
      { no: 4, majelis: "Majabumi TS", name: "Willy Wibowo" },
      { no: 5, majelis: "Mahabudhi", name: "Budiharto Hasbun, S.E., M.M." },
      { no: 6, majelis: "MUNI", name: "Lama Rama Santoso" },
      { no: 7, majelis: "Martrisia Agung", name: "Gunawan Putra Wirawan" },
      { no: 8, majelis: "MBMI", name: "Agus Jaya" },
      { no: 9, majelis: "MABGI", name: "Herry, S.E." },
      { no: 10, majelis: "LKBI", name: "Suprionoto Wijaya, S.H., M.Kn" },
      { no: 11, majelis: "ZFZ Kasogatan", name: "Yusuf Sumartha" },
      { no: 12, majelis: "Palpung", name: "Lama Konchok" },
      { no: 13, majelis: "Madhatantri", name: "Mulyadi, S.Pd" },
      { no: 14, majelis: "PBDNSI", name: "Arya Prasetya" }
    ],
    departments: [
      {
        id: "bid-1",
        name: "I. Bidang Pendidikan Agama Buddha & Pelatihan Guru",
        description: "Pelatihan guru sekolah Buddhis dan umum."
      },
      {
        id: "bid-2",
        name: "II. Bidang Pengamalan Agama Buddha",
        description: "Pengamalan ajaran Buddha, meditasi, dan spiritualitas."
      },
      {
        id: "bid-3",
        name: "III. Bidang Publikasi Agama Buddha",
        description: "Publikasi warta, media digital, dan dokumentasi."
      },
      {
        id: "bid-4",
        name: "IV. Sosial Budaya dan Hukum",
        description: "Pelestarian budaya Buddhis dan advokasi hukum."
      },
      {
        id: "bid-5",
        name: "V. Organisasi Pusat dan Daerah",
        description: "Konsolidasi organisasi kepengurusan pusat dan daerah."
      },
      {
        id: "bid-6",
        name: "VI. Penelitian dan Pengembangan (LITBANG)",
        description: "Penelitian, data umat, dan kajian strategis."
      },
      {
        id: "bid-7",
        name: "VII. Kepedulian Sosial, Keterampilan Kerja Nyata & Kesehatan",
        description: "Bakti sosial kesehatan dan tanggap darurat."
      },
      {
        id: "bid-8",
        name: "VIII. Moral dan Kebajikan Generasi Muda",
        description: "Pembinaan moral dan kaderisasi generasi muda."
      },
      {
        id: "bid-9",
        name: "IX. Keterampilan dan Kebajikan Wanita Buddhis WALUBI",
        description: "Pemberdayaan wanita Buddhis dan ketahanan keluarga."
      },
      {
        id: "bid-10",
        name: "X. Bidang Urusan Luar Negeri",
        description: "Hubungan luar negeri dan forum internasional."
      },
      {
        id: "bid-11",
        name: "XI. Bidang Seni Budaya",
        description: "Pelestarian seni dan budaya nusantara."
      },
      {
        id: "bid-12",
        name: "XII. Bidang Upacara Keagamaan Buddha",
        description: "Standardisasi upacara dan ritual kebuddhaan."
      }
    ],
    bidang: [
      {
        id: "bidang-1",
        number: "I",
        title: "Bidang Pendidikan Agama Buddha dan Pelatihan Tenaga Guru-Guru Sekolah Buddhis dan Guru Sekolah Umum Yang Beragama Buddha",
        shortName: "Pendidikan & Pelatihan Guru",
        total: 13,
        members: [
          { no: 1, majelis: "ZFZ Kasogatan", name: "Winarni Harsono" },
          { no: 2, majelis: "Mahabudhi", name: "Saly" },
          { no: 3, majelis: "Mahabudhi", name: "Lindawaty" },
          { no: 4, majelis: "Martrisia Agung", name: "Mariya" },
          { no: 5, majelis: "Madhatantri", name: "Robin Budianto" },
          { no: 6, majelis: "Palpung", name: "Jaka Hartanto, S.Kom., MM" },
          { no: 7, majelis: "Majubumi", name: "Liana" },
          { no: 8, majelis: "Mabgi", name: "Shannon Huijayanti" },
          { no: 9, majelis: "MBMI", name: "Paulus Misjiwar" },
          { no: 10, majelis: "Majubuthi", name: "Sulasman Mulyono" },
          { no: 11, majelis: "MUNI", name: "Suherman" },
          { no: 12, majelis: "Majubuthi", name: "Romo Yuhandi" },
          { no: 13, majelis: "Mabgi", name: "Abdi" }
        ]
      },
      {
        id: "bidang-2",
        number: "II",
        title: "Bidang Pengamalan Agama Buddha",
        shortName: "Pengamalan Agama Buddha",
        total: 13,
        members: [
          { no: 1, majelis: "Mabgi", name: "Pandita Hasan" },
          { no: 2, majelis: "Mahabudhi", name: "Indra Lenggana" },
          { no: 3, majelis: "Matrisia Agung", name: "Chandra Husen" },
          { no: 4, majelis: "Martrisia Agung", name: "Ervan Sutanto, S.Psi., M.Psi" },
          { no: 5, majelis: "Madhatantri", name: "Irwan Johan" },
          { no: 6, majelis: "Palpung", name: "Yesy" },
          { no: 7, majelis: "Majubumi", name: "Bhiksuni Maitri Kusala" },
          { no: 8, majelis: "Majabumi TS", name: "Simon" },
          { no: 9, majelis: "Majubuthi", name: "Erna Lambangtoro" },
          { no: 10, majelis: "MBMI", name: "Krisna Mulyadi" },
          { no: 11, majelis: "Majubuthi", name: "Bhikkhu Subin Goshito Mahathera" },
          { no: 12, majelis: "MUNI", name: "Agung Prakuasa Lagito" },
          { no: 13, majelis: "LKBI", name: "Iwan Idris" }
        ]
      },
      {
        id: "bidang-3",
        number: "III",
        title: "Bidang Publikasi Agama Buddha",
        shortName: "Publikasi Agama Buddha",
        total: 14,
        members: [
          { no: 1, majelis: "Majabumi TS", name: "Budiman Efendi" },
          { no: 2, majelis: "Mahabudhi", name: "Rosiana Lee" },
          { no: 3, majelis: "Martrisia Agung", name: "Adi Dharma Kosasih, B.BA" },
          { no: 4, majelis: "Madhatantri", name: "David" },
          { no: 5, majelis: "Palpung", name: "Jordi Kurniawan, S.Ars., C.DhA." },
          { no: 6, majelis: "Mabgi", name: "Tio Le Tjin" },
          { no: 7, majelis: "Majabumi TS", name: "Yiu Cen, S.Hum." },
          { no: 8, majelis: "Majubuthi", name: "Steffianti Gunawan" },
          { no: 9, majelis: "Majubuthi", name: "Sumandiri Pribadi" },
          { no: 10, majelis: "MBMI", name: "Juliana Fransiska" },
          { no: 11, majelis: "LKBI", name: "Ratana Wijaya, S.M." },
          { no: 12, majelis: "Majubuthi", name: "David Mulyono" },
          { no: 13, majelis: "Majubuthi", name: "Susy Yang" },
          { no: 14, majelis: "Majubuthi", name: "Roy Hidayat" }
        ]
      },
      {
        id: "bidang-4",
        number: "IV",
        title: "Sosial Budaya dan Hukum",
        shortName: "Sosial Budaya & Hukum",
        total: 12,
        members: [
          { no: 1, majelis: "Madhatantri", name: "Ridwan Liong" },
          { no: 2, majelis: "Mahabudhi", name: "Gunawan, SE" },
          { no: 3, majelis: "Martrisia Agung", name: "Ir. Hengki Saputra, SH" },
          { no: 4, majelis: "Madhatantri", name: "Ricky Leon" },
          { no: 5, majelis: "Palpung", name: "Andreas Hermawan, S.H." },
          { no: 6, majelis: "Mahabudhi", name: "Goh Soe Ngo" },
          { no: 7, majelis: "Mabgi", name: "Nicolas Sena Huang, SH., MH" },
          { no: 8, majelis: "Majabumi TS", name: "Wong Kian Khiong" },
          { no: 9, majelis: "MBMI", name: "Dwi Suherman" },
          { no: 10, majelis: "LKBI", name: "Carren Catherina, S.H., M.H." },
          { no: 11, majelis: "Majubuthi", name: "Jandi Mukianto, S.H., M.H." },
          { no: 12, majelis: "LKBI", name: "Elis" }
        ]
      },
      {
        id: "bidang-5",
        number: "V",
        title: "Organisasi Pusat dan Daerah",
        shortName: "Organisasi Pusat & Daerah",
        total: 13,
        members: [
          { no: 1, majelis: "Majubuthi", name: "Gouw Tjeng Sun, S.Dt.B., M.H." },
          { no: 2, majelis: "Mahabudhi", name: "Budiman Santoso, SE" },
          { no: 3, majelis: "Martrisia Agung", name: "Tjik Harun, SE., SH., MH" },
          { no: 4, majelis: "Madhatantri", name: "Erwin" },
          { no: 5, majelis: "Palpung", name: "Adrian Sugiarto, B.Sc." },
          { no: 6, majelis: "Majubuthi", name: "Yoga Sunjaya, S.Kom." },
          { no: 7, majelis: "Mabgi", name: "Steven" },
          { no: 8, majelis: "Majabumi TS", name: "Smalleng Megadjaya" },
          { no: 9, majelis: "MBMI", name: "Sari Rahaju, A.Md" },
          { no: 10, majelis: "LKBI", name: "Hendra Kurniawan" },
          { no: 11, majelis: "Majubuthi", name: "Jessica Laurensia, S.IKom." },
          { no: 12, majelis: "LKBI", name: "Randy Tunggeleng" },
          { no: 13, majelis: "LKBI", name: "Patricia Andreas" }
        ]
      },
      {
        id: "bidang-6",
        number: "VI",
        title: "Bidang Penelitian dan Pengembangan (LITBANG)",
        shortName: "Penelitian & Pengembangan (Litbang)",
        total: 13,
        members: [
          { no: 1, majelis: "PBDNSI", name: "MPU. Suhadi Sendjaja" },
          { no: 2, majelis: "Mahabudhi", name: "Jack Steven, PhD" },
          { no: 3, majelis: "Mahabudhi", name: "Tjinla Awi" },
          { no: 4, majelis: "Martrisia Agung", name: "Drs. Rohadi Soejardjo Hartono" },
          { no: 5, majelis: "Madhatantri", name: "Elizabeth Wahyu" },
          { no: 6, majelis: "Palpung", name: "Cindy Angela, S.T." },
          { no: 7, majelis: "Martrisia", name: "Mariyana" },
          { no: 8, majelis: "Mabgi", name: "Satya Tiratana, S.Pd" },
          { no: 9, majelis: "Mahabudhi", name: "Takwin Jono" },
          { no: 10, majelis: "MBMI", name: "Wik Yang" },
          { no: 11, majelis: "Majubuthi", name: "Ravian Tama Periadi" },
          { no: 12, majelis: "MUNI", name: "Slamet Riyadi" },
          { no: 13, majelis: "Mapanbumi", name: "Johan Meng" }
        ]
      },
      {
        id: "bidang-7",
        number: "VII",
        title: "Bidang Kepedulian Sosial, Keterampilan Kerja Nyata, dan Kesehatan",
        shortName: "Sosial, Kerja Nyata & Kesehatan",
        total: 14,
        members: [
          { no: 1, majelis: "Mahabudhi", name: "Bhiksu Samantha Kusala Mahasthavira" },
          { no: 2, majelis: "Majubumi", name: "Hendra Harjadi" },
          { no: 3, majelis: "Mahabudhi", name: "Dewi Maya, SE" },
          { no: 4, majelis: "Majubumi", name: "Kim Chien" },
          { no: 5, majelis: "Martrisia Agung", name: "Alex Tumondo" },
          { no: 6, majelis: "Madhatantri", name: "Ng Hanniwaty" },
          { no: 7, majelis: "Palpung", name: "Yenty Thahir, S.E." },
          { no: 8, majelis: "Mabgi", name: "dr. Amanda Tanasia" },
          { no: 9, majelis: "Majabumi TS", name: "dr. Megawati Agustina" },
          { no: 10, majelis: "LKBI", name: "dr. Ody" },
          { no: 11, majelis: "Majubuthi", name: "dr. Kancana Dewi" },
          { no: 12, majelis: "Majubuthi", name: "dr. Mariana Lambangtoro" },
          { no: 13, majelis: "Mapanbumi", name: "Hariyanto Wu" },
          { no: 14, majelis: "ZFZ Kasogatan", name: "Venky Suvendry" }
        ]
      },
      {
        id: "bidang-8",
        number: "VIII",
        title: "Bidang Moral dan Kebajikan Generasi Muda",
        shortName: "Moral & Generasi Muda",
        total: 13,
        members: [
          { no: 1, majelis: "LKBI", name: "Rudy Sumanto, SE., M.Pd" },
          { no: 2, majelis: "Mahabudhi", name: "Keanu William Wuen" },
          { no: 3, majelis: "Martrisia Agung", name: "Christian Wijaya Ong" },
          { no: 4, majelis: "Matrisia Agung", name: "Ali" },
          { no: 5, majelis: "Madhatantri", name: "Teguh Wibowo, SH" },
          { no: 6, majelis: "Palpung", name: "Tjam Roy Yandi, S.Ak." },
          { no: 7, majelis: "Majubumi", name: "Hendri" },
          { no: 8, majelis: "Mabgi", name: "Ivan Kurniawan" },
          { no: 9, majelis: "Majabumi TS", name: "Graha" },
          { no: 10, majelis: "MBMI", name: "Catherine Widjaya" },
          { no: 11, majelis: "Mapanbumi", name: "Oktavianus" },
          { no: 12, majelis: "Mahabudhi", name: "Leo Chandra" },
          { no: 13, majelis: "ZFZ Kasogatan", name: "Tasmin Romli" }
        ]
      },
      {
        id: "bidang-9",
        number: "IX",
        title: "Bidang Keterampilan dan Kebajikan Wanita Buddhis WALUBI",
        shortName: "Wanita Buddhis WALUBI",
        total: 13,
        members: [
          { no: 1, majelis: "MBMI", name: "Fatmawati" },
          { no: 2, majelis: "Mahabudhi", name: "Anita Hasan" },
          { no: 3, majelis: "Mahabudhi", name: "Tiolina" },
          { no: 4, majelis: "Martrisia Agung", name: "Mimi" },
          { no: 5, majelis: "Madhatantri", name: "Ng Soi Moi" },
          { no: 6, majelis: "Palpung", name: "Tjioe Tjean Phin" },
          { no: 7, majelis: "Mabgi", name: "Ellys" },
          { no: 8, majelis: "Majubuthi", name: "Susy Yang" },
          { no: 9, majelis: "LKBI", name: "Susia Ny Kusnadi" },
          { no: 10, majelis: "Majubumi", name: "Rossy Tanarong" },
          { no: 11, majelis: "Mahabudhi", name: "Karen Tan" },
          { no: 12, majelis: "Mahabudhi", name: "Tang Linda Tanggono" },
          { no: 13, majelis: "PBDNSI", name: "Tristine Sendjaja" }
        ]
      },
      {
        id: "bidang-10",
        number: "X",
        title: "Bidang Urusan Luar Negeri",
        shortName: "Urusan Luar Negeri",
        total: 12,
        members: [
          { no: 1, majelis: "Palpung", name: "Prajna Murdaya" },
          { no: 2, majelis: "Majubuthi", name: "Bhikkhu Dhammavuddho Thera" },
          { no: 3, majelis: "Mahabudhi", name: "Eric Budiman Liem, B.Bus" },
          { no: 4, majelis: "Martrisia Agung", name: "Tan Paul Kosasih, B.Sc" },
          { no: 5, majelis: "Madhatantri", name: "Julianti Chiasidy" },
          { no: 6, majelis: "Palpung", name: "Metta Murdaya" },
          { no: 7, majelis: "Palpung", name: "Upekkha Murdaya" },
          { no: 8, majelis: "Majubumi", name: "Teddy Juwono" },
          { no: 9, majelis: "LKBI", name: "Juan Jethro Jotaccito" },
          { no: 10, majelis: "MBMI", name: "Wesario" },
          { no: 11, majelis: "Majubuthi", name: "Lidya" },
          { no: 12, majelis: "Mapanbumi", name: "Relin Novita" }
        ]
      },
      {
        id: "bidang-11",
        number: "XI",
        title: "Bidang Seni Budaya",
        shortName: "Seni Budaya",
        total: 12,
        members: [
          { no: 1, majelis: "Majubuthi", name: "Bhikkhu Wisutthithamkit Parakan Rungdet Anusiri" },
          { no: 2, majelis: "Mahabudhi", name: "Juhwi Jenna" },
          { no: 3, majelis: "Mahabudhi", name: "Emah Chai Tin" },
          { no: 4, majelis: "Martrisia Agung", name: "Tukino" },
          { no: 5, majelis: "Matrisia Agung", name: "Kosin" },
          { no: 6, majelis: "Madhatantri", name: "Lina" },
          { no: 7, majelis: "Palpung", name: "Drs. Sujenni" },
          { no: 8, majelis: "Mabgi", name: "Sarimah" },
          { no: 9, majelis: "LKBI", name: "Melliana Susilo" },
          { no: 10, majelis: "MBMI", name: "Luciel Mauren" },
          { no: 11, majelis: "Mapanbumi", name: "Tina Ling" },
          { no: 12, majelis: "Madhatantri", name: "Verawati Tambayong" }
        ]
      },
      {
        id: "bidang-12",
        number: "XII",
        title: "Bidang Upacara Keagamaan Buddha",
        shortName: "Upacara Keagamaan",
        total: 13,
        members: [
          { no: 1, majelis: "MUNI", name: "Lama Lopon Tamding" },
          { no: 2, majelis: "Mahabudhi", name: "Susanto Udjang" },
          { no: 3, majelis: "Martrisia Agung", name: "Tanti Hestianti" },
          { no: 4, majelis: "Madhatantri", name: "Juliani" },
          { no: 5, majelis: "Palpung", name: "Lama Tempa Rabgye" },
          { no: 6, majelis: "Majubumi", name: "Bhiksuni Citta Kusala" },
          { no: 7, majelis: "Mabgi", name: "Pdt. Hooi Lion Ket" },
          { no: 8, majelis: "Majabumi TS", name: "Bhiksu Er Chen" },
          { no: 9, majelis: "LKBI", name: "Bhiksu Tao San" },
          { no: 10, majelis: "Majubuthi", name: "Bhikkhu Rangsan Pholnikornkij Mahathera" },
          { no: 11, majelis: "MBMI", name: "Priski Setiawan" },
          { no: 12, majelis: "Mapanbumi", name: "WSong Kiat" },
          { no: 13, majelis: "ZFZ Kasogatan", name: "Pdt. Tasimun" }
        ]
      }
    ]
  },
  dewan: {
    title: "Vidyaka Sabha, Dewan Kehormatan, Dewan Pengawas & Dewan Penyantun",
    subtitle: "Masa Bakti Tahun 2025 - 2030",
    vidyakaSabha: [
      { no: 1, name: "Bhikkhu Wongsin Labhiko Mahathera", title: "Mahathera" },
      { no: 2, name: "Bhikkhu Khanit Sananno Mahathera", title: "Mahathera" },
      { no: 3, name: "Bhikkhu Kamsai Sumano Mahathera", title: "Mahathera" },
      { no: 4, name: "Bhikkhu Sukanto Mahathera", title: "Mahathera" },
      { no: 5, name: "Bhikkhu Subin Ghosito Mahathera", title: "Mahathera" },
      { no: 6, name: "Bhikkhu Srivisarn Mitgnam Mahathera", title: "Mahathera" },
      { no: 7, name: "Bhikkhu Pabhakaro Mahathera", title: "Mahathera" },
      { no: 8, name: "Bhikkhu Wisutthithamkit Parakan Rungdet Anusiri Mahathera", title: "Mahathera" },
      { no: 9, name: "Bhikkhu Rangsan Pholnikornkij Mahathera", title: "Mahathera" },
      { no: 10, name: "Bhikkhu Dhamavudho Thera", title: "Thera" },
      { no: 11, name: "Maha Bhiksu Dutavira Sthavira", title: "Maha Bhiksu" },
      { no: 12, name: "Bhiksu Samantha Kusala Mahasthavira", title: "Mahasthavira" },
      { no: 13, name: "Bhiksu Er Chen", title: "Bhiksu" },
      { no: 14, name: "Bhiksuni Juechen", title: "Bhiksuni" },
      { no: 15, name: "Bhiksuni Maitri Kusala", title: "Bhiksuni" },
      { no: 16, name: "Bhiksuni Citta Kusala", title: "Bhiksuni" },
      { no: 17, name: "Lama Tempa Rabgye", title: "Lama" },
      { no: 18, name: "Lama Karma Khonchok", title: "Lama" },
      { no: 19, name: "Lama Lompon Tamding", title: "Lama" },
      { no: 20, name: "Lama Rama Santoso", title: "Lama" }
    ],
    kehormatan: [
      { no: 1, name: "Chamgon Kenting Taisitupa Rinpoche", majelis: "Palpung" },
      { no: 2, name: "Bhikkhu Wongsin Labhaiko Mahathera", majelis: "Majubuthi" },
      { no: 3, name: "Bhikkhu Sukanto Mahathera", majelis: "MBMI" },
      { no: 4, name: "Bhiksuni Jue Cen", majelis: "Fo Guan San" },
      { no: 5, name: "Tulku Yongdzin Rinpoche", majelis: "MUNI" },
      { no: 6, name: "Acarya Dharmaraja Lian Shen", majelis: "ZFZ Kasogatan" },
      { no: 7, name: "Maha Pandita Hendra Ngantung", majelis: "Mapanbumi" },
      { no: 8, name: "Mahmud", majelis: "Matrisia Agung-Tridharma" }
    ],
    pengawas: [
      { no: 1, name: "Maha Bhiksu Dutavira Sthavira", majelis: "Mahayana TS" },
      { no: 2, name: "Bhikkhu Khannit Sananno Mahathera", majelis: "Majubuthi" },
      { no: 3, name: "Prajna Murdaya", majelis: "Palpung" },
      { no: 4, name: "Go Sik Kian", majelis: "Martrisia Agung" },
      { no: 5, name: "Rahmat Hartanto", majelis: "Madhatantri" }
    ],
    penyantun: [
      { no: 1, title: "Ketua Umum DPP MAJUBUTHI", name: "Bhikkhu Khanit Sannano", majelis: "MAJUBUTHI" },
      { no: 2, title: "Ketua Umum DPP MARTRISIA AGUNG SE INDONESIA", name: "Chandra Husin", majelis: "MARTRISIA AGUNG SE INDONESIA" },
      { no: 3, title: "Ketua Umum DPP MADHATANTRI", name: "Ridwan Liong", majelis: "MADHATANTRI" },
      { no: 4, title: "Ketua Umum DPP MAHABUDHI", name: "Bhiksu Samantha Kusala", majelis: "MAHABUDHI" },
      { no: 5, title: "Ketua Umum DPP MUNI", name: "Serling Tulku Yongdzin Rinpoche", majelis: "MUNI" },
      { no: 6, title: "Ketua Umum DPP MAJABUMI TANAH SUCI", name: "Bhiksu Dutavira Mahastavira", majelis: "MAJABUMI TANAH SUCI" },
      { no: 7, title: "Sekretaris / Pimpinan DPP MAJUBUMI", name: "Lili Jayadi", majelis: "MAJUBUMI" },
      { no: 8, title: "Ketua Umum DPP MAPANBUMI", name: "Yandi Chow", majelis: "MAPANBUMI" },
      { no: 9, title: "Ketua Umum DPP PBDNSI", name: "Suhadi Sendjaja", majelis: "PBDNSI" },
      { no: 10, title: "Ketua Umum DPP ZFZ KASOGATAN", name: "Winarni Harsono", majelis: "ZFZ KASOGATAN" },
      { no: 11, title: "Ketua Umum DPP MBMI", name: "Agus Jaya", majelis: "MBMI" },
      { no: 12, title: "Ketua Umum DPP MABGI", name: "Pandita Hasan", majelis: "MABGI" },
      { no: 13, title: "Ketua Umum DPP PALPUNG", name: "Prajna Murdaya", majelis: "PALPUNG" },
      { no: 14, title: "Ketua Umum DPP LKBI", name: "Rudy Sumanto", majelis: "LKBI" }
    ],
    lists: [
      {
        id: "vidyaka",
        category: "Vidyaka Sabha (20 Tokoh Rohaniwan / Mahathera / Bhiksu / Lama)",
        members: [
          "1. Bhikkhu Wongsin Labhiko Mahathera",
          "2. Bhikkhu Khanit Sananno Mahathera",
          "3. Bhikkhu Kamsai Sumano Mahathera",
          "4. Bhikkhu Sukanto Mahathera",
          "5. Bhikkhu Subin Ghosito Mahathera",
          "6. Bhikkhu Srivisarn Mitgnam Mahathera",
          "7. Bhikkhu Pabhakaro Mahathera",
          "8. Bhikkhu Wisutthithamkit Parakan Rungdet Anusiri Mahathera",
          "9. Bhikkhu Rangsan Pholnikornkij Mahathera",
          "10. Bhikkhu Dhamavudho Thera",
          "11. Maha Bhiksu Dutavira Sthavira",
          "12. Bhiksu Samantha Kusala Mahasthavira",
          "13. Bhiksu Er Chen",
          "14. Bhiksuni Juechen",
          "15. Bhiksuni Maitri Kusala",
          "16. Bhiksuni Citta Kusala",
          "17. Lama Tempa Rabgye",
          "18. Lama Karma Khonchok",
          "19. Lama Lompon Tamding",
          "20. Lama Rama Santoso"
        ]
      },
      {
        id: "kehormatan",
        category: "Dewan Kehormatan (8 Tokoh)",
        members: [
          "1. Chamgon Kenting Taisitupa Rinpoche (Palpung)",
          "2. Bhikkhu Wongsin Labhaiko Mahathera (Majubuthi)",
          "3. Bhikkhu Sukanto Mahathera (MBMI)",
          "4. Bhiksuni Jue Cen (Fo Guan San)",
          "5. Tulku Yongdzin Rinpoche (MUNI)",
          "6. Acarya Dharmaraja Lian Shen (ZFZ Kasogatan)",
          "7. Maha Pandita Hendra Ngantung (Mapanbumi)",
          "8. Mahmud (Matrisia Agung-Tridharma)"
        ]
      },
      {
        id: "pengawas",
        category: "Dewan Pengawas (5 Tokoh)",
        members: [
          "1. Maha Bhiksu Dutavira Sthavira (Mahayana TS)",
          "2. Bhikkhu Khannit Sananno Mahathera (Majubuthi)",
          "3. Prajna Murdaya (Palpung)",
          "4. Go Sik Kian (Martrisia Agung)",
          "5. Rahmat Hartanto (Madhatantri)"
        ]
      },
      {
        id: "penyantun",
        category: "Dewan Penyantun (14 Ketua Umum Majelis Anggota - Update: 23 Oktober 2026)",
        members: [
          "1. Bhikkhu Khanit Sannano (Ketua Umum DPP MAJUBUTHI)",
          "2. Chandra Husin (Ketua Umum DPP MARTRISIA AGUNG SE INDONESIA)",
          "3. Ridwan Liong (Ketua Umum DPP MADHATANTRI)",
          "4. Bhiksu Samantha Kusala (Ketua Umum DPP MAHABUDHI)",
          "5. Serling Tulku Yongdzin Rinpoche (Ketua Umum DPP MUNI)",
          "6. Bhiksu Dutavira Mahastavira (Ketua Umum DPP MAJABUMI TANAH SUCI)",
          "7. Lili Jayadi - Sekretaris (DPP MAJUBUMI)",
          "8. Yandi Chow (Ketua Umum DPP MAPANBUMI)",
          "9. Suhadi Sendjaja (Ketua Umum DPP PBDNSI)",
          "10. Winarni Harsono (Ketua Umum DPP ZFZ KASOGATAN)",
          "11. Agus Jaya (Ketua Umum DPP MBMI)",
          "12. Pandita Hasan (Ketua Umum DPP MABGI)",
          "13. Prajna Murdaya (Ketua Umum DPP PALPUNG)",
          "14. Rudy Sumanto (Ketua Umum DPP LKBI)"
        ]
      }
    ]
  },
  himne: {
    title: "HIMNE WALUBI",
    label: "Lirik Resmi",
    composer: "Karya Resmi DPP WALUBI",
    audioUrl: "",
    stanzas: [
      "Walubi...\nWadah Perwakilan Umat Buddha Indonesia\nDrapkanlah langkahmu,\nseiring surya membelah kegelapan\nMenabur ceria meniti hidup indah bermakna",
      "Walubi, Pemersatu umat Buddha Indonesia\nYang bernaung di bawah panji Bodhisattva\nBerjuang menegakkan,\nKemuliaan sesama, membuka mata dunia",
      "Singkirkan Kemarahan,\nhempaskan keserakahan\nJauhkan kebodohan,\ndemi citra anak-anak bangsa\nWujudkan karya nyata,\nbagi Bhinneka Tunggal Ika",
      "Mari, Satukan hati\npadukan prasetya membersihkan indra\nSucikan jiwa, demi kerukunan kita bersama\nWalubi ikut membangun Indonesia tercinta"
    ]
  },
  sekretariat: {
    title: "Tim Sekretariat Jenderal DPP WALUBI",
    subtitle: "Pelaksana administrasi, pelayanan umat, dan koordinasi nasional",
    staff: [
      { no: 1, name: "Hendra Harjadi", role: "Kepala Sekretariat" },
      { no: 2, name: "Asun Gotama", role: "Sekretariat" },
      { no: 3, name: "Sulasman Mulyono", role: "Sekretariat" },
      { no: 4, name: "Sumandiri", role: "Sekretariat" },
      { no: 5, name: "Dwi Purnomo", role: "Sekretariat" },
      { no: 6, name: "Surjani Tjokro", role: "Sekretariat" },
      { no: 7, name: "The Sim Hoat", role: "Sekretariat" },
      { no: 8, name: "Mansyur", role: "Sekretariat" },
      { no: 9, name: "Rusidi", role: "Sekretariat" }
    ]
  }
};

export const DEFAULT_WAISAK_CONTENT = {
  title: "Tri Suci Waisak Nasional 2568 BE / 2026",
  subtitle: "Rangkaian Acara Suci Candi Mendut, Candi Pawon, dan Candi Agung Borobudur, Magelang, Jawa Tengah.",
  tabTitles: {
    prosesi: "Rundown Acara",
    streaming: "Live Streaming",
    tema: "Tema & Makna Waisak"
  },
  liveStream: {
    youtubeId: "Hy-5ZIqyXOA",
    title: "Siaran Langsung Detik-Detik Waisak Nasional",
    subtitle: "Disiarkan langsung melalui saluran resmi YouTube Media WALUBI dan TVRI Nasional."
  },
  theme: {
    title: "Untuk Hidup Bahagia Sebagai Makhluk dan Manusia, Marilah Kita Meningkatkan Kesadaran yang Diajarkan oleh Sang Buddha",
    subTheme: "Hindarilah Akibat Keserakahan Duniawi, Kebodohan, Kemarahan, dan Kebencian.",
    meaning: "Perayaan Tri Suci Waisak memperingati tiga peristiwa luhur dalam kehidupan Buddha Gautama: Kelahiran Pangeran Siddharta, Pencapaian Pencerahan Agung menjadi Buddha di bawah Pohon Bodhi, dan Parinibbana (wafatnya Sang Buddha). WALUBI mengajak seluruh umat untuk mempraktikkan ajaran cinta kasih tanpa batas (Metta) dan welas asih (Karuna)."
  },
  processions: [
    {
      id: "proc-1",
      dayLabel: "Hari ke-1 : Pengambilan Air Berkah & Api Abadi",
      venue: "Umbul Jumprit & Mrapen",
      title: "Pengambilan Air Berkah Umbul Jumprit & Api Abadi Mrapen",
      description: "Penyakralan air berkah dan api abadi Dharma oleh para Bhikkhu Sangha dan perwakilan majelis, diarak menuju Candi Mendut untuk disemayamkan."
    },
    {
      id: "proc-2",
      dayLabel: "Hari ke-2 : Bakti Sosial Pengobatan Massal",
      venue: "Zona II Candi Borobudur",
      title: "Pengobatan Massal Gratis bagi Ribuan Warga",
      description: "Pelayanan kesehatan umum, operasi bibir sumbing, katarak, dan gigi oleh ratusan dokter relawan WALUBI bersama TNI-POLRI."
    },
    {
      id: "proc-3",
      dayLabel: "Hari ke-3 : Pawai Prosesi Candi Mendut ke Borobudur",
      venue: "Candi Mendut - Pawon - Borobudur",
      title: "Kirab Agung Jalan Kaki Pembawa Relik, Air Berkah, & Api Dharma",
      description: "Pawai jalan kaki sejauh 4,5 km diikuti puluhan ribu umat Buddha dari 14 majelis dan masyarakat umum yang mengenakan pakaian adat nusantara."
    },
    {
      id: "proc-4",
      dayLabel: "Malam Puncak : Detik-Detik Waisak & Pelepasan Lampion",
      venue: "Pelataran Candi Borobudur",
      title: "Meditasi Detik-Detik Waisak & Festival Pelepasan Lampion Perdamaian",
      description: "Meditasi hening bersama menyambut detik Waisak, pradaksina mengelilingi Candi Borobudur, dan pelepasan ribuan lampion ramah lingkungan dengan doa kedamaian dunia.",
      isPeak: true
    }
  ],
  rundownPdf: {
    id: "doc-rundown-waisak-2026",
    title: "Rundown Resmi Rangkaian Acara Tri Suci Waisak 2568 BE / 2026.pdf",
    fileName: "Rundown_Waisak_Nasional_2026.pdf",
    fileType: "pdf",
    fileSize: "2.4 MB",
    uploadedAt: "Mei 2026",
    url: "https://drive.google.com/file/d/1LJOuvf2gbLVtk5YkRsgO9nBv-c_71c6p/preview",
    description: "Jadwal resmi dan susunan rangkaian acara Tri Suci Waisak Nasional Candi Borobudur."
  },
  documents: [
    {
      id: "doc-waisak-1",
      title: "Rundown Resmi Rangkaian Acara Tri Suci Waisak 2568 BE / 2026.pdf",
      fileName: "Rundown_Waisak_Nasional_2026.pdf",
      fileType: "pdf",
      fileSize: "2.4 MB",
      uploadedAt: "Mei 2026",
      url: "https://walubi.or.id/wp-content/uploads/2026/05/Rundown_Waisak_Nasional_2026.pdf",
      description: "Jadwal detail prosesi Candi Mendut ke Borobudur, jam kirab, dan tata urutan majelis."
    },
    {
      id: "doc-waisak-2",
      title: "Jadwal & Pembagian Waktu Kirab Majelis Borobudur.xlsx",
      fileName: "Jadwal_Kirab_Majelis_Waisak.xlsx",
      fileType: "excel",
      fileSize: "480 KB",
      uploadedAt: "Mei 2026",
      url: "https://walubi.or.id/wp-content/uploads/2026/05/Jadwal_Kirab_Majelis_Waisak.xlsx",
      description: "Tabel pembagian urutan barisan, perwakilan majelis, dan koordinasi waktu lapangan."
    }
  ],
  guidelines: [],
  customTabs: []
};

export const DEFAULT_BAKSOS_CONTENT = {
  title: "Bakti Sosial Kemanusiaan WALUBI",
  subtitle: "Pengabdian tulus berlandaskan cinta kasih (Metta) dan welas asih (Karuna) tanpa membedakan suku, agama, dan golongan di seluruh pelosok nusantara.",
  pillars: [
    {
      id: "pil-1",
      title: "Pelayanan Kesehatan",
      desc: "Operasi katarak gratis, operasi bibir sumbing, poli umum, pembagian kacamata baca, dan pengobatan massal bagi puluhan ribu warga prasejahtera."
    },
    {
      id: "pil-2",
      title: "Tanggap Darurat Bencana",
      desc: "Penyaluran logistik, pendirian posko dapur umum, dan bantuan medis tanggap darurat bagi korban gempa bumi, banjir, dan erupsi di berbagai daerah."
    },
    {
      id: "pil-3",
      title: "Pangan & Sembako",
      desc: "Penyaluran ratusan ribu paket sembako beras, minyak goreng, dan kebutuhan pokok bagi keluarga kurang mampu serta panti asuhan lintas agama."
    }
  ],
  activities: [
    {
      id: "act-waisak-2025",
      badge: "Candi Borobudur, Jawa Tengah · Mei 2025",
      badgeColor: "amber",
      title: "Bakti Sosial Kesehatan Akbar Waisak 2569 TB (7.109 Pasien)",
      desc: "Pelayanan kesehatan akbar selama 2 hari di Taman Lumbini Borobudur bersama Puskes TNI, Pusdokkes POLRI, PERDAMI, dan PDGI melayani ribuan pasien katarak, poli gigi, bedah minor, dan pengobatan umum."
    },
    {
      id: "act-waisak-2024",
      badge: "Candi Borobudur, Jawa Tengah · Mei 2024",
      badgeColor: "amber",
      title: "Pengobatan Massal & Pembagian 1.524 Kacamata Waisak 2568 TB",
      desc: "Menjangkau 7.808 pasien prasejahtera dengan tindakan operasi katarak, bibir sumbing, pembersihan karang gigi, serta pembagian kacamata baca gratis."
    },
    {
      id: "act-1",
      badge: "Semarang, Jawa Tengah · Oktober 2026",
      badgeColor: "red",
      title: "Bakti Kesehatan di Pondok Pesantren Putri Bondolan Wetan",
      desc: "Tim Medis WALUBI bersama relawan dokter menggelar layanan kesehatan gratis, pemeriksaan gigi, dan pembagian vitamin untuk 1.200 santriwati dan masyarakat sekitar pondok pesantren, memperkuat jalinan kerukunan lintas agama."
    },
    {
      id: "act-3",
      badge: "Sumba, Nusa Tenggara Timur · September 2026",
      badgeColor: "emerald",
      title: "Moestopo Jelajah Nusantara Jangkau 10.151 Pasien",
      desc: "Kolaborasi pelayanan kesehatan gigi dan mulut berskala besar menjangkau masyarakat pelosok Pulau Sumba, memberikan senyum sehat bagi ribuan anak-anak dan lansia."
    },
    {
      id: "act-2",
      badge: "Bandung, Jawa Barat · September 2026",
      badgeColor: "blue",
      title: "Penyaluran 325 Kacamata Baca Jambore Kader PKK Kabupaten Bandung",
      desc: "Dukungan nyata bagi para kader posyandu dan PKK garda terdepan berupa pemeriksaan refraksi mata dan pembagian kacamata baca berkualitas secara gratis."
    },
    {
      id: "act-disaster",
      badge: "Palu, Donggala & Lombok · Aksi Cepat Tanggap",
      badgeColor: "red",
      title: "Tanggap Darurat Medis & Dapur Umum Bencana Gempa Tsunami",
      desc: "Pemberangkatan satgas medis darurat WALUBI, pendirian posko dapur umum mandiri, serta penyaluran ratusan ton beras dan air bersih untuk penyintas bencana alam di Sulawesi Tengah dan Nusa Tenggara Barat."
    }
  ],
  donation: {
    enabled: true,
    bankName: "Bank Central Asia (BCA)",
    accountNo: "001-388-9999",
    accountName: "WALUBI Peduli Kemanusiaan",
    note: "Konfirmasi transfer ke Layanan Aspirasi / Sekretariat: 0812-9988-7766"
  },
  yearlyData: []
};

export const DEFAULT_VIDEOS_LIST = YOUTUBE_WALUBI_VIDEOS;
export { YOUTUBE_WALUBI_VIDEOS, YOUTUBE_WALUBI_CHANNEL_URL };
