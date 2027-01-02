# Fonts

Inter and JetBrains Mono come from the `@fontsource-variable` packages. Only this one is kept here:

| File | Source | Holds |
| --- | --- | --- |
| `axiom-kana.woff2` | Noto Sans JP variable, `ofl/notosansjp/NotoSansJP[wght].ttf` in `google/fonts` | the five glyphs of アクシオム |

To make it again, with `fonttools` and `brotli` installed:

```bash
pyftsubset 'NotoSansJP[wght].ttf' --text='アクシオム' --flavor=woff2 --output-file=axiom-kana.woff2
```

The licence of Noto Sans JP is in `OFL.txt`.
