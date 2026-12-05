import { DiagramParams, QuestionDiagramType } from '../types/exam';

interface QuestionDiagramProps {
  type: QuestionDiagramType;
  params?: DiagramParams;
}

export function QuestionDiagram({ type, params }: QuestionDiagramProps) {
  switch (type) {
    case 'ear_anatomy': {
      const hl = params?.earHighlight ?? 3;
      const badgeFill = (num: number) => (hl === num ? '#DC2626' : '#0284C7');
      const badgeRing = (num: number) => (hl === num ? '#FEE2E2' : '#E0F2FE');

      return (
        <figure className="my-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <svg
            viewBox="0 0 460 215"
            className="mx-auto max-h-[185px] w-auto max-w-full"
            role="img"
            aria-label={`Diagram bagian-bagian telinga manusia dengan sorotan pada nomor ${hl}`}
          >
            {/* Region dividers */}
            <rect x="14" y="12" width="144" height="170" rx="10" fill="#F0FDF4" stroke="#BBF7D0" strokeWidth="1.2" />
            <rect x="164" y="12" width="134" height="170" rx="10" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
            <rect x="304" y="12" width="142" height="170" rx="10" fill="#FEFCE8" stroke="#FDE68A" strokeWidth="1.2" />

            <text x="86" y="28" textAnchor="middle" fill="#166534" fontSize="10.5" fontWeight="700">
              TELINGA LUAR
            </text>
            <text x="231" y="28" textAnchor="middle" fill="#1E40AF" fontSize="10.5" fontWeight="700">
              TELINGA TENGAH
            </text>
            <text x="375" y="28" textAnchor="middle" fill="#854D0E" fontSize="10.5" fontWeight="700">
              TELINGA DALAM
            </text>

            {/* 1. Daun telinga (pinna) */}
            <path
              d="M 68 56 C 34 52 28 118 54 142 C 66 152 80 140 76 124 C 72 110 82 98 86 98"
              fill="#FDE68A"
              stroke="#B45309"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M 62 72 C 46 74 44 108 58 122"
              fill="none"
              stroke="#D97706"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* 2. Liang telinga (ear canal) */}
            <path
              d="M 80 90 L 178 90 L 178 110 L 80 110 Z"
              fill="#FED7AA"
              stroke="#C2410C"
              strokeWidth="2"
            />

            {/* 3. Gendang telinga (tympanic membrane) */}
            <ellipse
              cx="182"
              cy="100"
              rx="6"
              ry="16"
              fill={hl === 3 ? '#FCA5A5' : '#BAE6FD'}
              stroke={hl === 3 ? '#DC2626' : '#0369A1'}
              strokeWidth="2.4"
            />

            {/* 4. Tulang pendengaran (martil, landasan, sanggurdi) */}
            <path
              d="M 188 96 L 214 78 L 244 82 L 266 96 L 288 96"
              fill="none"
              stroke={hl === 4 ? '#DC2626' : '#334155'}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="214" cy="78" r="5" fill="#94A3B8" stroke="#334155" strokeWidth="1.5" />
            <circle cx="244" cy="82" r="5" fill="#94A3B8" stroke="#334155" strokeWidth="1.5" />

            {/* 5. Saluran Eustachius */}
            <path
              d="M 218 118 L 252 166"
              fill="none"
              stroke={hl === 5 ? '#DC2626' : '#0284C7'}
              strokeWidth="7"
              strokeLinecap="round"
              strokeOpacity="0.45"
            />
            <path
              d="M 218 118 L 252 166"
              fill="none"
              stroke={hl === 5 ? '#DC2626' : '#0369A1'}
              strokeWidth="2"
              strokeDasharray="4 3"
            />

            {/* Saluran setengah lingkaran (decorative inner ear) */}
            <path
              d="M 312 88 C 304 52 342 46 342 78"
              fill="none"
              stroke="#B45309"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 326 84 C 330 56 364 58 356 88"
              fill="none"
              stroke="#D97706"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* 6. Rumah siput / Koklea */}
            <path
              d="M 318 100 C 318 134 368 142 380 112 C 390 88 352 78 342 100 C 336 114 358 122 364 108 C 368 100 356 96 352 104"
              fill="none"
              stroke={hl === 6 ? '#DC2626' : '#0D9488'}
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Saraf pendengaran */}
            <path
              d="M 382 102 L 434 94 M 382 108 L 434 114"
              stroke="#CA8A04"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Numbered callout pins */}
            {[
              { n: 1, cx: 46, cy: 158, tx: 52, ty: 138 },
              { n: 2, cx: 128, cy: 146, tx: 128, ty: 112 },
              { n: 3, cx: 182, cy: 146, tx: 182, ty: 118 },
              { n: 4, cx: 238, cy: 52, tx: 238, ty: 78 },
              { n: 5, cx: 274, cy: 156, tx: 248, ty: 152 },
              { n: 6, cx: 356, cy: 158, tx: 356, ty: 130 },
            ].map((pin) => (
              <g key={pin.n}>
                <line x1={pin.cx} y1={pin.cy} x2={pin.tx} y2={pin.ty} stroke={badgeFill(pin.n)} strokeWidth="1.6" />
                <circle cx={pin.cx} cy={pin.cy} r="12" fill={badgeRing(pin.n)} stroke={badgeFill(pin.n)} strokeWidth="2" />
                <text
                  x={pin.cx}
                  y={pin.cy + 4}
                  textAnchor="middle"
                  fill={badgeFill(pin.n)}
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {pin.n}
                </text>
              </g>
            ))}

            <text x="230" y="204" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">
              Perhatikan nomor yang ditandai merah (Nomor {hl}) pada penampang telinga
            </text>
          </svg>
          <figcaption className="mt-1.5 text-center text-xs text-slate-500">
            Skema bagian telinga luar (1–2), telinga tengah (3–5), dan telinga dalam (6)
          </figcaption>
        </figure>
      );
    }

    case 'sound_wave': {
      const mode = params?.waveMode ?? 'pitch';
      return (
        <figure className="my-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <svg
            viewBox="0 0 440 168"
            className="mx-auto max-h-[155px] w-auto max-w-full"
            role="img"
            aria-label={
              mode === 'pitch'
                ? 'Perbandingan dua gelombang bunyi: Gelombang A memiliki frekuensi tinggi (rapat) dan Gelombang B memiliki frekuensi rendah (renggang)'
                : 'Perbandingan dua gelombang bunyi: Gelombang A memiliki amplitudo besar (tinggi) dan Gelombang B memiliki amplitudo kecil (pendek)'
            }
          >
            {/* Wave A */}
            <rect x="14" y="12" width="412" height="64" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.3" />
            <text x="26" y="30" fill="#0369A1" fontSize="11.5" fontWeight="700">
              Gelombang A
            </text>
            <line x1="115" y1="46" x2="412" y2="46" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 3" />
            {mode === 'pitch' ? (
              <path
                d="M 115 46 Q 127 22 139 46 T 163 46 T 187 46 T 211 46 T 235 46 T 259 46 T 283 46 T 307 46 T 331 46 T 355 46 T 379 46 T 403 46"
                fill="none"
                stroke="#0284C7"
                strokeWidth="2.6"
              />
            ) : (
              <path
                d="M 115 46 Q 140 16 165 46 T 215 46 T 265 46 T 315 46 T 365 46 T 415 46"
                fill="none"
                stroke="#0284C7"
                strokeWidth="2.8"
              />
            )}

            {/* Wave B */}
            <rect x="14" y="88" width="412" height="64" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.3" />
            <text x="26" y="106" fill="#059669" fontSize="11.5" fontWeight="700">
              Gelombang B
            </text>
            <line x1="115" y1="122" x2="412" y2="122" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 3" />
            {mode === 'pitch' ? (
              <path
                d="M 115 122 Q 152 98 189 122 T 263 122 T 337 122 T 411 122"
                fill="none"
                stroke="#059669"
                strokeWidth="2.6"
              />
            ) : (
              <path
                d="M 115 122 Q 140 112 165 122 T 215 122 T 265 122 T 315 122 T 365 122 T 415 122"
                fill="none"
                stroke="#059669"
                strokeWidth="2.6"
              />
            )}
          </svg>
          <figcaption className="mt-1.5 text-center text-xs text-slate-500">
            {mode === 'pitch'
              ? 'Perbandingan kerapatan getaran (frekuensi) Gelombang A dan Gelombang B'
              : 'Perbandingan tinggi simpangan (amplitudo) Gelombang A dan Gelombang B'}
          </figcaption>
        </figure>
      );
    }

    case 'factor_tree': {
      const root = params?.factorRoot ?? 36;
      const pairs = params?.factorPairs ?? [
        [2, 18],
        [2, 9],
        [3, 3],
      ];
      const hideLast = params?.hideLastFactor ?? false;
      const levels = pairs.length;
      const height = 60 + levels * 52;

      return (
        <figure className="my-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <svg
            viewBox={`0 0 340 ${height}`}
            className="mx-auto max-h-[195px] w-auto max-w-full"
            role="img"
            aria-label={`Pohon faktor bilangan ${root}`}
          >
            {/* Root node */}
            <circle cx="170" cy="28" r="18" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.2" />
            <text x="170" y="33" textAnchor="middle" fill="#0369A1" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {root}
            </text>

            {pairs.map(([leftVal, rightVal], idx) => {
              const parentX = 170 + idx * 38;
              const parentY = 28 + idx * 50;
              const leftX = parentX - 42;
              const rightX = parentX + 38;
              const childY = parentY + 50;
              const isLast = idx === pairs.length - 1;
              const rightDisplay = hideLast && isLast ? '?' : String(rightVal);

              return (
                <g key={idx}>
                  <line x1={parentX - 8} y1={parentY + 15} x2={leftX} y2={childY - 17} stroke="#64748B" strokeWidth="2" />
                  <line x1={parentX + 8} y1={parentY + 15} x2={rightX} y2={childY - 17} stroke="#64748B" strokeWidth="2" />

                  {/* Left prime circle */}
                  <circle cx={leftX} cy={childY} r="16" fill="#DCFCE7" stroke="#059669" strokeWidth="2" />
                  <text x={leftX} y={childY + 5} textAnchor="middle" fill="#065F46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {leftVal}
                  </text>

                  {/* Right child circle */}
                  <circle
                    cx={rightX}
                    cy={childY}
                    r="16"
                    fill={hideLast && isLast ? '#FEF3C7' : isLast ? '#DCFCE7' : '#FFFFFF'}
                    stroke={hideLast && isLast ? '#D97706' : isLast ? '#059669' : '#0284C7'}
                    strokeWidth="2"
                  />
                  <text
                    x={rightX}
                    y={childY + 5}
                    textAnchor="middle"
                    fill={hideLast && isLast ? '#B45309' : isLast ? '#065F46' : '#0F172A'}
                    fontSize="13"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {rightDisplay}
                  </text>
                </g>
              );
            })}
          </svg>
          <figcaption className="mt-1.5 text-center text-xs text-slate-500">
            Pohon faktor bilangan {root} (lingkaran hijau menandakan faktor prima)
          </figcaption>
        </figure>
      );
    }

    case 'fraction_compare': {
      const [numA, denA] = params?.fracA ?? [3, 4];
      const [numB, denB] = params?.fracB ?? [2, 3];
      const barWidth = 280;

      const renderBar = (num: number, den: number, y: number, fillColor: string, strokeColor: string) => {
        const segW = barWidth / den;
        return (
          <g>
            <text x="38" y={y + 22} textAnchor="middle" fill="#0F172A" fontSize="15" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
              {num}/{den}
            </text>
            {Array.from({ length: den }).map((_, i) => (
              <rect
                key={i}
                x={82 + i * segW}
                y={y}
                width={segW}
                height={32}
                fill={i < num ? fillColor : '#FFFFFF'}
                stroke={strokeColor}
                strokeWidth="1.8"
              />
            ))}
          </g>
        );
      };

      return (
        <figure className="my-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <svg
            viewBox="0 0 390 125"
            className="mx-auto max-h-[130px] w-auto max-w-full"
            role="img"
            aria-label={`Perbandingan batang pecahan ${numA} per ${denA} dan ${numB} per ${denB}`}
          >
            {renderBar(numA, denA, 18, '#7DD3FC', '#0284C7')}
            {renderBar(numB, denB, 70, '#6EE7B7', '#059669')}
          </svg>
          <figcaption className="mt-1.5 text-center text-xs text-slate-500">
            Bandingkan bagian terarsir pecahan {numA}/{denA} dan {numB}/{denB} menggunakan tanda &gt;, =, atau &lt;
          </figcaption>
        </figure>
      );
    }

    case 'person_body_shape': {
      const variant = params?.bodyVariant ?? 'tall_short';

      if (variant === 'tall_short') {
        return (
          <figure className="my-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <svg
              viewBox="0 0 340 185"
              className="mx-auto max-h-[165px] w-auto max-w-full"
              role="img"
              aria-label="Illustration comparing a tall boy (Raka) and a short boy (Dito)"
            >
              <line x1="30" y1="154" x2="310" y2="154" stroke="#CBD5E1" strokeWidth="2" />
              {/* Tall person (Raka) */}
              <g>
                <circle cx="110" cy="36" r="15" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
                <path d="M 96 32 Q 110 18 124 32" fill="#1E293B" />
                <rect x="96" y="54" width="28" height="48" rx="8" fill="#0284C7" />
                <rect x="99" y="102" width="9" height="52" rx="4" fill="#334155" />
                <rect x="112" y="102" width="9" height="52" rx="4" fill="#334155" />
                <text x="110" y="174" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">
                  Raka
                </text>
              </g>
              {/* Short person (Dito) */}
              <g>
                <circle cx="230" cy="86" r="14" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
                <path d="M 217 82 Q 230 70 243 82" fill="#1E293B" />
                <rect x="218" y="102" width="24" height="28" rx="7" fill="#10B981" />
                <rect x="220" y="130" width="8" height="24" rx="4" fill="#334155" />
                <rect x="232" y="130" width="8" height="24" rx="4" fill="#334155" />
                <text x="230" y="174" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">
                  Dito
                </text>
              </g>
            </svg>
            <figcaption className="mt-1.5 text-center text-xs text-slate-500">
              Look at the height of Raka and Dito in the picture
            </figcaption>
          </figure>
        );
      }

      return (
        <figure className="my-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <svg
            viewBox="0 0 340 185"
            className="mx-auto max-h-[165px] w-auto max-w-full"
            role="img"
            aria-label="Illustration comparing a thin person (Nadia) and a fat person (Budi)"
          >
            <line x1="30" y1="154" x2="310" y2="154" stroke="#CBD5E1" strokeWidth="2" />
            {/* Thin person (Nadia) */}
            <g>
              <circle cx="110" cy="48" r="14" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
              <path d="M 96 48 Q 110 28 124 48" fill="#1E293B" />
              <rect x="102" y="65" width="16" height="46" rx="6" fill="#6366F1" />
              <rect x="103" y="111" width="6" height="43" rx="3" fill="#334155" />
              <rect x="111" y="111" width="6" height="43" rx="3" fill="#334155" />
              <text x="110" y="174" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">
                Nadia
              </text>
            </g>
            {/* Fat person (Budi) */}
            <g>
              <circle cx="230" cy="48" r="17" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
              <path d="M 214 44 Q 230 28 246 44" fill="#1E293B" />
              <ellipse cx="230" cy="92" rx="30" ry="30" fill="#F59E0B" />
              <rect x="212" y="118" width="14" height="36" rx="5" fill="#334155" />
              <rect x="234" y="118" width="14" height="36" rx="5" fill="#334155" />
              <text x="230" y="174" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">
                Budi
              </text>
            </g>
          </svg>
          <figcaption className="mt-1.5 text-center text-xs text-slate-500">
            Look at the body shape of Nadia and Budi in the picture
          </figcaption>
        </figure>
      );
    }

    case 'person_hair': {
      const variant = params?.hairVariant ?? 'long_straight_blonde';
      const isBlonde = variant.includes('blonde');
      const isBald = variant === 'bald';
      const isLong = variant.includes('long');
      const isCurly = variant.includes('curly');
      const hairColor = isBlonde ? '#FACC15' : '#5C3A21';
      const hairStroke = isBlonde ? '#CA8A04' : '#3B2314';

      return (
        <figure className="my-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <svg
            viewBox="0 0 240 180"
            className="mx-auto max-h-[160px] w-auto max-w-full"
            role="img"
            aria-label={`Portrait illustration showing ${variant.replace(/_/g, ' ')} hair`}
          >
            {/* Shoulders */}
            <path d="M 65 170 Q 120 132 175 170 Z" fill="#0284C7" />
            {/* Long hair back layer */}
            {isLong && !isBald && !isCurly && (
              <rect x="76" y="48" width="88" height="106" rx="22" fill={hairColor} stroke={hairStroke} strokeWidth="2" />
            )}
            {isLong && !isBald && isCurly && (
              <g fill={hairColor} stroke={hairStroke} strokeWidth="1.8">
                <circle cx="80" cy="72" r="16" />
                <circle cx="76" cy="100" r="16" />
                <circle cx="80" cy="128" r="15" />
                <circle cx="160" cy="72" r="16" />
                <circle cx="164" cy="100" r="16" />
                <circle cx="160" cy="128" r="15" />
              </g>
            )}
            {/* Head */}
            <ellipse cx="120" cy="86" rx="36" ry="42" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
            {/* Shine for bald head */}
            {isBald && (
              <path d="M 102 56 Q 112 48 124 52" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
            )}
            {/* Top hair */}
            {!isBald && !isCurly && (
              <path
                d="M 83 78 C 82 36 158 36 157 78 C 142 58 98 58 83 78 Z"
                fill={hairColor}
                stroke={hairStroke}
                strokeWidth="2"
              />
            )}
            {!isBald && isCurly && (
              <g fill={hairColor} stroke={hairStroke} strokeWidth="1.8">
                <circle cx="92" cy="54" r="14" />
                <circle cx="110" cy="46" r="15" />
                <circle cx="130" cy="46" r="15" />
                <circle cx="148" cy="54" r="14" />
              </g>
            )}
            {/* Eyes & Smile */}
            <circle cx="106" cy="88" r="3.5" fill="#0F172A" />
            <circle cx="134" cy="88" r="3.5" fill="#0F172A" />
            <path d="M 108 106 Q 120 116 132 106" fill="none" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <figcaption className="mt-1.5 text-center text-xs text-slate-500">
            Observe the hair length, texture, and color in the portrait
          </figcaption>
        </figure>
      );
    }

    case 'person_face': {
      const variant = params?.faceVariant ?? 'round_beard_moustache';
      const isRound = variant.includes('round');
      const hasBeard = variant.includes('beard');
      const hasMoustache = variant.includes('moustache');
      const skinColor = variant.includes('tan')
        ? '#C68642'
        : variant.includes('medium')
        ? '#E0AC69'
        : '#FFE0BD';

      return (
        <figure className="my-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <svg
            viewBox="0 0 240 180"
            className="mx-auto max-h-[160px] w-auto max-w-full"
            role="img"
            aria-label={`Portrait illustration showing ${variant.replace(/_/g, ' ')}`}
          >
            <path d="M 64 170 Q 120 132 176 170 Z" fill="#0D9488" />
            {/* Face shape */}
            <ellipse
              cx="120"
              cy="86"
              rx={isRound ? 42 : 33}
              ry={isRound ? 40 : 45}
              fill={skinColor}
              stroke="#78350F"
              strokeWidth="2"
            />
            {/* Short neat hair */}
            <path
              d={
                isRound
                  ? 'M 78 78 C 80 38 160 38 162 78 C 144 58 96 58 78 78 Z'
                  : 'M 86 76 C 88 34 152 34 154 76 C 138 56 102 56 86 76 Z'
              }
              fill="#1E293B"
            />
            {/* Eyes */}
            <circle cx="105" cy="84" r={variant.includes('small_eyes') ? 2.4 : 4} fill="#0F172A" />
            <circle cx="135" cy="84" r={variant.includes('small_eyes') ? 2.4 : 4} fill="#0F172A" />
            {/* Beard */}
            {hasBeard && (
              <path
                d="M 86 98 C 88 134 152 134 154 98 C 144 114 96 114 86 98 Z"
                fill="#334155"
              />
            )}
            {/* Moustache */}
            {hasMoustache && (
              <path
                d="M 103 102 Q 112 96 120 101 Q 128 96 137 102 Q 128 106 120 104 Q 112 106 103 102 Z"
                fill="#1E293B"
              />
            )}
            {/* Smile */}
            <path d="M 110 109 Q 120 116 130 109" fill="none" stroke={hasBeard ? '#F8FAFC' : '#78350F'} strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <figcaption className="mt-1.5 text-center text-xs text-slate-500">
            Look closely at the face shape, skin tone, eyes, and facial hair
          </figcaption>
        </figure>
      );
    }
  }
}
