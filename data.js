// ============================================================
// ALL PORTFOLIO CONTENT LIVES HERE.
// Every text has an English (en) and an Indonesian (id) version.
// Edit this file to update both the game and the reading version.
// ============================================================

const PROFILE = {
  name: 'Bryan Geraldio',
  email: 'bryangeraldioo@gmail.com',
  photo: 'img/bryan.webp',
  role: { en: 'Software developer in Jakarta', id: 'Software developer di Jakarta' },
  about: {
    en: 'I started in multimedia and graphic design, then moved into code. I build web and mobile apps, and I still think like someone who draws first. I also love games, which is why my portfolio is one.',
    id: 'Saya memulai dari multimedia dan desain grafis, lalu pindah ke kode. Saya membuat aplikasi web dan mobile, dan masih berpikir seperti orang yang menggambar dulu. Saya juga suka game, makanya portofolio saya berbentuk game.'
  },
  links: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/bryan-geraldio-9599842b8/' },
    { name: 'GitHub', url: 'https://github.com/geraldioo' },
    { name: 'Instagram', url: 'https://www.instagram.com/bryangeraldioo/' }
  ]
};

// Web and mobile projects (the engines in the Engine Room). Oldest first.
// The room grows by itself when you add one.
const PROJECTS = [
  {
    id: 'pict', title: 'Pick A Pict', date: { en: 'March 2024', id: 'Maret 2024' },
    img: 'img/pict.jpg',
    text: {
      en: 'A photo-sharing site where people browse pictures and save the ones they like into their own collection.',
      id: 'Situs berbagi foto tempat orang menjelajahi gambar dan menyimpan yang disukai ke koleksinya sendiri.'
    },
    tech: ['React', 'Context', 'Firebase', 'Tailwind CSS', 'Google Auth', 'Pexels API'],
    url: 'https://pick-a-pict.web.app/', link: { en: 'Open the site', id: 'Buka situsnya' }
  },
  {
    id: 'hacknime', title: 'My HackNime List', date: { en: 'March 2024', id: 'Maret 2024' },
    img: 'img/hacknime.jpg',
    text: {
      en: 'An anime tracker inspired by MyAnimeList. Users sign in, build lists of what they have watched and manage them over time.',
      id: 'Pencatat anime yang terinspirasi MyAnimeList. Pengguna masuk, menyusun daftar anime yang sudah ditonton, lalu mengelolanya.'
    },
    tech: ['React', 'Redux', 'Express', 'PostgreSQL', 'Sequelize', 'Supabase', 'AWS', 'Midtrans', 'Google Auth', 'MAL API'],
    url: 'https://github.com/Geraldioo/HackNime', link: { en: 'See the code', id: 'Lihat kodenya' }
  },
  {
    id: 'hackrigo', title: 'HackRigo', date: { en: 'April 2024', id: 'April 2024' },
    img: 'img/hackrigo.jpg',
    text: {
      en: 'A fashion store inspired by the Indonesian brand Erigo, with a product catalogue and a wishlist. A bootcamp exercise, not an official Erigo site.',
      id: 'Toko fashion yang terinspirasi brand Erigo, dengan katalog produk dan wishlist. Ini latihan bootcamp, bukan situs resmi Erigo.'
    },
    tech: ['Next.js', 'TypeScript', 'MongoDB', 'Tailwind CSS'],
    url: 'https://hack-rigo.vercel.app/', link: { en: 'Open the site', id: 'Buka situsnya' }
  },
  {
    id: 'insta', title: 'Instagram Clone', date: { en: 'April 2024', id: 'April 2024' },
    img: 'img/insta.jpg',
    text: {
      en: 'A social media app for phones, modelled on Instagram: accounts, profiles, followers and posts, served by a GraphQL API.',
      id: 'Aplikasi media sosial untuk HP yang meniru Instagram: akun, profil, pengikut, dan postingan, dilayani API GraphQL.'
    },
    tech: ['React Native', 'Expo', 'GraphQL', 'MongoDB', 'NativeWind'],
    url: 'https://github.com/Geraldioo/Instagram-Clone-', link: { en: 'See the code', id: 'Lihat kodenya' }
  },
  {
    id: 'eth', title: 'Eternal Tech Hire', date: { en: 'April 2024', id: 'April 2024' },
    img: 'img/eth.jpg',
    text: {
      en: 'My Hacktiv8 final project, built as a team. Job seekers find job fairs and the companies attending them, upload a CV and share their profile as a QR code. Companies bookmark the people they want to meet.',
      id: 'Final project Hacktiv8 yang dikerjakan bersama tim. Pencari kerja menemukan job fair dan perusahaan pesertanya, mengunggah CV, dan membagikan profil lewat kode QR. Perusahaan bisa menandai kandidat yang ingin ditemui.'
    },
    tech: ['Next.js', 'TypeScript', 'MongoDB', 'Tailwind CSS'],
    url: 'https://github.com/Eternal-Tech-Hire/Final-Project', link: { en: 'See the code', id: 'Lihat kodenya' }
  }
];

