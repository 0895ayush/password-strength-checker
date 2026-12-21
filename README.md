# Password Strength Checker

## Setup

Install Python 3.10 or later, Node.js/npm, and a modern browser. Create and
activate a virtual environment:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

On macOS or Linux:

```sh
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies and build the local estimator bundle:

```sh
python -m pip install -r requirements.txt
npm install
npm run build:zxcvbn
```

The zxcvbn estimator is bundled locally; the app does not load it from a CDN.
Start the application with `python app.py`, then open
`http://127.0.0.1:5000/` in your browser.

## Screenshots

![Password checker interface](screenshots/checker.png)

![Anonymous security dashboard](screenshots/dashboard.png)

## Demonstration

The short WebM demonstration is published as a GitHub Release asset:
[Watch the password checker demo](https://github.com/0895ayush/password-strength-checker/releases/download/demo-v1/password-strength-checker-demo.webm).

## Password length check

`analyzer/password_checker.py` reports the number of characters and a preliminary,
length-only category: 1–7 is weak, 8–11 needs improvement, and 12 or more should
be evaluated further. Empty input is reported separately. Inputs longer than 128
characters are flagged as too long. Length alone does not determine password
strength.

The character analysis also reports whether uppercase letters, lowercase
letters, digits, and non-whitespace symbols are present. These are descriptive
checks, not a complete strength score.

## Common-password check

`analyzer/password_checker.py` loads the educational blocklist in
`data/common_passwords.txt`, normalizes entries case-insensitively, and compares
the entire entered password locally. A match recommends choosing a unique
password. This small list is not comprehensive, and no password is sent to an
external service.

## Predictable-pattern check

`analyzer/pattern_detector.py` looks for prominent sequential runs, repeated
characters or words, common keyboard sequences, and predictable letter-plus-
number combinations. Short fragments are ignored unless they form a substantial
part of the password; the results are educational indicators, not a complete
strength assessment.

## Strength evaluation

`analyzer/strength_evaluator.py` combines length, character diversity, the local
common-password list, and predictable-pattern results. It calculates:

```text
length points       = min(length, 20) * 2
diversity points    = 7.5 * number of present character classes
pattern points      = max(0, 30 - 10 * number of detected patterns)
penalties           = 60 for a common password, plus 60 for supplied personal information
score               = round(clamp(0, 100, points - penalties))
```

The Python evaluator labels a password Weak if it is common, includes supplied
personal information, is shorter than 8 characters, or has a detected pattern.
Strong requires at least 15 characters, at least two character classes, no
common/personal-information/pattern flag, a score of at least 75, and a length
within the 128-character limit. Other results are Medium. Personal-information
matching is skipped unless terms are explicitly passed to the evaluator.

The live browser meter uses the zxcvbn score (0–4) as its main guessability
signal, along with configured length and diversity policy, the local common
password sample, and pattern detections. Its raw score is:

```text
16 * zxcvbn score + min(length, 20) + 3 * character classes
+ max(0, 10 - 10 * detected patterns) - 60 if common
```

That result is clamped to 0–100 and then kept within the displayed category
ranges (Weak 0–39, Medium 40–74, Strong 75–100). The browser labels a password
Weak for a common match, a configured length failure, excessive length, a
detected pattern, or zxcvbn score below 2. Strong requires the configured target
length and character diversity plus zxcvbn score 3 or 4. If the local zxcvbn
bundle is unavailable, the UI says so and uses the basic local signals without
claiming a Strong result.

The 0–100 score and High/Moderate/Lower guessability labels are educational
indicators, not probabilities or guarantees of resistance to an attack. The
checks run locally and do not send the password to an external service.

## Live frontend meter

The page updates its strength meter, analysis checks, and suggestions as the
password is typed. The input is not inside a submitting form, and the JavaScript
does not send it to the server. Its small in-browser common-password set mirrors
`data/common_passwords.txt` and should be kept in sync if that sample list changes.
The meter also uses the locally bundled zxcvbn-ts estimator (English, Spanish,
or French). The combined score remains an educational indicator, not an
attack-resistance probability. Personal information is not checked in the UI.

## Optional generator and breach check

The password generator uses the browser Web Crypto API, ensures every selected
character type is represented, and uses rejection sampling for unbiased
character selection. Generated passwords remain in the page and are not saved.

The optional Have I Been Pwned check runs only after the user selects its button.
SHA-1 is used only as the Pwned Passwords lookup mechanism: the browser computes
the full hash locally and sends only its first five hexadecimal characters to
the range API. The full password and hash suffix stay in browser memory; the
response is checked locally and is not stored. As with any external request,
the service can observe the request and network metadata such as the client IP.
No breach lookup runs while typing.

## Policy, history, and dashboard

`/settings` lets a local administrator configure minimum length (8–64),
recommended target length, maximum accepted length (up to 128), minimum
character-type diversity, and whether anonymous score history is enabled.
Policy values are applied to the live checker and generator. `/dashboard`
summarizes saved score/strength metadata without collecting passwords or
identities. The existing history endpoint remains capped at the configured
number of recent entries.

## Language and theme

The checker supports English, Spanish, and French interface text and zxcvbn
dictionaries, plus a light/dark theme toggle. These preferences are held only
in the current page; neither preferences nor passwords are written to browser
storage.

The bundled estimator and dictionary data include third-party software and
dataset notices; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Browser extensions and an Android application remain future roadmap items; this
project does not include extension or mobile scaffolding.

## Tests and example cases

Run the Python and frontend suites from the project directory:

```powershell
python -m unittest discover -s tests
node tests/test_frontend.js
```

Coverage includes common and short passwords, sequential patterns, a longer
candidate, passphrase-like input, Unicode and spaces, language/theme changes,
generator character constraints, mocked breach-range responses, anonymous
history validation/retention, and ensuring typing does not send a request.
The breach API is mocked in tests; no external service is contacted.

## Limitations

- The local common-password blocklist is a small educational sample, not a
  maintained or exhaustive dataset.
- Length, pattern, diversity, and zxcvbn results are estimates. They do not
  establish a scientifically guaranteed probability of resisting an attack or
  replace a password manager's guidance.
- A negative Pwned Passwords result means only that the checked hash suffix was
  not found in the returned dataset; it does not prove a password is safe.
  Checking externally reveals the five-character hash prefix and network
  metadata (such as IP address) to the service.
- History is anonymous metadata shared by users of this local app, not
  per-account data. The Flask development server and history/dashboard routes
  are not hardened for public production deployment.
- The application does not check personal information unless a caller
  explicitly supplies it to the Python evaluator.

## Improvement suggestions

`analyzer/suggestions.py` generates targeted advice for short passwords,
common-password matches, sequential or repeated patterns, limited character
diversity, and low guessability resistance. Personal-information matching is
only performed when a caller explicitly supplies terms to
`evaluate_password_strength(password, personal_information=[...])`; the app
does not infer or store personal details on its own.

## Flask and SQLite

Run the local Flask app with `python app.py`. The routes are `/`, `/about`,
`/history`, `/settings`, `/dashboard`, and the metadata-only `POST /analyze`.
Live checks stay in the browser; selecting Analyze sends only the score and
strength category for the anonymous history. The endpoint rejects all other
payload fields.

SQLite is stored at `instance/database.db`. The `analysis_history` table contains
only a timestamp, score, and strength category, with no user identifier, and is
limited to the latest 100 entries. `application_settings` contains non-sensitive
settings. `common_passwords` contains SHA-256 digests of the sample blocklist
entries; these digests are lookup identifiers, not password-storage hashes.
User-entered passwords are never written to the database, browser storage,
sessions, or application logs. History is shared by users of the local app;
don't expose it on a public server without adding suitable access controls.
