"use strict";

const passwordInput = document.querySelector("#password");
const visibilityButton = document.querySelector("#toggle-visibility");
const analyzeButton = document.querySelector("#analyze-password");
const historySaveStatus = document.querySelector("#history-save-status");
const strengthMeter = document.querySelector("#strength-meter");
const meterFill = document.querySelector("#meter-fill");
const strengthLabel = document.querySelector("#strength-label");
const resultMessage = document.querySelector("#result-message");
const suggestionsList = document.querySelector("#suggestions-list");
const lengthStatus = document.querySelector("#length-status");
const lengthDetail = document.querySelector("#length-detail");
const commonStatus = document.querySelector("#common-status");
const commonDetail = document.querySelector("#common-detail");
const patternStatus = document.querySelector("#pattern-status");
const patternDetail = document.querySelector("#pattern-detail");
const diversityStatus = document.querySelector("#diversity-status");
const diversityDetail = document.querySelector("#diversity-detail");
const zxcvbnStatus = document.querySelector("#zxcvbn-status");
const zxcvbnDetail = document.querySelector("#zxcvbn-detail");
const breachButton = document.querySelector("#check-breach");
const breachStatus = document.querySelector("#breach-status");
const generatorButton = document.querySelector("#generate-password");
const generatorStatus = document.querySelector("#generator-status");
const languageSelect = document.querySelector("#language-select");
const themeButton = document.querySelector("#toggle-theme");
const generatorLength = document.querySelector("#generator-length");
const generatorLengthOutput = document.querySelector("#generator-length-output");
const shell = document.querySelector("#checker-shell");

const policy = {
  minimumLength: Number(shell?.dataset.policyMinimumLength) || 8,
  targetLength: Number(shell?.dataset.policyTargetLength) || 15,
  maximumLength: Number(shell?.dataset.policyMaximumLength) || 128,
  minimumCharacterTypes: Number(shell?.dataset.policyMinimumCharacterTypes) || 2,
};