// Client work (the cargo crates in the Mission Dock). Oldest first.
// logo: optional picture in img/logo. Without one, the pixel icon is shown.
// icon: pen, banner, code, medal, cap, fish, check, chart, coin, person, mail, list
// Companies. Add a new one as another { ... } block
const JOBS = [{
  title: 'PT. Elistec Informatika Utama', logo: 'img/logo/elistec.png',
  sub: { en: 'Developer, June 2024 to present', id: 'Developer, Juni 2024 sampai sekarang' },
  text: {
    en: 'I work with clients to understand a business process, then design and build the system that supports it: application modules, approval workflows and the databases underneath.',
    id: 'Saya bekerja bersama client untuk memahami proses bisnisnya, lalu merancang dan membangun sistem pendukungnya: modul aplikasi, alur persetujuan, dan database di baliknya.'
  }
}];

const MISSIONS = [
  {
    id: 'cedea', title: 'Cedea Seafood', icon: 'fish', logo: 'img/logo/cedea.png', date: { en: 'June 2024', id: 'Juni 2024' },
    role: { en: 'Backend developer', id: 'Backend developer' },
    text: {
      en: 'Developed an onboarding and offboarding system to manage how employees join and leave the company.',
      id: 'Mengembangkan sistem onboarding dan offboarding untuk mengelola proses karyawan masuk dan keluar.'
    },
    tech: ['React', 'Node.js', 'SQL Server']
  },
  {
    id: 'mmksi', title: 'Mitsubishi Motors (MMKSI)', icon: 'check', logo: 'img/logo/mitsubishi.png', date: { en: 'September 2024', id: 'September 2024' },
    role: { en: 'Developer', id: 'Developer' },
    text: {
      en: 'Migrated the workflow approval system of Mitsubishi Motors Krama Yudha Sales Indonesia and aligned it with their updated business processes.',
      id: 'Memigrasikan sistem workflow approval Mitsubishi Motors Krama Yudha Sales Indonesia dan menyesuaikannya dengan proses bisnis terbaru mereka.'
    },
    tech: ['ASP.NET', 'React', 'Nintex Automation Cloud', 'SQL Server', 'SharePoint Online']
  },
  {
    id: 'dahlia', title: 'DAHLIA, BPKP', icon: 'chart', logo: 'img/logo/bpkp.png', date: { en: 'July 2025', id: 'Juli 2025' },
    role: { en: 'Developer', id: 'Developer' },
    text: {
      en: 'Built a system for the national price auditing division. It gathers product data from several online marketplaces into one place, so auditors can compare prices and report faster.',
      id: 'Membangun sistem untuk divisi price auditing nasional. Data produk dari beberapa marketplace online dikumpulkan di satu tempat, sehingga auditor bisa membandingkan harga dan membuat laporan lebih cepat.'
    },
    tech: ['.NET', 'SQL Server', 'RPA']
  },
  {
    id: 'finnet', title: 'FINNET', icon: 'coin', logo: 'img/logo/finnet.png', date: { en: 'December 2025', id: 'Desember 2025' },
    role: { en: 'Tech lead, Regulatory and Marketing modules', id: 'Tech lead, modul Regulatory dan Marketing' },
    text: {
      en: 'Led the design and build of both modules from end to end: the architecture, the SharePoint integration and a MySQL database made for high-volume data. Added logging, checkpoints and error handling so nothing is processed twice.',
      id: 'Memimpin perancangan dan pembangunan kedua modul dari awal sampai akhir: arsitektur, integrasi SharePoint, dan database MySQL untuk data bervolume tinggi. Menambahkan logging, checkpoint, dan penanganan error supaya tidak ada data yang diproses dua kali.'
    },
    tech: ['MySQL', 'SharePoint', 'DBeaver', 'RPA']
  }
];

