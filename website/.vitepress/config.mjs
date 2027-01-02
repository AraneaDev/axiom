import { defineDocs } from '../kit/define-docs.mjs'

export default defineDocs({
  exclude: ['mcp-install-test-protocol.md', 'superpowers'],
  // Axiom's own template variables look like Vue's, so inline code is shown as written
  markdown(md) {
    const inline = md.renderer.rules.code_inline
    md.renderer.rules.code_inline = (...args) => inline(...args).replace('<code', '<code v-pre')
  },
})
