const firstInput = document.getElementById("a");
const secondInput = document.getElementById("b");
const operationsContainer = document.getElementById("operations");
const resultDisplay = document.getElementById("result");
const expressionDisplay = document.getElementById("expression");
const resultCard = document.querySelector(".result-card");
const clearButton = document.getElementById("clear-btn");
const copyButton = document.getElementById("copy-btn");

let lastValidResultText = "";

/**
 * Adds two finite numbers.
 */
function add(a, b) {
  return a + b;
}

/**
 * Subtracts the second number from the first number.
 */
function subtract(a, b) {
  return a - b;
}

/**
 * Multiplies two finite numbers.
 */
function multiply(a, b) {
  return a * b;
}

/**
 * Divides the first number by the second number safely.
 * Returns null if the divisor is zero.
 */
function divide(a, b) {
  if (b === 0) {
    return null;
  }
  return a / b;
}

/**
 * Formats a numeric calculation result to avoid floating-point display noise.
 */
function formatResult(value) {
  const normalized = value === 0 ? 0 : value;
  if (Math.abs(normalized) < 1e12 && !Number.isInteger(normalized)) {
    return String(Number(normalized.toPrecision(12)));
  }
  return String(normalized);
}

/**
 * Maps an operation symbol to its display glyph for the expression line.
 */
function getOperationSymbol(op) {
  switch (op) {
    case "+":
      return "+";
    case "-":
      return "−";
    case "*":
      return "×";
    case "/":
      return "÷";
    default:
      return op;
  }
}

/**
 * Updates the result UI with an error state and message.
 */
function showError(message, invalidA = false, invalidB = false) {
  lastValidResultText = "";
  copyButton.disabled = true;
  copyButton.textContent = "Copy";

  expressionDisplay.textContent = "";
  resultDisplay.textContent = message;
  resultDisplay.className = "result-output is-error";
  resultCard.className = "result-card state-error";

  firstInput.classList.toggle("is-invalid", invalidA);
  secondInput.classList.toggle("is-invalid", invalidB);
}

/**
 * Updates the result UI with a valid calculation result.
 */
function showSuccess(a, b, op, value) {
  const formatted = formatResult(value);
  lastValidResultText = formatted;
  copyButton.disabled = false;
  copyButton.textContent = "Copy";

  expressionDisplay.textContent = `${a} ${getOperationSymbol(op)} ${b} =`;
  resultDisplay.textContent = formatted;
  resultDisplay.className = "result-output is-success";
  resultCard.className = "result-card state-success";

  firstInput.classList.remove("is-invalid");
  secondInput.classList.remove("is-invalid");
}

/**
 * Resets both inputs and the result display back to the initial state.
 */
function resetCalculator() {
  firstInput.value = "";
  secondInput.value = "";
  firstInput.classList.remove("is-invalid");
  secondInput.classList.remove("is-invalid");

  lastValidResultText = "";
  copyButton.disabled = true;
  copyButton.textContent = "Copy";

  expressionDisplay.textContent = "";
  resultDisplay.textContent = "Enter two numbers and select an operation.";
  resultDisplay.className = "result-output is-idle";
  resultCard.className = "result-card";
  firstInput.focus();
}

/**
 * Reads, validates, and converts both numeric inputs.
 */
function readValidatedInputs() {
  const rawA = firstInput.value.trim();
  const rawB = secondInput.value.trim();
  const badA = Boolean(firstInput.validity && firstInput.validity.badInput);
  const badB = Boolean(secondInput.validity && secondInput.validity.badInput);

  const isBlankA = rawA === "" && !badA;
  const isBlankB = rawB === "" && !badB;

  if (isBlankA && isBlankB) {
    showError("Please enter both numbers.", true, true);
    return null;
  }

  if (isBlankA) {
    showError("Please enter the first number.", true, badB);
    return null;
  }

  if (isBlankB) {
    showError("Please enter the second number.", badA, true);
    return null;
  }

  if (badA || badB) {
    showError("Please enter valid numeric values.", badA, badB);
    return null;
  }

  const numA = Number(rawA);
  const numB = Number(rawB);

  if (!Number.isFinite(numA) || !Number.isFinite(numB)) {
    showError(
      "Please enter valid numeric values.",
      !Number.isFinite(numA),
      !Number.isFinite(numB)
    );
    return null;
  }

  return { numA, numB };
}

operationsContainer.onclick = (e) => {
  const button = e.target.closest("[data-op]");
  if (!button || !operationsContainer.contains(button)) {
    return;
  }

  const op = button.dataset.op;
  if (!op) {
    return;
  }

  const inputs = readValidatedInputs();
  if (!inputs) {
    return;
  }

  const { numA, numB } = inputs;
  let calculated;

  switch (op) {
    case "+":
      calculated = add(numA, numB);
      break;
    case "-":
      calculated = subtract(numA, numB);
      break;
    case "*":
      calculated = multiply(numA, numB);
      break;
    case "/":
      if (numB === 0) {
        showError("Cannot divide by zero.", false, true);
        return;
      }
      calculated = divide(numA, numB);
      break;
    default:
      showError("Unsupported operation.");
      return;
  }

  if (calculated === null || !Number.isFinite(calculated)) {
    showError("Result is outside finite numeric bounds.");
    return;
  }

  showSuccess(numA, numB, op, calculated);
};

[firstInput, secondInput].forEach((inputEl) => {
  inputEl.addEventListener("input", () => {
    inputEl.classList.remove("is-invalid");
  });
});

clearButton.addEventListener("click", resetCalculator);

copyButton.addEventListener("click", async () => {
  if (!lastValidResultText) {
    return;
  }
  try {
    await navigator.clipboard.writeText(lastValidResultText);
    copyButton.textContent = "Copied!";
    setTimeout(() => {
      if (lastValidResultText) {
        copyButton.textContent = "Copy";
      }
    }, 1500);
  } catch {
    copyButton.textContent = "Copy failed";
  }
});
