const display = document.getElementById("display");

let justCalculated = false;

function appendToDisplay(value) {
    if (display.value === "Error" || (justCalculated && /[0-9.]/.test(value))) {
        display.value = "";
    }
    justCalculated = false;

    const operators = ["+", "-", "*", "/"];
    const last = display.value.slice(-1);

    if (operators.includes(value)) {
        if (!display.value && value !== "-") return;
        if (operators.includes(last)) {
            display.value = display.value.slice(0, -1);
        }
    }

    if (value === ".") {
        const currentNumber = display.value.split(/[+\-*/]/).pop();
        if (currentNumber.includes(".")) return;
        if (!currentNumber) value = "0.";
    }

    display.value += value;
}

function clearDisplay() {
    display.value = "";
    justCalculated = false;
}

function calculate() {
    const expression = display.value.replace(/\s/g, "");
    if (!expression) return;

    // Accept only numbers and the four basic arithmetic operators.
    if (!/^[0-9.+\-*/]+$/.test(expression)) {
        display.value = "Error";
        justCalculated = true;
        return;
    }

    const tokens = expression.match(/(?:\d+(?:\.\d*)?|\.\d+)|[+\-*/]/g);
    if (!tokens || tokens.join("") !== expression) {
        display.value = "Error";
        justCalculated = true;
        return;
    }

    let position = 0;

    function parseNumber() {
        let sign = 1;
        if (tokens[position] === "+" || tokens[position] === "-") {
            if (tokens[position] === "-") sign = -1;
            position++;
        }

        const token = tokens[position++];
        if (!token || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
            throw new Error("Expected a number");
        }
        return sign * Number(token);
    }

    function parseTerm() {
        let value = parseNumber();
        while (tokens[position] === "*" || tokens[position] === "/") {
            const operator = tokens[position++];
            const next = parseNumber();
            if (operator === "/" && next === 0) {
                throw new Error("Cannot divide by zero");
            }
            value = operator === "*" ? value * next : value / next;
        }
        return value;
    }

    function parseExpression() {
        let value = parseTerm();
        while (tokens[position] === "+" || tokens[position] === "-") {
            const operator = tokens[position++];
            const next = parseTerm();
            value = operator === "+" ? value + next : value - next;
        }
        return value;
    }

    try {
        const result = parseExpression();
        if (position !== tokens.length || !Number.isFinite(result)) {
            throw new Error("Invalid calculation");
        }
        display.value = String(Number(result.toPrecision(12)));
    } catch (error) {
        display.value = "Error";
    }

    justCalculated = true;
}

document.addEventListener("keydown", (event) => {
    if (/^[0-9.]$/.test(event.key) || ["+", "-", "*", "/"].includes(event.key)) {
        event.preventDefault();
        appendToDisplay(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
    } else if (event.key === "Backspace") {
        event.preventDefault();
        display.value = display.value.slice(0, -1);
        justCalculated = false;
    } else if (event.key === "Escape") {
        clearDisplay();
    }
});