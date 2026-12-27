import './AnimasiPembakaran.css'
import { useBahasa } from '../i18n/BahasaContext.jsx'


// Penampang motor roket (nozzle di kiri): propelan terbakar dari kiri ke kanan,
// ruang bakar terisi gas panas, lalu gas keluar lewat nozzle ke kiri.
// Seluruh gambar dicerminkan dengan scale(-1,1); koordinat di bawah masih dalam bentuk asli.
// progress: 0 sampai 1 | running: true saat simulasi berjalan | sisa: teks sisa propelan (untuk aria-label)
const KIRI = 42 // dinding depan ruang bakar
const KANAN = 348 // pangkal nozzle
const TOP = 52
const TINGGI = 76

const PARTIKEL = [
  { y: 66, r: 2.2, delay: 0 },
  { y: 78, r: 1.8, delay: 0.25 },
  { y: 90, r: 2.6, delay: 0.5 },
  { y: 102, r: 1.8, delay: 0.15 },
  { y: 114, r: 2.2, delay: 0.4 },
  { y: 84, r: 1.6, delay: 0.7 },
  { y: 97, r: 2, delay: 0.1 },
  { y: 72, r: 1.6, delay: 0.6 },
]

const ASAP = [
  { y: 88, delay: 0 },
  { y: 94, delay: 0.8 },
  { y: 84, delay: 1.6 },
]

