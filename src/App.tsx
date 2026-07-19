import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Clock3,
  Flame, Gauge, Guitar, Headphones, Home, Library, Mic2, Minus, Music2,
  Pause, Play, Plus, RotateCcw, Sparkles, Target, Volume2, X,
} from 'lucide-react'
import './App.css'
import { buildDailyPlan, selectWeakestTransition, transitionChordNames } from './core/learning'
import { clampTranspose, transposeChord } from './core/music'
import { applyPracticeCompletion, defaultProgress, localDateKey, type LearnerProgress } from './core/progress'
import { autoCorrelate, frequencyToNote } from './core/pitch'
import { advancePattern, techniqueCourses, type TechniqueKind } from './core/technique'
import { chords, songs, type Chord, type Song } from './data'

type Page = 'home' | 'learn' | 'songs' | 'tools' | 'practice' | 'song'

type Progress = LearnerProgress

function loadProgress(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem('fretforward-progress') ?? '{}')
    return { ...defaultProgress, ...saved, transitionSkills: saved.transitionSkills ?? defaultProgress.transitionSkills }
  }
  catch { return defaultProgress }
}

function ChordDiagram({ chord, compact = false }: { chord: Chord; compact?: boolean }) {
  const strings = ['E', 'A', 'D', 'G', 'B', 'e']
  return (
    <div className={`chord-diagram ${compact ? 'compact' : ''}`} role="img" aria-label={`${chord.name} chord. Frets ${chord.frets.map((f, i) => `${strings[i]} string ${f < 0 ? 'muted' : f === 0 ? 'open' : `fret ${f}`}`).join(', ')}`}>
      <strong>{chord.name}</strong>
      <svg viewBox="0 0 120 132" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((n) => <line key={`s${n}`} x1={20 + n * 16} y1="24" x2={20 + n * 16} y2="114" />)}
        {[0, 1, 2, 3, 4, 5].map((n) => <line key={`f${n}`} x1="20" y1={24 + n * 18} x2="100" y2={24 + n * 18} className={n === 0 ? 'nut' : ''} />)}
        {chord.frets.map((fret, i) => fret > 0 ? (
          <g key={i}><circle cx={20 + i * 16} cy={24 + (fret - .5) * 18} r="7" /><text x={20 + i * 16} y={27 + (fret - .5) * 18}>{chord.fingers[i]}</text></g>
        ) : <text key={i} className="marker" x={20 + i * 16} y="15">{fret === 0 ? '○' : '×'}</text>)}
        {strings.map((string, i) => <text key={string + i} className="string-label" x={20 + i * 16} y="128">{string}</text>)}
      </svg>
    </div>
  )
}

function useMetronome(bpm: number) {
  const [playing, setPlaying] = useState(false)
  const [beat, setBeat] = useState(0)
  const audioRef = useRef<AudioContext | null>(null)
  useEffect(() => {
    if (!playing) return
    let audio: AudioContext | undefined
    try { audio = new AudioContext() } catch { /* visual-only fallback below */ }
    audioRef.current = audio ?? null
    let currentBeat = 0
    if (!audio) {
      const visualTick = () => { setBeat(currentBeat); currentBeat = (currentBeat + 1) % 4 }
      visualTick()
      const visualTimer = window.setInterval(visualTick, 60_000 / bpm)
      return () => window.clearInterval(visualTimer)
    }
    let nextNoteTime = audio.currentTime
    const visualTimers: number[] = []
    const schedule = () => {
      while (nextNoteTime < audio.currentTime + 0.1) {
        const scheduledBeat = currentBeat
        try {
          const oscillator = audio.createOscillator(); const gain = audio.createGain()
          oscillator.frequency.value = scheduledBeat === 0 ? 880 : 660
          gain.gain.setValueAtTime(0.11, nextNoteTime); gain.gain.exponentialRampToValueAtTime(0.001, nextNoteTime + 0.06)
          oscillator.connect(gain).connect(audio.destination); oscillator.start(nextNoteTime); oscillator.stop(nextNoteTime + 0.07)
        } catch { /* visual beat still works */ }
        visualTimers.push(window.setTimeout(() => setBeat(scheduledBeat), Math.max(0, (nextNoteTime - audio.currentTime) * 1000)))
        currentBeat = (currentBeat + 1) % 4
        nextNoteTime += 60 / bpm
      }
    }
    schedule()
    const scheduler = window.setInterval(schedule, 25)
    return () => {
      window.clearInterval(scheduler); visualTimers.forEach(window.clearTimeout)
      if (audio.state !== 'closed') void audio.close().catch(() => {})
      if (audioRef.current === audio) audioRef.current = null
    }
  }, [playing, bpm])
  return { playing, setPlaying, beat }
}

