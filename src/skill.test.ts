// Keeps the AI skill in step with the package: every export must be
// documented, so assistants never miss (or invent) a component.
import { describe, expect, it } from 'vitest';
import skill from '../skill/SKILL.md?raw';
import * as api from './index';

describe('skill/SKILL.md', () => {
  it('has the frontmatter assistants use to find it', () => {
    expect(skill).toMatch(/^---\r?\nname: bandhan-design-system\r?\ndescription: .+\r?\n---\r?\n/);
  });

  it.each(Object.keys(api))('documents the %s export', (name) => {
    expect(skill).toMatch(new RegExp(`\\b${name}\\b`));
  });

  it('only names components the package exports', () => {
    const headings = [...skill.matchAll(/^### (\w+)/gm)].map((match) => match[1]);
    for (const name of headings) {
      expect(api).toHaveProperty(name);
    }
  });
});
