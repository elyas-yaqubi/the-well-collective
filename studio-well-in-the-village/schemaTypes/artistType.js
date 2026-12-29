import {defineField, defineType} from 'sanity'

export const artistType = defineType({
    name: 'artist',
    type: 'document',
    fields: [
        defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'slug', type: 'slug', options: {source: 'name'}, validation: (r) => r.required()}),
        defineField({name: 'role', type: 'string'}),
        defineField({name: 'tagline', type: 'string'}),
        defineField({name: 'photo', type: 'image', options: {hotspot: true}}),
        defineField({name: 'accentColor', type: 'string', description: 'Hex, e.g. #FF5C39'}),
        defineField({name: 'bio', type: 'array', of: [{type: 'block'}]}),
        defineField({name: 'links', type: 'array', of: [{type: 'url'}]}),
        defineField({name: 'featuredRelease', type: 'reference', to: [{type: 'release'}]}),
],
})