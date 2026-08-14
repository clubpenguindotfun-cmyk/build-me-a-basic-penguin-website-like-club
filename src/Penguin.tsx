export type Hat = 'none' | 'party' | 'top' | 'beanie' | 'crown' | 'cap' | 'capback'
export type Costume = 'none' | 'tux'

interface PenguinProps {
  color: string
  facing: 1 | -1
  walking: boolean
  emote: 'none' | 'wave' | 'jump' | 'dance'
  name: string
  hat?: Hat
  costume?: Costume
}

/**
 * A cute 2D penguin drawn as inline SVG so it can be recolored freely.
 * `facing` flips it horizontally; `walking` swaps in a little flipper/foot motion.
 */
export default function Penguin({ color, facing, walking, emote, name, hat = 'none', costume = 'none' }: PenguinProps) {
  // Slightly darker shade for the belly/beak shadows.
  const dark = shade(color, -28)
  const light = shade(color, 22)

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ transform: `scaleX(${facing})` }}
    >
      <svg
        width="96"
        height="112"
        viewBox="0 0 96 112"
        className="drop-shadow-[0_8px_6px_rgba(0,0,0,0.25)]"
        style={{ overflow: 'visible' }}
      >
        {/* back flipper (behind body) */}
        <ellipse
          cx="20"
          cy="66"
          rx="9"
          ry="16"
          fill={dark}
          style={{
            transformBox: 'fill-box',
            transformOrigin: 'top center',
            transform: walking ? 'rotate(-24deg)' : 'rotate(-6deg)',
            transition: 'transform 0.2s',
          }}
        />

        {/* body */}
        <ellipse cx="48" cy="60" rx="34" ry="40" fill={color} />
        {/* body top highlight */}
        <ellipse cx="40" cy="40" rx="18" ry="16" fill={light} opacity="0.35" />

        {/* belly */}
        <ellipse cx="50" cy="66" rx="22" ry="30" fill="#ffffff" />

        {/* front flipper */}
        <ellipse
          cx="78"
          cy="62"
          rx="9"
          ry="17"
          fill={color}
          style={{
            transformBox: 'fill-box',
            transformOrigin: 'top center',
            transform: emote === 'wave'
              ? 'rotate(150deg)'
              : walking
                ? 'rotate(24deg)'
                : 'rotate(8deg)',
            transition: 'transform 0.2s',
          }}
        />

        {/* feet */}
        <g style={{ transition: 'transform 0.15s' }}>
          <ellipse
            cx="36"
            cy="99"
            rx="10"
            ry="5"
            fill="#ffa726"
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
              transform: walking ? 'translateX(-4px)' : 'none',
              transition: 'transform 0.2s',
            }}
          />
          <ellipse
            cx="60"
            cy="99"
            rx="10"
            ry="5"
            fill="#fb8c00"
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
              transform: walking ? 'translateX(4px)' : 'none',
              transition: 'transform 0.2s',
            }}
          />
        </g>

        {/* costume (worn on the body, under the face) */}
        <CostumeShape costume={costume} />

        {/* head area — eyes */}
        <g>
          <ellipse cx="40" cy="38" rx="7.5" ry="8.5" fill="#ffffff" />
          <ellipse cx="57" cy="38" rx="7.5" ry="8.5" fill="#ffffff" />
          {/* pupils (look toward facing direction = to the right in local space) */}
          <circle cx="42" cy="39" r="3.6" fill="#22223b">
            <animate
              attributeName="ry"
              values="3.6;3.6;0.4;3.6;3.6"
              keyTimes="0;0.92;0.95;0.98;1"
              dur="4s"
              repeatCount="indefinite"
            />
          </circle>
          <circle cx="59" cy="39" r="3.6" fill="#22223b">
            <animate
              attributeName="ry"
              values="3.6;3.6;0.4;3.6;3.6"
              keyTimes="0;0.92;0.95;0.98;1"
              dur="4s"
              repeatCount="indefinite"
            />
          </circle>
          {/* eye shine */}
          <circle cx="43.2" cy="37.6" r="1.1" fill="#fff" />
          <circle cx="60.2" cy="37.6" r="1.1" fill="#fff" />
        </g>

        {/* beak */}
        <path d="M44 48 L64 46 L50 56 Z" fill="#ffa726" />
        <path d="M44 48 L64 46 L54 51 Z" fill="#fb8c00" />

        {/* rosy cheeks */}
        <ellipse cx="35" cy="48" rx="4" ry="2.6" fill="#ff8fa3" opacity="0.55" />
        <ellipse cx="63" cy="47" rx="4" ry="2.6" fill="#ff8fa3" opacity="0.55" />

        {/* hat / accessory */}
        <HatShape hat={hat} />
      </svg>

      {/* name tag (kept upright regardless of facing flip) */}
      {name && (
        <div
          style={{ transform: `scaleX(${facing})` }}
          className="mt-1 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-deepsea shadow"
        >
          {name}
        </div>
      )}
    </div>
  )
}