function Metronome({ initialBpm = 72 }: { initialBpm?: number }) {
  const [bpm, setBpm] = useState(initialBpm)
  const { playing, setPlaying, beat } = useMetronome(bpm)
  return (
    <div className="metronome" aria-label="Metronome">
      <div className="beat-dots" aria-label={`Beat ${beat + 1} of 4`}>
        {[0, 1, 2, 3].map((n) => <i key={n} className={playing && beat === n ? 'active' : ''} />)}
      </div>
      <button className="icon-button" aria-pressed={playing} onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause metronome' : 'Start metronome'}>{playing ? <Pause /> : <Play />}</button>
      <button className="mini-button" onClick={() => setBpm(Math.max(40, bpm - 4))} aria-label="Decrease tempo"><Minus /></button>
      <strong>{bpm} <span>BPM</span></strong>
      <button className="mini-button" onClick={() => setBpm(Math.min(180, bpm + 4))} aria-label="Increase tempo"><Plus /></button>
    </div>
  )
}

function Sidebar({ page, navigate }: { page: Page; navigate: (page: Page) => void }) {
  const links: { page: Page; label: string; icon: typeof Home }[] = [
    { page: 'home', label: 'Today', icon: Home }, { page: 'learn', label: 'Learn', icon: BookOpen },
    { page: 'songs', label: 'Songs', icon: Music2 }, { page: 'tools', label: 'Practice tools', icon: Gauge },
  ]
  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => navigate('home')}><span><Guitar /></span>FretForward</button>
      <nav aria-label="Main navigation">
        {links.map(({ page: link, label, icon: Icon }) => <button key={link} className={page === link ? 'active' : ''} onClick={() => navigate(link)}><Icon />{label}</button>)}
      </nav>
      <div className="sidebar-foot">
        <div className="level-ring"><span>1</span></div><div><strong>First chords</strong><small>Level 1 · 20% there</small></div>
      </div>
    </aside>
  )
}

function Header({ title, streak }: { title: string; streak: number }) {
  return <header className="topbar"><div><small>YOUR PATH</small><strong>{title}</strong></div><div className="header-actions"><span className="streak"><Flame />{streak} day streak</span><span className="avatar" aria-label="Learner profile">M</span></div></header>
}

