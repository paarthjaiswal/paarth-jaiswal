import { defineField, defineType } from 'sanity';

export const project = defineType({
  name: 'project',
  title: 'Projects',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Project Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'githubRepo',
      title: 'GitHub Repository (owner/repo)',
      type: 'string',
      description: 'Example: paarthjaiswal/chip8 — auto-fetches overview from README.md',
      placeholder: 'paarthjaiswal/repo-name',
    }),
    defineField({
      name: 'fallbackOverview',
      title: 'Fallback Overview',
      type: 'text',
      rows: 3,
      description: 'Displayed if the GitHub README fetch fails or no repo is linked.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'techStack',
      title: 'Tech Stack',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'liveUrl',
      title: 'Live Deployment URL',
      type: 'url',
      description: 'Used for the external link and as the source when Preview Type is "Live Website Iframe".',
    }),
    defineField({
      name: 'previewType',
      title: 'Mini Preview Type',
      type: 'string',
      options: {
        list: [
          { title: 'Built-in Interactive Playground', value: 'playground' },
          { title: 'Live Website Iframe', value: 'iframe' },
          { title: 'Uploaded Image / GIF', value: 'image' },
        ],
        layout: 'radio',
      },
      initialValue: 'image',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'playgroundId',
      title: 'Playground Component',
      type: 'string',
      options: {
        list: [
          { title: 'CHIP-8 Emulator (chip8)', value: 'chip8' },
          { title: 'Sign Language Pose (cslr)', value: 'cslr' },
          { title: 'MCP E-Commerce Eval (mcp)', value: 'mcp' },
          { title: 'Rents.app Geospatial Map (rents)', value: 'rents' },
          { title: 'Shop-Floor OEE Sparkline (shopfloor)', value: 'shopfloor' },
        ],
      },
      hidden: ({ document }) => document?.previewType !== 'playground',
    }),
    defineField({
      name: 'previewImage',
      title: 'Preview Screenshot / GIF',
      type: 'image',
      options: { hotspot: true },
      hidden: ({ document }) => document?.previewType !== 'image',
    }),
    defineField({
      name: 'sortOrder',
      title: 'Display Order',
      type: 'number',
      initialValue: 0,
    }),
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'sortOrderAsc',
      by: [{ field: 'sortOrder', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'githubRepo',
      media: 'previewImage',
    },
  },
});