const TEXT = {
  en: {
    languageLabel: "Language",
    darkMode: "Dark mode",
    lightMode: "Light mode",
    passwordLabel: "Your password",
    passwordPlaceholder: "Enter a password to check",
    show: "Show",
    hide: "Hide",
    privacyNote: "Your password stays in this browser. Selecting Analyze saves only its score and strength to anonymous history.",
    analyzeButton: "Analyze password",
    generatorTitle: "Password generator",
    generatorLength: "Length",
    generatorTypes: "Include character types",
    uppercase: "Uppercase",
    lowercase: "Lowercase",
    numbers: "Numbers",
    symbols: "Symbols",
    generateButton: "Generate password",
    generatorPrivacy: "Generation uses the browser's cryptographic random-number generator.",
    breachTitle: "Breached-password check",
    breachExplanation: "Optional: checks the password against Pwned Passwords. Only a 5-character SHA-1 prefix is sent to Have I Been Pwned; the password stays in your browser.",
    breachButton: "Check for known breaches",
    breachNotChecked: "Not checked. This makes an external request only when you choose it.",
    strengthHeading: "Strength",
    analysisHeading: "Password analysis",
    guessabilityHeading: "zxcvbn guessability estimate",
    suggestionsHeading: "Suggestions",
    disclaimer: "This local score and zxcvbn estimate are educational indicators, not a probability or guarantee of account security. Personal information is not checked unless supplied separately to the evaluator.",
    notAnalyzed: "Not analyzed",
    typing: "Type to see a live, local estimate.",
    waiting: "Waiting",
    passed: "Passed",
    review: "Review",
    tooLong: "Too long",
    lengthDetail: (length) => `${length} characters; minimum ${policy.minimumLength}, maximum ${policy.maximumLength}.`,
    lengthPending: `Minimum ${policy.minimumLength} characters; maximum ${policy.maximumLength}.`,
    commonDetail: (common) => common ? "Found in the local sample list." : "No match in the local sample list.",
    patternNone: "No prominent pattern detected.",
    diversityDetail: (count) => `${count} of 4 character types detected.`,
    zxcvbnDetail: (score) => `Guessability score ${score} of 4; calculated locally.`,
    scoreMessage: (score, guessability) => `Educational score: ${score}/100. Guessability: ${guessability}.`,
    guessability: ["Very high", "High", "Moderate", "Lower", "Lowest"],
    emptySuggestions: [
      "Use a long, unique password or passphrase.",
      "Avoid common passwords, personal details, and predictable patterns.",
    ],
    breached: (count) => `Found in known breaches (${count.toLocaleString()} occurrences). Choose a different password.`,
    notBreached: "No match in the returned Pwned Passwords range. This does not prove the password is safe.",
    breachError: "The breach check failed. Check your connection and try again.",
    generated: "Generated locally. Copy or use it before leaving this page; it is not saved.",
    selectType: "Select at least one character type.",
    generationError: "Secure password generation is unavailable in this browser.",
    generatorTooShort: "Length must be at least the number of selected character types.",
    analyzeEmpty: "Enter a password first; nothing was saved.",
    saving: "Saving score and strength only...",
    saved: "Saved anonymous score and strength. Your password was not sent.",
    saveError: (message) => `Could not save anonymous history: ${message}. Your password was not sent.`,
    liveNote: "Live analysis stays in this browser. Select Analyze to save only its score and strength.",
    initialSave: "Nothing is saved until you select Analyze password.",
  },
  es: {
    languageLabel: "Idioma",
    darkMode: "Modo oscuro",
    lightMode: "Modo claro",
    passwordLabel: "Tu contraseña",
    passwordPlaceholder: "Escribe una contraseña para analizar",
    show: "Mostrar",
    hide: "Ocultar",
    privacyNote: "La contraseña permanece en este navegador. Al analizar, solo se guardan la puntuación y el nivel en el historial anónimo.",
    analyzeButton: "Analizar contraseña",
    generatorTitle: "Generador de contraseñas",
    generatorLength: "Longitud",
    generatorTypes: "Incluir tipos de caracteres",
    uppercase: "Mayúsculas",
    lowercase: "Minúsculas",
    numbers: "Números",
    symbols: "Símbolos",
    generateButton: "Generar contraseña",
    generatorPrivacy: "La generación usa el generador criptográfico del navegador.",
    breachTitle: "Comprobar contraseñas filtradas",
    breachExplanation: "Opcional: comprueba la contraseña con Pwned Passwords. Solo se envía a Have I Been Pwned un prefijo SHA-1 de 5 caracteres; la contraseña permanece en el navegador.",
    breachButton: "Comprobar filtraciones conocidas",
    breachNotChecked: "Sin comprobar. Solo se realiza una solicitud externa si la eliges.",
    strengthHeading: "Seguridad",
    analysisHeading: "Análisis de contraseña",
    guessabilityHeading: "Estimación zxcvbn",
    suggestionsHeading: "Sugerencias",
    disclaimer: "La puntuación local y la estimación zxcvbn son indicadores educativos, no una probabilidad ni garantía de seguridad. No se comprueban datos personales.",
    notAnalyzed: "Sin analizar",
    typing: "Escribe para ver una estimación local en tiempo real.",
    waiting: "En espera",
    passed: "Correcto",
    review: "Revisar",
    tooLong: "Demasiado larga",
    lengthDetail: (length) => `${length} caracteres; mínimo ${policy.minimumLength}, máximo ${policy.maximumLength}.`,
    lengthPending: `Mínimo ${policy.minimumLength} caracteres; máximo ${policy.maximumLength}.`,
    commonDetail: (common) => common ? "Coincide con la lista local de ejemplos." : "No coincide con la lista local de ejemplos.",
    patternNone: "No se detectaron patrones destacados.",
    diversityDetail: (count) => `Se detectaron ${count} de 4 tipos de caracteres.`,
    zxcvbnDetail: (score) => `Puntuación de estimación: ${score} de 4; cálculo local.`,
    scoreMessage: (score, guessability) => `Puntuación educativa: ${score}/100. Facilidad de adivinación: ${guessability}.`,
    guessability: ["Muy alta", "Alta", "Moderada", "Menor", "La menor"],
    emptySuggestions: [
      "Usa una contraseña o frase larga y única.",
      "Evita contraseñas comunes, datos personales y patrones predecibles.",
    ],
    breached: (count) => `Aparece en filtraciones conocidas (${count.toLocaleString()} veces). Elige otra contraseña.`,
    notBreached: "No aparece en el rango recibido de Pwned Passwords. Esto no demuestra que sea segura.",
    breachError: "No se pudo completar la comprobación. Revisa la conexión e inténtalo de nuevo.",
    generated: "Generada localmente. Úsala antes de salir de esta página; no se guarda.",
    selectType: "Selecciona al menos un tipo de carácter.",
    generationError: "La generación criptográfica no está disponible en este navegador.",
    generatorTooShort: "La longitud debe ser al menos el número de tipos seleccionados.",
    analyzeEmpty: "Escribe una contraseña primero; no se guardó nada.",
    saving: "Guardando solo la puntuación y el nivel...",
    saved: "Se guardaron la puntuación y el nivel anónimos. La contraseña no se envió.",
    saveError: (message) => `No se pudo guardar el historial anónimo: ${message}. La contraseña no se envió.`,
    liveNote: "El análisis en tiempo real permanece en el navegador. Pulsa Analizar para guardar solo la puntuación y el nivel.",
    initialSave: "No se guarda nada hasta que pulses Analizar contraseña.",
  },
  fr: {
    languageLabel: "Langue",
    darkMode: "Mode sombre",
    lightMode: "Mode clair",
    passwordLabel: "Votre mot de passe",
    passwordPlaceholder: "Saisissez un mot de passe à analyser",
    show: "Afficher",
    hide: "Masquer",
    privacyNote: "Votre mot de passe reste dans ce navigateur. L'analyse n'enregistre que le score et le niveau dans l'historique anonyme.",
    analyzeButton: "Analyser le mot de passe",
    generatorTitle: "Générateur de mot de passe",
    generatorLength: "Longueur",
    generatorTypes: "Inclure les types de caractères",
    uppercase: "Majuscules",
    lowercase: "Minuscules",
    numbers: "Chiffres",
    symbols: "Symboles",
    generateButton: "Générer un mot de passe",
    generatorPrivacy: "La génération utilise le générateur cryptographique du navigateur.",
    breachTitle: "Vérification des fuites",
    breachExplanation: "Facultatif : vérifie le mot de passe avec Pwned Passwords. Seul un préfixe SHA-1 de 5 caractères est envoyé à Have I Been Pwned ; le mot de passe reste dans le navigateur.",
    breachButton: "Vérifier les fuites connues",
    breachNotChecked: "Non vérifié. Une requête externe n'est effectuée que si vous le choisissez.",
    strengthHeading: "Robustesse",
    analysisHeading: "Analyse du mot de passe",
    guessabilityHeading: "Estimation zxcvbn",
    suggestionsHeading: "Suggestions",
    disclaimer: "Le score local et l'estimation zxcvbn sont des indicateurs éducatifs, pas une probabilité ni une garantie de sécurité. Aucune donnée personnelle n'est vérifiée.",
    notAnalyzed: "Non analysé",
    typing: "Saisissez du texte pour obtenir une estimation locale en direct.",
    waiting: "En attente",
    passed: "Validé",
    review: "À revoir",
    tooLong: "Trop long",
    lengthDetail: (length) => `${length} caractères ; minimum ${policy.minimumLength}, maximum ${policy.maximumLength}.`,
    lengthPending: `Minimum ${policy.minimumLength} caractères ; maximum ${policy.maximumLength}.`,
    commonDetail: (common) => common ? "Présent dans la liste locale d'exemples." : "Absent de la liste locale d'exemples.",
    patternNone: "Aucun motif notable détecté.",
    diversityDetail: (count) => `${count} types de caractères sur 4 détectés.`,
    zxcvbnDetail: (score) => `Score d'estimation : ${score} sur 4 ; calcul local.`,
    scoreMessage: (score, guessability) => `Score éducatif : ${score}/100. Facilité de devinette : ${guessability}.`,
    guessability: ["Très élevée", "Élevée", "Modérée", "Faible", "Très faible"],
    emptySuggestions: [
      "Utilisez un mot de passe ou une phrase longue et unique.",
      "Évitez les mots de passe courants, les données personnelles et les motifs prévisibles.",
    ],
    breached: (count) => `Présent dans des fuites connues (${count.toLocaleString()} occurrences). Choisissez-en un autre.`,
    notBreached: "Aucune correspondance dans la plage Pwned Passwords reçue. Cela ne garantit pas sa sécurité.",
    breachError: "La vérification a échoué. Vérifiez votre connexion et réessayez.",
    generated: "Généré localement. Utilisez-le avant de quitter cette page ; il n'est pas enregistré.",
    selectType: "Sélectionnez au moins un type de caractère.",
    generationError: "La génération sécurisée n'est pas disponible dans ce navigateur.",
    generatorTooShort: "La longueur doit être au moins égale au nombre de types sélectionnés.",
    analyzeEmpty: "Saisissez d'abord un mot de passe ; rien n'a été enregistré.",
    saving: "Enregistrement du score et du niveau uniquement...",
    saved: "Score et niveau anonymes enregistrés. Votre mot de passe n'a pas été envoyé.",
    saveError: (message) => `Impossible d'enregistrer l'historique anonyme : ${message}. Votre mot de passe n'a pas été envoyé.`,
    liveNote: "L'analyse en direct reste dans le navigateur. Cliquez sur Analyser pour enregistrer le score et le niveau uniquement.",
    initialSave: "Rien n'est enregistré avant de cliquer sur Analyser le mot de passe.",
  },
};

