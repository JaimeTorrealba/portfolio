// Parses a card's rules paragraphs into runs of plain and reminder (italic) text, each run
// as text and inline mana symbols. Symbols can sit inside reminder text, so the
// parentheses are split out first.

export interface RulesPart {
  text?: string
  symbol?: string
}

export interface RulesRun {
  italic: boolean
  parts: RulesPart[]
}

const splitSymbols = (text: string): RulesPart[] =>
  text
    .split(/(\{[^}]+\})/)
    .filter(Boolean)
    .map((part) => (part.startsWith('{') ? { symbol: part.slice(1, -1) } : { text: part }))

const parseRulesParagraph = (paragraph: string): RulesRun[] =>
  paragraph
    .split(/(\([^)]*\))/)
    .filter(Boolean)
    .map((run) => ({ italic: run.startsWith('('), parts: splitSymbols(run) }))

export const parseRulesParagraphs = (rules: string[]): RulesRun[][] =>
  rules.map(parseRulesParagraph)
