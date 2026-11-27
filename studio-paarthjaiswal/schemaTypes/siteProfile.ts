import { defineField, defineType } from 'sanity';

export const siteProfile = defineType({
  name: 'siteProfile',
  title: 'Site Profile & Hero',
  type: 'document',
  fields: [
    defineField({
      name: 'heading',
      title: 'Hero Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'overview',
      title: 'Hero Overview',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'heroPhoto',
      title: 'Hero Photo',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'email',
      title: 'Contact Email',
      type: 'string',
      validation: (Rule) => Rule.email(),
    }),
    defineField({
      name: 'githubUrl',
      title: 'GitHub Profile URL',
      type: 'url',
    }),
    defineField({
      name: 'linkedinUrl',
      title: 'LinkedIn Profile URL',
      type: 'url',
    }),
    defineField({
      name: 'resumePdf',
      title: 'Resume (PDF)',
      type: 'file',
      options: { accept: '.pdf' },
    }),
  ],
  preview: {
    select: {
      title: 'heading',
      media: 'heroPhoto',
    },
  },
});