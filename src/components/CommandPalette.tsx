import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Braces,
  Copy,
  FileDown,
  Filter,
  Layers,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import type { AudienceMode } from '../types/portfolio';

export interface CommandAction {
  id: string;
  label: string;
  group: 'Quick Actions' | 'Perspective' | 'Filter by Stack' | 'Navigate';
  hint?: string;
  icon: 'pdf' | 'copy' | 'mode' | 'filter' | 'json' | 'nav';
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  mode: AudienceMode;
  activeSkill: string | null;
  profileName: string;
  profileEmail: string;
  commitHash: string;
  availableSkills: string[];
  onToggleMode: () => void;
  onDownloadResume: () => void;
  onCopyEmail: () => void;
  onSelectSkill: (skill: string | null) => void;
  onOpenTelemetry: () => void;
  onJumpTo: (sectionId: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  mode,
  activeSkill,
  profileName,
  profileEmail,
  commitHash,
  availableSkills,
  onToggleMode,
  onDownloadResume,
  onCopyEmail,
  onSelectSkill,
  onOpenTelemetry,
  onJumpTo,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const resumeFileName = `${profileName.replace(/\s+/g, '_')}_Resume.pdf`;
    const base: CommandAction[] = [
      {
        id: 'download-resume',
        label: 'Download Resume (PDF)',
        group: 'Quick Actions',
        hint: resumeFileName,
        icon: 'pdf',
        onSelect: () => {
          onDownloadResume();
          onClose();
        },
      },
      {
        id: 'copy-email',
        label: 'Copy Email Address',
        group: 'Quick Actions',
        hint: profileEmail,
        icon: 'copy',
        onSelect: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: 'toggle-mode',
        label:
          mode === 'hr'
            ? 'Switch to Deep Spec (Tech) Mode'
            : 'Switch to Overview (HR) Mode',
        group: 'Perspective',
        hint: mode === 'hr' ? 'Architecture & Schemas' : 'Impact & Readiness',
        icon: 'mode',
        onSelect: () => {
          onToggleMode();
          onClose();
        },
      },
      {
        id: 'inspect-sync-json',
        label: 'View Live API Payload (JSON)',
        group: 'Quick Actions',
        hint: `Commit ${commitHash}`,
        icon: 'json',
        onSelect: () => {
          onClose();
          onOpenTelemetry();
        },
      },
      ...(activeSkill
        ? [
            {
              id: 'clear-skill-filter',
              label: `Clear Active Stack Filter (${activeSkill})`,
              group: 'Filter by Stack' as const,
              hint: 'Show all',
              icon: 'filter' as const,
              onSelect: () => {
                onSelectSkill(null);
                onClose();
              },
            },
          ]
        : []),
      ...availableSkills.map((skill) => ({
        id: `filter-${skill}`,
        label: `Filter Stack: ${skill}`,
        group: 'Filter by Stack' as const,
        hint: 'Projects & Credentials',
        icon: 'filter' as const,
        onSelect: () => {
          onSelectSkill(skill);
          onClose();
          onJumpTo('projects');
        },
      })),
      {
        id: 'nav-skills',
        label: 'Jump to Skill-to-Proof Matrix',
        group: 'Navigate',
        icon: 'nav',
        onSelect: () => {
          onClose();
          onJumpTo('skills');
        },
      },
      {
        id: 'nav-projects',
        label: 'Jump to Project Bento Grid',
        group: 'Navigate',
        icon: 'nav',
        onSelect: () => {
          onClose();
          onJumpTo('projects');
        },
      },
      {
        id: 'nav-credentials',
        label: 'Jump to Credentials & Milestones Vault',
        group: 'Navigate',
        icon: 'nav',
        onSelect: () => {
          onClose();
          onJumpTo('credentials');
        },
      },
    ];
    return base;
  }, [
    activeSkill,
    availableSkills,
    commitHash,
    mode,
    onClose,
    onCopyEmail,
    onDownloadResume,
    onJumpTo,
    onOpenTelemetry,
    onSelectSkill,
    onToggleMode,
    profileEmail,
    profileName,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.hint && a.hint.toLowerCase().includes(q))
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].onSelect();
    }
  };

  const renderIcon = (icon: CommandAction['icon']) => {
    switch (icon) {
      case 'pdf':
        return <FileDown className="h-4 w-4 text-[#bc6c25]" />;
      case 'copy':
        return <Copy className="h-4 w-4 text-[#dda15e]" />;
      case 'mode':
        return <Layers className="h-4 w-4 text-[#dda15e]" />;
      case 'json':
        return <Braces className="h-4 w-4 text-[#dda15e]" />;
      case 'filter':
        return <Filter className="h-4 w-4 text-[#606c38]" />;
      default:
        return <Terminal className="h-4 w-4 text-[#fefae0]/65" />;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0d1407]/85 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={handleKeyDown}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border-[1.5px] border-[#82934e]/75 bg-[#16200d]/95 shadow-2xl shadow-black/60 backdrop-blur-md"
          >
            <div className="flex items-center gap-3 border-b-[1.5px] border-[#82934e]/50 px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#dda15e]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or stack filter..."
                className="w-full bg-transparent text-sm text-[#fefae0] placeholder:text-[#fefae0]/45 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="rounded p-1 text-[#fefae0]/60 hover:bg-[#606c38]/35 hover:text-[#fefae0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-[#fefae0]/50">
                  No matching commands found.
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={item.onSelect}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                        isActive
                          ? 'bg-[#606c38]/45 text-[#fefae0]'
                          : 'text-[#fefae0]/80 hover:bg-[#606c38]/25'
                      }`}
                    >
                      <span className="flex items-center gap-3 truncate">
                        {renderIcon(item.icon)}
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-[#fefae0]/45">
                        {item.hint ?? item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t-[1.5px] border-[#82934e]/50 bg-[#0d1407]/90 px-4 py-2.5 font-mono text-[11px] text-[#fefae0]/65">
              <span>↑↓ Navigate · ↵ Execute</span>
              <span>ESC Close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
