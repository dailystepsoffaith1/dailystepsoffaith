const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const KEY_STATUS_PRIORITY = { absent: 1, present: 2, correct: 3 };
const board = document.querySelector("#board");
const keyboard = document.querySelector("#keyboard");
const message = document.querySelector("#message");
const puzzleDate = document.querySelector("#puzzle-date");

let words = [];
let answer = "";
let guesses = [];
let currentGuess = "";
let finished = false;
let puzzleDay;
let storageWarning = "";

function getUtcDate() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function formatDate(date) {
  const month = new Intl.DateTimeFormat(undefined, {
    month: "long",
    timeZone: "UTC"
  }).format(date);
  const day = date.getUTCDate();
  const lastTwoDigits = day % 100;
  const suffix = lastTwoDigits >= 11 && lastTwoDigits <= 13
    ? "th"
    : ({ 1: "st", 2: "nd", 3: "rd" }[day % 10] || "th");

  return `Daily Word - ${month} ${day}${suffix}`;
}

function getAnswerForDate(date, wordList) {
  const dayNumber = Math.floor(date.getTime() / 86400000);
  return wordList[dayNumber % wordList.length];
}

function getStorageKey(date) {
  return `daily-word-${date.toISOString().slice(0, 10)}`;
}

function scoreGuess(guess) {
  const result = Array(WORD_LENGTH).fill("absent");
  const remaining = {};

  for (let index = 0; index < WORD_LENGTH; index += 1) {
    if (guess[index] === answer[index]) {
      result[index] = "correct";
    } else {
      remaining[answer[index]] = (remaining[answer[index]] || 0) + 1;
    }
  }

  for (let index = 0; index < WORD_LENGTH; index += 1) {
    if (result[index] === "correct") {
      continue;
    }

    if (remaining[guess[index]] > 0) {
      result[index] = "present";
      remaining[guess[index]] -= 1;
    }
  }

  return result;
}

function getSavedGuesses(date) {
  try {
    const saved = localStorage.getItem(getStorageKey(date));
    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);
    if (
      Array.isArray(parsed) &&
      parsed.length <= MAX_GUESSES &&
      parsed.every((guess) => typeof guess === "string" && words.includes(guess))
    ) {
      return parsed;
    }
  } catch (error) {
    storageWarning = "Your saved game could not be restored. Starting a new puzzle.";
    return [];
  }

  localStorage.removeItem(getStorageKey(date));
  return [];
}

function saveGuesses(date) {
  try {
    localStorage.setItem(getStorageKey(date), JSON.stringify(guesses));
  } catch (error) {
    storageWarning = "Your browser could not save this game. Your guesses may not persist.";
  }
}

function showMessage(text) {
  message.textContent = storageWarning ? `${text} ${storageWarning}` : text;
}

function renderBoard() {
  board.replaceChildren();

  for (let rowIndex = 0; rowIndex < MAX_GUESSES; rowIndex += 1) {
    const row = document.createElement("div");
    row.className = "board-row";
    row.setAttribute("aria-label", `Guess ${rowIndex + 1}`);

    for (let columnIndex = 0; columnIndex < WORD_LENGTH; columnIndex += 1) {
      const tile = document.createElement("div");
      const guess = guesses[rowIndex];
      const letter = guess?.[columnIndex] ??
        (rowIndex === guesses.length ? currentGuess[columnIndex] : "");
      tile.className = "tile";
      tile.textContent = letter || "";

      if (guess) {
        tile.classList.add(scoreGuess(guess)[columnIndex]);
      } else if (letter) {
        tile.classList.add("filled");
      }

      row.append(tile);
    }

    board.append(row);
  }
}

