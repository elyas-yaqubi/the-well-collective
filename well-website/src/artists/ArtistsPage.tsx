import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { useSanityQuery } from '../lib/useSanityQuery'
import { accent, ARTISTS_QUERY, squareImage, type ArtistCard } from './artistData'
import './artists.css'

export function ArtistsPage() {
    const { data: artists, failed } = useSanityQuery<ArtistCard[]>(ARTISTS_QUERY)

    return (
        <main className="artists">
            <title>Artists | The Well Collective</title>
            <h1>Artists</h1>

            {failed && <p>Couldn't load the artists. Try refreshing the page.</p>}
            {!failed && !artists && <p>Loading…</p>}
            {artists?.length === 0 && <p>No artists yet.</p>}

            <ul className="artist-grid">
                {artists?.map((artist) => (
                    <li key={artist._id}>
                        <Link
                            to={`/artists/${artist.slug}`}
                            className="artist-card"
                            style={{ '--accent-color': accent(artist.accentColor) } as CSSProperties}
                        >
                            {artist.photo ? (
                                <img src={squareImage(artist.photo, 600)} alt="" loading="lazy" />
                            ) : (
                                <span className="image-blank" />
                            )}
                            <strong>{artist.name}</strong>
                            {artist.role && <span>{artist.role}</span>}
                        </Link>
                    </li>
                ))}
            </ul>
        </main>
    )
}