let currentLanguage = "en";
let breachRequestId = 0;

// This mirrors the educational entries in data/common_passwords.txt.
const COMMON_PASSWORDS = new Set([
  "123456",
  "password",
  "123456789",
  "qwerty",
  "admin",
  "password123",
  "welcome",
  "admin123",
]);
const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

const PATTERN_TRANSLATIONS = {
  en: {
    "Sequential numerical pattern": "Sequential numerical pattern",
    "Sequential alphabetical pattern": "Sequential alphabetical pattern",
    "Repeated characters": "Repeated characters",
    "Common keyboard sequence": "Common keyboard sequence",
    "Repeated words": "Repeated words",
    "Predictable combination": "Predictable combination",
  },
  es: {
    "Sequential numerical pattern": "Secuencia numérica",
    "Sequential alphabetical pattern": "Secuencia alfabética",
    "Repeated characters": "Caracteres repetidos",
    "Common keyboard sequence": "Secuencia de teclado común",
    "Repeated words": "Palabras repetidas",
    "Predictable combination": "Combinación predecible",
  },
  fr: {
    "Sequential numerical pattern": "Séquence numérique",
    "Sequential alphabetical pattern": "Séquence alphabétique",
    "Repeated characters": "Caractères répétés",
    "Common keyboard sequence": "Séquence de clavier courante",
    "Repeated words": "Mots répétés",
    "Predictable combination": "Combinaison prévisible",
  },
};
const STRENGTH_TRANSLATIONS = {
  en: { Weak: "Weak", Medium: "Medium", Strong: "Strong" },
  es: { Weak: "Débil", Medium: "Media", Strong: "Fuerte" },
  fr: { Weak: "Faible", Medium: "Moyenne", Strong: "Forte" },
};