function renderKeyboard() {
  keyboard.replaceChildren();
  const keyStates = {};

  for (const guess of guesses) {
    const statuses = scoreGuess(guess);
    for (let index = 0; index < WORD_LENGTH; index += 1) {
      const letter = guess[index];
      const status = statuses[index];
      if (
        !keyStates[letter] ||
        KEY_STATUS_PRIORITY[status] > KEY_STATUS_PRIORITY[keyStates[letter]]
      ) {
        keyStates[letter] = status;
      }
    }
  }

  KEY_ROWS.forEach((letters, rowIndex) => {
    const row = document.createElement("div");
    row.className = "keyboard-row";

    if (rowIndex === 2) {
      row.append(createKey("Enter", "wide"));
    }

    for (const letter of letters) {
      const key = createKey(letter);
      const status = keyStates[letter.toLowerCase()];
      if (status) {
        key.classList.add(status);
        key.dataset.status = status;
        key.setAttribute("aria-label", `${letter}, ${status}`);
      }
      row.append(key);
    }

    if (rowIndex === 2) {
      row.append(createKey("⌫", "wide", "Backspace"));
    }

    keyboard.append(row);
  });
}

function createKey(label, extraClass = "", action = label) {
  const key = document.createElement("button");
  key.type = "button";
  key.className = `key ${extraClass}`.trim();
  key.textContent = label;
  key.setAttribute("aria-label", action === "Backspace" ? "Delete letter" : label);
  key.addEventListener("click", () => handleKey(action));
  return key;
}

function render() {
  renderBoard();
  renderKeyboard();
}

function handleKey(key) {
  if (finished) {
    return;
  }

  if (key === "Enter") {
    submitGuess();
  } else if (key === "Backspace") {
    currentGuess = currentGuess.slice(0, -1);
    render();
  } else if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
    currentGuess += key.toLowerCase();
    render();
  }
}

function submitGuess() {
  if (currentGuess.length !== WORD_LENGTH) {
    message.textContent = "Your guess needs five letters.";
    return;
  }

  if (!words.includes(currentGuess)) {
    message.textContent = "That word is not in today's word list.";
    return;
  }

  guesses.push(currentGuess);
  currentGuess = "";
  finished = guesses.at(-1) === answer || guesses.length === MAX_GUESSES;
  saveGuesses(puzzleDay);

  if (guesses.at(-1) === answer) {
    showMessage("You got it! Come back tomorrow for a new word.");
  } else if (finished) {
    showMessage(`The word was ${answer.toUpperCase()}. Come back tomorrow for a new one.`);
  } else {
    showMessage(`${MAX_GUESSES - guesses.length} guesses left.`);
  }

  render();
}

async function startGame() {
  const date = getUtcDate();
  puzzleDay = date;
  puzzleDate.textContent = formatDate(date);

  try {
    const response = await fetch("words.json");
    if (!response.ok) {
      throw new Error(`Could not load the word list (${response.status}).`);
    }

    const wordList = await response.json();
    if (
      !Array.isArray(wordList) ||
      wordList.length === 0 ||
      wordList.some((word) => typeof word !== "string" || !/^[a-z]{5}$/i.test(word))
    ) {
      throw new Error("The word list must be a JSON array of five-letter words.");
    }

    words = [...new Set(wordList.map((word) => word.toLowerCase()))];
    answer = getAnswerForDate(date, words);
    guesses = getSavedGuesses(date);
    finished = guesses.at(-1) === answer || guesses.length === MAX_GUESSES;

    if (guesses.at(-1) === answer) {
      showMessage("You got it! Come back tomorrow for a new word.");
    } else if (finished) {
      showMessage(`The word was ${answer.toUpperCase()}. Come back tomorrow for a new one.`);
    } else if (!guesses.length) {
      showMessage("Guess the five-letter word.");
    } else {
      showMessage(`${MAX_GUESSES - guesses.length} guesses left.`);
    }

    render();
  } catch (error) {
    message.textContent = error.message || "The daily word game could not be loaded.";
  }
}

document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }

  if (
    event.target instanceof Element &&
    event.target.closest("a, button, input, select, textarea, [contenteditable='true']")
  ) {
    return;
  }

  if (event.key === "Enter" || event.key === "Backspace") {
    event.preventDefault();
    handleKey(event.key);
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    event.preventDefault();
    handleKey(event.key.toUpperCase());
  }
});

window.dailyWord = Object.freeze({
  reveal() {
    if (!answer) {
      console.info("Today's word is still loading.");
      return "";
    }

    const word = answer.toUpperCase();
    console.info(`Today's word: ${word}`);
    return word;
  }
});

startGame();
