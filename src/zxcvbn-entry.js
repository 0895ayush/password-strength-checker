import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import * as common from "@zxcvbn-ts/language-common";
import * as english from "@zxcvbn-ts/language-en";
import * as spanish from "@zxcvbn-ts/language-es-es";
import * as french from "@zxcvbn-ts/language-fr";

const languagePackages = { en: english, es: spanish, fr: french };
const estimators = Object.fromEntries(
  Object.entries(languagePackages).map(([language, dictionary]) => [
    language,
    new ZxcvbnFactory({
      translations: dictionary.translations,
      graphs: common.adjacencyGraphs,
      dictionary: { ...common.dictionary, ...dictionary.dictionary },
    }),
  ])
);

window.passwordEstimator = {
  check(password, language) {
    const estimator = estimators[language] || estimators.en;
    return estimator.check(password);
  },
};