const SUGGESTION_TRANSLATIONS = {
  en: {
    "Avoid commonly used passwords; choose a unique alternative.": "Avoid commonly used passwords; choose a unique alternative.",
    "Keep the password within the supported 128-character limit.": `Keep the password within the supported ${policy.maximumLength}-character limit.`,
    "Password is too short. Use a longer password or passphrase, at least 8 characters.": `Password is too short. Use at least ${policy.minimumLength} characters.`,
    "Use a longer password or passphrase; aim for at least 15 characters.": `Use a longer password or passphrase; aim for at least ${policy.targetLength} characters.`,
    "Consider adding another character type or choosing a longer passphrase.": "Consider adding another character type or choosing a longer passphrase.",
    "Avoid sequential numbers or letters and predictable combinations.": "Avoid sequential numbers or letters and predictable combinations.",
    "Avoid predictable repetitions.": "Avoid predictable repetitions.",
    "Avoid common keyboard sequences.": "Avoid common keyboard sequences.",
    "Choose a longer, less predictable password.": "Choose a longer, less predictable password.",
    "Keep this password unique to this account and do not reuse it.": "Keep this password unique to this account and do not reuse it.",
  },
  es: {
    "Avoid commonly used passwords; choose a unique alternative.": "Evita contraseñas comunes y elige una alternativa única.",
    "Keep the password within the supported 128-character limit.": `No superes el límite de ${policy.maximumLength} caracteres.`,
    "Password is too short. Use a longer password or passphrase, at least 8 characters.": `La contraseña es demasiado corta. Usa al menos ${policy.minimumLength} caracteres.`,
    "Use a longer password or passphrase; aim for at least 15 characters.": `Usa una contraseña o frase más larga; intenta alcanzar ${policy.targetLength} caracteres.`,
    "Consider adding another character type or choosing a longer passphrase.": "Añade otro tipo de carácter o elige una frase más larga.",
    "Avoid sequential numbers or letters and predictable combinations.": "Evita secuencias de números o letras y combinaciones predecibles.",
    "Avoid predictable repetitions.": "Evita las repeticiones predecibles.",
    "Avoid common keyboard sequences.": "Evita las secuencias de teclado comunes.",
    "Choose a longer, less predictable password.": "Elige una contraseña más larga y menos predecible.",
    "Keep this password unique to this account and do not reuse it.": "Usa esta contraseña solo para esta cuenta y no la reutilices.",
  },
  fr: {
    "Avoid commonly used passwords; choose a unique alternative.": "Évitez les mots de passe courants et choisissez une alternative unique.",
    "Keep the password within the supported 128-character limit.": `Ne dépassez pas la limite de ${policy.maximumLength} caractères.`,
    "Password is too short. Use a longer password or passphrase, at least 8 characters.": `Le mot de passe est trop court. Utilisez au moins ${policy.minimumLength} caractères.`,
    "Use a longer password or passphrase; aim for at least 15 characters.": `Utilisez un mot de passe ou une phrase plus longue ; visez ${policy.targetLength} caractères.`,
    "Consider adding another character type or choosing a longer passphrase.": "Ajoutez un type de caractère ou choisissez une phrase plus longue.",
    "Avoid sequential numbers or letters and predictable combinations.": "Évitez les séquences de chiffres ou de lettres et les combinaisons prévisibles.",
    "Avoid predictable repetitions.": "Évitez les répétitions prévisibles.",
    "Avoid common keyboard sequences.": "Évitez les séquences de clavier courantes.",
    "Choose a longer, less predictable password.": "Choisissez un mot de passe plus long et moins prévisible.",
    "Keep this password unique to this account and do not reuse it.": "Réservez ce mot de passe à ce compte et ne le réutilisez pas.",
  },
};

function text(key, ...values) {
  const entry = TEXT[currentLanguage][key];
  return typeof entry === "function" ? entry(...values) : entry;
}

