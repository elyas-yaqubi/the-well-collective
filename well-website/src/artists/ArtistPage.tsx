import type { CSSProperties } from 'react'
import { PortableText } from '@portabletext/react'
import { Link, useParams } from 'react-router'
import { useSanityQuery } from '../lib/useSanityQuery'
import { radio, useRadio, type Track } from '../radio/radioStore'
import { accent, ARTIST_QUERY, squareImage, toTracks, type Artist, type Release } from './artistData'
import './artists.css'

const TYPE_LABELS: Record<string, string> = { single: 'Single', ep: 'EP', album: 'Album' }

function ReleaseBlock({ release, large }: { release: Release; large?: boolean }) {
    const { track: current, picked, playing } = useRadio()
    const currentId = current?.id
    const tracks = toTracks(release)

    function playTrack(track: Track) {
        if (track.id === currentId && playing) radio.toggle()
        else if (track.id === picked?.id) radio.toggle()
        else radio.playSong(track)
    }

    return (
        <article className={large ? 'release release-large' : 'release'}>
            {release.cover ? (
                <img src={squareImage(release.cover, large ? 800 : 500)} alt={`${release.title} cover art`} loading="lazy" />
            ) : (
                <span className="image-blank" />
            )}
            <div>
                <h3>{release.title}</h3>
                <p className="release-meta">
                    {[TYPE_LABELS[release.releaseType ?? ''], release.releaseDate?.slice(0, 4)].filter(Boolean).join(' · ')}
                </p>
                <ol>
                    {tracks.map((track) => {
                        const isPlaying = playing && track.id === currentId
                        return (
                            <li key={track.id}>
                                <button
                                    type="button"
                                    className={track.id === currentId ? 'is-current' : ''}
                                    aria-label={`${isPlaying ? 'Pause' : 'Play'} ${track.title}`}
                                    onClick={() => playTrack(track)}
                                >
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d={isPlaying ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4v16l13-8z'} />
                                    </svg>
                                    {track.title}
                                </button>
                            </li>
                        )
                    })}
                </ol>
                {release.streamingUrl && (
                    <a href={release.streamingUrl} target="_blank" rel="noreferrer">
                        Stream or save this release
                    </a>
                )}
            </div>
        </article>
    )
}

export function ArtistPage() {
    const { slug } = useParams()
    const { data: artist, failed } = useSanityQuery<Artist | null>(ARTIST_QUERY, slug)

    if (failed) return <main className="artists"><p>Couldn't load this artist. Try refreshing the page.</p></main>
    if (artist === undefined) return <main className="artists"><p>Loading…</p></main>
    if (artist === null) {
        return (
            <main className="artists">
                <h1>Artist not found</h1>
                <Link to="/artists">See all artists</Link>
            </main>
        )
    }

    // Use the chosen release, or the newest one if none is chosen.
    const featured = artist.releases.find((r) => r._id === artist.featuredId) ?? artist.releases[0]
    const others = artist.releases.filter((r) => r !== featured)

    return (
        <main className="artists" style={{ '--accent-color': accent(artist.accentColor) } as CSSProperties}>
            <title>{`${artist.name} | The Well Collective`}</title>

            <header className="artist-hero">
                {artist.photo && <img src={squareImage(artist.photo, 900)} alt={artist.name} />}
                <div className="artist-intro">
                    <h1>{artist.name}</h1>
                    {artist.role && <p><strong>{artist.role}</strong></p>}
                    {artist.tagline && <p>{artist.tagline}</p>}
                </div>
            </header>

            {artist.bio && (
                <section className="artist-bio">
                    <h2>About</h2>
                    <PortableText value={artist.bio} />
                </section>
            )}

            {featured && (
                <section>
                    <h2>Featured release</h2>
                    <ReleaseBlock release={featured} large />
                </section>
            )}

            {others.length > 0 && (
                <section>
                    <h2>More music</h2>
                    <div className="release-grid">
                        {others.map((release) => <ReleaseBlock key={release._id} release={release} />)}
                    </div>
                </section>
            )}

            {artist.links && artist.links.length > 0 && (
                <section>
                    <h2>Find {artist.name}</h2>
                    <ul className="artist-links">
                        {artist.links.map((link) => (
                            <li key={link}>
                                <a href={link} target="_blank" rel="noreferrer">
                                    {new URL(link).hostname.replace('www.', '')}
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </main>
    )
}