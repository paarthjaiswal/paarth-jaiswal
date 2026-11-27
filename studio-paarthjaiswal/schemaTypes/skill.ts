import { defineField, defineType } from 'sanity';

export const skill = defineType({
  name: 'skill',
  title: 'Skills',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Skill Name',
      type: 'string',
      description: 'Must match the skill tags on projects and certificates to power the Skill-to-Proof filter.',
      placeholder: 'e.g. Rust, Next.js 15, PostgreSQL / PostGIS',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      description: 'Groups skills into columns in the Skill-to-Proof Matrix.',
      options: {
        list: [
          { title: 'Systems & Languages', value: 'Systems & Languages' },
          { title: 'Frontend & App', value: 'Frontend & App' },
          { title: 'Cloud, Data & AI', value: 'Cloud, Data & AI' },
          { title: 'Languages', value: 'Languages' },
          { title: 'Frontend', value: 'Frontend' },
          { title: 'Backend & Databases', value: 'Backend & Databases' },
          { title: 'Cloud & DevOps', value: 'Cloud & DevOps' },
          { title: 'Systems & Tools', value: 'Systems & Tools' },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'proficiency',
      title: 'Proficiency / Level',
      type: 'string',
      description: 'Optional proficiency badge or tooltip metadata.',
      placeholder: 'e.g. Core, Production, Exploring',
    }),
    defineField({
      name: 'categoryOrder',
      title: 'Category Display Order',
      type: 'number',
      description: 'Controls ordering of the parent category column (lower appears first).',
      initialValue: 0,
    }),
    defineField({
      name: 'sortOrder',
      title: 'Display Order',
      type: 'number',
      description: 'Controls ordering of this skill inside its category.',
      initialValue: 0,
    }),
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'sortOrderAsc',
      by: [
        { field: 'categoryOrder', direction: 'asc' },
        { field: 'sortOrder', direction: 'asc' },
      ],
    },
  ],
  preview: {
    select: {
      title: 'name',
      category: 'category',
      proficiency: 'proficiency',
    },
    prepare({ title, category, proficiency }) {
      return {
        title,
        subtitle: proficiency ? `${category} · ${proficiency}` : category,
      };
    },
  },
});