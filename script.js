const textColour = document.getElementById("textColour");
const backgroundColour = document.getElementById("backgroundColour");
const textHex = document.getElementById("textHex");
const backgroundHex = document.getElementById("backgroundHex");
const swapColours = document.getElementById("swapColours");
const preview = document.getElementById("preview");
const ratioOutput = document.getElementById("ratio");
const errorOutput = document.getElementById("error");
const results = [
  [document.getElementById("aaNormal"), 4.5],
  [document.getElementById("aaLarge"), 3],
  [document.getElementById("aaaNormal"), 7],
  [document.getElementById("aaaLarge"), 4.5]
];

function isValidHex(value) {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
}

function normalizeHex(value) {
  const hex = value.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(hex)) {
    return "#" + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  }
  return hex;
}

function channelLuminance(value) {
  const channel = value / 255;
  return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex) {
  const red = parseInt(hex.slice(1, 3), 16);
  const green = parseInt(hex.slice(3, 5), 16);
  const blue = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channelLuminance(red) + 0.7152 * channelLuminance(green) + 0.0722 * channelLuminance(blue);
}

function contrastRatio(first, second) {
  const lighter = Math.max(relativeLuminance(first), relativeLuminance(second));
  const darker = Math.min(relativeLuminance(first), relativeLuminance(second));
  return (lighter + 0.05) / (darker + 0.05);
}

function render() {
  const rawText = textHex.value.trim().toLowerCase();
  const rawBackground = backgroundHex.value.trim().toLowerCase();
  if (!isValidHex(rawText) || !isValidHex(rawBackground)) {
    errorOutput.textContent = "Enter both colours as hex values, such as #1f2937 or #fff.";
    ratioOutput.textContent = "-";
    results.forEach(([element]) => {
      element.textContent = "";
      element.className = "";
    });
    return;
  }
  const text = normalizeHex(rawText);
  const background = normalizeHex(rawBackground);
  errorOutput.textContent = "";
  textColour.value = text;
  backgroundColour.value = background;
  preview.style.color = text;
  preview.style.backgroundColor = background;
  const ratio = contrastRatio(text, background);
  ratioOutput.textContent = ratio.toFixed(2) + ":1";
  results.forEach(([element, minimum]) => {
    const passes = ratio >= minimum;
    element.textContent = passes ? "Pass" : "Fail";
    element.className = passes ? "pass" : "fail";
  });
}

function syncFromColour(colourInput, hexInput) {
  hexInput.value = colourInput.value;
  render();
}

function swap() {
  const currentText = textHex.value;
  textHex.value = backgroundHex.value;
  backgroundHex.value = currentText;
  render();
}

textColour.addEventListener("input", () => syncFromColour(textColour, textHex));
backgroundColour.addEventListener("input", () => syncFromColour(backgroundColour, backgroundHex));
textHex.addEventListener("input", render);
backgroundHex.addEventListener("input", render);
swapColours.addEventListener("click", swap);
render();
