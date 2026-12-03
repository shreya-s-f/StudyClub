import { createContext, useContext, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { db } from '../services/db'

const PomodoroContext = createContext(null)

// Web Audio API synthesized sound generator for alerts & ambient noise
function playTimerChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(523.25, ctx.currentTime) // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.3) // E5
    osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.6) // G5
    gain.gain.setValueAtTime(0.15, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 1.2)
  } catch (err) {}
}

export function PomodoroProvider({ children }) {
  const [mode, setMode] = useState('work') // 'work' | 'shortBreak' | 'longBreak'
  const [durationMinutes, setDurationMinutes] = useState(25)
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [activeTask, setActiveTask] = useState(null)
  const [soundTrack, setSoundTrack] = useState('none') // 'none' | 'rain' | 'lofi' | 'coffee'
  const [completedSessionsCount, setCompletedSessionsCount] = useState(0)

  const timerRef = useRef(null)
  const audioRef = useRef({ ctx: null, cleanup: null })

  const stopAmbientAudio = () => {
    try {
      if (audioRef.current.cleanup) {
        audioRef.current.cleanup()
        audioRef.current.cleanup = null
      }
      if (audioRef.current.ctx && audioRef.current.ctx.state !== 'closed') {
        audioRef.current.ctx.close().catch(() => {})
        audioRef.current.ctx = null
      }
    } catch {}
  }

  const startAmbientAudio = (track) => {
    stopAmbientAudio()
    if (!track || track === 'none') return

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {})
      }

      const master = ctx.createGain()
      master.gain.setValueAtTime(0.001, ctx.currentTime)
      master.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.6)
      master.connect(ctx.destination)

      const timers = []
      const nodes = [master]

      // Helper: create looping noise buffer
      const createNoiseSource = (type = 'pink') => {
        const bufferSize = ctx.sampleRate * 3
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        let b0 = 0, b1 = 0, b2 = 0, lastOut = 0
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          if (type === 'brown') {
            lastOut = (lastOut + 0.02 * white) / 1.02
            data[i] = lastOut * 3.2
          } else {
            b0 = 0.99765 * b0 + white * 0.099046
            b1 = 0.96300 * b1 + white * 0.2965164
            b2 = 0.57000 * b2 + white * 1.0526913
            data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08
          }
        }
        const src = ctx.createBufferSource()
        src.buffer = buffer
        src.loop = true
        nodes.push(src)
        return src
      }

      if (track === 'rain') {
        const src = createNoiseSource('pink')
        const lowpass = ctx.createBiquadFilter()
        lowpass.type = 'lowpass'
        lowpass.frequency.value = 1100
        const lfo = ctx.createOscillator()
        const lfoGain = ctx.createGain()
        lfo.frequency.value = 0.14
        lfoGain.gain.value = 260
        lfo.connect(lfoGain)
        lfoGain.connect(lowpass.frequency)
        src.connect(lowpass)
        lowpass.connect(master)
        src.start()
        lfo.start()
        nodes.push(lowpass, lfo, lfoGain)
      } else if (track === 'lofi') {
        const chords = [
          [261.63, 329.63, 392.00, 493.88], // Cmaj7
          [220.00, 261.63, 329.63, 392.00], // Am7
          [174.61, 220.00, 261.63, 329.63], // Fmaj7
          [196.00, 246.94, 293.66, 329.63]  // G6
        ]
        let step = 0
        const playChord = () => {
          const chord = chords[step % chords.length]
          step += 1
          const now = ctx.currentTime
          chord.forEach((freq) => {
            const osc = ctx.createOscillator()
            const g = ctx.createGain()
            const filter = ctx.createBiquadFilter()
            osc.type = 'triangle'
            osc.frequency.setValueAtTime(freq, now)
            filter.type = 'lowpass'
            filter.frequency.value = 750
            g.gain.setValueAtTime(0.001, now)
            g.gain.linearRampToValueAtTime(0.06, now + 0.35)
            g.gain.exponentialRampToValueAtTime(0.001, now + 2.7)
            osc.connect(filter)
            filter.connect(g)
            g.connect(master)
            osc.start(now)
            osc.stop(now + 2.8)
          })
        }
        playChord()
        timers.push(setInterval(playChord, 2800))
      } else if (track === 'coffee') {
        const src = createNoiseSource('brown')
        const bandpass = ctx.createBiquadFilter()
        bandpass.type = 'bandpass'
        bandpass.frequency.value = 420
        bandpass.Q.value = 0.7
        const murmurGain = ctx.createGain()
        murmurGain.gain.value = 0.85
        src.connect(bandpass)
        bandpass.connect(murmurGain)
        murmurGain.connect(master)
        src.start()
        nodes.push(bandpass, murmurGain)

        const playCupClink = () => {
          const now = ctx.currentTime
          const osc = ctx.createOscillator()
          const g = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(1180 + Math.random() * 240, now)
          g.gain.setValueAtTime(0.001, now)
          g.gain.linearRampToValueAtTime(0.03, now + 0.02)
          g.gain.exponentialRampToValueAtTime(0.0005, now + 0.35)
          osc.connect(g)
          g.connect(master)
          osc.start(now)
          osc.stop(now + 0.4)
        }
        timers.push(setInterval(playCupClink, 4500))
      }

      audioRef.current = {
        ctx,
        cleanup: () => {
          timers.forEach(clearInterval)
          nodes.forEach((n) => {
            try { if (typeof n.stop === 'function') n.stop() } catch {}
            try { if (typeof n.disconnect === 'function') n.disconnect() } catch {}
          })
        }
      }
    } catch {}
  }

  useEffect(() => {
    startAmbientAudio(soundTrack)
    return () => stopAmbientAudio()
  }, [soundTrack])

  // Sync initial duration when mode changes
  const switchMode = (newMode) => {
    setIsRunning(false)
    setMode(newMode)
    let minutes = 25
    if (newMode === 'shortBreak') minutes = 5
    if (newMode === 'longBreak') minutes = 15
    setDurationMinutes(minutes)
    setTimeLeftSeconds(minutes * 60)
  }

  const startFocusSession = () => {
    setMode('work')
    setDurationMinutes(25)
    setTimeLeftSeconds(25 * 60)
    setIsRunning(true)
    toast.success('25m Focus session started!')
  }

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeftSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current)
            setIsRunning(false)
            playTimerChime()

            if (mode === 'work') {
              setCompletedSessionsCount(c => c + 1)
              Promise.resolve(db.recordPomodoroSession(durationMinutes)).then(() => {
                window.dispatchEvent(new CustomEvent('studyclub:study-updated'))
              }).catch(() => {})
              toast.success(`🎉 Focus session completed! Time for a break. (+${durationMinutes} mins)`)
              switchMode('shortBreak')
            } else {
              toast.success('Break finished! Ready to focus again?')
              switchMode('work')
            }
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }

    return () => clearInterval(timerRef.current)
  }, [isRunning, mode, durationMinutes])

  const toggleTimer = () => setIsRunning(prev => !prev)

  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeftSeconds(durationMinutes * 60)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <PomodoroContext.Provider value={{
      mode,
      switchMode,
      startFocusSession,
      durationMinutes,
      timeLeftSeconds,
      formattedTime: formatTime(timeLeftSeconds),
      isRunning,
      toggleTimer,
      resetTimer,
      activeTask,
      setActiveTask,
      soundTrack,
      setSoundTrack,
      completedSessionsCount
    }}>
      {children}
    </PomodoroContext.Provider>
  )
}

export function usePomodoro() {
  const context = useContext(PomodoroContext)
  if (!context) {
    throw new Error('usePomodoro must be used within PomodoroProvider')
  }
  return context
}
