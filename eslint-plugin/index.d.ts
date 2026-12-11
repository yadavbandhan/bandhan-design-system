import type { ESLint, Linter, Rule } from 'eslint';

declare const plugin: ESLint.Plugin & {
  rules: { 'no-hardcoded-colors': Rule.RuleModule };
  configs: { recommended: Linter.Config };
};

export default plugin;