function applyLanguage(language) {
  currentLanguage = Object.prototype.hasOwnProperty.call(TEXT, language) ? language : "en";
  document.documentElement.lang = currentLanguage;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const translated = text(element.dataset.i18n);
    if (translated) {
      element.textContent = translated;
    }
  });
  passwordInput.placeholder = text("passwordPlaceholder");
  visibilityButton.textContent = text(passwordInput.type === "text" ? "hide" : "show");
  themeButton.textContent = text(document.body.dataset.theme === "dark" ? "lightMode" : "darkMode");
  if (!passwordInput.value) {
    resetAnalysis();
  } else {
    updateAnalysis();
  }
  historySaveStatus.textContent = passwordInput.value
    ? text("liveNote")
    : text("initialSave");
  generatorStatus.textContent = "";
}

function localizePattern(pattern) {
  return PATTERN_TRANSLATIONS[currentLanguage][pattern] || pattern;
}

function localizeStrength(strength) {
  return STRENGTH_TRANSLATIONS[currentLanguage][strength];
}

function localizeSuggestion(suggestion) {
  if (suggestion.startsWith("Password is too short.")) {
    return {
      en: `Password is too short. Use at least ${policy.minimumLength} characters.`,
      es: `La contraseña es demasiado corta. Usa al menos ${policy.minimumLength} caracteres.`,
      fr: `Le mot de passe est trop court. Utilisez au moins ${policy.minimumLength} caractères.`,
    }[currentLanguage];
  }
  if (suggestion.startsWith("Use a longer password or passphrase;")) {
    return {
      en: `Use a longer password or passphrase; aim for at least ${policy.targetLength} characters.`,
      es: `Usa una contraseña o frase más larga; intenta alcanzar ${policy.targetLength} caracteres.`,
      fr: `Utilisez un mot de passe ou une phrase plus longue ; visez ${policy.targetLength} caractères.`,
    }[currentLanguage];
  }
  if (suggestion.startsWith("Keep the password within")) {
    return {
      en: `Keep the password within the supported ${policy.maximumLength}-character limit.`,
      es: `No superes el límite de ${policy.maximumLength} caracteres.`,
      fr: `Ne dépassez pas la limite de ${policy.maximumLength} caractères.`,
    }[currentLanguage];
  }
  return SUGGESTION_TRANSLATIONS[currentLanguage][suggestion] || suggestion;
}

function getPasswordLength(password) {
  return Array.from(password).length;
}

function longestSequentialRun(value) {
  let longest = 1;
  let currentLength = 1;
  let direction = 0;

  for (let index = 1; index < value.length; index += 1) {
    const difference = value.charCodeAt(index) - value.charCodeAt(index - 1);
    if (difference === 1 || difference === -1) {
      currentLength = difference === direction ? currentLength + 1 : 2;
      direction = difference;
      longest = Math.max(longest, currentLength);
    } else {
      currentLength = 1;
      direction = 0;
    }
  }

  return longest;
}

function hasKeyboardSequence(password) {
  const minimumLength = Math.max(5, Math.ceil(getPasswordLength(password) / 2));
  const normalized = password.toLowerCase();

  return KEYBOARD_ROWS.some((row) => {
    return [row, [...row].reverse().join("")].some((layout) => {
      for (let start = 0; start <= layout.length - minimumLength; start += 1) {
        if (normalized.includes(layout.slice(start, start + minimumLength))) {
          return true;
        }
      }
      return false;
    });
  });
}

function findPatterns(password) {
  const normalized = password.toLowerCase();
  const passwordLength = getPasswordLength(password);
  const minimumSequenceLength = Math.max(4, Math.ceil(passwordLength / 2));
  const patterns = [];
  const numberRuns = password.match(/[0-9]+/g) || [];
  const letterRuns = normalized.match(/[a-z]+/g) || [];

  if (numberRuns.some((run) => longestSequentialRun(run) >= minimumSequenceLength)) {
    patterns.push("Sequential numerical pattern");
  }
  if (letterRuns.some((run) => longestSequentialRun(run) >= minimumSequenceLength)) {
    patterns.push("Sequential alphabetical pattern");
  }

  const repeatedRuns = password.match(/(.)\1{3,}/gu) || [];
  if (repeatedRuns.some((run) => getPasswordLength(run) >= minimumSequenceLength)) {
    patterns.push("Repeated characters");
  }
  if (hasKeyboardSequence(password)) {
    patterns.push("Common keyboard sequence");
  }

  const words = normalized.match(/[a-z]{3,}/g) || [];
  const repeatedWords =
    new Set(words).size !== words.length ||
    (/^([a-z]{3,})\1+$/.test(normalized) && !/^(.)\1+$/.test(password));
  if (repeatedWords) {
    patterns.push("Repeated words");
  }

  const minimumCombinationLength = Math.max(6, Math.ceil(passwordLength / 2));
  const combinations = normalized.matchAll(/([a-z]+)(\d+)|(\d+)([a-z]+)/g);
  for (const match of combinations) {
    const letters = match[1] || match[4];
    const numbers = match[2] || match[3];
    if (
      match[0].length >= minimumCombinationLength &&
      letters.length >= 3 &&
      longestSequentialRun(numbers) >= 4
    ) {
      patterns.push("Predictable combination");
      break;
    }
  }

  return patterns;
}

