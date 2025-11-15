import React, { useEffect, useRef, useState } from "react"

type Difficulty = "Easy" | "Normal" | "Hard"

function App() {
  const arenaRef = useRef<HTMLDivElement | null>(null)
  const spawnTimeout = useRef<number | null>(null)
  const targetVisibleRef = useRef(false)

  const [running, setRunning] = useState(false)
  const [targetVisible, setTargetVisible] = useState(false)
  const [targetStyle, setTargetStyle] = useState<React.CSSProperties>({})
  const [lastSpawnTime, setLastSpawnTime] = useState<number | null>(null)

  const [reactionTimes, setReactionTimes] = useState<number[]>([])
  const [hits, setHits] = useState(0)
  const [rounds, setRounds] = useState(0)
  const [message, setMessage] = useState("Press START to summon the targets")
  const [difficulty, setDifficulty] = useState<Difficulty>("Normal")

  const config = {
    Easy: { minDelay: 400, maxDelay: 1200, size: 80 },
    Normal: { minDelay: 300, maxDelay: 900, size: 60 },
    Hard: { minDelay: 200, maxDelay: 600, size: 44 },
  }

  const rand = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min

  const scheduleSpawn = () => {
    targetVisibleRef.current = false
    setTargetVisible(false)
    const { minDelay, maxDelay } = config[difficulty]
    const delay = rand(minDelay, maxDelay)

    spawnTimeout.current = window.setTimeout(() => {
      showTarget()
    }, delay)
  }

  const showTarget = () => {
    const arena = arenaRef.current
    if (!arena) return

    const { size } = config[difficulty]
    const rect = arena.getBoundingClientRect()

    const maxX = Math.max(8, rect.width - size - 8)
    const maxY = Math.max(8, rect.height - size - 8)

    const x = rand(8, Math.floor(maxX))
    const y = rand(8, Math.floor(maxY))

    setTargetStyle({
      position: "absolute",
      left: x,
      top: y,
      width: size,
      height: size,
      borderRadius: "9999px",
      cursor: "pointer",
      transform: "scale(1)",
      transition: "transform 120ms ease-out",
      boxShadow:
        "0 0 18px rgba(255,20,147,0.35), 0 0 36px rgba(0,255,255,0.12) inset",
    })

    targetVisibleRef.current = true
    setTargetVisible(true)
    setLastSpawnTime(Date.now())
    setMessage("Tap the target - be quick.")

    const missTimeout = window.setTimeout(() => {
      if (targetVisibleRef.current) {
        setRounds((r) => r + 1)
        targetVisibleRef.current = false
        setTargetVisible(false)
        setMessage("Missed - next target incoming")
        scheduleSpawn()
      }

      clearTimeout(missTimeout)
    }, 2500)
  }

  const handleHit = (e?: React.MouseEvent | React.TouchEvent) => {
    if (!running || !targetVisible || !lastSpawnTime) return
    const now = Date.now()
    const reaction = now - lastSpawnTime
    setReactionTimes((arr) => [...arr, reaction])
    setHits((h) => h + 1)
    setRounds((r) => r + 1)
    targetVisibleRef.current = false
    setTargetVisible(false)
    setMessage(`Nice ${reaction} ms`)

    scheduleSpawn()
  }

  const start = () => {
    setReactionTimes([])
    setHits(0)
    setRounds(0)
    setRunning(true)
    setMessage("Get Ready...")

    setTimeout(() => {
      scheduleSpawn()
    }, 700)
  }

  const stop = () => {
    setRunning(false)
    targetVisibleRef.current = false
    setTargetVisible(false)
    if (spawnTimeout.current) {
      clearTimeout(spawnTimeout.current)
      spawnTimeout.current = null
    }
    setMessage("Paused. Press START to play again")
  }

  const reset = () => {
    stop()
    setReactionTimes([])
    setHits(0)
    setRounds(0)
    setMessage("Reset. Press START to summon targets.")
  }

  useEffect(() => {
    const handler = (ev: KeyboardEvent) => {
      if (ev.key === "Enter") {
        if (targetVisible) handleHit()
        else if (!running) start()
      }
    }

    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [running, targetVisible, lastSpawnTime])

  const best = reactionTimes.length ? Math.min(...reactionTimes) : 0
  const avg = reactionTimes.length
    ? Math.round(
        reactionTimes.reduce((s, v) => s + v, 0) / reactionTimes.length
      )
    : 0

  useEffect(() => {
    return () => {
      if (spawnTimeout.current) {
        clearTimeout(spawnTimeout.current)
      }
    }
  }, [])

  const NeonBg = () => (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="g1" x1="0" x2="1">
          <stop offset="0%" stopColor="#07f" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ff00b7" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g1)" />
    </svg>
  )

  return (
    <div className="min-h-screen bg-linear-to-b from-[#04030a] to-[#060217] text-white flex items-center justify-center p-6">
      <div className="relative w-full max-w-4xl grid md:grid-cols-2 gap-6">
        {/* LEFT: Game area */}
        <div className="col-span-1 bg-black/60 backdrop-blur-sm border border-[#1f1030] rounded-2xl shadow-2xl overflow-hidden relative">
          <NeonBg />
          <div className="p-5 border-b border-dashed border-[#1b0920]">
            <h1 className="text-2xl font-extrabold tracking-tight">
              CYBERPUNK AIM TRAINER
            </h1>
            <p className="text-sm text-gray-300/80 mt-1">
              Click / Tap targets as they appear. Train your reflexes. Theme:
              cyberpunk neon.
            </p>
          </div>

          <div className="p-4 flex gap-3 items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => (running ? stop() : start())}
                className={`px-4 py-2 rounded-md font-semibold ${
                  running ? "bg-rose-500 text-black" : "bg-cyan-400 text-black"
                } shadow-lg transition`}
              >
                {running ? "Pause" : "Start"}
              </button>
              <button
                onClick={reset}
                className="px-3 py-2 rounded-md bg-gray-700/40 text-gray-200 hover:bg-gray-700 transition"
              >
                Reset
              </button>
              <div className="ml-2 text-xs text-gray-300">Difficulty:</div>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="ml-1 px-2 py-1 bg-transparent border border-[#2a1530] rounded text-sm"
              >
                <option>Easy</option>
                <option>Normal</option>
                <option>Hard</option>
              </select>
            </div>

            <div className="text-right">
              <div className="text-xs text-gray-400">Rounds</div>
              <div className="text-lg font-bold">{rounds}</div>
            </div>
          </div>

          {/* Arena */}
          <div
            ref={arenaRef}
            className="relative m-6 bg-linear-to-b from-[#030013] to-[#02000a] border border-[#0f0810] rounded-lg overflow-hidden shadow-inner"
            style={{ minHeight: 360 }}
            aria-label="Aim trainer arena"
            role="region"
          >
            {/* subtle grid */}
            <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,#0002_0px,#0002_6px)] opacity-10"></div>

            {/* target */}
            {targetVisible && (
              <button
                onClick={handleHit}
                onTouchStart={handleHit}
                style={targetStyle}
                className="flex items-center justify-center select-none"
                aria-label="Target"
              >
                <span
                  className="w-full h-full rounded-full animate-pulse"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 30%, rgba(255,20,147,0.95), rgba(0,255,255,0.12) 40%, rgba(0,0,0,0.12) 70%)",
                    border: "2px solid rgba(255,255,255,0.06)",
                    boxShadow:
                      "0 0 12px rgba(255,20,147,0.45), 0 0 24px rgba(0,255,255,0.18)",
                  }}
                />
              </button>
            )}

            {/* center message */}
            {!targetVisible && !running && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <div className="text-lg font-bold text-transparent bg-clip-text bg-linear-to-r from-cyan-300 to-pink-400">
                    {message}
                  </div>
                  <div className="mt-3 text-sm text-gray-400">
                    Press START or Enter
                  </div>
                </div>
              </div>
            )}

            {/* message when running but waiting */}
            {!targetVisible && running && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <div className="text-lg font-mono text-cyan-200">
                    {message}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Stats & history */}
        <div className="col-span-1 bg-black/60 backdrop-blur-sm border border-[#1f1030] rounded-2xl p-5 shadow-2xl">
          <h2 className="text-lg font-bold text-cyan-200">Performance</h2>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 bg-[#051223] rounded-lg border border-[#162433]">
              <div className="text-xs text-gray-400">Hits</div>
              <div className="text-2xl font-extrabold">{hits}</div>
            </div>
            <div className="p-3 bg-[#05021b] rounded-lg border border-[#2a1030]">
              <div className="text-xs text-gray-400">Rounds</div>
              <div className="text-2xl font-extrabold">{rounds}</div>
            </div>

            <div className="p-3 bg-[#06121e] rounded-lg border border-[#10313a]">
              <div className="text-xs text-gray-400">Best (ms)</div>
              <div className="text-2xl font-extrabold text-green-300">
                {best || "-"}
              </div>
            </div>
            <div className="p-3 bg-[#08021a] rounded-lg border border-[#2a1333]">
              <div className="text-xs text-gray-400">Average (ms)</div>
              <div className="text-2xl font-extrabold text-pink-300">
                {avg || "-"}
              </div>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="text-sm text-gray-300 font-semibold">
              Recent Reactions
            </h3>
            <div className="mt-2 max-h-40 overflow-auto space-y-2">
              {reactionTimes.length === 0 ? (
                <div className="text-sm text-gray-500">No reactions yet.</div>
              ) : (
                reactionTimes
                  .slice()
                  .reverse()
                  .slice(0, 8)
                  .map((t, i) => (
                    <div
                      key={i}
                      className="p-2 bg-[#03121a] border border-[#0f2630] rounded flex justify-between text-sm"
                    >
                      <div>#{reactionTimes.length - i}</div>
                      <div className="font-mono">{t} ms</div>
                    </div>
                  ))
              )}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm text-gray-300 font-semibold">
              Tips to improve
            </h3>
            <ul className="mt-2 text-sm text-gray-400 list-disc ml-5 space-y-1">
              <li>
                Focus on the target center and tap/click as soon as it appears.
              </li>
              <li>Use a mouse for better precision on desktop.</li>
              <li>
                Adjust difficulty — Hard reduces size and increases speed.
              </li>
            </ul>
          </div>

          <div className="mt-6">
            <h3 className="text-sm text-gray-300 font-semibold">
              Export / Share
            </h3>
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => {
                  const payload = {
                    hits,
                    rounds,
                    best,
                    avg,
                    reactions: reactionTimes,
                    difficulty,
                    date: new Date().toISOString(),
                  }
                  navigator.clipboard?.writeText(
                    JSON.stringify(payload, null, 2)
                  )
                  setMessage("Stats copied to clipboard!")
                  setTimeout(() => setMessage(""), 1600)
                }}
                className="px-3 py-2 rounded bg-linear-to-r from-pink-500 to-cyan-400 text-black font-semibold"
              >
                Copy JSON
              </button>

              <button
                onClick={() => {
                  const url = new URL(window.location.href)
                  url.searchParams.set("hits", String(hits))
                  url.searchParams.set("avg", String(avg))
                  url.searchParams.set("best", String(best))
                  navigator.clipboard?.writeText(url.toString())
                  setMessage("Share link copied!")
                  setTimeout(() => setMessage(""), 1400)
                }}
                className="px-3 py-2 rounded border border-[#2a1333] hover:bg-white/5"
              >
                Copy Share Link
              </button>
            </div>
          </div>

          <div className="mt-6 text-xs text-gray-500">
            Built with ❤️ — cyber neon theme. Press{" "}
            <span className="font-mono">Enter</span> to shoot.
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