// Early years (Visual Studio room) and training (Simulator room)
const STORY = {
  grafika: {
    title: 'SMK Grafika, Yayasan Lektur', icon: 'pen',
    sub: { en: 'Multimedia, 2020 to 2023. Final grade 91', id: 'Multimedia, 2020 sampai 2023. Nilai akhir 91' },
    text: {
      en: 'Vocational high school with a focus on design and creativity. This is where I learned to make pictures speak.',
      id: 'SMK dengan fokus desain dan kreativitas. Di sini saya belajar membuat gambar berbicara.'
    }
  },
  andika: {
    title: 'PT. Andika Media Kreasi', icon: 'banner',
    sub: { en: 'Graphic design intern, January to April 2022', id: 'Magang desainer grafis, Januari sampai April 2022' },
    text: {
      en: 'Designed banners, signage, clothing and logos for clients, and looked after printing and finishing until the work left the shop.',
      id: 'Mendesain banner, signage, pakaian, dan logo untuk client, serta mengurus proses cetak dan finishing sampai hasilnya siap dikirim.'
    }
  },
  hacktiv8: {
    title: 'Hacktiv8', icon: 'code', logo: 'img/logo/hacktiv8.png',
    sub: { en: 'Full Stack JavaScript, January to April 2024. Final grade 94', id: 'Full Stack JavaScript, Januari sampai April 2024. Nilai akhir 94' },
    text: {
      en: 'The turning point. An immersive bootcamp that took me from design into full-stack development.',
      id: 'Titik baliknya. Bootcamp intensif yang membawa saya dari desain ke pengembangan full-stack.'
    }
  },
  unpam: {
    title: 'Universitas Pamulang', icon: 'cap', logo: 'img/logo/unpam.png',
    sub: { en: 'Bachelor of Information Systems, in progress', id: 'S-1 Sistem Informasi, sedang berjalan' },
    text: {
      en: 'Studying for my degree while working as a developer.',
      id: 'Kuliah sambil bekerja sebagai developer.'
    }
  }
};

const SKILLS = [
  { name: { en: 'Languages', id: 'Bahasa' }, items: ['JavaScript', 'TypeScript', 'SQL', 'C#'] },
  { name: { en: 'Front end', id: 'Front end' }, items: ['React', 'Next.js', 'React Native', 'Angular', 'Redux', 'Apollo Client', 'Tailwind CSS', 'Bootstrap', 'HTML', 'CSS', 'Power Apps', 'Power BI'] },
  { name: { en: 'Back end', id: 'Back end' }, items: ['Node.js', 'Express', '.NET', 'GraphQL', 'Apollo Server', 'REST API', 'Sequelize', 'Jest'] },
  { name: { en: 'Data', id: 'Data' }, items: ['PostgreSQL', 'SQL Server', 'MongoDB', 'Redis', 'Firebase', 'SharePoint Online'] },
  { name: { en: 'Workflow', id: 'Workflow' }, items: ['Nintex Automation Cloud', 'Power Automate'] }
];

const CERTS = [
  { name: 'Problem Solving (Basic)', code: '1916ea6cf415' },
  { name: 'JavaScript (Basic)', code: '0d36f52ad291' },
  { name: 'React (Basic)', code: '12c401bea426' },
  { name: 'SQL (Basic)', code: '3e26a6a1e282' },
  { name: 'CSS (Basic)', code: '48eea29d272c' }
];