function HomePage({ progress, startPractice, navigate }: { progress: Progress; startPractice: () => void; navigate: (page: Page) => void }) {
  const plan = useMemo(() => buildDailyPlan(10, progress.transitionSkills), [progress.transitionSkills])
  const practicedToday = progress.lastPractice === localDateKey()
  return (
    <div className="page home-page">
      <section className="welcome"><div><span className="eyebrow"><Sparkles /> TODAY'S PRACTICE</span><h1>Good to see you.</h1><p>Ten focused minutes. One step closer to playing your first full song.</p></div><div className="day-score"><strong>{practicedToday ? '3' : '0'}<span>/3</span></strong><small>activities today</small></div></section>
      <section className="practice-hero">
        <div className="hero-copy"><span className="session-label"><Clock3 /> 10 MIN SESSION</span><h2>Build a smoother<br />chord change</h2><p>Warm up, learn one small skill, then use it in a song. No guesswork.</p><button className="primary-button" onClick={startPractice}><Play />Start today’s practice <ArrowRight /></button></div>
        <div className="hero-plan">
          {plan.map((item, index) => <div className="plan-row" key={item.type}><span className="step-number">0{index + 1}</span><div><strong>{item.title}</strong><small>{item.focus}</small></div><b>{item.minutes} min</b></div>)}
        </div>
      </section>
      <div className="section-heading"><div><span className="eyebrow">KEEP MOVING</span><h2>Your learning path</h2></div><button className="text-button" onClick={() => navigate('learn')}>View full path <ArrowRight /></button></div>
      <section className="path-grid">
        <article className="path-card active-card"><div className="path-icon"><Guitar /></div><span>LEVEL 1</span><h3>First chords</h3><p>Make clean sounds and switch between Em, G, C and D.</p><div className="progress" role="progressbar" aria-label="First chords progress" aria-valuemin={0} aria-valuemax={5} aria-valuenow={progress.lessons}><i style={{ width: `${Math.max(20, progress.lessons * 20)}%` }} /></div><small>{progress.lessons} lesson complete{progress.lessons === 1 ? '' : 's'} · 5 total</small></article>
        <article className="path-card"><div className="path-icon gold"><Music2 /></div><span>LEVEL 2</span><h3>Rhythm that feels good</h3><p>Build steady time with useful down-up strumming patterns.</p><div className="locked-label">{progress.lessons >= 5 ? 'READY TO START' : 'UNLOCKS AFTER LEVEL 1'}</div></article>
        <article className="path-card song-tease"><div className="song-art"><span>♪</span></div><div><span>YOUR FIRST SONG</span><h3>Amazing Grace</h3><p>G · C · D</p><button className="round-play" onClick={() => navigate('songs')} aria-label="Open songs"><Play /></button></div></article>
      </section>
      <section className="stats-strip"><div><Target /><span><strong>{progress.sessions}</strong> practices completed</span></div><div><Clock3 /><span><strong>{progress.minutes}</strong> minutes practiced</span></div><div><Flame /><span><strong>{progress.streak}</strong> day current streak</span></div></section>
    </div>
  )
}

function LearnPage({ startPractice, progress }: { startPractice: () => void; progress: Progress }) {
  const lessons = [
    ['01', 'Hold the guitar', 'Posture · Pick grip · Open strings'], ['02', 'Your first chord: Em', 'Finger placement · Clear tone'],
    ['03', 'Move from Em to G', 'Anchors · Slow changes'], ['04', 'Add C and D', 'Four-chord toolkit'], ['05', 'Play your first song', 'Amazing Grace · Complete performance'],
  ]
  return <div className="page"><div className="page-title"><span className="eyebrow">ZERO TO SONGS</span><h1>Your learning path</h1><p>Small skills in the right order. Master each foundation before moving on.</p></div><section className="lesson-list">
    {lessons.map(([number, title, detail], index) => { const ready = index <= progress.lessons + 1; return <article key={number} className={ready ? 'ready' : ''}><span>{number}</span><div><h3>{title}</h3><p>{detail}</p></div><button onClick={ready ? startPractice : undefined} disabled={!ready} aria-label={`${ready ? 'Start' : 'Locked'} ${title}`}>{ready ? <Play /> : <span>LOCKED</span>}</button></article> })}
  </section><section className="chord-library"><div className="section-heading"><div><span className="eyebrow">QUICK REFERENCE</span><h2>Your chord library</h2></div></div><div className="chord-grid">{chords.map((chord) => <article key={chord.name}><ChordDiagram chord={chord} /><p>{chord.tip}</p><span>{chord.difficulty}</span></article>)}</div></section></div>
}

function SongsPage({ openSong }: { openSong: (song: Song) => void }) {
  return <div className="page"><div className="page-title"><span className="eyebrow">PLAY SOMETHING REAL</span><h1>Song library</h1><p>Copyright-safe arrangements chosen to turn your new chords into music.</p></div><div className="song-grid">{songs.map((song) => <article className="song-card" key={song.id}><div className="cover" style={{ background: song.color }}><span>FRET<br />FORWARD</span><b>♪</b></div><div className="song-info"><span>LEVEL {song.level} · {song.bpm} BPM</span><h2>{song.title}</h2><p>{song.subtitle}</p><div className="chip-row">{song.chords.map((chord) => <i key={chord}>{chord}</i>)}</div><button className="secondary-button" onClick={() => openSong(song)} aria-label={`Open ${song.title}`}><Play /> Practice song</button></div></article>)}</div><div className="copyright-note"><Library /><div><strong>Music you can practice with confidence</strong><p>Every included chart is either an original FretForward exercise or based on a public-domain song. Source details appear inside each song.</p></div></div></div>
}

