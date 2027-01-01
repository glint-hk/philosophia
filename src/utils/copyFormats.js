// Obsidian and Markdown tags end at the first space
const hashtag = t => `#${t.trim().replace(/\s+/g, '-')}`

// Most concepts carry a summary, not a quotation: only a line with `quoteBy` is somebody's own words
const saying = c => (c.quoteBy ? `“${c.quote}” — ${c.quoteBy}` : `In a sentence: ${c.quote}`)

export function toPlainText(concept) {
  const lines = [
    `${concept.name} — ${concept.thinker}`,
    `Category: ${concept.category} | Era: ${concept.era} | Difficulty: ${'●'.repeat(concept.difficulty)}${'○'.repeat(3 - concept.difficulty)}`,
    '',
    concept.description,
    '',
    saying(concept),
  ]

  if (concept.related?.length) {
    lines.push('', 'Related:', ...concept.related.map(r => `  • ${r.name} (${r.type})`))
  }

  if (concept.books?.length) {
    lines.push('', 'Further reading:', ...concept.books.map(b => `  • ${b.title} by ${b.author}`))
  }

  return lines.join('\n')
}

export function toMarkdown(concept) {
  const diff = '●'.repeat(concept.difficulty) + '○'.repeat(3 - concept.difficulty)
  const lines = [
    `# ${concept.name}`,
    '',
    `**Thinker:** ${concept.thinker}  `,
    `**Category:** ${concept.category}  `,
    `**Era:** ${concept.era}  `,
    `**Difficulty:** ${diff}`,
    '',
    concept.description,
    '',
    concept.quoteBy ? `> ${saying(concept)}` : saying(concept),
  ]

  if (concept.related?.length) {
    lines.push('', '## Related Concepts', '')
    concept.related.forEach(r => {
      lines.push(`- **${r.name}** *(${r.type})*`)
    })
  }

  if (concept.books?.length) {
    lines.push('', '## Further Reading', '')
    concept.books.forEach(b => {
      lines.push(`- [${b.title}](${b.url}) by ${b.author}`)
    })
  }

  if (concept.tags?.length) {
    lines.push('', concept.tags.map(hashtag).join(' '))
  }

  return lines.join('\n')
}

export function toObsidian(concept, linkName = name => name) {
  const diff = '●'.repeat(concept.difficulty) + '○'.repeat(3 - concept.difficulty)
  const frontmatter = [
    '---',
    `name: ${JSON.stringify(concept.name)}`,
    `thinker: ${JSON.stringify(concept.thinker)}`,
    `category: ${JSON.stringify(concept.category)}`,
    `era: ${JSON.stringify(concept.era)}`,
    `difficulty: ${concept.difficulty}`,
    `tags: [${concept.tags?.map(t => JSON.stringify(t)).join(', ') || ''}]`,
    '---',
    '',
  ].join('\n')

  const body = [
    `# ${concept.name}`,
    '',
    `**Thinker:** [[${concept.thinker}]]  `,
    `**Category:** [[${concept.category}]]  `,
    `**Era:** ${concept.era}  `,
    `**Difficulty:** ${diff}`,
    '',
    concept.description,
    '',
    concept.quoteBy ? `> ${saying(concept)}` : saying(concept),
  ]

  if (concept.thinkerBio) {
    body.push('', '## About the Thinker', '', concept.thinkerBio)
  }

  if (concept.related?.length) {
    body.push('', '## Related Concepts', '')
    concept.related.forEach(r => {
      const target = linkName(r.name)
      const link = target === r.name ? `[[${r.name}]]` : `[[${target}|${r.name}]]`
      body.push(`- ${link} *(${r.type})*`)
    })
  }

  if (concept.books?.length) {
    body.push('', '## Further Reading', '')
    concept.books.forEach(b => {
      body.push(`- [${b.title}](${b.url}) by ${b.author}`)
    })
  }

  if (concept.tags?.length) {
    body.push('', concept.tags.map(hashtag).join(' '))
  }

  return frontmatter + body.join('\n')
}
