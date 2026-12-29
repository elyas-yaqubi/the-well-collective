import { useState } from 'react'
import { radio, useRadio } from './radioStore'
import './radio.css'

function formatTime(seconds: number) {
    const s = Math.floor(seconds)
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function RadioIcon() {
    return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
            <g stroke="#1d1633" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21 46 6" fill="none" />
                <circle cx="47" cy="6" r="3" fill="#ffc928" />
                <rect x="5" y="20" width="54" height="36" rx="9" fill="#ff5a3c" />
                <circle cx="22" cy="38" r="10" fill="#17b8a6" />
                <circle cx="22" cy="38" r="3" fill="#1d1633" />
                <rect x="38" y="28" width="14" height="8" rx="2" fill="#fff3d6" />
                <path d="M40 46h.1M50 46h.1" strokeWidth="6" />
            </g>
        </svg>
    )
}

export function Radio() {
    const [open, setOpen] = useState(false)
    const { status, station, picked, track, playing, time, duration, volume } = useRadio()

    const message = {
        loading: 'Tuning in…',
        empty: 'No songs yet',
        error: 'No signal. Try again later',
        ready: '',
    }[status]

    return (
        <aside
            className="radio"
            aria-label="The Well radio"
            onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        >
            {open && (
                <div className="radio-panel" id="radio-panel">
                    <div className="radio-screen">
                        {track?.cover && <img src={track.cover} alt="" />}
                        <div className="radio-song" aria-live="polite">
                            {message || !track ? (
                                <strong>{message}</strong>
                            ) : (
                                <>
                                    <small>{picked ? 'Your pick' : 'On the radio'}</small>
                                    <strong>{track.title}</strong>
                                    <span>{track.artist}</span>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="radio-seek">
                        <span>{formatTime(time)}</span>
                        <input
                            type="range"
                            aria-label="Song position"
                            min={0}
                            max={duration || 1}
                            step={1}
                            value={time}
                            disabled={!duration}
                            onChange={(e) => radio.seek(Number(e.target.value))}
                        />
                        <span>{duration ? formatTime(duration) : '-:--'}</span>
                    </div>

                    <div className="radio-controls">
                        <button type="button" aria-label="Previous song" disabled={!track} onClick={radio.previous}>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h3v14H5zM20 5v14L9 12z" /></svg>
                        </button>
                        <button type="button" className="radio-play" aria-label={playing ? 'Pause' : 'Play'} disabled={!track} onClick={radio.toggle}>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4v16l13-8z'} />
                            </svg>
                        </button>
                        <button type="button" aria-label="Next song" disabled={!track} onClick={radio.next}>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h3v14h-3zM4 5v14l11-7z" /></svg>
                        </button>
                    </div>

                    {picked && station.length > 0 && (
                        <button type="button" className="radio-return" onClick={radio.returnToRadio}>
                            Back to the radio
                        </button>
                    )}

                    <label className="radio-volume">
                        Volume
                        <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={volume}
                            onChange={(e) => radio.setVolume(Number(e.target.value))}
                        />
                    </label>
                </div>
            )}

            <div className="radio-dock">
                {!open && playing && track && (
                    <span className="radio-bubble">
                        <strong>{track.title}</strong> {track.artist}
                    </span>
                )}
                <button
                    type="button"
                    className={`radio-icon ${playing ? 'is-playing' : ''}`}
                    aria-label={open ? 'Close radio' : 'Open radio'}
                    aria-expanded={open}
                    aria-controls="radio-panel"
                    onClick={() => setOpen(!open)}
                >
                    <RadioIcon />
                </button>
            </div>
        </aside>
    )
}