export default function AnimasiPembakaran({ progress = 0, running = false, sisa = '' }) {
  const { t } = useBahasa()
  const p = Math.min(1, Math.max(0, progress))
  const xFront = KANAN - p * (KANAN - KIRI)
  const adaGas = p > 0.001
  const adaPropelan = xFront - KIRI > 1

  return (
    <svg
      viewBox="0 0 620 190"
      className={`motor-svg ${running ? 'motor-running' : 'motor-idle'}`}
      role="img"
      aria-label={t('motor.aria', { sisa })}
    >
      <defs>
        <linearGradient id="motor-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef1f6" />
          <stop offset="0.45" stopColor="#9aa4b4" />
          <stop offset="1" stopColor="#566073" />
        </linearGradient>
        <linearGradient id="motor-grain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6cfb9" />
          <stop offset="0.5" stopColor="#f0ead9" />
          <stop offset="1" stopColor="#b9b19a" />
        </linearGradient>
        <linearGradient id="motor-char" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f0ead9" stopOpacity="0" />
          <stop offset="1" stopColor="#6b2d0e" />
        </linearGradient>
        <linearGradient id="motor-gas" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffd27a" />
          <stop offset="0.55" stopColor="#ff8a2a" />
          <stop offset="1" stopColor="#d9480f" />
        </linearGradient>
        <linearGradient id="motor-gas-nozzle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9480f" />
          <stop offset="1" stopColor="#ff9a3c" />
        </linearGradient>
        <linearGradient id="motor-plume-outer" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff8a2a" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#ff5a18" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ff5a18" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="motor-plume-mid" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffc04b" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="motor-plume-core" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.5" stopColor="#ffe29a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </linearGradient>
        <filter id="motor-glow" x="-200%" y="-20%" width="500%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="motor-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <clipPath id="motor-clip">
          <path d="M42,52 H348 L385,80 L440,60 V120 L385,100 L348,128 H42 Z" />
        </clipPath>
      </defs>

      {/* Dicerminkan horizontal: nozzle di kiri, pembakaran bergerak kiri ke kanan */}
      <g transform="translate(620,0) scale(-1,1)">
        {/* Semburan gas & asap di belakang nozzle */}
        <g className="plume">
          <path className="plume-layer plume-outer" fill="url(#motor-plume-outer)"
            d="M440,60 C500,56 560,74 612,90 C560,106 500,124 440,120 Z" />
          <path className="plume-layer plume-mid" fill="url(#motor-plume-mid)"
            d="M440,68 C490,67 540,80 584,90 C540,100 490,113 440,112 Z" />
          <path className="plume-layer plume-core" fill="url(#motor-plume-core)"
            d="M440,76 C475,77 510,85 538,90 C510,95 475,103 440,104 Z" />
          <ellipse className="diamond" cx="482" cy="90" rx="9" ry="5" fill="#fffaf0" />
          <ellipse className="diamond diamond-2" cx="522" cy="90" rx="7" ry="4" fill="#fffaf0" />
          <ellipse className="diamond diamond-3" cx="554" cy="90" rx="5" ry="3" fill="#fffaf0" />
        </g>
        {ASAP.map((s, i) => (
          <circle
            key={i}
            className="smoke"
            cx="446"
            cy={s.y}
            r="9"
            fill="#94a3b8"
            filter="url(#motor-soft)"
            style={{ animationDelay: `${s.delay}s` }}
          />
        ))}

        {/* Casing */}
        <path
          d="M44,38 H348 V142 H44 Q30,142 30,128 V52 Q30,38 44,38 Z"
          fill="url(#motor-steel)"
          stroke="#475063"
          strokeWidth="1"
        />
        {[64, 112, 160, 208, 256, 304].map((x) => (
          <g key={x}>
            <circle cx={x} cy="45" r="1.8" fill="#566073" />
            <circle cx={x} cy="135" r="1.8" fill="#566073" />
          </g>
        ))}

        {/* Rongga ruang bakar & saluran nozzle */}
        <rect x={KIRI} y={TOP} width={KANAN - KIRI} height={TINGGI} fill="#1b2333" />
        <polygon points="348,52 385,80 440,60 440,120 385,100 348,128" fill="#1b2333" />

        {/* Propelan yang tersisa */}
        {adaPropelan && (
          <>
            <rect x={KIRI} y={TOP} width={xFront - KIRI} height={TINGGI} fill="url(#motor-grain)" />
            {adaGas && (
              <rect
                x={Math.max(KIRI, xFront - 16)}
                y={TOP}
                width={Math.min(16, xFront - KIRI)}
                height={TINGGI}
                fill="url(#motor-char)"
              />
            )}
          </>
        )}

        {/* Gas panas di ruang bakar dan nozzle */}
        {adaGas && (
          <>
            <rect className="gas" x={xFront} y={TOP} width={KANAN - xFront} height={TINGGI} fill="url(#motor-gas)" />
            <polygon className="gas" points="348,52 385,80 440,60 440,120 385,100 348,128" fill="url(#motor-gas-nozzle)" />

            <g clipPath="url(#motor-clip)">
              <g transform={`translate(${xFront},0)`}>
                {PARTIKEL.map((q, i) => (
                  <circle
                    key={i}
                    className="gas-particle"
                    cx="4"
                    cy={q.y}
                    r={q.r}
                    fill="#fff3c4"
                    style={{ animationDelay: `${q.delay}s` }}
                  />
                ))}
              </g>
            </g>
          </>
        )}

        {/* Permukaan yang sedang terbakar */}
        {adaGas && adaPropelan && (
          <g className="flame-front" filter="url(#motor-glow)">
            <rect x={xFront - 3} y={TOP} width="10" height={TINGGI} fill="#ff7a1a" opacity="0.7" />
            <rect x={xFront - 1.5} y={TOP} width="4" height={TINGGI} fill="#fff3c4" />
          </g>
        )}

        {/* Dinding nozzle */}
        <polygon points="348,38 392,64 440,46 440,60 385,80 348,52" fill="url(#motor-steel)" stroke="#475063" strokeWidth="1" />
        <polygon points="348,142 392,116 440,134 440,120 385,100 348,128" fill="url(#motor-steel)" stroke="#475063" strokeWidth="1" />
        <rect x="343" y="34" width="9" height="112" rx="2" fill="#6b7589" stroke="#475063" strokeWidth="1" />
      </g>

      {/* Label */}
      <g fill="#94a3b8" fontSize="11" textAnchor="middle">
        <text x="510" y="168">{t('motor.propelan')}</text>
        <text x="375" y="168">{t('motor.ruang')}</text>
        <text x="225" y="168">Nozzle</text>
      </g>
    </svg>
  )
}