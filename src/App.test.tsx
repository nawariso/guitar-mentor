import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

describe('FretForward learning experience', () => {
  beforeEach(() => localStorage.clear())

  it('starts on a useful dashboard with a daily practice action', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /good to see you/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /start.*practice/i })).toBeInTheDocument()
    expect(screen.getByText(/10 min session/i)).toBeInTheDocument()
  })

  it('opens song practice and supports transposing the chord chart', () => {
    render(<App />)
    fireEvent.click(screen.getAllByRole('button', { name: /^songs$/i })[0])
    fireEvent.click(screen.getByRole('button', { name: /open amazing grace/i }))
    expect(screen.getByRole('heading', { name: 'Amazing Grace' })).toBeInTheDocument()
    expect(screen.getAllByText('G').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: /transpose up/i }))
    expect(screen.getAllByText('A♭').length).toBeGreaterThan(0)
  })

  it('persists completed practice progress', () => {
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /start.*practice/i }))
    fireEvent.click(screen.getByRole('button', { name: /^next/i }))
    fireEvent.click(screen.getByRole('button', { name: /^next/i }))
    fireEvent.click(screen.getByRole('button', { name: /felt clean/i }))
    unmount()
    render(<App />)
    expect(screen.getByText(/1 lesson complete/i)).toBeInTheDocument()
    expect(document.querySelector('.day-score strong')).toHaveTextContent('3/3')
    fireEvent.click(screen.getAllByRole('button', { name: /^learn$/i })[0])
    expect(screen.getByRole('button', { name: /start move from em to g/i })).toBeEnabled()
  })

  it('teaches strumming and fingerpicking with guided beginner drills', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /practice tools/i }))
    expect(screen.getByRole('heading', { name: /strumming basics/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /hold the pick/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /fingerpicking/i }))
    expect(screen.getByRole('heading', { name: /fingerpicking basics/i })).toBeInTheDocument()
    expect(screen.getByText(/p = thumb/i)).toBeInTheDocument()
  })

  it('keeps rhythm tools usable when Web Audio is unavailable', () => {
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /practice tools/i }))
    fireEvent.click(screen.getByRole('button', { name: /start metronome/i }))
    expect(screen.getByRole('button', { name: /pause metronome/i })).toBePressed()
    fireEvent.click(screen.getByRole('button', { name: /touch the strings safely/i }))
    fireEvent.click(screen.getByRole('button', { name: /start guided loop/i }))
    expect(screen.getByRole('button', { name: /pause guide/i })).toBePressed()
    unmount()
  })

  it('stops a microphone stream granted after the trainer unmounts', async () => {
    const stop = vi.fn()
    const stream = { getTracks: () => [{ stop }] } as unknown as MediaStream
    let grantPermission: (value: MediaStream) => void = () => {}
    const pendingPermission = new Promise<MediaStream>((resolve) => { grantPermission = resolve })
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: vi.fn(() => pendingPermission) }, configurable: true,
    })

    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /practice tools/i }))
    fireEvent.click(screen.getByRole('button', { name: /start voice tuner/i }))
    unmount()
    await act(async () => { grantPermission(stream); await pendingPermission })

    expect(stop).toHaveBeenCalledOnce()
  })
})