function analyzePassword(password) {
  const length = getPasswordLength(password);
  const characterClasses = [
    /\p{Lu}/u.test(password),
    /\p{Ll}/u.test(password),
    /\p{N}/u.test(password),
    /[^\p{L}\p{N}\s]/u.test(password),
  ].filter(Boolean).length;
  const isCommon = COMMON_PASSWORDS.has(password.toLowerCase());
  const patterns = findPatterns(password);
  const tooLong = length > policy.maximumLength;
  const zxcvbnResult = globalThis.passwordEstimator?.check(password, currentLanguage) || null;
  const zxcvbnScore = Number.isInteger(zxcvbnResult?.score) ? zxcvbnResult.score : null;
  const rawScore =
    (zxcvbnScore === null ? Math.min(length, 20) * 2 : zxcvbnScore * 16) +
    Math.min(length, 20) +
    characterClasses * 3 +
    Math.max(0, 10 - patterns.length * 10) -
    (isCommon ? 60 : 0);
  let score = Math.round(Math.max(0, Math.min(100, rawScore)));
  let strength;

  if (
    isCommon ||
    length < policy.minimumLength ||
    tooLong ||
    patterns.length > 0 ||
    (zxcvbnScore !== null && zxcvbnScore < 2)
  ) {
    strength = "Weak";
  } else if (
    length >= policy.targetLength &&
    characterClasses >= policy.minimumCharacterTypes &&
    zxcvbnScore !== null &&
    zxcvbnScore >= 3
  ) {
    strength = "Strong";
  } else {
    strength = "Medium";
  }

  if (strength === "Weak") {
    score = Math.min(score, 39);
  } else if (strength === "Medium") {
    score = Math.max(40, Math.min(score, 74));
  } else {
    score = Math.max(75, score);
  }
  const guessability =
    zxcvbnScore === null
      ? currentLanguage === "en"
        ? "Unavailable"
        : currentLanguage === "es"
          ? "No disponible"
          : "Indisponible"
      : TEXT[currentLanguage].guessability[zxcvbnScore];

  const suggestions = [];

  if (isCommon) {
    suggestions.push("Avoid commonly used passwords; choose a unique alternative.");
  }
  if (tooLong) {
    suggestions.push(`Keep the password within the supported ${policy.maximumLength}-character limit.`);
  } else if (length < policy.targetLength) {
    suggestions.push(
      length < policy.minimumLength
        ? `Password is too short. Use at least ${policy.minimumLength} characters.`
        : `Use a longer password or passphrase; aim for at least ${policy.targetLength} characters.`
    );
  }
  if (characterClasses < policy.minimumCharacterTypes) {
    suggestions.push("Consider adding another character type or choosing a longer passphrase.");
  }
  if (
    patterns.includes("Sequential numerical pattern") ||
    patterns.includes("Sequential alphabetical pattern") ||
    patterns.includes("Predictable combination")
  ) {
    suggestions.push("Avoid sequential numbers or letters and predictable combinations.");
  }
  if (patterns.includes("Repeated characters") || patterns.includes("Repeated words")) {
    suggestions.push("Avoid predictable repetitions.");
  }
  if (patterns.includes("Common keyboard sequence")) {
    suggestions.push("Avoid common keyboard sequences.");
  }
  if (
    (strength === "Medium" || zxcvbnScore === null) &&
    !isCommon &&
    patterns.length === 0 &&
    characterClasses < policy.minimumCharacterTypes
  ) {
    suggestions.push("Choose a longer, less predictable password.");
  }
  if (suggestions.length === 0) {
    suggestions.push("Keep this password unique to this account and do not reuse it.");
  }

  return {
    score,
    strength,
    guessability,
    zxcvbnScore,
    length,
    characterClasses,
    isCommon,
    patterns,
    suggestions,
    tooLong,
  };
}

function setCheck(statusElement, detailElement, status, state, detail) {
  statusElement.textContent = status;
  statusElement.dataset.state = state;
  detailElement.textContent = detail;
}

function renderSuggestions(suggestions) {
  suggestionsList.replaceChildren();
  suggestions.forEach((message) => {
    const item = document.createElement("li");
    item.textContent = localizeSuggestion(message);
    suggestionsList.append(item);
  });
}

