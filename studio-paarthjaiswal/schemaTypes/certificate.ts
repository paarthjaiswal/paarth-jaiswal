import { defineField, defineType } from 'sanity';

export const certificate = defineType({
  name: 'certificate',
  title: 'Certificates',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Certificate Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'issuer',
      title: 'Issuing Organization',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'issueDate',
      title: 'Issue Date',
      type: 'string',
      placeholder: 'e.g. Nov 2026',
    }),
    defineField({
      name: 'credentialId',
      title: 'Credential ID (Optional)',
      type: 'string',
    }),
    defineField({
      name: 'proofType',
      title: 'Credential Attachment Type',
      type: 'string',
      options: {
        list: [
          { title: 'External Verification Link', value: 'link' },
          { title: 'Uploaded PDF / Image', value: 'pdf' },
          { title: 'Both Link & PDF', value: 'both' },
        ],
        layout: 'radio',
      },
      initialValue: 'link',
    }),
    defineField({
      name: 'credentialUrl',
      title: 'Verification URL',
      type: 'url',
      hidden: ({ document }) => document?.proofType === 'pdf',
    }),
    defineField({
      name: 'credentialFile',
      title: 'Certificate PDF or Image',
      type: 'file',
      options: { accept: '.pdf,image/png,image/jpeg,image/webp' },
      hidden: ({ document }) => document?.proofType === 'link',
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
      subtitle: 'issuer',
    },
  },
});