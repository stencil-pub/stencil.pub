import { readdir, readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import matter from 'gray-matter';
import { skillFrontmatter, type SkillFrontmatter } from '../content.config';

export interface Skill extends SkillFrontmatter {
  body: string;
}

const SKILLS_DIR = resolve(process.cwd(), '.skills-tmp', 'skills');

let cache: Skill[] | null = null;

export async function loadSkills(): Promise<Skill[]> {
  if (cache) return cache;

  let dirExists = false;
  try {
    const s = await stat(SKILLS_DIR);
    dirExists = s.isDirectory();
  } catch {
    dirExists = false;
  }

  if (!dirExists) {
    console.warn(
      `[stencil.pub] No skill source at ${SKILLS_DIR}. ` +
        `Run \`npm run skills:sync\` to clone the plugin repo. ` +
        `Plugin pages will render with an empty registry.`,
    );
    cache = [];
    return cache;
  }

  const entries = await readdir(SKILLS_DIR);
  const mdFiles = entries.filter((f) => f.endsWith('.md') && !f.startsWith('_'));

  const skills: Skill[] = [];
  for (const file of mdFiles) {
    const path = join(SKILLS_DIR, file);
    const raw = await readFile(path, 'utf-8');
    const parsed = matter(raw);

    const result = skillFrontmatter.safeParse(parsed.data);
    if (!result.success) {
      throw new Error(
        `[stencil.pub] Invalid skill frontmatter in ${file}:\n${result.error.issues
          .map((e) => `  - ${e.path.join('.')}: ${e.message}`)
          .join('\n')}`,
      );
    }

    const expectedId = file.replace(/\.md$/, '');
    if (result.data.id !== expectedId) {
      throw new Error(
        `[stencil.pub] Skill id "${result.data.id}" in ${file} must match filename slug "${expectedId}".`,
      );
    }

    skills.push({
      ...result.data,
      body: parsed.content.trim(),
    });
  }

  cache = skills.sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  return cache;
}

export async function getSkill(id: string): Promise<Skill | undefined> {
  const skills = await loadSkills();
  return skills.find((s) => s.id === id);
}
