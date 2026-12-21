# Third-party notices

The locally bundled `static/js/zxcvbn.bundle.js` includes the following
third-party software and dictionary data.

## zxcvbn-ts

The bundle includes `@zxcvbn-ts/core` 4.3.0, `@zxcvbn-ts/language-common`
4.2.0, `@zxcvbn-ts/language-en` 4.1.2, `@zxcvbn-ts/language-es-es` 4.1.3,
`@zxcvbn-ts/language-fr` 4.1.3, and `@zxcvbn-ts/dictionary-compression`
3.0.1. These packages are licensed under the MIT License.

Copyright (c) 2024 zxcvbn-ts

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

### zxcvbn-ts dictionary data

The `language-common` package includes data derived from the following sources:

- `passwords.json`: Mark Burnett's ten million passwords release
  ([source article](https://medium.com/xato-security/today-i-am-releasing-ten-million-passwords-b6278bbe7495)).
  The source author states that the dataset is released to the public domain.
  No position is taken here on the legal effect of that dedication in every
  jurisdiction.
  Acknowledgment: Mark Burnett for releasing his 10M password corpus and for
  his 2005 book, *Perfect Passwords: Selection, Protection, Authentication*.
- `diceware.json`: Electronic Frontier Foundation, ["New Wordlists for Random
  Passphrases"](https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases)
  (2016). The wordlist was obtained via the
  [dmuth/diceware repository](https://github.com/dmuth/diceware), whose
  repository is Apache-2.0 licensed and credits the EFF source. No separate
  license is stated for the wordlist itself. The EFF states that its original
  material is licensed under
  [CC BY 4.0](https://www.eff.org/copyright).

The `language-common`, `language-en`, `language-es-es`, and `language-fr`
packages include processed `commonWords.json` data derived from OpenSubtitles
2024 via [OPUS](https://opus.nlpl.eu/), provided by Helsinki-NLP / OPUS. The
source dataset is licensed under the
[Open Data Commons Attribution License (ODC-BY)](https://opendatacommons.org/licenses/by/1-0/).
The package data is a processed derivative (tokenized, frequency-aggregated,
normalized, and filtered). Original data is attributed to subtitle contributors
and rights holders. Redistribution of these package datasets must retain this
notice.

## fastest-levenshtein

The bundle includes `fastest-levenshtein` 1.0.16, licensed under the MIT
License.

Copyright (c) 2020 Kasper Unn Weihe

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
