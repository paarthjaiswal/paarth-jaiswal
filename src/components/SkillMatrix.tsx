import { X } from 'lucide-react';
import type {
  CredentialItem,
  ProjectItem,
  SkillsApiResponse,
} from '../types/portfolio';

interface SkillMatrixProps {
  skillsData: SkillsApiResponse | null;
  projects: ProjectItem[];
  credentials: CredentialItem[];
  activeSkill: string | null;
  loading: boolean;
  onSelectSkill: (skill: string | null) => void;
}

export function SkillMatrix({
  skillsData,
  projects,
  credentials,
  activeSkill,
  loading,
  onSelectSkill,
}: SkillMatrixProps) {
  const categories = skillsData?.categories ?? [];

  const getMatchCounts = (skill: string) => {
    const projectCount = projects.filter((p) => p.skills.includes(skill)).length;
    const credCount = credentials.filter((c) => c.skills.includes(skill)).length;
    return { projectCount, credCount };
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-24 py-20"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#dda15e]">
            {skillsData?.section.eyebrow ?? 'Interactive Proof Filter'}
          </p>
          <h2
            id="skills-heading"
            className="mt-1.5 text-2xl font-semibold tracking-tight text-[#fefae0] sm:text-3xl"
          >
            {skillsData?.section.heading ?? 'Skill-to-Proof Matrix'}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {activeSkill ? (
            <button
              type="button"
              onClick={() => onSelectSkill(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dda15e]/70 bg-[#283618] px-3.5 py-1.5 font-mono text-xs text-[#dda15e] transition-colors hover:bg-[#606c38]/40"
            >
              Filtering by: {activeSkill}
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <p className="text-sm text-[#fefae0]/65">
              {skillsData?.section.helperText ??
                'Select any technology to highlight matching projects and credentials.'}
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-40 animate-pulse rounded-2xl border border-[#606c38]/30 bg-[#283618]/50 p-7"
            />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-[#606c38]/35 bg-[#283618]/60 p-8 text-center text-sm text-[#fefae0]/65">
          No skill categories returned from <code className="font-mono text-[#dda15e]">/api/skills</code>.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="rounded-2xl border border-[#606c38]/35 bg-[#283618]/75 p-7 backdrop-blur-md"
            >
              <h3 className="mb-4 text-base font-medium tracking-tight text-[#fefae0]">
                {category.title}
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {category.skills.map((skill) => {
                  const isSelected = activeSkill === skill;
                  const { projectCount, credCount } = getMatchCounts(skill);

                  return (
                    <button
                      key={skill}
                      type="button"
                      title={category.proficiencies?.[skill]}
                      onClick={() => onSelectSkill(isSelected ? null : skill)}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'border-[#dda15e] bg-[#dda15e]/15 text-[#dda15e]'
                          : 'border-[#606c38]/60 bg-[#283618] text-[#fefae0]/85 hover:border-[#dda15e]/60 hover:text-[#fefae0]'
                      }`}
                    >
                      <span>{skill}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          isSelected ? 'text-[#dda15e]' : 'text-[#fefae0]/45'
                        }`}
                      >
                        {projectCount}P/{credCount}C
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
