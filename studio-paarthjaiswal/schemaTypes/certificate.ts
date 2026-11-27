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
      title: 'Issue Date / Status',
      type: 'string',
      placeholder: 'e.g. Nov 2026 or In Progress',
    }),
    defineField({
      name: 'proofType',
      title: 'Credential Type',
      type: 'string',
      options: {
        list: [
          { title: 'PDF Only (No Link or ID)', value: 'pdf' },
          { title: 'Verification Link / ID', value: 'link' },
          { title: 'Both (PDF + Link / ID)', value: 'both' },
          { title: 'None / In Progress', value: 'none' },
        ],
        layout: 'radio',
      },
      initialValue: 'pdf',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'credentialFile',
      title: 'Certificate PDF',
      type: 'file',
      description: 'Upload the PDF directly here in Sanity Studio. Visitors will only get a read-only view/download link.',
      options: {
        accept: '.pdf,image/png,image/jpeg,image/webp',
      },
      hidden: ({ document }) =>
        document?.proofType === 'link' || document?.proofType === 'none',
    }),
    defineField({
      name: 'credentialUrl',
      title: 'Verification URL',
      type: 'url',
      hidden: ({ document }) =>
        document?.proofType === 'pdf' || document?.proofType === 'none',
    }),
    defineField({
      name: 'credentialId',
      title: 'Credential ID (Optional)',
      type: 'string',
      hidden: ({ document }) =>
        document?.proofType === 'pdf' || document?.proofType === 'none',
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