/** Draws the selected hat sitting on top of the penguin's head. */
function HatShape({ hat }: { hat: Hat }) {
  switch (hat) {
    case 'party':
      return (
        <g>
          <path d="M48 -8 L34 22 L62 22 Z" fill="#ff5d8f" />
          <path d="M48 -8 L41 7 L55 7 Z" fill="#ffd166" />
          <path d="M41 14 L55 14 L53 22 L43 22 Z" fill="#4cc9f0" />
          <circle cx="48" cy="-8" r="4" fill="#ffe66d" />
        </g>
      )
    case 'top':
      return (
        <g>
          <rect x="28" y="19" width="40" height="6" rx="3" fill="#2b2b3a" />
          <rect x="35" y="-6" width="26" height="26" rx="3" fill="#2b2b3a" />
          <rect x="35" y="10" width="26" height="6" fill="#e0483d" />
        </g>
      )
    case 'beanie':
      return (
        <g>
          <path d="M30 22 Q48 -8 66 22 Z" fill="#e0483d" />
          <rect x="28" y="18" width="40" height="8" rx="4" fill="#ffffff" />
          <circle cx="48" cy="-6" r="6" fill="#ffffff" />
        </g>
      )
    case 'crown':
      return (
        <g>
          <path
            d="M30 22 L30 4 L39 14 L48 0 L57 14 L66 4 L66 22 Z"
            fill="#ffd23f"
            stroke="#e6a700"
            strokeWidth="1.5"
          />
          <circle cx="30" cy="4" r="2.6" fill="#ff5d8f" />
          <circle cx="48" cy="0" r="2.8" fill="#4cc9f0" />
          <circle cx="66" cy="4" r="2.6" fill="#ff5d8f" />
        </g>
      )
    case 'cap':
      return (
        <g>
          <path d="M30 20 Q48 -4 66 20 Z" fill="#2f7dd1" />
          <path d="M62 20 Q82 18 84 24 L62 24 Z" fill="#255f9e" />
          <circle cx="48" cy="0" r="3" fill="#ffffff" />
        </g>
      )
    case 'capback':
      return (
        <g>
          {/* dome */}
          <path d="M30 20 Q48 -4 66 20 Z" fill="#e63946" />
          {/* seam highlight */}
          <path d="M48 -3 L48 20" stroke="#b02a37" strokeWidth="1.4" />
          {/* brim pointing backward (to the left in local space) */}
          <path d="M34 20 Q14 18 12 24 L34 24 Z" fill="#c1121f" />
          {/* snapback strap + adjuster hole at the front */}
          <rect x="62" y="13" width="6" height="8" rx="1.5" fill="#f1faee" stroke="#b02a37" strokeWidth="1" />
          <circle cx="65" cy="17" r="1.2" fill="#c1121f" />
          {/* top button */}
          <circle cx="48" cy="0" r="3" fill="#ffffff" />
        </g>
      )
    default:
      return null
  }
}

/** Draws the selected costume on the penguin's body. */
function CostumeShape({ costume }: { costume: Costume }) {
  switch (costume) {
    case 'tux':
      return (
        <g>
          {/* black jacket lapels framing a white shirt front */}
          <path
            d="M35 57 L48 55 L61 57 L54 79 L48 70 L42 79 Z"
            fill="#1f2233"
            stroke="#12131f"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* subtle lapel highlights */}
          <path d="M41 60 L46 71" stroke="#3a3f5c" strokeWidth="1" fill="none" />
          <path d="M55 60 L50 71" stroke="#3a3f5c" strokeWidth="1" fill="none" />
          {/* shirt buttons */}
          <circle cx="48" cy="75" r="1.5" fill="#2b2b3a" />
          <circle cx="48" cy="81" r="1.5" fill="#2b2b3a" />
          <circle cx="48" cy="87" r="1.5" fill="#2b2b3a" />
          {/* bow tie at the collar */}
          <path d="M48 58 L39 53 L39 63 Z" fill="#20222f" />
          <path d="M48 58 L57 53 L57 63 Z" fill="#20222f" />
          <rect x="45.5" y="54.5" width="5" height="7" rx="1.6" fill="#12131f" />
        </g>
      )
    default:
      return null
  }
}

/** Lighten (positive amt) or darken (negative amt) a hex color. */
function shade(hex: string, amt: number): string {
  const c = hex.replace('#', '')
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c
  const num = parseInt(full, 16)
  let r = (num >> 16) + amt
  let g = ((num >> 8) & 0xff) + amt
  let b = (num & 0xff) + amt
  r = Math.max(0, Math.min(255, r))
  g = Math.max(0, Math.min(255, g))
  b = Math.max(0, Math.min(255, b))
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}
