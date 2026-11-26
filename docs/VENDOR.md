# Vendor integrity

Third-party sources are canonical in `src/components/*/vendor/`. Never edit them.
The SHA-256 values below identify the exact bytes currently in the repository.
If a file changes for any reason, its hash changes and this record must be reviewed.

## Canonical third-party sources

| File | SHA-256 |
|---|---|
| `src/components/chart/vendor/echarts.min.js` | `bf4a223524e40b77c304bec67e1222cf551f14880cf42c69dc046558e11c07b1` |
| `src/components/code-block/vendor/prism-bash.min.js` | `6260814110e5182f2956e3bd257429548d9dbf2a9b66a63719b26cf9fac966a7` |
| `src/components/code-block/vendor/prism-clike.min.js` | `c76ba4e240932bdc75546be30e550f5ba5e13815ff71511c76e9e27ac3072444` |
| `src/components/code-block/vendor/prism-core.min.js` | `e2624d4f66cc5f171cd460896b106630f7666a1e638b42dd9ddefd0ca7758683` |
| `src/components/code-block/vendor/prism-css.min.js` | `8c9760dba7f26ea842016919544dd9b73a78a36d5b07a1e9842c333ed18ab6ae` |
| `src/components/code-block/vendor/prism-diff-highlight.min.js` | `775bfefc886a7d43acc543b7c08cfad67b83a9208e7d6677130ce19a4cacf7d5` |
| `src/components/code-block/vendor/prism-diff-lang.min.js` | `f16816fb2242a84c6ff6715a48c6d0a3e469e3250912cb9f1b755ca537d02f48` |
| `src/components/code-block/vendor/prism-go.min.js` | `1225b4afb593126d4082da5fd2b131aede39831c2b2a62d6b07ea025acd2bf3f` |
| `src/components/code-block/vendor/prism-javascript.min.js` | `0345ea83e12b7b974e953c79a64dea35a40308309449db70b82020fb688ac321` |
| `src/components/code-block/vendor/prism-json.min.js` | `956d86baa5ae7ec4106758f354ac2d140bdcd7fc103dece02f73ed12b8d663e4` |
| `src/components/code-block/vendor/prism-jsx.min.js` | `0c8b80e4d98f6813ef95fd0e7ae2862cc0804ec305e0ad1f99c0a4bb7c28f865` |
| `src/components/code-block/vendor/prism-line-highlight.min.js` | `063ece5bd3ad41dcb2834ce96682fc0f1f0424071537a8f714ec722925c0f8fa` |
| `src/components/code-block/vendor/prism-line-numbers.min.js` | `f5c99feed70b757a4ab0f8bfd80584f773db6694e9e0ce2dab3164fa55a89a35` |
| `src/components/code-block/vendor/prism-markup.min.js` | `879fc9d256c352d980e053857fa707330853b8bfb67ce284ea661a24dec5756e` |
| `src/components/code-block/vendor/prism-python.min.js` | `ed4385685bcf2d4935c8dbbab4bde16603da1329e092d2bf36c3dadd67e9a85c` |
| `src/components/code-block/vendor/prism-rust.min.js` | `8ca261bb964333c717703059de8ff81e80a75d52c637913ef6f982da1ee82acb` |
| `src/components/code-block/vendor/prism-sql.min.js` | `3fc5f8ce69950ec73adc972f061df42aaea78faa4864709134ea2adc083f3a33` |
| `src/components/code-block/vendor/prism-tsx.min.js` | `752c15ed4ff1d03e042b407b332892e1097d5f5e348861e2e26db20d71b349bf` |
| `src/components/code-block/vendor/prism-typescript.min.js` | `852f5513bb9ca9db247f86ecfce74acc91c541749d34929157240518fef8152a` |
| `src/components/scroll-area/vendor/simplebar.css` | `b3d14876bcaeab0ddaba38322ad496a6683ef307162b4d6ff236d34ed62045f8` |
| `src/components/scroll-area/vendor/simplebar.min.js` | `1be06d2afe222d2488d2f861bd4bfea2fb031ff5f50aa261b68e864d682fc660` |

## Generated artifacts

These files are produced from the canonical sources above and from first-party CSS/JS.
Regenerate them with the build scripts; do not hand-edit them.

| Artifact | SHA-256 |
|---|---|
| `dist/prism.js` | `6ec145c164afe89d9d587def658ee49c5c574725e5d480053e3271dfe60a9997` |
| `dist/echarts.js` | `5dfab463093da4b4ea30f2c196fec11738d324993382a3fe3a0d0c2afc41d4c6` |
| `dist/ui-library.js` | `94009bc11ec1518437303c9d11ebb1b6385e48e36735b6778b619fa88ae5fc77` |
| `dist/ui-library.css` | `9de8a19eb9e664267e072057b68e3c6e469933b03a6bf910880bcf5bfc70a339` |

Canonical files: 21.

Licenses and notices live in `licenses/` and `docs/THIRD_PARTY_NOTICES.md`.