// Interface and story text
const TEXT = {
  en: {
    play: 'Walk in', resume: 'Continue', read: 'Read the portfolio', playShort: 'Walk the station',
    intro: 'Take a walk through my station. The lights come on as you go, and every room tells a different part of my story.',
    how: 'About two minutes. Just walk left and right.',
    hint: 'Hold the right arrow, scroll, or press and hold the screen to walk.', hintTouch: 'Press and hold the arrows, or the screen, to walk.',
    soundOn: 'Sound on', soundOff: 'Sound off', left: 'Left', right: 'Right', copy: 'Copy', copied: 'Copied', restart: 'Walk again',
    map: 'Rooms',
    rooms: ['Airlock', 'Visual Studio', 'Simulator', 'Star Bridge', 'Engine Room', 'Mission Dock', 'Command Room'],
    say: ['', 'It started with pictures.', 'Then I wanted the pictures to respond, so I trained.', 'Every tool I picked up became a star out here.', 'Every engine here runs on something I built.', 'From here my work leaves the station, for real clients.', 'You made it. This is where I sit.'],
    skills: 'Skills', certs: 'Certificates', about: 'Hi, I’m Bryan',
    endT: 'The station is awake', endD: 'Thank you for walking with me. The next station has not been built yet. Want to build it together?',
    portal: 'Portfolio', portalSay: 'Step into the portal to land in the full portfolio.', skip: 'Skip',
    certNote: 'HackerRank, April 2024',
    nav: ['Projects', 'Client work', 'Background', 'Contact'],
    hProjects: 'Projects', hWork: 'Client work', hBack: 'From pictures to code', hSkills: 'Skills', hCerts: 'Certificates', hContact: 'Let’s build something'
  },
  id: {
    play: 'Mulai jalan', resume: 'Lanjutkan', read: 'Baca portofolio', playShort: 'Jelajahi stasiun',
    intro: 'Jalan-jalan di stasiun saya. Lampunya menyala saat kamu lewat, dan tiap ruangan menceritakan bagian yang berbeda tentang saya.',
    how: 'Sekitar dua menit. Cukup jalan ke kiri dan ke kanan.',
    hint: 'Tahan panah kanan, scroll, atau tekan dan tahan layar untuk jalan.', hintTouch: 'Tekan dan tahan panah, atau layarnya, untuk jalan.',
    soundOn: 'Suara nyala', soundOff: 'Suara mati', left: 'Kiri', right: 'Kanan', copy: 'Salin', copied: 'Tersalin', restart: 'Jalan lagi',
    map: 'Ruangan',
    rooms: ['Ruang Masuk', 'Studio Visual', 'Simulator', 'Jembatan Bintang', 'Ruang Mesin', 'Dok Misi', 'Ruang Komando'],
    say: ['', 'Semuanya dimulai dari gambar.', 'Lalu saya ingin gambarnya bisa merespons, jadi saya berlatih.', 'Setiap alat yang saya kuasai jadi bintang di luar sini.', 'Setiap mesin di sini hidup dari sesuatu yang saya bangun.', 'Dari sini karya saya keluar stasiun, untuk client sungguhan.', 'Kamu sampai juga. Di sinilah tempat saya.'],
    skills: 'Keahlian', certs: 'Sertifikat', about: 'Hai, saya Bryan',
    endT: 'Stasiunnya sudah menyala', endD: 'Terima kasih sudah jalan bareng saya. Stasiun berikutnya belum dibangun. Mau bangun bareng?',
    portal: 'Portofolio', portalSay: 'Masuk ke portal untuk mendarat di portofolio lengkap.', skip: 'Lewati',
    certNote: 'HackerRank, April 2024',
    nav: ['Project', 'Kerja client', 'Latar belakang', 'Kontak'],
    hProjects: 'Project', hWork: 'Kerja client', hBack: 'Dari gambar ke kode', hSkills: 'Keahlian', hCerts: 'Sertifikat', hContact: 'Ayo bangun sesuatu'
  }
};
