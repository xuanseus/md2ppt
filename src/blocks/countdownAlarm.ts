// A short pair of double rings. Both tones strike together, like a small
// alarm bell. No downloads or media element are needed in the offline player.
const strikes = [0, .19, .68, .87]
const partials = [[1040, .17, .38], [2200, .043, .16]] as const

export function createCountdownAlarm() {
  let output: AudioContext | undefined

  function silence() {
    const context = output
    output = undefined
    if (context && context.state !== 'closed') void context.close().catch(() => {})
  }

  function arm() {
    silence()
    // Start the context during the user's click. Waiting until the timeout
    // to request audio can leave it suspended under autoplay restrictions.
    if (!window.AudioContext) return
    try {
      const context = new window.AudioContext()
      output = context
      if (context.state !== 'running') {
        void context.resume().catch(() => { if (output === context) silence() })
      }
    } catch { silence() }
  }

  function ring() {
    const context = output
    if (!context || context.state === 'closed') return
    try {
      const start = context.currentTime + .015
      const duration = strikes[strikes.length - 1] + .42
      for (const [frequency, volume, decay] of partials) {
        const tone = context.createOscillator()
        const envelope = context.createGain()
        tone.frequency.value = frequency
        tone.connect(envelope)
        envelope.connect(context.destination)
        for (const [i, offset] of strikes.entries()) {
          const at = start + offset
          const next = strikes[i + 1] ?? duration
          envelope.gain.setValueAtTime(0, at)
          envelope.gain.linearRampToValueAtTime(volume, at + .006)
          envelope.gain.exponentialRampToValueAtTime(.0001, at + Math.min(decay, next - offset - .01))
        }
        tone.onended = () => { if (output === context) silence() }
        tone.start(start)
        tone.stop(start + duration)
      }
    } catch { silence() }
  }

  return { arm, ring, silence }
}