function resetAnalysis() {
  strengthLabel.textContent = text("notAnalyzed");
  strengthMeter.removeAttribute("data-strength");
  strengthMeter.setAttribute("aria-valuenow", "0");
  strengthMeter.setAttribute("aria-valuetext", text("notAnalyzed"));
  meterFill.style.width = "0";
  resultMessage.textContent = text("typing");
  setCheck(lengthStatus, lengthDetail, text("waiting"), "pending", text("lengthPending"));
  setCheck(commonStatus, commonDetail, text("waiting"), "pending", text("commonDetail", false));
  setCheck(
    patternStatus,
    patternDetail,
    text("waiting"),
    "pending",
    currentLanguage === "en"
      ? "Sequences, repeats, and keyboard patterns."
      : currentLanguage === "es"
        ? "Secuencias, repeticiones y patrones de teclado."
        : "Séquences, répétitions et motifs de clavier."
  );
  setCheck(
    diversityStatus,
    diversityDetail,
    text("waiting"),
    "pending",
    currentLanguage === "en"
      ? "Uppercase, lowercase, numbers, and symbols."
      : currentLanguage === "es"
        ? "Mayúsculas, minúsculas, números y símbolos."
        : "Majuscules, minuscules, chiffres et symboles."
  );
  setCheck(
    zxcvbnStatus,
    zxcvbnDetail,
    text("waiting"),
    "pending",
    currentLanguage === "en"
      ? "Runs locally using the selected language."
      : currentLanguage === "es"
        ? "Se ejecuta localmente en el idioma seleccionado."
        : "Calculé localement dans la langue sélectionnée."
  );
  renderSuggestions(text("emptySuggestions"));
  breachRequestId += 1;
  breachButton.disabled = true;
  breachStatus.textContent = text("breachNotChecked");
}

function updateAnalysis() {
  const password = passwordInput.value;
  if (!password) {
    resetAnalysis();
    return null;
  }

  const result = analyzePassword(password);
  strengthLabel.textContent = localizeStrength(result.strength);
  strengthMeter.dataset.strength = result.strength.toLowerCase();
  strengthMeter.setAttribute("aria-valuenow", String(result.score));
  strengthMeter.setAttribute(
    "aria-valuetext",
    `${localizeStrength(result.strength)}, ${result.score} out of 100; guessability ${result.guessability}`
  );
  meterFill.style.width = `${result.score}%`;
  resultMessage.textContent = text("scoreMessage", result.score, result.guessability);

  const lengthPassed = result.length >= policy.minimumLength && !result.tooLong;
  setCheck(
    lengthStatus,
    lengthDetail,
    result.tooLong ? text("tooLong") : lengthPassed ? text("passed") : text("review"),
    lengthPassed ? "pass" : "review",
    text("lengthDetail", result.length)
  );
  setCheck(
    commonStatus,
    commonDetail,
    result.isCommon ? text("review") : text("passed"),
    result.isCommon ? "review" : "pass",
    text("commonDetail", result.isCommon)
  );
  setCheck(
    patternStatus,
    patternDetail,
    result.patterns.length ? text("review") : text("passed"),
    result.patterns.length ? "review" : "pass",
    result.patterns.length
      ? result.patterns.map(localizePattern).join(", ")
      : text("patternNone")
  );
  setCheck(
    diversityStatus,
    diversityDetail,
    result.characterClasses >= policy.minimumCharacterTypes ? text("passed") : text("review"),
    result.characterClasses >= policy.minimumCharacterTypes ? "pass" : "review",
    text("diversityDetail", result.characterClasses)
  );
  setCheck(
    zxcvbnStatus,
    zxcvbnDetail,
    result.zxcvbnScore !== null && result.zxcvbnScore >= 3
      ? text("passed")
      : text("review"),
    result.zxcvbnScore !== null && result.zxcvbnScore >= 3 ? "pass" : "review",
    result.zxcvbnScore === null
      ? currentLanguage === "en"
        ? "Local guessability estimate is unavailable."
        : currentLanguage === "es"
          ? "La estimación local no está disponible."
          : "L'estimation locale est indisponible."
      : text("zxcvbnDetail", result.zxcvbnScore)
  );
  renderSuggestions(result.suggestions);
  breachRequestId += 1;
  breachButton.disabled = false;
  breachStatus.textContent = text("breachNotChecked");
  return result;
}

async function saveAnonymousAnalysis(result) {
  historySaveStatus.textContent = text("saving");
  try {
    const response = await fetch(analyzeButton.dataset.analysisEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score: result.score, strength: result.strength }),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || "The server rejected the history entry.");
    }
    historySaveStatus.textContent = text("saved");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown network error";
    historySaveStatus.textContent = text("saveError", message);
  }
}

function secureRandomIndex(maximum) {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.getRandomValues || maximum < 1 || maximum > 256) {
    throw new Error("Secure random-number generation is unavailable.");
  }
  const range = Math.floor(256 / maximum) * maximum;
  const bytes = new Uint8Array(1);
  let value;
  do {
    cryptoApi.getRandomValues(bytes);
    value = bytes[0];
  } while (value >= range);
  return value % maximum;
}