function VoiceTrainer() {
  const [status, setStatus] = useState<'idle' | 'starting' | 'listening' | 'denied'>('idle')
  const [note, setNote] = useState({ name: '—', octave: 0, cents: 0 })
  const stopRef = useRef<() => void>(() => {})
  const startingRef = useRef(false)
  const mountedRef = useRef(true)
  const start = async () => {
    if (startingRef.current) return
    if (status === 'listening') { stopRef.current(); setStatus('idle'); return }
    startingRef.current = true
    setStatus('starting')
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mountedRef.current) { stream.getTracks().forEach((track) => track.stop()); return }
      const context = new AudioContext(); const source = context.createMediaStreamSource(stream); const analyser = context.createAnalyser()
      analyser.fftSize = 4096; source.connect(analyser); const data = new Float32Array(analyser.fftSize); let frame = 0
      const detect = () => { if (!mountedRef.current) return; analyser.getFloatTimeDomainData(data); const frequency = autoCorrelate(data, context.sampleRate); if (frequency > 0) setNote(frequencyToNote(frequency)); frame = requestAnimationFrame(detect) }
      stopRef.current = () => { cancelAnimationFrame(frame); stream?.getTracks().forEach((track) => track.stop()); void context.close().catch(() => {}) }
      detect(); setStatus('listening')
    } catch {
      stream?.getTracks().forEach((track) => track.stop())
      if (mountedRef.current) setStatus('denied')
    } finally { startingRef.current = false }
  }
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; stopRef.current() } }, [])
  return <article className="tool-card voice-card"><div className="tool-head"><span><Mic2 /></span><div><small>SINGING SUPPORT</small><h2>Find your note</h2></div></div><p>Practice your voice alone first. Sing a steady “ah” and see whether you’re sharp, flat or centered.</p><div className="pitch-display"><span className={note.cents < -10 ? 'lit' : ''}>FLAT</span><strong>{note.name}<small>{note.name === '—' ? '' : note.octave}</small></strong><span className={note.cents > 10 ? 'lit' : ''}>SHARP</span><div className="pitch-track"><i style={{ left: `${Math.max(2, Math.min(98, 50 + note.cents / 2))}%` }} /></div><small>{note.name === '—' ? 'Waiting for a clear note' : Math.abs(note.cents) <= 10 ? 'In tune — hold it there' : `${Math.abs(note.cents)} cents ${note.cents < 0 ? 'flat' : 'sharp'}`}</small></div><button className="primary-button" onClick={start} disabled={status === 'starting'} aria-pressed={status === 'listening'}><Mic2 />{status === 'listening' ? 'Stop listening' : status === 'starting' ? 'Requesting microphone…' : 'Start voice tuner'}</button>{status === 'denied' && <p className="error">Microphone access was unavailable. You can still use every guitar lesson without it.</p>}</article>
}

