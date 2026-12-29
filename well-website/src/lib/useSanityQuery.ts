import { useEffect, useState } from 'react'
import { sanity } from './sanity'

type Result<T> = { key: string; data?: T; failed?: boolean }

/** Runs a Sanity query and re-runs it when the query or slug changes. */
export function useSanityQuery<T>(query: string, slug = '') {
    const key = query + slug
    const [result, setResult] = useState<Result<T>>({ key: '' })

    useEffect(() => {
        let current = true
        sanity
            .fetch<T>(query, { slug })
            .then((data) => current && setResult({ key, data }))
            .catch((error) => {
            console.error('Sanity query failed', error)
            if (current) setResult({ key, failed: true })
            })
        return () => {
            current = false
        }
    }, [query, slug, key])

  // Ignore an old result while the next page's content is loading.
    const fresh = result.key === key
    return {
        data: fresh ? result.data : undefined,
        failed: fresh && Boolean(result.failed),
    }
}