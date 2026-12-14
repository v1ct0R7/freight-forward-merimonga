import { useTranslation } from 'react-i18next'
import { formatNumber } from '@/lib/format'

const COS = Math.cos(Math.PI / 6)
const SIN = 0.5
const FIGURE_CM = 180

/** Isometric projection of (x, y, z) in cm. */
const iso = (x, y, z, s) => [(x - y) * COS * s, (x + y) * SIN * s - z * s]

/**
 * Live isometric drawing of one piece, to scale beside a 1.80 m figure.
 * Typing errors (120 m instead of 120 cm) become obvious at a glance.
 */
export function IsoBox({ length, width, height, unitLabel = 'cm', dims, className, size = 260, tone = 'light', title }) {
  const { t } = useTranslation()
  const L = Number(length) || 0
  const W = Number(width) || 0
  const H = Number(height) || 0
  const valid = L > 0 && W > 0 && H > 0
  const extentX = (L + W) * COS + 70
  const extentY = Math.max(H + (L + W) * SIN, FIGURE_CM + 20)
  const s = valid ? Math.min((size * 1.6) / extentX, (size * 0.92) / extentY) : 1
  const stroke = tone === 'dark' ? '#ffffff' : '#121416'
  const faceTop = tone === 'dark' ? 'rgb(255 255 255 / 0.16)' : '#dddfe0'
  const faceLeft = tone === 'dark' ? 'rgb(255 255 255 / 0.08)' : '#f3f4f4'
  const faceRight = tone === 'dark' ? 'rgb(255 255 255 / 0.04)' : '#ffffff'
  const label = dims ?? { l: L, w: W, h: H }

  if (!valid) {
    return (
      <div className={className} role="img" aria-label={t('wizard.iso.empty')}>
        <p className="font-mono text-[12px] text-nardo-deep">{t('wizard.iso.empty')}</p>
      </div>
    )
  }

  const p = (x, y, z) => iso(x, y, z, s)
  const pts = (arr) => arr.map((a) => a.join(',')).join(' ')
  const top = [p(0, 0, H), p(L, 0, H), p(L, W, H), p(0, W, H)]
  const left = [p(0, W, 0), p(L, W, 0), p(L, W, H), p(0, W, H)]
  const right = [p(L, 0, 0), p(L, W, 0), p(L, W, H), p(L, 0, H)]
  const fmt = (v) => `${formatNumber(v, { max: 1 })} ${unitLabel}`
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const lLab = mid(p(0, W, 0), p(L, W, 0))
  const wLab = mid(p(L, 0, 0), p(L, W, 0))
  const hLab = mid(p(L, 0, 0), p(L, 0, H))
  // Label extents (11 px monospace is about 6.7 px a character) so the viewBox never clips them.
  const textW = (str) => str.length * 6.7
  const lText = `L ${fmt(label.l)}`
  const wText = `W ${fmt(label.w)}`
  const hText = `H ${fmt(label.h)}`
  // The figure stands to the right of the box and its height label, on the ground plane.
  const corner = p(L, 0, 0)
  const fh = FIGURE_CM * s
  // The figure's arms reach about 21 figure units either side of its centre.
  const fx = Math.max(corner[0] + 16 + textW(hText), wLab[0] + 8 + textW(wText)) + 21 * (fh / 180) + 8
  const fy = p(L, W, 0)[1]
  const all = [...top, ...left, ...right, [fx + 24 * (fh / 180), fy], [fx - 15, fy - fh - 12], [lLab[0] - 8 - textW(lText), lLab[1] + 18]]
  const minX = Math.min(...all.map((a) => a[0])) - 12
  const maxX = Math.max(...all.map((a) => a[0])) + 12
  const minY = Math.min(...all.map((a) => a[1])) - 12
  const maxY = Math.max(...all.map((a) => a[1]), wLab[1] + 18, lLab[1] + 18) + 22

  return (
    <svg
      className={className}
      viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
      role="img"
      aria-label={title ?? t('wizard.iso.label', { l: fmt(label.l), w: fmt(label.w), h: fmt(label.h) })}
    >
      <line x1={minX} x2={maxX} y1={fy + 0.5} y2={fy + 0.5} stroke={stroke} strokeOpacity="0.15" />
      <polygon points={pts(left)} fill={faceLeft} stroke={stroke} strokeWidth="1.25" strokeLinejoin="round" />
      <polygon points={pts(right)} fill={faceRight} stroke={stroke} strokeWidth="1.25" strokeLinejoin="round" />
      <polygon points={pts(top)} fill={faceTop} stroke={stroke} strokeWidth="1.25" strokeLinejoin="round" />
      <g fontFamily="JetBrains Mono Variable, monospace" fontSize="11" fill={stroke}>
        <text x={lLab[0] - 8} y={lLab[1] + 18} textAnchor="end">{lText}</text>
        <text x={wLab[0] + 8} y={wLab[1] + 18}>{wText}</text>
        <text x={corner[0] + 8} y={hLab[1]}>{hText}</text>
      </g>
      <g transform={`translate(${fx} ${fy}) scale(${fh / 180})`} fill={stroke} fillOpacity="0.55">
        <circle cx="0" cy="-166" r="11" />
        <path d="M-15 -150 h30 l6 64 h-9 l-3 -48 v120 h-11 v-68 h-6 v68 h-11 v-120 l-3 48 h-9 z" />
      </g>
      <text x={fx} y={fy + 16} textAnchor="middle" fontFamily="JetBrains Mono Variable, monospace" fontSize="10" fill={stroke} fillOpacity="0.7">1,80 m</text>
    </svg>
  )
}
