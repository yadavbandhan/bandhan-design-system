/**
 * ESLint plugin for apps using @yadavbandhan/design-system.
 *
 * Rule `no-hardcoded-colors`: reports color values written by hand
 * (#3656e2, rgb(...), hsl(...), oklch(...)) in React style props, style
 * objects and css`` templates, and asks for a design token instead, such as
 * var(--color-accent). Hand-written colors don't switch with dark mode and
 * skip the contrast checks every token has passed.
 *
 * Usage (eslint.config.js):
 *   import designSystem from '@yadavbandhan/design-system/eslint-plugin';
 *   export default [designSystem.configs.recommended];
 */

const COLOR_PATTERN =
  /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![0-9a-z_-])|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;

/** CSS properties (camelCase or kebab-case) that take colors. */
const COLOR_PROPERTY =
  /^(?:color|background|backgroundColor|background-color|border|border(?:Top|Right|Bottom|Left|Block|Inline)?(?:Color)?|border-(?:top|right|bottom|left|block|inline)?-?color|outline|outlineColor|outline-color|fill|stroke|boxShadow|box-shadow|textShadow|text-shadow|caretColor|caret-color|accentColor|accent-color|textDecorationColor|text-decoration-color|columnRuleColor|column-rule-color)$/;

const DOCS_URL =
  'https://yadavbandhan.github.io/bandhan-design-system/?path=/docs/guidelines-tokens-and-theming--docs';

function propertyName(property) {
  if (property.computed) return undefined;
  if (property.key.type === 'Identifier') return property.key.name;
  if (property.key.type === 'Literal' && typeof property.key.value === 'string') return property.key.value;
  return undefined;
}

function staticText(node) {
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node.type === 'TemplateLiteral') return node.quasis.map((q) => q.value.cooked ?? '').join('');
  return undefined;
}

/** True for a property inside style={{ ... }} on a JSX element. */
function isInJsxStyle(property) {
  const object = property.parent;
  const container = object?.parent;
  const attribute = container?.parent;
  return (
    object?.type === 'ObjectExpression' &&
    container?.type === 'JSXExpressionContainer' &&
    attribute?.type === 'JSXAttribute' &&
    attribute.name.name === 'style'
  );
}

/** True for css`...`, styled.div`...` and styled(Component)`...`. */
function isCssTemplate(tag) {
  if (tag.type === 'Identifier') return tag.name === 'css' || tag.name === 'createGlobalStyle';
  if (tag.type === 'MemberExpression') return tag.object.type === 'Identifier' && tag.object.name === 'styled';
  if (tag.type === 'CallExpression') {
    const callee = tag.callee;
    return (
      (callee.type === 'Identifier' && callee.name === 'styled') ||
      (callee.type === 'MemberExpression' && callee.object.type === 'Identifier' && callee.object.name === 'styled')
    );
  }
  return false;
}

/** @type {import('eslint').Rule.RuleModule} */
const noHardcodedColors = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Use design tokens instead of hard-coded colors',
      url: DOCS_URL,
    },
    schema: [],
    messages: {
      hardcoded:
        'Hard-coded color "{{value}}". Use a design token such as var(--color-text) or var(--color-accent), so it follows the theme and stays accessible.',
    },
  },
  create(context) {
    function check(node, text) {
      const match = text && COLOR_PATTERN.exec(text);
      if (match) context.report({ node, messageId: 'hardcoded', data: { value: match[0] } });
    }

    return {
      Property(node) {
        const name = propertyName(node);
        if (!(isInJsxStyle(node) || (name && COLOR_PROPERTY.test(name)))) return;
        check(node.value, staticText(node.value));
      },
      TaggedTemplateExpression(node) {
        if (isCssTemplate(node.tag)) check(node.quasi, staticText(node.quasi));
      },
    };
  },
};

const plugin = {
  meta: { name: '@yadavbandhan/design-system/eslint-plugin', version: '1' },
  rules: { 'no-hardcoded-colors': noHardcodedColors },
  configs: {},
};

/** Turns the rule on as an error for JS and TS files. */
plugin.configs.recommended = {
  name: '@yadavbandhan/design-system/recommended',
  files: ['**/*.{js,jsx,mjs,ts,tsx,mts}'],
  plugins: { '@yadavbandhan/design-system': plugin },
  rules: { '@yadavbandhan/design-system/no-hardcoded-colors': 'error' },
};

export default plugin;
