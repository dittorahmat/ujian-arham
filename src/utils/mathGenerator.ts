import { Question } from '../types/exam';

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  const idx = Math.floor(rng() * arr.length);
  return arr[Math.min(arr.length - 1, Math.max(0, idx))];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function getPrimeFactorization(n: number): {
  pairs: Array<[number, number]>;
  factors: number[];
  formatted: string;
} {
  const pairs: Array<[number, number]> = [];
  const factors: number[] = [];
  let current = n;
  let d = 2;
  while (d * d <= current) {
    while (current % d === 0 && current / d > 1) {
      pairs.push([d, current / d]);
      factors.push(d);
      current = current / d;
    }
    d += 1;
  }
  factors.push(current);

  const counts = new Map<number, number>();
  for (const f of factors) {
    counts.set(f, (counts.get(f) ?? 0) + 1);
  }
  const supMap: Record<string, string> = {
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
  };
  const formatted = Array.from(counts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([base, exp]) => (exp === 1 ? `${base}` : `${base}${supMap[String(exp)] ?? `^${exp}`}`))
    .join(' × ');

  return { pairs, factors, formatted };
}

/**
 * Generates a fresh, varied 10-question Matematika exam strictly aligned with Kisi-Kisi ASAS Ganjil Kelas V
 * (KPK, FPB, Bilangan Prima & Faktorisasi Prima, Mengubah & Membandingkan Pecahan)
 * Format: 6 Pilihan Ganda, 2 Isian Singkat, 2 Uraian.
 */