function TechniqueCoach() {
  const [kind, setKind] = useState<TechniqueKind>('strumming')
  const [stepIndex, setStepIndex] = useState(0)
  const [activeMotion, setActiveMotion] = useState(0)
  const [running, setRunning] = useState(false)
  const course = techniqueCourses[kind]
  const step = course.steps[stepIndex]
  const pattern = step.pattern
  const activeCue = pattern?.[activeMotion]
  const spokenCue = activeCue ? `${activeCue.count === '&' ? 'and' : activeCue.count}, ${activeCue.motion === 'rest' ? 'keep moving, miss the strings' : activeCue.motion ? `${activeCue.motion} stroke` : `${activeCue.finger} finger, ${activeCue.string} string`}` : ''
  const chooseKind = (next: TechniqueKind) => { setKind(next); setStepIndex(0); setActiveMotion(0); setRunning(false) }
  const moveStep = (next: number) => { setStepIndex(Math.max(0, Math.min(course.steps.length - 1, next))); setActiveMotion(0); setRunning(false) }
  useEffect(() => {
    if (!running || !pattern?.length) return
    let audio: AudioContext | undefined
    try { audio = new AudioContext() } catch { /* visual guide still works without Web Audio */ }
    let current = 0
    const pulse = () => {
      const motion = pattern[current]
      setActiveMotion(current)
      if (audio && motion.motion !== 'rest') {
        const oscillator = audio.createOscillator(); const gain = audio.createGain(); const now = audio.currentTime
        oscillator.frequency.value = motion.motion === 'up' ? 700 : motion.finger ? 620 : 520
        gain.gain.setValueAtTime(0.0001, now); gain.gain.exponentialRampToValueAtTime(0.1, now + 0.01); gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09)
        oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(now); oscillator.stop(now + 0.1)
      }
      current = advancePattern(current, pattern.length)
    }
    pulse()
    const timer = window.setInterval(pulse, 60_000 / (step.tempo ?? 60) / (pattern.some((motion) => motion.count === '&') ? 2 : 1))
    return () => { window.clearInterval(timer); void audio?.close().catch(() => {}) }
  }, [pattern, running, step.tempo])
  return <section className="technique-coach" aria-labelledby="technique-title">
    <div className="technique-intro"><div><span className="eyebrow">START HERE · RIGHT-HAND SKILLS</span><h2 id="technique-title">Strum and pluck from zero</h2><p>Short, physical lessons show exactly what each hand should do. Begin without chords, then add sound only after the motion feels relaxed.</p></div><span className="technique-time"><Clock3 /> 4 steps each</span></div>
    <div className="technique-tabs" aria-label="Technique course">
      {(['strumming', 'plucking'] as TechniqueKind[]).map((value) => <button key={value} aria-pressed={kind === value} className={kind === value ? 'active' : ''} onClick={() => chooseKind(value)}>{value === 'strumming' ? '↘' : 'P i m a'} {techniqueCourses[value].label}</button>)}
    </div>
    <div className="technique-workspace">
      <aside className="technique-steps" aria-label={`${course.title} steps`}>{course.steps.map((item, index) => <button key={item.id} className={index === stepIndex ? 'active' : index < stepIndex ? 'done' : ''} onClick={() => moveStep(index)}><span>{index < stepIndex ? <Check /> : index + 1}</span><div><small>STEP {index + 1}</small><strong>{item.title}</strong></div></button>)}</aside>
      <article className="technique-lesson"><span className="eyebrow">{course.label.toUpperCase()} · STEP {stepIndex + 1} OF {course.steps.length}</span><h3>{course.title}</h3><h4>{step.title}</h4><p>{step.body}</p>
        {pattern ? <div className="pattern-trainer"><div className="pattern-head"><div><strong>Slow-motion drill</strong><small>{step.tempo} BPM · loop until relaxed</small></div><button className="secondary-button" aria-pressed={running} onClick={() => setRunning(!running)}>{running ? <Pause /> : <Play />}{running ? 'Pause guide' : 'Start guided loop'}</button></div><div className="motion-row" aria-label="Technique pattern">{pattern.map((motion, index) => <div key={`${motion.count}-${index}`} className={index === activeMotion ? 'active' : motion.motion === 'rest' ? 'rest' : ''}><small>{motion.count}</small><strong>{motion.motion === 'down' ? '↓' : motion.motion === 'up' ? '↑' : motion.motion === 'rest' ? '·' : motion.finger}</strong><span>{motion.string ? `${motion.string} string` : motion.motion === 'rest' ? 'miss' : motion.motion}</span></div>)}</div><span className="sr-only" aria-live="polite">{running ? spokenCue : ''}</span></div> : <div className="setup-visual" aria-label="Technique setup"><div className="pick-shape">PICK</div><div className="string-lines">{['E', 'A', 'D', 'G', 'B', 'e'].map((string) => <i key={string}><span>{string}</span></i>)}</div></div>}
        <div className="technique-cue"><Sparkles /><p><strong>Coach check:</strong> {step.cue}</p></div><footer><button className="secondary-button" disabled={stepIndex === 0} onClick={() => moveStep(stepIndex - 1)}>Previous</button><button className="primary-button" disabled={stepIndex === course.steps.length - 1} onClick={() => moveStep(stepIndex + 1)}>I practiced this · next <ChevronRight /></button></footer>
      </article>
    </div>
  </section>
}

