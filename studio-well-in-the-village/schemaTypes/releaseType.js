import {defineField, defineType} from 'sanity'

export const releaseType = defineType({
    name: 'release',
    type: 'document',
    fields: [
        defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'artists', type: 'array', of: [{type: 'reference', to: [{type: 'artist'}]}]}),
        defineField({name: 'releaseType', type: 'string', options: {list: ['single', 'ep', 'album']}}),
        defineField({name: 'releaseDate', type: 'date'}),
        defineField({name: 'cover', type: 'image', options: {hotspot: true}}),
        defineField({name: 'streamingUrl', type: 'url'}),
        defineField({
            name: 'tracks',
            type: 'array',
            validation: (r) => r.required().min(1),
            of: [{
                type: 'object',
                fields: [
                    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
                    defineField({
                        name: 'audio',
                        type: 'file',
                        options: {accept: 'audio/mpeg'},
                        validation: (r) => r.custom((v) => (v?.asset ? true : 'Upload an MP3')),
                    }),
                ],
            }],
        }),
    ],
})