export function generateDynamicMathExam(
  rng: () => number = Math.random,
  sessionTag: string = String(Date.now())
): Question[] {
  // 1. PG: Bilangan Prima atau Faktorisasi Prima (dengan Pohon Faktor)
  const factorNums = [24, 28, 30, 36, 40, 42, 45, 48, 54, 60, 72, 75, 80, 84, 90] as const;
  const fNum = pickRandom(factorNums, rng);
  const fInfo = getPrimeFactorization(fNum);
  const alt1 = getPrimeFactorization(fNum === 36 ? 24 : 36).formatted;
  const alt2 = getPrimeFactorization(fNum === 60 ? 48 : 60).formatted;
  const alt3 = getPrimeFactorization(fNum === 72 ? 54 : 72).formatted;
  // Ensure all 4 options are strictly unique
  const distractorPool = [alt1, alt2, alt3, '2³ × 5', '2 × 3³', '2² × 5²', '3² × 7', '2⁴ × 5'].filter(
    (s) => s !== fInfo.formatted
  );
  const uniqueDistractors = Array.from(new Set(distractorPool)).slice(0, 3);

  const q1: Question = {
    id: `mtk5-dyn-prime-${fNum}-${sessionTag}`,
    subjectId: 'matematika',
    subjectLabel: 'Matematika',
    topic: 'Bilangan Prima & Faktorisasi Prima',
    type: 'multiple_choice',
    diagram: 'factor_tree',
    diagramParams: {
      factorRoot: fNum,
      factorPairs: fInfo.pairs,
      hideLastFactor: false,
    },
    prompt: `Perhatikan pohon faktor bilangan ${fNum} di atas. Bentuk faktorisasi prima dari ${fNum} yang paling tepat adalah ...`,
    options: [
      fInfo.formatted,
      uniqueDistractors[0],
      uniqueDistractors[1],
      uniqueDistractors[2],
    ],
    correctIndex: 0,
    explanation: `Dari pohon faktor ${fNum}, faktor primanya adalah ${fInfo.factors.join(' × ')} = ${fInfo.formatted}.`,
  };

  // 2. PG: FPB dua bilangan
  const fpbPairs: Array<[number, number]> = [
    [18, 24],
    [24, 36],
    [20, 30],
    [16, 24],
    [28, 42],
    [32, 48],
    [36, 54],
    [15, 45],
    [24, 40],
    [24, 32],
    [30, 45],
    [18, 30],
    [27, 45],
    [40, 60],
    [36, 48],
    [28, 35],
  ];
  const [fpbA, fpbB] = pickRandom(fpbPairs, rng);
  const fpbAns = gcd(fpbA, fpbB);
  const fpbDistractors = Array.from(
    new Set([fpbAns / 2, fpbAns * 2, fpbAns + 2, fpbAns + 4, lcm(fpbA, fpbB)].filter((v) => Number.isInteger(v) && v > 0 && v !== fpbAns))
  ).slice(0, 3);
  const facA = getPrimeFactorization(fpbA).formatted;
  const facB = getPrimeFactorization(fpbB).formatted;

  const q2: Question = {
    id: `mtk5-dyn-fpb-${fpbA}-${fpbB}-${sessionTag}`,
    subjectId: 'matematika',
    subjectLabel: 'Matematika',
    topic: 'FPB (Faktor Persekutuan Terbesar)',
    type: 'multiple_choice',
    prompt: `Faktor Persekutuan Terbesar (FPB) dari bilangan ${fpbA} dan ${fpbB} adalah ...`,
    options: [
      String(fpbAns),
      String(fpbDistractors[0]),
      String(fpbDistractors[1]),
      String(fpbDistractors[2]),
    ],
    correctIndex: 0,
    explanation: `Faktorisasi prima ${fpbA} = ${facA} dan ${fpbB} = ${facB}. FPB diambil dari faktor prima yang sama dengan pangkat terkecil, yaitu ${fpbAns}.`,
  };

  // 3. PG: KPK dua bilangan
  const kpkPairs: Array<[number, number]> = [
    [6, 8],
    [8, 12],
    [9, 12],
    [10, 15],
    [12, 18],
    [12, 16],
    [15, 20],
    [14, 21],
    [8, 10],
    [6, 15],
    [9, 15],
    [10, 12],
    [12, 20],
    [16, 24],
    [18, 24],
    [6, 14],
  ];
  const [kpkA, kpkB] = pickRandom(kpkPairs, rng);
  const kpkAns = lcm(kpkA, kpkB);
  const kpkDistractors = Array.from(
    new Set([gcd(kpkA, kpkB), kpkAns / 2, kpkAns * 2, kpkA + kpkB, kpkAns + 6].filter((v) => Number.isInteger(v) && v > 0 && v !== kpkAns))
  ).slice(0, 3);

  const q3: Question = {
    id: `mtk5-dyn-kpk-${kpkA}-${kpkB}-${sessionTag}`,
    subjectId: 'matematika',
    subjectLabel: 'Matematika',
    topic: 'KPK (Kelipatan Persekutuan Terkecil)',
    type: 'multiple_choice',
    prompt: `Kelipatan Persekutuan Terkecil (KPK) dari bilangan ${kpkA} dan ${kpkB} adalah ...`,
    options: [
      String(kpkAns),
      String(kpkDistractors[0]),
      String(kpkDistractors[1]),
      String(kpkDistractors[2]),
    ],
    correctIndex: 0,
    explanation: `Faktorisasi prima ${kpkA} = ${getPrimeFactorization(kpkA).formatted} dan ${kpkB} = ${getPrimeFactorization(kpkB).formatted}. KPK diambil dari semua faktor prima dengan pangkat terbesar, yaitu ${kpkAns}.`,
  };

  // 4. PG: Soal cerita KPK (kejadian berulang)
  const kpkStories = [
    { a: 4, b: 6, unit: 'hari', context: 'Rani berenang setiap 4 hari sekali dan Sinta berenang setiap 6 hari sekali. Jika hari ini mereka berenang bersama, berapa hari lagi mereka akan berenang bersama lagi?' },
    { a: 6, b: 9, unit: 'detik', context: 'Lampu merah menyala setiap 6 detik sekali dan lampu biru menyala setiap 9 detik sekali. Jika keduanya menyala bersamaan sekarang, berapa detik lagi keduanya menyala bersamaan kembali?' },
    { a: 5, b: 8, unit: 'hari', context: 'Dito pergi ke perpustakaan setiap 5 hari sekali, sedangkan Bagas setiap 8 hari sekali. Jika hari ini mereka bertemu di perpustakaan, berapa hari lagi mereka akan bertemu lagi?' },
    { a: 6, b: 10, unit: 'menit', context: 'Bus jurusan A berangkat setiap 6 menit sekali dan bus jurusan B setiap 10 menit sekali. Jika pukul 07.00 keduanya berangkat bersama, berapa menit lagi keduanya berangkat bersama kembali?' },
    { a: 4, b: 10, unit: 'hari', context: 'Ayah mencuci mobil setiap 4 hari sekali dan mencuci motor setiap 10 hari sekali. Jika hari ini keduanya dicuci bersama, berapa hari lagi keduanya akan dicuci bersama lagi?' },
    { a: 8, b: 12, unit: 'hari', context: 'Nadia berlatih futsal setiap 8 hari sekali dan Raka setiap 12 hari sekali. Jika hari ini mereka berlatih di hari yang sama, berapa hari lagi mereka akan berlatih bersama kembali?' },
    { a: 3, b: 5, unit: 'hari', context: 'Ibu menyiram anggrek setiap 3 hari sekali dan memberi pupuk setiap 5 hari sekali. Jika hari ini keduanya dilakukan bersamaan, berapa hari lagi keduanya dilakukan bersamaan?' },
    { a: 9, b: 12, unit: 'menit', context: 'Lonceng taman berbunyi setiap 9 menit sekali dan lonceng menara berbunyi setiap 12 menit sekali. Jika sekarang berbunyi bersamaan, berapa menit lagi keduanya berbunyi bersama lagi?' },
    { a: 6, b: 8, unit: 'hari', context: 'Pak Budi mengirim sayur ke pasar setiap 6 hari sekali dan mengirim buah setiap 8 hari sekali. Jika hari ini keduanya dikirim bersama, berapa hari lagi dikirim bersamaan lagi?' },
    { a: 10, b: 15, unit: 'detik', context: 'Lampu hias hijau berkedip tiap 10 detik sekali dan lampu kuning tiap 15 detik sekali. Jika saat ini berkedip bersamaan, berapa detik lagi keduanya berkedip bersamaan lagi?' },
  ] as const;
  const story = pickRandom(kpkStories, rng);
  const storyAns = lcm(story.a, story.b);
  const storyDistractors = Array.from(
    new Set([story.a + story.b, gcd(story.a, story.b), storyAns + story.a, storyAns * 2].filter((v) => v > 0 && v !== storyAns))
  ).slice(0, 3);

  const q4: Question = {
    id: `mtk5-dyn-kpkstory-${story.a}-${story.b}-${sessionTag}`,
    subjectId: 'matematika',
    subjectLabel: 'Matematika',
    topic: 'KPK (Kelipatan Persekutuan Terkecil)',
    type: 'multiple_choice',
    prompt: story.context,
    options: [
      `${storyAns} ${story.unit}`,
      `${storyDistractors[0]} ${story.unit}`,
      `${storyDistractors[1]} ${story.unit}`,
      `${storyDistractors[2]} ${story.unit}`,
    ],
    correctIndex: 0,
    explanation: `Soal kejadian berulang diselesaikan dengan mencari KPK dari ${story.a} dan ${story.b}, yaitu ${storyAns} ${story.unit}.`,
  };

  // 5. PG: Mengubah pecahan campuran -> pecahan biasa
  const mixedPool: Array<[number, number, number]> = [
    [2, 3, 4],
    [3, 2, 5],
    [4, 1, 3],
    [2, 5, 6],
    [3, 4, 7],
    [5, 1, 2],
    [4, 3, 5],
    [2, 3, 8],
    [3, 5, 8],
    [5, 2, 3],
    [6, 1, 4],
    [3, 1, 6],
    [4, 2, 7],
    [2, 4, 9],
    [5, 3, 4],
    [6, 2, 5],
  ];
  const [whole, rem, den] = pickRandom(mixedPool, rng);
  const improperNum = whole * den + rem;
  const wrongImproper = Array.from(
    new Set([
      `${whole + rem}/${den}`,
      `${whole * den + 1}/${den}`,
      `${improperNum + den}/${den}`,
      `${improperNum - 1}/${den}`,
    ].filter((s) => s !== `${improperNum}/${den}`))
  ).slice(0, 3);

  const q5: Question = {
    id: `mtk5-dyn-mixed2imp-${whole}-${rem}-${den}-${sessionTag}`,
    subjectId: 'matematika',
    subjectLabel: 'Matematika',
    topic: 'Mengubah Bentuk Pecahan',
    type: 'multiple_choice',
    prompt: `Bentuk pecahan biasa dari pecahan campuran ${whole} ${rem}/${den} adalah ...`,
    options: [
      `${improperNum}/${den}`,
      wrongImproper[0],
      wrongImproper[1],
      wrongImproper[2],
    ],
    correctIndex: 0,
    explanation: `Cara mengubah pecahan campuran ke pecahan biasa: ((${whole} × ${den}) + ${rem}) / ${den} = (${whole * den} + ${rem}) / ${den} = ${improperNum}/${den}.`,
  };

  // 6. PG: Mengubah pecahan biasa -> pecahan campuran
  const impPool: Array<[number, number]> = [
    [13, 4],
    [17, 5],
    [19, 6],
    [23, 4],
    [11, 3],
    [22, 5],
    [25, 7],
    [15, 4],
    [21, 4],
    [29, 6],
    [16, 3],
    [27, 5],
    [31, 8],
    [19, 4],
    [23, 7],
    [26, 9],
  ];
  const [impN, impD] = pickRandom(impPool, rng);
  const resW = Math.floor(impN / impD);
  const resR = impN % impD;
  const correctMixed = `${resW} ${resR}/${impD}`;
  const wrongMixed = Array.from(
    new Set([
      `${resW + 1} ${resR}/${impD}`,
      `${resW} ${Math.max(1, impD - resR)}/${impD}`,
      `${Math.max(1, resW - 1)} ${resR}/${impD}`,
      `${resW} ${(resR % (impD - 1)) + 1}/${impD}`,
    ].filter((s) => s !== correctMixed))
  ).slice(0, 3);

  const q6: Question = {
    id: `mtk5-dyn-imp2mixed-${impN}-${impD}-${sessionTag}`,
    subjectId: 'matematika',
    subjectLabel: 'Matematika',
    topic: 'Mengubah Bentuk Pecahan',
    type: 'multiple_choice',
    prompt: `Bentuk pecahan campuran paling tepat dari pecahan biasa ${impN}/${impD} adalah ...`,
    options: [correctMixed, wrongMixed[0], wrongMixed[1], wrongMixed[2]],
    correctIndex: 0,
    explanation: `Bagi pembilang dengan penyebut: ${impN} ÷ ${impD} = ${resW} sisa ${resR}, sehingga pecahan campurannya adalah ${correctMixed}.`,
  };

  // 7. Isian Singkat: Melengkapi pohon faktor / bilangan prima
  const treeShortPool = [
    { root: 28, last: 7 },
    { root: 45, last: 5 },
    { root: 50, last: 5 },
    { root: 44, last: 11 },
    { root: 63, last: 7 },
    { root: 52, last: 13 },
    { root: 30, last: 5 },
    { root: 42, last: 7 },
    { root: 66, last: 11 },
    { root: 75, last: 5 },
    { root: 78, last: 13 },
    { root: 99, last: 11 },
  ] as const;
  const treePick = pickRandom(treeShortPool, rng);
  const treeInfo = getPrimeFactorization(treePick.root);
  const missingVal = treeInfo.pairs[treeInfo.pairs.length - 1][1];

  const q7: Question = {
    id: `mtk5-dyn-short-tree-${treePick.root}-${sessionTag}`,
    subjectId: 'matematika',
    subjectLabel: 'Matematika',
    topic: 'Bilangan Prima & Faktorisasi Prima',
    type: 'short_answer',
    diagram: 'factor_tree',
    diagramParams: {
      factorRoot: treePick.root,
      factorPairs: treeInfo.pairs,
      hideLastFactor: true,
    },
    prompt: `Isian Singkat: Perhatikan pohon faktor bilangan ${treePick.root} di atas. Bilangan prima yang tepat untuk melengkapi tanda tanya (?) adalah ...`,
    acceptedAnswers: [String(missingVal)],
    inputPlaceholder: 'Tulis angkanya...',
    explanation: `Karena ${treePick.root} = ${treeInfo.factors.join(' × ')}, maka bilangan prima pada kotak tanda tanya (?) adalah ${missingVal}.`,
  };

  // 8. Isian Singkat: Membandingkan dua pecahan dengan tanda >, =, atau <
  const cmpPool: Array<{ a: [number, number]; b: [number, number] }> = [
    { a: [3, 4], b: [2, 3] },
    { a: [2, 5], b: [3, 5] },
    { a: [2, 4], b: [1, 2] },
    { a: [3, 6], b: [2, 4] },
    { a: [5, 8], b: [3, 4] },
    { a: [4, 6], b: [1, 2] },
    { a: [2, 3], b: [5, 6] },
    { a: [3, 5], b: [1, 2] },
    { a: [4, 8], b: [3, 6] },
    { a: [5, 6], b: [3, 4] },
    { a: [1, 3], b: [2, 5] },
    { a: [3, 4], b: [6, 8] },
    { a: [4, 5], b: [7, 8] },
    { a: [5, 6], b: [4, 5] },
    { a: [2, 6], b: [1, 3] },
    { a: [3, 8], b: [1, 2] },
  ];
  const cmpPick = pickRandom(cmpPool, rng);
  const lhs = cmpPick.a[0] * cmpPick.b[1];
  const rhs = cmpPick.b[0] * cmpPick.a[1];
  const symbol = lhs > rhs ? '>' : lhs < rhs ? '<' : '=';
  const symbolAliases =
    symbol === '>'
      ? ['>', 'lebih besar', 'lebih dari']
      : symbol === '<'
      ? ['<', 'lebih kecil', 'kurang dari']
      : ['=', 'sama dengan'];

  const q8: Question = {
    id: `mtk5-dyn-short-cmp-${cmpPick.a[0]}-${cmpPick.a[1]}-${cmpPick.b[0]}-${cmpPick.b[1]}-${sessionTag}`,
    subjectId: 'matematika',
    subjectLabel: 'Matematika',
    topic: 'Membandingkan Pecahan',
    type: 'short_answer',
    diagram: 'fraction_compare',
    diagramParams: { fracA: cmpPick.a, fracB: cmpPick.b },
    prompt: `Isian Singkat: Bandingkan pecahan ${cmpPick.a[0]}/${cmpPick.a[1]} ... ${cmpPick.b[0]}/${cmpPick.b[1]} dengan menuliskan tanda perbandingan yang tepat (>, =, atau <)!`,
    acceptedAnswers: symbolAliases,
    inputPlaceholder: 'Ketik >, =, atau <',
    explanation: `Dengan perkalian silang: ${cmpPick.a[0]} × ${cmpPick.b[1]} = ${lhs} dan ${cmpPick.b[0]} × ${cmpPick.a[1]} = ${rhs}. Karena ${lhs} ${symbol} ${rhs}, maka ${cmpPick.a[0]}/${cmpPick.a[1]} ${symbol} ${cmpPick.b[0]}/${cmpPick.b[1]}.`,
  };

  // 9. Uraian: FPB / KPK dengan langkah faktorisasi prima
  const essay1Variants: Question[] = [
    {
      id: `mtk5-dyn-essay-fpb1-${sessionTag}`,
      subjectId: 'matematika',
      subjectLabel: 'Matematika',
      topic: 'FPB (Faktor Persekutuan Terbesar)',
      type: 'essay',
      prompt:
        'Uraian: Tentukan FPB dari 24 dan 36 menggunakan faktorisasi prima beserta langkah penyelesaiannya!',
      sampleAnswer:
        'Faktorisasi prima 24 = 2³ × 3 dan 36 = 2² × 3². Ambil faktor prima yang sama dengan pangkat terkecil: FPB = 2² × 3 = 4 × 3 = 12.',
      keywordGroups: [
        ['24', '2x2x2x3', '2³', '2^3'],
        ['36', '2x2x3x3', '2²', '3²', '2^2'],
        ['12'],
      ],
      minKeywordsToPass: 2,
      explanation:
        '24 = 2³ × 3 dan 36 = 2² × 3², sehingga FPB = 2² × 3 = 12.',
    },
    {
      id: `mtk5-dyn-essay-kpk1-${sessionTag}`,
      subjectId: 'matematika',
      subjectLabel: 'Matematika',
      topic: 'KPK (Kelipatan Persekutuan Terkecil)',
      type: 'essay',
      prompt:
        'Uraian: Di sebuah taman, air mancur A menyala setiap 12 menit sekali dan air mancur B setiap 18 menit sekali. Jika pukul 08.00 keduanya menyala bersama, pukul berapa keduanya menyala bersama lagi? Tuliskan caranya!',
      sampleAnswer:
        'Cari KPK dari 12 dan 18: 12 = 2² × 3 dan 18 = 2 × 3². KPK = 2² × 3² = 4 × 9 = 36 menit. Jadi keduanya menyala bersama lagi pukul 08.00 + 36 menit = pukul 08.36.',
      keywordGroups: [
        ['kpk', 'kelipatan'],
        ['36'],
        ['08.36', '08:36', '8.36', '8:36'],
      ],
      minKeywordsToPass: 2,
      explanation:
        'KPK dari 12 dan 18 adalah 36. Maka 08.00 + 36 menit = pukul 08.36.',
    },
    {
      id: `mtk5-dyn-essay-fpb2-${sessionTag}`,
      subjectId: 'matematika',
      subjectLabel: 'Matematika',
      topic: 'FPB (Faktor Persekutuan Terbesar)',
      type: 'essay',
      prompt:
        'Uraian: Ibu memiliki 30 kue cokelat dan 45 kue keju yang akan dimasukkan ke dalam kotak dengan jumlah sama banyak. Berapa kotak terbanyak yang bisa dibuat Ibu? Tuliskan langkah mencari FPB-nya!',
      sampleAnswer:
        'Cari FPB dari 30 dan 45: 30 = 2 × 3 × 5 dan 45 = 3² × 5. Faktor prima yang sama pangkat terkecil adalah 3 × 5 = 15. Jadi kotak terbanyak yang dapat dibuat Ibu adalah 15 kotak.',
      keywordGroups: [
        ['fpb', 'faktor'],
        ['3 × 5', '3x5', '30', '45'],
        ['15'],
      ],
      minKeywordsToPass: 2,
      explanation:
        '30 = 2 × 3 × 5 dan 45 = 3² × 5, sehingga FPB = 3 × 5 = 15 kotak.',
    },
    {
      id: `mtk5-dyn-essay-kpk2-${sessionTag}`,
      subjectId: 'matematika',
      subjectLabel: 'Matematika',
      topic: 'KPK (Kelipatan Persekutuan Terkecil)',
      type: 'essay',
      prompt:
        'Uraian: Tentukan KPK dari 15 dan 20 menggunakan faktorisasi prima, lalu sebutkan kapan kedua bilangan itu bertemu pertama kali pada kelipatannya!',
      sampleAnswer:
        'Faktorisasi prima 15 = 3 × 5 dan 20 = 2² × 5. Ambil semua faktor prima dengan pangkat terbesar: KPK = 2² × 3 × 5 = 4 × 3 × 5 = 60. Jadi kelipatan persekutuan terkecilnya adalah 60.',
      keywordGroups: [
        ['15', '3 × 5', '3x5'],
        ['20', '2²', '2^2', '2x2x5'],
        ['60'],
      ],
      minKeywordsToPass: 2,
      explanation:
        '15 = 3 × 5 dan 20 = 2² × 5, sehingga KPK = 2² × 3 × 5 = 60.',
    },
  ];

  // 10. Uraian: Perbedaan FPB dan KPK disertai contoh / Membandingkan & mengubah pecahan
  const essay2Variants: Question[] = [
    {
      id: `mtk5-dyn-essay-diff1-${sessionTag}`,
      subjectId: 'matematika',
      subjectLabel: 'Matematika',
      topic: 'Perbedaan FPB dan KPK',
      type: 'essay',
      prompt:
        'Uraian: Jelaskan perbedaan antara FPB dan KPK dengan bahasamu sendiri, lalu berikan 1 contoh bilangan beserta hasil FPB dan KPK-nya!',
      sampleAnswer:
        'FPB (Faktor Persekutuan Terbesar) adalah bilangan terbesar yang dapat membagi habis dua bilangan atau lebih (diambil faktor prima yang sama dengan pangkat terkecil). KPK (Kelipatan Persekutuan Terkecil) adalah bilangan kelipatan terkecil yang sama dari dua bilangan atau lebih (diambil semua faktor prima dengan pangkat terbesar). Contoh bilangan 4 dan 6: FPB = 2 dan KPK = 12.',
      keywordGroups: [
        ['fpb', 'faktor', 'membagi', 'terbesar', 'pangkat terkecil'],
        ['kpk', 'kelipatan', 'terkecil', 'pangkat terbesar'],
        ['contoh', '=', '12', '24', '6', '4', '8'],
      ],
      minKeywordsToPass: 2,
      explanation:
        'FPB mencari pembagi bersama terbesar (faktor prima sama pangkat terkecil), sedangkan KPK mencari kelipatan bersama terkecil (semua faktor prima pangkat terbesar).',
    },
    {
      id: `mtk5-dyn-essay-diff2-${sessionTag}`,
      subjectId: 'matematika',
      subjectLabel: 'Matematika',
      topic: 'Perbedaan FPB dan KPK',
      type: 'essay',
      prompt:
        'Uraian: Kapan kita menggunakan FPB dan kapan menggunakan KPK dalam soal cerita sehari-hari? Berikan masing-masing 1 contoh singkat!',
      sampleAnswer:
        'FPB digunakan saat membagi benda ke dalam beberapa kelompok sama banyak (contoh: membagi 12 apel dan 18 jeruk ke kantong sama banyak → FPB = 6). KPK digunakan untuk menentukan waktu dua kejadian berulang bersamaan lagi (contoh: lampu berkedip tiap 4 detik dan 6 detik → KPK = 12 detik).',
      keywordGroups: [
        ['membagi', 'sama banyak', 'kelompok', 'paket', 'fpb'],
        ['bersamaan', 'berulang', 'jadwal', 'waktu', 'lagi', 'kpk'],
      ],
      minKeywordsToPass: 2,
      explanation:
        'FPB dipakai untuk pembagian sama banyak/rata, sedangkan KPK dipakai untuk mencari jadwal atau kejadian yang berulang bersamaan kembali.',
    },
    {
      id: `mtk5-dyn-essay-frac1-${sessionTag}`,
      subjectId: 'matematika',
      subjectLabel: 'Matematika',
      topic: 'Mengubah & Membandingkan Pecahan',
      type: 'essay',
      prompt:
        'Uraian: Ubahlah pecahan campuran 2 3/4 menjadi pecahan biasa, lalu bandingkan hasilnya dengan pecahan 13/4 menggunakan tanda >, =, atau < beserta alasannya!',
      sampleAnswer:
        '2 3/4 = ((2 × 4) + 3)/4 = 11/4. Karena penyebutnya sudah sama (4), kita bandingkan pembilangnya: 11 < 13, sehingga 2 3/4 < 13/4 (atau 11/4 < 13/4).',
      keywordGroups: [
        ['11/4'],
        ['<', 'lebih kecil', 'kurang dari'],
      ],
      minKeywordsToPass: 2,
      explanation:
        '2 3/4 = 11/4, dan karena 11 < 13, maka 2 3/4 < 13/4.',
    },
  ];

  return [
    q1,
    q2,
    q3,
    q4,
    q5,
    q6,
    q7,
    q8,
    pickRandom(essay1Variants, rng),
    pickRandom(essay2Variants, rng),
  ];
}
