import { useSyncExternalStore } from 'react'
import { sanity } from '../lib/sanity'

export type Track = {
    id: string
    title: string
    artist: string
    cover: string | null
    src: string
}

type RadioState = {
    status: 'loading' | 'ready' | 'empty' | 'error'
    station: Track[] // every song, shuffled
    index: number // position in the station
    picked: Track | null // a song chosen on an artist page
    playing: boolean
    time: number
    duration: number
    volume: number
}

let state: RadioState = {
    status: 'loading',
    station: [],
    index: 0,
    picked: null,
    playing: false,
    time: 0,
    duration: 0,
    volume: 0.8,
}

const listeners = new Set<() => void>()

function set(patch: Partial<RadioState>) {
    state = { ...state, ...patch }
    listeners.forEach((notify) => notify())
}

// One audio element, created outside React, so page changes never touch it.
const audio = new Audio()
audio.preload = 'none'
audio.volume = state.volume

let failures = 0

audio.addEventListener('play', () => set({ playing: true }))
audio.addEventListener('pause', () => set({ playing: false }))
audio.addEventListener('playing', () => { failures = 0 })
audio.addEventListener('timeupdate', () => set({ time: audio.currentTime }))
audio.addEventListener('durationchange', () =>
    set({ duration: Number.isFinite(audio.duration) ? audio.duration : 0 }),
)
// When any song ends, including a picked one, the radio carries on.
audio.addEventListener('ended', () => playNext())
audio.addEventListener('error', () => {
    // Skip a broken song, but stop if every song is failing.
    failures += 1
    if (failures <= state.station.length) playNext()
    else set({ playing: false, status: 'error' })
})

function start() {
  // Rejects if the browser blocks playback or the song changes mid-load.
    audio.play().catch(() => set({ playing: !audio.paused }))
}

function currentTrack(): Track | undefined {
    return state.picked ?? state.station[state.index]
}

function load(track: Track) {
    set({ time: 0, duration: 0 })
    audio.src = track.src
    start()

    // Shows the song on phone lock screens and enables media keys.
    if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: track.title,
            artist: track.artist,
            artwork: track.cover ? [{ src: track.cover }] : [],
        })
        navigator.mediaSession.setActionHandler('nexttrack', radio.next)
        navigator.mediaSession.setActionHandler('previoustrack', radio.previous)
    }
}

let stationStarted = false

/** Plays the next random song and leaves any picked song behind. */
function playNext() {
    const justPlayed = currentTrack()
    let { station, index } = state
    if (!station.length) return

    // If a song was picked before the radio ever started, begin at the first song.
    index = state.picked && !stationStarted ? 0 : index + 1

    // Everything has played, so shuffle again.
    if (index >= station.length) {
        station = shuffle(station)
        index = 0
    }
    // Don't play the same song twice in a row.
    if (station.length > 1 && station[index].id === justPlayed?.id) {
        const other = (index + 1) % station.length
        station = [...station]
        ;[station[index], station[other]] = [station[other], station[index]]
    }

    stationStarted = true
    set({ station, index, picked: null })
    load(station[index])
}

export const radio = {
    toggle() {
        const track = currentTrack()
        if (!audio.paused) audio.pause()
        else if (audio.src && !audio.error) start()
        else if (track) {
            failures = 0
            if (!state.picked) stationStarted = true
            set({ status: 'ready' })
            load(track)
        }
    },
    next: () => playNext(),
    previous() {
        // Restart the song, unless it only just began and there's one before it.
        if (audio.currentTime > 3 || state.picked || state.index === 0) {
            audio.currentTime = 0
        } else {
            set({ index: state.index - 1 })
            load(state.station[state.index])
        }
    },
    seek(seconds: number) {
        audio.currentTime = seconds
        set({ time: seconds })
    },
    setVolume(volume: number) {
        audio.volume = volume
        set({ volume })
    },
    /** Plays one specific song, chosen on an artist page. */
    playSong(track: Track) {
        failures = 0
        set({ status: 'ready', picked: track })
        load(track)
    },
  /** Leaves the picked song and goes back to random songs. */
    returnToRadio() {
        failures = 0
        playNext()
    },
}

const STATION_QUERY = `*[_type == "release"]{
    _id,
    "cover": cover.asset->url,
    "artists": artists[]->name,
    tracks[defined(audio.asset)]{ _key, title, "src": audio.asset->url }
}`

type ReleaseResult = {
    _id: string
    cover: string | null
    artists: string[] | null
    tracks: { _key: string; title: string; src: string }[] | null
}

function shuffle<T>(items: T[]) {
    const result = [...items]
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[result[i], result[j]] = [result[j], result[i]]
    }
    return result
}

async function loadStation() {
    try {
        const releases = await sanity.fetch<ReleaseResult[]>(STATION_QUERY)
        const tracks = releases.flatMap((release) =>
            (release.tracks ?? []).map((track) => ({
                id: `${release._id}-${track._key}`,
                title: track.title,
                artist: release.artists?.join(', ') || 'The Well Collective',
                cover: release.cover ? `${release.cover}?w=512&h=512&fit=crop` : null,
                src: track.src,
            })),
        )
        const status = tracks.length || state.picked ? 'ready' : 'empty'
        set({ station: shuffle(tracks), status })
    } catch (error) {
        console.error('Radio could not load songs', error)
        if (!state.picked) set({ status: 'error' })
    }
}

loadStation()

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export function useRadio() {
    const current = useSyncExternalStore(subscribe, () => state)
    return { ...current, track: current.picked ?? current.station[current.index] }
}