function ToolsPage() {
  return <div className="page"><div className="page-title"><span className="eyebrow">PRACTICE WITH PURPOSE</span><h1>Practice tools</h1><p>Learn the motion first, then use simple feedback for rhythm and singing. Audio stays on your device.</p></div><TechniqueCoach /><div className="tools-grid"><article className="tool-card"><div className="tool-head"><span><Volume2 /></span><div><small>RHYTHM</small><h2>Steady beat</h2></div></div><p>Set a comfortable speed. Tap your foot first, then add one down-strum per click.</p><div className="big-metronome"><Metronome initialBpm={72} /></div><div className="tip"><strong>Coach tip</strong><p>Clean and slow beats rushed and messy. Increase by only 4 BPM after three clean tries.</p></div></article><VoiceTrainer /></div></div>
}

function PracticePage({ finish, exit, skills }: { finish: (result: 'hard' | 'good') => void; exit: () => void; skills: Progress['transitionSkills'] }) {
  const [step, setStep] = useState(0)
  const items = buildDailyPlan(10, skills)
  const active = items[step]
  const [fromName, toName] = transitionChordNames(selectWeakestTransition(skills)?.id)
  const fromChord = chords.find((chord) => chord.name === fromName) ?? chords[0]
  const toChord = chords.find((chord) => chord.name === toName) ?? chords[1]
  const downstrokes = techniqueCourses.strumming.steps.find((lesson) => lesson.id === 'muted-downstrokes')?.pattern ?? []
  return <div className="focus-shell"><header><button className="icon-button" onClick={exit} aria-label="Exit practice"><X /></button><div className="focus-progress"><span>Today’s practice</span><div>{items.map((_, index) => <i key={index} className={index <= step ? 'done' : ''} />)}</div></div><span>{step + 1} / {items.length}</span></header><main className="focus-main"><span className="eyebrow">{active.type.toUpperCase()} · {active.minutes} MIN</span><h1>{active.title}</h1><p>{active.focus}</p>{step === 0 && <div className="transition-stage"><ChordDiagram chord={fromChord} /><ArrowRight /><ChordDiagram chord={toChord} /></div>}{step === 1 && <div className="strum-stage">{downstrokes.map((motion, index) => <div key={`${motion.count}-${index}`}><ArrowLeft /><span>{motion.motion?.toUpperCase()}</span></div>)}</div>}{step === 2 && <div className="lyric-preview"><span className="inline-chord">G</span><strong>Amazing grace, how sweet the sound</strong><small>One relaxed down-strum on each beat</small></div>}<Metronome key={step} initialBpm={step === 2 ? 72 : 60} /><div className="coach-box"><Sparkles /><p><strong>{step === 0 ? 'Move slowly.' : step === 1 ? 'Keep your hand moving.' : 'Hum before you sing.'}</strong> {step === 0 ? `Shape ${toName} in the air, then land all fingers together.` : step === 1 ? 'Count out loud: one, two, three, four.' : 'Play the chord pattern once, hum once, then combine voice and guitar.'}</p></div></main><footer><button className="secondary-button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</button>{step === items.length - 1 ? <div className="rating-actions"><button className="secondary-button" onClick={() => finish('hard')}>Needs more work</button><button className="primary-button" onClick={() => finish('good')}><Check />Felt clean — complete</button></div> : <button className="primary-button" onClick={() => setStep(step + 1)}>Next <ChevronRight /></button>}</footer></div>
}

