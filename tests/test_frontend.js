const assert = require("assert");
const crypto = require("crypto");
const fs = require("fs");
const { TextEncoder } = require("util");
const vm = require("vm");

class MockElement {
  constructor() {
    this.value = "";
    this.type = "";
    this.textContent = "";
    this.placeholder = "";
    this.style = {};
    this.dataset = {};
    this.attributes = {};
    this.children = [];
    this.listeners = {};
    this.checked = false;
    this.disabled = false;
  }

  addEventListener(name, callback) {
    this.listeners[name] = callback;
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }

  getAttribute(name) {
    return this.attributes[name];
  }

  removeAttribute(name) {
    delete this.attributes[name];
  }

  append(child) {
    this.children.push(child);
  }

  replaceChildren(...children) {
    this.children = children;
  }

  focus() {
    this.focused = true;
  }
}

async function run() {
  const selectors = [
    "#password",
    "#toggle-visibility",
    "#analyze-password",
    "#history-save-status",
    "#strength-meter",
    "#meter-fill",
    "#strength-label",
    "#result-message",
    "#suggestions-list",
    "#length-status",
    "#length-detail",
    "#common-status",
    "#common-detail",
    "#pattern-status",
    "#pattern-detail",
    "#diversity-status",
    "#diversity-detail",
    "#zxcvbn-status",
    "#zxcvbn-detail",
    "#check-breach",
    "#breach-status",
    "#generate-password",
    "#generator-status",
    "#language-select",
    "#toggle-theme",
    "#generator-length",
    "#generator-length-output",
    "#generator-uppercase",
    "#generator-lowercase",
    "#generator-numbers",
    "#generator-symbols",
    "#checker-shell",
  ];
  const elements = new Map(selectors.map((selector) => [selector, new MockElement()]));
  elements.get("#password").type = "password";
  elements.get("#analyze-password").dataset.analysisEndpoint = "/analyze";
  elements.get("#strength-meter").attributes["aria-valuemax"] = "100";
  elements.get("#language-select").value = "en";
  elements.get("#generator-length").value = "15";
  elements.get("#checker-shell").dataset = {
    policyMinimumLength: "8",
    policyTargetLength: "15",
    policyMaximumLength: "128",
    policyMinimumCharacterTypes: "2",
  };
  for (const selector of [
    "#generator-uppercase",
    "#generator-lowercase",
    "#generator-numbers",
    "#generator-symbols",
  ]) {
    elements.get(selector).checked = true;
  }

  const requests = [];
  const document = {
    body: { dataset: { theme: "light" } },
    documentElement: { lang: "en" },
    querySelector: (selector) => elements.get(selector),
    querySelectorAll: () => [],
    createElement: () => new MockElement(),
  };
  const breachHash = crypto.createHash("sha1").update("password").digest("hex").toUpperCase();
  const fetch = async (url, options) => {
    requests.push({ url, options });
    if (url.startsWith("https://api.pwnedpasswords.com/range/")) {
      return {
        ok: true,
        status: 200,
        text: async () => `${breachHash.slice(5)}:42\n${"A".repeat(35)}:1\n`,
      };
    }
    return { ok: true, status: 201, json: async () => ({ saved: true }) };
  };
  const context = {
    document,
    fetch,
    crypto: crypto.webcrypto,
    TextEncoder,
    Uint8Array,
    setImmediate,
    console,
  };
  context.window = context;
  vm.runInNewContext(fs.readFileSync("static/js/zxcvbn.bundle.js", "utf8"), context);
  vm.runInNewContext(fs.readFileSync("static/js/script.js", "utf8"), context);

  const password = elements.get("#password");
  const input = () => password.listeners.input();
  const label = elements.get("#strength-label");
  const status = (selector) => elements.get(selector).textContent;
  const analyzeRequests = () => requests.filter((request) => request.url === "/analyze");

  assert.strictEqual(label.textContent, "Not analyzed");
  elements.get("#analyze-password").listeners.click();
  assert.strictEqual(password.focused, true);
  assert.match(elements.get("#history-save-status").textContent, /Enter a password/);

  for (const commonPassword of ["123456", "password", "admin123"]) {
    password.value = commonPassword;
    input();
    assert.strictEqual(label.textContent, "Weak");
    assert.strictEqual(status("#common-status"), "Review");
  }

  password.value = "r4!n";
  input();
  assert.strictEqual(label.textContent, "Weak");
  assert.match(elements.get("#suggestions-list").children[0].textContent, /too short/i);

  password.value = "Password123456789";
  input();
  assert.strictEqual(status("#pattern-status"), "Review");
  assert.match(elements.get("#pattern-detail").textContent, /Sequential numerical pattern/);

  password.value = "Cedar!Orbit7Harbor";
  input();
  assert.strictEqual(label.textContent, "Strong");
  assert.strictEqual(requests.length, 0, "typing must not send a request");

  password.value = "violet-orbit-lantern-abc-123-x7k9m2";
  input();
  assert.strictEqual(status("#pattern-status"), "Passed");
  assert.strictEqual(label.textContent, "Strong");

  password.value = "密码🔒";
  input();
  assert.strictEqual(elements.get("#length-detail").textContent.startsWith("3 characters"), true);
  assert.strictEqual(label.textContent, "Weak");

  password.value = "   ";
  input();
  assert.strictEqual(elements.get("#length-detail").textContent.startsWith("3 characters"), true);
  assert.strictEqual(label.textContent, "Weak");

  elements.get("#language-select").value = "es";
  elements.get("#language-select").listeners.change();
  assert.strictEqual(password.placeholder, "Escribe una contraseña para analizar");
  assert.strictEqual(label.textContent, "Débil");
  elements.get("#language-select").value = "en";
  elements.get("#language-select").listeners.change();
  elements.get("#toggle-theme").listeners.click();
  assert.strictEqual(document.body.dataset.theme, "dark");
  assert.strictEqual(elements.get("#toggle-theme").getAttribute("aria-pressed"), "true");

  elements.get("#generate-password").listeners.click();
  assert.strictEqual(password.value.length, 15);
  assert.match(password.value, /[A-Z]/);
  assert.match(password.value, /[a-z]/);
  assert.match(password.value, /\d/);
  assert.match(password.value, /[^A-Za-z0-9]/);
  assert.match(status("#generator-status"), /Generated locally/);
  for (const selector of [
    "#generator-uppercase",
    "#generator-lowercase",
    "#generator-numbers",
    "#generator-symbols",
  ]) {
    elements.get(selector).checked = false;
  }
  elements.get("#generate-password").listeners.click();
  assert.match(status("#generator-status"), /Select at least one/);
  elements.get("#generator-lowercase").checked = true;
  elements.get("#generator-numbers").checked = true;
  elements.get("#generator-length").value = "1";
  elements.get("#generate-password").listeners.click();
  assert.match(status("#generator-status"), /at least the number of selected/);
  elements.get("#generator-length").value = "15";
  for (const selector of [
    "#generator-uppercase",
    "#generator-lowercase",
    "#generator-numbers",
    "#generator-symbols",
  ]) {
    elements.get(selector).checked = true;
  }

  password.value = "Cedar!Orbit7Harbor";
  input();
  elements.get("#analyze-password").listeners.click();
  await new Promise((resolve) => setImmediate(resolve));
  assert.strictEqual(analyzeRequests().length, 1);
  const metadataPayload = JSON.parse(analyzeRequests()[0].options.body);
  assert.deepStrictEqual(Object.keys(metadataPayload).sort(), ["score", "strength"]);
  assert.strictEqual(metadataPayload.strength, "Strong");
  assert.ok(!analyzeRequests()[0].options.body.includes(password.value));
  assert.match(elements.get("#history-save-status").textContent, /password was not sent/i);

  password.value = "password";
  input();
  elements.get("#check-breach").listeners.click();
  await new Promise((resolve) => setTimeout(resolve, 30));
  const breachRequest = requests.find((request) =>
    request.url.startsWith("https://api.pwnedpasswords.com/range/")
  );
  assert.ok(breachRequest);
  assert.strictEqual(breachRequest.url, `https://api.pwnedpasswords.com/range/${breachHash.slice(0, 5)}`);
  assert.strictEqual(breachRequest.options.headers["Add-Padding"], "true");
  assert.strictEqual(breachRequest.options.cache, "no-store");
  assert.match(status("#breach-status"), /42 occurrences/);
  assert.match(breachRequest.url, /\/range\/[0-9A-F]{5}$/);

  const visibility = elements.get("#toggle-visibility");
  visibility.listeners.click();
  assert.strictEqual(password.type, "text");
  visibility.listeners.click();
  assert.strictEqual(password.type, "password");

  password.value = "";
  input();
  assert.strictEqual(label.textContent, "Not analyzed");
  assert.strictEqual(status("#common-status"), "Waiting");
  assert.strictEqual(elements.get("#meter-fill").style.width, "0");

  context.passwordEstimator = undefined;
  password.value = "xY4!pQ7?";
  input();
  assert.strictEqual(label.textContent, "Medium");
  const fallbackScore = Number(elements.get("#strength-meter").getAttribute("aria-valuenow"));
  assert.ok(fallbackScore >= 40 && fallbackScore <= 74);
  elements.get("#analyze-password").listeners.click();
  await new Promise((resolve) => setImmediate(resolve));
  const fallbackPayload = JSON.parse(analyzeRequests()[1].options.body);
  assert.strictEqual(fallbackPayload.strength, "Medium");
  assert.ok(fallbackPayload.score >= 40 && fallbackPayload.score <= 74);

  const script = fs.readFileSync("static/js/script.js", "utf8");
  assert.doesNotMatch(script, /localStorage|sessionStorage|sendBeacon|XMLHttpRequest/);
  console.log("Frontend tests passed.");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
