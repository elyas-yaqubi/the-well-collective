import type { PortableTextBlock } from '@portabletext/react'
import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url'
import { sanity } from '../lib/sanity'
import type { Track } from '../radio/radioStore'

export type ArtistCard = {
    _id: string
    name: string
    slug: string
    role: string | null
    photo: SanityImageSource | null
    accentColor: string | null
}

export type Release = {
    _id: string
    title: string
    releaseType: string | null
    releaseDate: string | null
    cover: SanityImageSource | null
    streamingUrl: string | null
    artists: string[] | null
    tracks: { _key: string; title: string; src: string }[] | null
}

export type Artist = ArtistCard & {
    tagline: string | null
    bio: PortableTextBlock[] | null
    links: string[] | null
    featuredId: string | null
    releases: Release[]
}

export const ARTISTS_QUERY = `*[_type == "artist"] | order(name asc){
    _id, name, "slug": slug.current, role, photo, accentColor
}`

export const ARTIST_QUERY = `*[_type == "artist" && slug.current == $slug][0]{
    _id, name, "slug": slug.current, role, tagline, photo, accentColor, bio, links,
    "featuredId": featuredRelease._ref,
    "releases": *[_type == "release" && references(^._id)] | order(releaseDate desc){
        _id, title, releaseType, releaseDate, cover, streamingUrl,
        "artists": artists[]->name,
        tracks[defined(audio.asset)]{ _key, title, "src": audio.asset->url }
    }
}`

const builder = createImageUrlBuilder(sanity)

/** A square image at the given size, cropped around the hotspot. */
export function squareImage(image: SanityImageSource, size: number) {
    return builder.image(image).width(size).height(size).auto('format').url()
}

/** Uses the artist's color, or yellow if it's missing or mistyped. */
export function accent(color: string | null) {
    return color && /^#[0-9a-f]{6}$/i.test(color) ? color : '#ffc928'
}

/** Converts a release into songs the radio can play. */
export function toTracks(release: Release): Track[] {
    return (release.tracks ?? []).map((track) => ({
        id: `${release._id}-${track._key}`, // must match the ids in radio.ts
        title: track.title,
        artist: release.artists?.join(', ') || 'The Well Collective',
        cover: release.cover ? squareImage(release.cover, 512) : null,
        src: track.src,
    }))
}