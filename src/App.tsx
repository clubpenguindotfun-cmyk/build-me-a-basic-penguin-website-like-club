import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Penguin, { type Hat, type Costume } from './Penguin'

type Emote = 'none' | 'wave' | 'jump' | 'dance'

interface Point {
  x: number
  y: number
}

interface Ripple {
  id: number
  x: number
  y: number
}

interface Fish {
  id: number
  /** horizontal position as a percentage of the world width */
  left: number
  emoji: string
  duration: number
  rotate: number
}

interface WorldSpot {
  id: string
  label: string
  emoji: string
  /** position as a fraction of the world size (0..1) */
  fx: number
  fy: number
  size: number
  reactions: string[]
  float?: boolean
}

const COLORS = [
  { name: 'Blue', value: '#2f7dd1' },
  { name: 'Red', value: '#e0483d' },
  { name: 'Green', value: '#3ea662' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec6ca0' },
  { name: 'Orange', value: '#f0862e' },
  { name: 'Aqua', value: '#22b8b0' },
  { name: 'Black', value: '#2b2b3a' },
  { name: 'Yellow', value: '#f6c445' },
  { name: 'Lime', value: '#8bc63f' },
  { name: 'Teal', value: '#12a4a4' },
  { name: 'Sky', value: '#56c2f0' },
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Magenta', value: '#d6409f' },
  { name: 'Coral', value: '#ff7a66' },
  { name: 'Peach', value: '#ffb08a' },
  { name: 'Mint', value: '#63d6a5' },
  { name: 'Lavender', value: '#b39ddb' },
  { name: 'Rose', value: '#f2839f' },
  { name: 'Brown', value: '#8a5a3c' },
  { name: 'Slate', value: '#64748b' },
  { name: 'Gold', value: '#e0a92e' },
  { name: 'Crimson', value: '#c0304a' },
  { name: 'Snow', value: '#dfe7ef' },
]

const SPOTS: WorldSpot[] = [
  {
    id: 'igloo',
    label: 'Igloo',
    emoji: '🛖',
    fx: 0.16,
    fy: 0.5,
    size: 96,
    reactions: ['Home sweet igloo!', 'Cozy and cool. ❄️', 'Welcome to my place!'],
  },
  {
    id: 'snowman',
    label: 'Snowman',
    emoji: '⛄',
    fx: 0.72,
    fy: 0.46,
    size: 78,
    reactions: ['Do you wanna build a snowman?', 'Frosty says hi! ⛄', "He won't melt here, brrr!"],
  },
  {
    id: 'tree',
    label: 'Tree',
    emoji: '🎄',
    fx: 0.88,
    fy: 0.62,
    size: 84,
    reactions: ['Snowy pine trees!', 'Smells like winter. 🌲', 'So festive!'],
    float: true,
  },
  {
    id: 'fish',
    label: 'Fishing hole',
    emoji: '🎣',
    fx: 0.45,
    fy: 0.74,
    size: 64,
    reactions: ['Gone fishing! 🐟', 'Caught a big one!', 'Fish for dinner tonight.'],
  },
  {
    id: 'gift',
    label: 'Gift',
    emoji: '🎁',
    fx: 0.3,
    fy: 0.82,
    size: 56,
    reactions: ['A present! For me?', 'Ooh, I wonder what it is!', 'Thank you! 🎉'],
    float: true,
  },
  {
    id: 'sign',
    label: 'Sign',
    emoji: '🪧',
    fx: 0.58,
    fy: 0.58,
    size: 54,
    reactions: ['Welcome to Penguin Club!', 'This way to fun ➡️', 'Waddle on!'],
  },
]

const EMOTE_LINES: Record<Exclude<Emote, 'none'>, string> = {
  wave: 'Hi there! 👋',
  jump: 'Wheee! 🎉',
  dance: "Let's dance! 🎶",
}

const HATS: { id: Hat; emoji: string; label: string }[] = [
  { id: 'none', emoji: '🙅', label: 'None' },
  { id: 'party', emoji: '🥳', label: 'Party hat' },
  { id: 'top', emoji: '🎩', label: 'Top hat' },
  { id: 'beanie', emoji: '🧶', label: 'Beanie' },
  { id: 'crown', emoji: '👑', label: 'Crown' },
  { id: 'cap', emoji: '🧢', label: 'Cap' },
  { id: 'capback', emoji: '🧢', label: 'Backwards cap' },
]

const COSTUMES: { id: Costume; emoji: string; label: string }[] = [
  { id: 'none', emoji: '🙅', label: 'None' },
  { id: 'tux', emoji: '🤵', label: 'Tuxedo' },
]

const FISH_EMOJIS = ['🐟', '🐠', '🐡', '🦐']
const CATCH_LINES = ['Yum! 🐟', 'Gotcha!', 'Tasty!', 'Nice catch!', 'Mmm, fishy!']

const SPEED = 260 // pixels per second

export default function App() {
  const worldRef = useRef<HTMLDivElement>(null)

  const [size, setSize] = useState({ w: 1024, h: 640 })
  const [pos, setPos] = useState<Point>({ x: 512, y: 420 })
  const targetRef = useRef<Point>({ x: 512, y: 420 })
  const posRef = useRef<Point>({ x: 512, y: 420 })

  const [walking, setWalking] = useState(false)
  const [facing, setFacing] = useState<1 | -1>(1)
  const [color, setColor] = useState(COLORS[0].value)
  const [name, setName] = useState('Pengu')
  const [hat, setHat] = useState<Hat>('none')
  const [costume, setCostume] = useState<Costume>('none')
  const [night, setNight] = useState(false)
  const [emote, setEmote] = useState<Emote>('none')
  const [emoteKey, setEmoteKey] = useState(0)

  const [bubble, setBubble] = useState<string | null>(null)
  const [ripples, setRipples] = useState<Ripple[]>([])
  const [chatText, setChatText] = useState('')

  const [fishMode, setFishMode] = useState(false)
  const [fishes, setFishes] = useState<Fish[]>([])
  const [score, setScore] = useState(0)

  const bubbleTimer = useRef<number | null>(null)
  const emoteTimer = useRef<number | null>(null)
  const pendingMsg = useRef<string | null>(null)
  const rippleId = useRef(0)
  const fishId = useRef(0)

  // Measure the world and place the penguin near the center on first mount.
  useLayoutEffect(() => {
    const el = worldRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      setSize({ w: r.width, h: r.height })
    }
    measure()
    const start = { x: 0, y: 0 }
    const r = el.getBoundingClientRect()
    start.x = r.width / 2
    start.y = r.height * 0.66
    posRef.current = start
    targetRef.current = start
    setPos(start)

    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Main movement loop.
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const p = posRef.current
      const t = targetRef.current
      const dx = t.x - p.x
      const dy = t.y - p.y
      const dist = Math.hypot(dx, dy)
      if (dist > 1.5) {
        const step = Math.min(dist, SPEED * dt)
        const nx = p.x + (dx / dist) * step
        const ny = p.y + (dy / dist) * step
        posRef.current = { x: nx, y: ny }
        setPos({ x: nx, y: ny })
        setWalking(true)
        if (Math.abs(dx) > 0.5) setFacing(dx > 0 ? 1 : -1)
      } else if (dist > 0) {
        posRef.current = { x: t.x, y: t.y }
        setPos({ x: t.x, y: t.y })
        setWalking(false)
        // Arrived — fire any queued reaction.
        if (pendingMsg.current) {
          say(pendingMsg.current)
          pendingMsg.current = null
        }
      } else {
        setWalking((w) => (w ? false : w))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const say = useCallback((text: string, ms = 3200) => {
    setBubble(text)
    if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current)
    bubbleTimer.current = window.setTimeout(() => setBubble(null), ms)
  }, [])

  const moveTo = useCallback((x: number, y: number, msg?: string) => {
    // Keep the penguin within the walkable area.
    const clampedX = Math.max(40, Math.min(size.w - 40, x))
    const clampedY = Math.max(size.h * 0.28, Math.min(size.h - 20, y))
    targetRef.current = { x: clampedX, y: clampedY }
    pendingMsg.current = msg ?? null
  }, [size.w, size.h])

  const handleWorldClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = worldRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      moveTo(x, y)
      const id = rippleId.current++
      setRipples((rs) => [...rs, { id, x, y }])
      window.setTimeout(() => {
        setRipples((rs) => rs.filter((rp) => rp.id !== id))
      }, 600)
    },
    [moveTo],
  )

  const handleSpotClick = useCallback(
    (e: React.MouseEvent, spot: WorldSpot) => {
      e.stopPropagation()
      const x = spot.fx * size.w
      const y = spot.fy * size.h + spot.size * 0.4
      const msg = spot.reactions[Math.floor(Math.random() * spot.reactions.length)]
      moveTo(x, y, msg)
    },
    [moveTo, size.w, size.h],
  )

  const doEmote = useCallback(
    (kind: Exclude<Emote, 'none'>) => {
      setEmote(kind)
      setEmoteKey((k) => k + 1)
      say(EMOTE_LINES[kind], 1800)
      if (emoteTimer.current) window.clearTimeout(emoteTimer.current)
      emoteTimer.current = window.setTimeout(
        () => setEmote('none'),
        kind === 'dance' ? 1400 : 800,
      )
    },
    [say],
  )

  const sendChat = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const text = chatText.trim()
      if (!text) return
      say(text.slice(0, 80), 4000)
      setChatText('')
    },
    [chatText, say],
  )

  const toggleFishMode = useCallback(() => {
    setFishMode((on) => {
      const next = !on
      if (next) {
        setScore(0)
        setFishes([])
        say('Fish Frenzy! Tap the fish! 🎣', 2400)
      } else {
        setFishes([])
      }
      return next
    })
  }, [say])

  // Spawn falling fish while Fish Frenzy is active.
  useEffect(() => {
    if (!fishMode) return
    const spawn = () => {
      setFishes((fs) => [
        ...fs,
        {
          id: fishId.current++,
          left: 6 + Math.random() * 88,
          emoji: FISH_EMOJIS[Math.floor(Math.random() * FISH_EMOJIS.length)],
          duration: 4.2 + Math.random() * 2.6,
          rotate: Math.random() * 40 - 20,
        },
      ])
    }
    spawn()
    const iv = window.setInterval(spawn, 850)
    return () => window.clearInterval(iv)
  }, [fishMode])

  const catchFish = useCallback(
    (e: React.MouseEvent, id: number) => {
      e.stopPropagation()
      setFishes((fs) => fs.filter((f) => f.id !== id))
      setScore((s) => s + 1)
      say(CATCH_LINES[Math.floor(Math.random() * CATCH_LINES.length)], 900)
    },
    [say],
  )

  const removeFish = useCallback((id: number) => {
    setFishes((fs) => fs.filter((f) => f.id !== id))
  }, [])

  useEffect(() => {
    return () => {
      if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current)
      if (emoteTimer.current) window.clearTimeout(emoteTimer.current)
    }
  }, [])

  const emoteClass =
    emote === 'jump' ? 'emote-jump' : emote === 'dance' ? 'emote-dance' : ''

  return (
    <div
      className={`flex h-full w-full flex-col transition-colors duration-700 ${
        night
          ? 'bg-gradient-to-b from-[#0b1026] to-[#1b2a5b]'
          : 'bg-gradient-to-b from-[#bfe9ff] to-[#7ec8e3]'
      }`}
    >
      <Header name={name} setName={setName} night={night} setNight={setNight} />

      <div className="relative flex-1 overflow-hidden">
        {/* ===== Game world ===== */}
        <div
          ref={worldRef}
          onClick={handleWorldClick}
          className="relative h-full w-full cursor-pointer select-none"
        >
          {/* Sky gradient */}
          <div
            className={`pointer-events-none absolute inset-0 transition-colors duration-700 ${
              night
                ? 'bg-gradient-to-b from-[#0a0f2c] via-[#1a2350] to-[#33456f]'
                : 'bg-gradient-to-b from-[#a9e4ff] via-[#cbefff] to-[#eafaff]'
            }`}
          />

          {/* Stars (night only) */}
          {night && <Stars />}

          {/* Sun / Moon */}
          {night ? (
            <div className="pointer-events-none absolute right-[8%] top-[6%] h-20 w-20 rounded-full bg-[#f5f3d6] shadow-[0_0_50px_20px_rgba(245,243,214,0.35)]">
              <div className="absolute right-2 top-2 h-14 w-14 rounded-full bg-[#0a0f2c]/85" />
            </div>
          ) : (
            <div className="pointer-events-none absolute right-[8%] top-[6%] h-24 w-24 rounded-full bg-yellow-200/80 blur-[2px] shadow-[0_0_60px_30px_rgba(255,241,150,0.55)]" />
          )}

          {/* Distant mountains */}
          <Mountains />

          {/* Snow ground */}
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[52%] rounded-t-[45%] transition-colors duration-700 ${
              night
                ? 'bg-gradient-to-b from-[#dbe6ff] to-[#aebede]'
                : 'bg-gradient-to-b from-white to-[#eaf6ff]'
            }`}
          />
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[40%] transition-colors duration-700 ${
              night ? 'bg-[#cdd8f0]/70' : 'bg-white/70'
            }`}
          />

          {/* Frozen pond */}
          <div className="pointer-events-none absolute left-[42%] top-[68%] h-[16%] w-[26%] -translate-x-1/2 rounded-[50%] bg-gradient-to-br from-[#cdeeff] to-[#9fd8f5] opacity-80 shadow-inner" />

          {/* Interactive spots */}
          {SPOTS.map((spot) => (
            <button
              key={spot.id}
              onClick={(e) => handleSpotClick(e, spot)}
              title={spot.label}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none leading-none transition-transform hover:scale-110 focus:outline-none ${
                spot.float ? 'float-soft' : ''
              }`}
              style={{
                left: `${spot.fx * 100}%`,
                top: `${spot.fy * 100}%`,
                fontSize: spot.size,
              }}
            >
              <span className="drop-shadow-[0_6px_4px_rgba(0,0,0,0.2)]">{spot.emoji}</span>
              <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/85 px-2 py-0.5 text-[11px] font-bold text-deepsea opacity-0 shadow transition-opacity group-hover:opacity-100">
                {spot.label}
              </span>
            </button>
          ))}

          {/* Click ripples */}
          {ripples.map((r) => (
            <span
              key={r.id}
              className="click-ripple pointer-events-none absolute z-20 h-8 w-8 rounded-full border-4 border-white/90"
              style={{ left: r.x, top: r.y }}
            />
          ))}

          {/* Falling fish (Fish Frenzy) */}
          {fishes.map((f) => (
            <button
              key={f.id}
              onClick={(e) => catchFish(e, f.id)}
              onAnimationEnd={() => removeFish(f.id)}
              className="fish-fall absolute select-none leading-none focus:outline-none active:opacity-70"
              style={{
                left: `${f.left}%`,
                fontSize: 40,
                zIndex: 35,
                animationDuration: `${f.duration}s`,
                transform: `rotate(${f.rotate}deg)`,
              }}
              aria-label="Catch fish"
            >
              <span className="drop-shadow-[0_4px_3px_rgba(0,0,0,0.25)]">{f.emoji}</span>
            </button>
          ))}

          {/* ===== The penguin ===== */}
          <div
            className="pointer-events-none absolute z-30"
            style={{
              left: pos.x,
              top: pos.y,
              transform: 'translate(-50%, -100%)',
            }}
          >
            {/* speech bubble */}
            {bubble && (
              <div
                key={bubble}
                className="bubble-pop absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-pre-wrap"
                style={{ width: 'max-content', maxWidth: 220 }}
              >
                <div className="relative rounded-2xl bg-white px-3.5 py-2 text-center text-sm font-semibold text-slate-700 shadow-lg">
                  {bubble}
                  <span className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-x-8 border-t-8 border-x-transparent border-t-white" />
                </div>
              </div>
            )}

            {/* shadow */}
            <div className="absolute left-1/2 top-full h-3 w-16 -translate-x-1/2 -translate-y-1 rounded-[50%] bg-black/20 blur-[2px]" />

            {/* emote wrapper (jump/dance) */}
            <div key={emoteKey} className={emoteClass}>
              {/* waddle/idle wrapper */}
              <div className={walking ? 'penguin-waddle' : 'penguin-idle'}>
                <Penguin
                  color={color}
                  facing={facing}
                  walking={walking}
                  emote={emote}
                  name={name}
                  hat={hat}
                  costume={costume}
                />
              </div>
            </div>
          </div>

          {/* Falling snow overlay */}
          <Snow />
        </div>

        {/* Score HUD (Fish Frenzy) */}
        {fishMode && (
          <div className="pointer-events-none absolute left-3 top-3 z-40 flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-sm font-extrabold text-deepsea shadow backdrop-blur-sm">
            <span className="text-lg">🐟</span>
            <span>Caught: {score}</span>
          </div>
        )}

        {/* Hint */}
        <div className="pointer-events-none absolute left-1/2 top-3 z-40 -translate-x-1/2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-bold text-deepsea shadow backdrop-blur-sm sm:text-sm">
          {fishMode
            ? '🎣 Tap the falling fish to catch them!'
            : '👆 Click anywhere to waddle • click the objects to explore'}
        </div>
      </div>

      {/* ===== Control dock ===== */}
      <Controls
        colors={COLORS}
        color={color}
        setColor={setColor}
        hats={HATS}
        hat={hat}
        setHat={setHat}
        costumes={COSTUMES}
        costume={costume}
        setCostume={setCostume}
        onEmote={doEmote}
        fishMode={fishMode}
        onToggleFish={toggleFishMode}
        chatText={chatText}
        setChatText={setChatText}
        onSendChat={sendChat}
      />
    </div>
  )
}

/* ---------------- Sub components ---------------- */

function Header({
  name,
  setName,
  night,
  setNight,
}: {
  name: string
  setName: (v: string) => void
  night: boolean
  setNight: (v: boolean) => void
}) {
  return (
    <header className="z-40 flex items-center justify-between gap-3 bg-deepsea/95 px-4 py-2.5 text-white shadow-md">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🐧</span>
        <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
          Penguin&nbsp;Club
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={() => setNight(!night)}
          title={night ? 'Switch to day' : 'Switch to night'}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-lg transition-transform hover:scale-110 hover:bg-white/25 active:scale-95"
        >
          {night ? '🌙' : '☀️'}
        </button>
        <label className="flex items-center gap-2 text-xs font-semibold sm:text-sm">
          <span className="hidden sm:inline">Your name:</span>
          <input
            value={name}
            maxLength={12}
            onChange={(e) => setName(e.target.value)}
            placeholder="Pengu"
            className="w-28 rounded-full border-2 border-white/40 bg-white/15 px-3 py-1 text-white placeholder-white/60 outline-none focus:border-white sm:w-36"
          />
        </label>
      </div>
    </header>
  )
}

function Controls({
  colors,
  color,
  setColor,
  hats,
  hat,
  setHat,
  costumes,
  costume,
  setCostume,
  onEmote,
  fishMode,
  onToggleFish,
  chatText,
  setChatText,
  onSendChat,
}: {
  colors: { name: string; value: string }[]
  color: string
  setColor: (v: string) => void
  hats: { id: Hat; emoji: string; label: string }[]
  hat: Hat
  setHat: (v: Hat) => void
  costumes: { id: Costume; emoji: string; label: string }[]
  costume: Costume
  setCostume: (v: Costume) => void
  onEmote: (kind: 'wave' | 'jump' | 'dance') => void
  fishMode: boolean
  onToggleFish: () => void
  chatText: string
  setChatText: (v: string) => void
  onSendChat: (e: React.FormEvent) => void
}) {
  return (
    <div className="z-40 flex flex-col gap-3 border-t-4 border-white/60 bg-deepsea/95 px-4 py-3 text-white">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        {/* colors */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide opacity-80">Color</span>
          <div className="flex flex-wrap gap-1.5">
            {colors.map((c) => (
              <button
                key={c.value}
                onClick={() => setColor(c.value)}
                title={c.name}
                className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                  color === c.value ? 'border-white ring-2 ring-white/70' : 'border-white/30'
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>
        </div>

        {/* hats */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide opacity-80">Hat</span>
          <div className="flex flex-wrap gap-1.5">
            {hats.map((h) => (
              <button
                key={h.id}
                onClick={() => setHat(h.id)}
                title={h.label}
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-base transition-transform hover:scale-110 ${
                  hat === h.id
                    ? 'border-white bg-white/25 ring-2 ring-white/70'
                    : 'border-white/30 bg-white/10'
                }`}
              >
                {h.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* costumes */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide opacity-80">Costume</span>
          <div className="flex flex-wrap gap-1.5">
            {costumes.map((c) => (
              <button
                key={c.id}
                onClick={() => setCostume(c.id)}
                title={c.label}
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-base transition-transform hover:scale-110 ${
                  costume === c.id
                    ? 'border-white bg-white/25 ring-2 ring-white/70'
                    : 'border-white/30 bg-white/10'
                }`}
              >
                {c.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* emotes */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide opacity-80">Emote</span>
          <div className="flex gap-1.5">
            <EmoteBtn onClick={() => onEmote('wave')} emoji="👋" label="Wave" />
            <EmoteBtn onClick={() => onEmote('jump')} emoji="⬆️" label="Jump" />
            <EmoteBtn onClick={() => onEmote('dance')} emoji="🕺" label="Dance" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* mini-game toggle */}
        <button
          onClick={onToggleFish}
          className={`flex items-center gap-2 self-start rounded-full px-4 py-1.5 text-sm font-extrabold shadow transition-transform hover:scale-105 active:scale-95 ${
            fishMode ? 'bg-red-400 text-white' : 'bg-white text-deepsea'
          }`}
        >
          <span className="text-base">🎣</span>
          {fishMode ? 'Stop Fish Frenzy' : 'Play Fish Frenzy'}
        </button>

        {/* chat */}
        <form onSubmit={onSendChat} className="flex flex-1 items-center gap-2 sm:max-w-xs">
          <input
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            maxLength={80}
            placeholder="Say something…"
            className="w-full rounded-full border-2 border-white/40 bg-white/15 px-4 py-1.5 text-sm text-white placeholder-white/60 outline-none focus:border-white"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-white px-4 py-1.5 text-sm font-extrabold text-deepsea shadow transition-transform hover:scale-105 active:scale-95"
          >
            Say
          </button>
        </form>
      </div>
    </div>
  )
}

function EmoteBtn({
  onClick,
  emoji,
  label,
}: {
  onClick: () => void
  emoji: string
  label: string
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className="flex h-9 items-center gap-1 rounded-full bg-white/15 px-3 text-sm font-bold transition-transform hover:scale-105 hover:bg-white/25 active:scale-95"
    >
      <span className="text-base">{emoji}</span>
      <span className="hidden md:inline">{label}</span>
    </button>
  )
}

function Mountains() {
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 top-[26%] h-[30%] w-full"
      viewBox="0 0 1200 200"
      preserveAspectRatio="none"
    >
      <path d="M0 200 L180 70 L320 200 Z" fill="#dff1fb" />
      <path d="M180 70 L230 108 L150 108 Z" fill="#ffffff" />
      <path d="M260 200 L520 40 L780 200 Z" fill="#cfe9f8" />
      <path d="M520 40 L580 96 L460 96 Z" fill="#ffffff" />
      <path d="M700 200 L980 80 L1200 200 Z" fill="#e3f3fc" />
      <path d="M980 80 L1030 118 L930 118 Z" fill="#ffffff" />
    </svg>
  )
}

function Snow() {
  const flakes = Array.from({ length: 40 })
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {flakes.map((_, i) => {
        const left = (i * 97) % 100
        const size = 4 + ((i * 7) % 8)
        const duration = 7 + ((i * 13) % 9)
        const delay = -((i * 3) % 10)
        const opacity = 0.4 + ((i % 5) * 0.12)
        return (
          <span
            key={i}
            className="snowflake absolute top-0 rounded-full bg-white"
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              opacity,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
            }}
          />
        )
      })}
    </div>
  )
}

function Stars() {
  const stars = Array.from({ length: 46 })
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((_, i) => {
        const left = (i * 61) % 100
        const top = (i * 37) % 55
        const size = 1.5 + ((i * 5) % 3)
        const duration = 2 + ((i * 7) % 4)
        const delay = -((i * 3) % 5)
        return (
          <span
            key={i}
            className="twinkle absolute rounded-full bg-white"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
            }}
          />
        )
      })}
    </div>
  )
}