function SongView({ song, back }: { song: Song; back: () => void }) {
  const [transpose, setTranspose] = useState(0)
  const [singMode, setSingMode] = useState(false)
  return <div className="song-view"><header className="song-view-header"><button className="back-button" onClick={back}><ArrowLeft /> Songs</button><div><small>NOW PRACTICING</small><strong>{song.title}</strong></div><button className={`sing-toggle ${singMode ? 'active' : ''}`} aria-pressed={singMode} onClick={() => setSingMode(!singMode)}><Mic2 /> Sing mode {singMode ? 'on' : 'off'}</button></header><main><aside className="song-sidebar"><div className="cover large" style={{ background: song.color }}><span>FRET<br />FORWARD</span><b>♪</b></div><h1>{song.title}</h1><p>{song.subtitle}</p><small>{song.source}</small><div className="song-control"><span>Transpose</span><div><button onClick={() => setTranspose(clampTranspose(transpose - 1))} disabled={transpose === -11} aria-label="Transpose down"><Minus /></button><strong>{transpose > 0 ? `+${transpose}` : transpose}</strong><button onClick={() => setTranspose(clampTranspose(transpose + 1))} disabled={transpose === 11} aria-label="Transpose up"><Plus /></button></div></div><button className="text-button" onClick={() => setTranspose(0)}><RotateCcw /> Reset key</button><div className="mini-chords">{song.chords.map((name) => { const transposed = transposeChord(name, transpose); const found = chords.find((chord) => chord.name === transposed); return found ? <ChordDiagram compact chord={found} key={name} /> : <div className="chord-token" key={name}>{transposed}</div> })}</div></aside><section className="chart"><div className="chart-top"><div><span className="eyebrow">CHORD & LYRIC CHART</span><h2>{singMode ? 'Sing gently. Let the words ride the beat.' : 'Play one down-strum at each chord.'}</h2></div><Metronome initialBpm={song.bpm} /></div><div className="chart-lines">{song.lines.map((line, index) => <div className="chart-line" key={index}><div className="chord-line">{line.chords.map((chord, chordIndex) => <span key={chordIndex}>{transposeChord(chord, transpose)}</span>)}</div><div className="lyric-line">{line.lyric}</div></div>)}</div>{singMode && <div className="song-voice"><VoiceTrainer /></div>}<div className="singing-guide"><Headphones /><div><strong>Three-pass method</strong><p>1. Play the chords. &nbsp; 2. Hum the melody. &nbsp; 3. Combine guitar and voice at 70% speed.</p></div></div></section></main></div>
}

function App() {
  const [page, setPage] = useState<Page>('home')
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const [activeSong, setActiveSong] = useState<Song>(songs[0])
  useEffect(() => {
    try { localStorage.setItem('fretforward-progress', JSON.stringify(progress)) }
    catch { /* continue without persistence when storage is restricted */ }
  }, [progress])
  const navigate = (next: Page) => { setPage(next); try { window.scrollTo(0, 0) } catch { /* test and embedded environments */ } }
  const finishPractice = (result: 'hard' | 'good') => {
    const today = localDateKey()
    setProgress((current) => applyPracticeCompletion(current, result, today))
    navigate('home')
  }
  if (page === 'practice') return <PracticePage finish={finishPractice} exit={() => navigate('home')} skills={progress.transitionSkills} />
  if (page === 'song') return <SongView song={activeSong} back={() => navigate('songs')} />
  const title = page === 'home' ? 'First chords' : page === 'learn' ? 'Learning path' : page === 'songs' ? 'Song library' : 'Practice tools'
  return <div className="app-shell"><a className="skip-link" href="#main-content">Skip to main content</a><Sidebar page={page} navigate={navigate} /><main className="main-shell" id="main-content"><Header title={title} streak={progress.streak} />{page === 'home' && <HomePage progress={progress} startPractice={() => navigate('practice')} navigate={navigate} />}{page === 'learn' && <LearnPage startPractice={() => navigate('practice')} progress={progress} />}{page === 'songs' && <SongsPage openSong={(song) => { setActiveSong(song); navigate('song') }} />}{page === 'tools' && <ToolsPage />}</main><nav className="mobile-nav" aria-label="Mobile navigation">{[['home', Home, 'Today'], ['learn', BookOpen, 'Learn'], ['songs', Music2, 'Songs'], ['tools', Gauge, 'Tools']].map(([route, Icon, label]) => { const NavIcon = Icon as typeof Home; return <button key={String(route)} className={page === route ? 'active' : ''} onClick={() => navigate(route as Page)}><NavIcon /><span>{String(label)}</span></button> })}</nav></div>
}

export default App