function generatePassword() {
  const groups = [
    { id: "#generator-uppercase", characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
    { id: "#generator-lowercase", characters: "abcdefghijklmnopqrstuvwxyz" },
    { id: "#generator-numbers", characters: "0123456789" },
    { id: "#generator-symbols", characters: "!@#$%^&*()-_=+[]{}:,.?" },
  ].filter((group) => document.querySelector(group.id).checked);

  if (groups.length === 0) {
    generatorStatus.textContent = text("selectType");
    return;
  }
  const length = Number(generatorLength.value);
  if (length < groups.length) {
    generatorStatus.textContent = text("generatorTooShort");
    return;
  }

  try {
    const characters = groups.map(
      (group) => group.characters[secureRandomIndex(group.characters.length)]
    );
    const alphabet = groups.map((group) => group.characters).join("");
    while (characters.length < length) {
      characters.push(alphabet[secureRandomIndex(alphabet.length)]);
    }
    for (let index = characters.length - 1; index > 0; index -= 1) {
      const swapIndex = secureRandomIndex(index + 1);
      [characters[index], characters[swapIndex]] = [characters[swapIndex], characters[index]];
    }
    passwordInput.value = characters.join("");
    updateAnalysis();
    historySaveStatus.textContent = text("initialSave");
    generatorStatus.textContent = text("generated");
  } catch {
    generatorStatus.textContent = text("generationError");
  }
}

async function checkPasswordBreach() {
  const password = passwordInput.value;
  if (!password) {
    breachStatus.textContent = text("analyzeEmpty");
    return;
  }
  const requestId = ++breachRequestId;
  breachButton.disabled = true;
  breachStatus.textContent =
    currentLanguage === "en"
      ? "Checking with a 5-character hash prefix..."
      : currentLanguage === "es"
        ? "Comprobando con un prefijo hash de 5 caracteres..."
        : "Vérification avec un préfixe de hachage de 5 caractères...";

  try {
    const cryptoApi = globalThis.crypto;
    if (!cryptoApi?.subtle || typeof TextEncoder === "undefined") {
      throw new Error("Secure browser cryptography is unavailable.");
    }
    const digest = await cryptoApi.subtle.digest(
      "SHA-1",
      new TextEncoder().encode(password)
    );
    const hash = Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("").toUpperCase();
    const response = await fetch(
      `https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`,
      { headers: { "Add-Padding": "true" }, cache: "no-store" }
    );
    if (!response.ok) {
      throw new Error(`The breach service returned HTTP ${response.status}.`);
    }
    const body = await response.text();
    let occurrenceCount = 0;
    for (const line of body.split(/\r?\n/)) {
      const separator = line.indexOf(":");
      if (separator > 0 && line.slice(0, separator).toUpperCase() === hash.slice(5)) {
        occurrenceCount = Number.parseInt(line.slice(separator + 1), 10) || 0;
        break;
      }
    }
    if (requestId === breachRequestId) {
      breachStatus.textContent = occurrenceCount
        ? text("breached", occurrenceCount)
        : text("notBreached");
    }
  } catch (error) {
    if (requestId === breachRequestId) {
      const detail = error instanceof Error ? error.message : "Unknown error";
      breachStatus.textContent = `${text("breachError")} ${detail}`;
    }
  } finally {
    if (requestId === breachRequestId) {
      breachButton.disabled = false;
    }
  }
}

visibilityButton.addEventListener("click", () => {
  const isVisible = passwordInput.type === "text";
  passwordInput.type = isVisible ? "password" : "text";
  visibilityButton.textContent = text(isVisible ? "show" : "hide");
  visibilityButton.setAttribute("aria-pressed", String(!isVisible));
});

passwordInput.addEventListener("input", () => {
  updateAnalysis();
  historySaveStatus.textContent = text("liveNote");
});
analyzeButton.addEventListener("click", () => {
  const result = updateAnalysis();
  if (!result) {
    passwordInput.focus();
    historySaveStatus.textContent = text("analyzeEmpty");
    return;
  }
  void saveAnonymousAnalysis(result);
});
breachButton.addEventListener("click", () => void checkPasswordBreach());
generatorButton.addEventListener("click", generatePassword);
generatorLength.addEventListener("input", () => {
  generatorLengthOutput.value = generatorLength.value;
  generatorLengthOutput.textContent = generatorLength.value;
});
languageSelect.addEventListener("change", () => applyLanguage(languageSelect.value));
themeButton.addEventListener("click", () => {
  const isDark = document.body.dataset.theme !== "dark";
  document.body.dataset.theme = isDark ? "dark" : "light";
  themeButton.textContent = text(isDark ? "lightMode" : "darkMode");
  themeButton.setAttribute("aria-pressed", String(isDark));
});
historySaveStatus.textContent = text("initialSave");
applyLanguage(languageSelect.value || "en");