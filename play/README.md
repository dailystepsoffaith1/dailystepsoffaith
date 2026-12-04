# Daily Word

This folder contains the site's unlinked daily five-letter word game.

## How to play

- Open `/play/` on the website. There is no link to the game from the homepage.
- The puzzle title and date appear together in the top bar, with the instructions beneath. The layout preserves that spacing while fitting common portrait phone viewports without vertical scrolling.
- Guess the five-letter word in six tries.
- Type letters with your keyboard or use the on-screen keyboard. Press Enter to submit a guess and Backspace to remove a letter.
- A green tile means the letter is in the right place. A gold tile means the letter is in the word but in a different place. A gray tile means the letter is not in the word.
- The on-screen keyboard uses the same colors after each guess. Unused keys stay light gray, and gray keys are still available to press. If a letter has appeared with more than one result, the keyboard keeps its strongest result: green, then gold, then gray.
- Guesses must appear in `words.json`. The game saves your guesses in your browser for that day's puzzle, so progress remains after a refresh on the same browser and device. Browser shortcuts such as Command+R or Ctrl+R are not intercepted.
- For the console Easter egg, open your browser's developer console on `/play/` and run `dailyWord.reveal()`. It prints and returns today's answer.

## Reloads, saved progress, and resets

On a computer, use Command+R on Mac or Ctrl+R on Windows/Linux to reload the page. The page reloads, but your guesses for that puzzle are saved in the browser's local storage and restored when the page opens again. That is why a normal reload does not start a fresh game.

Progress belongs to the browser profile and website address (origin) being used. It is not stored on a server or shared with other people, browsers, or devices. The hosted site and a local preview such as `http://localhost:8000` also have separate saved games.

The puzzle date is based on the computer's current UTC date. Moving the computer's clock to a different UTC date selects that date's puzzle and uses a separate saved-progress entry; moving the clock back can restore the earlier date's progress. Changing only the displayed time zone usually does not change the puzzle if the UTC date stays the same. Because the game runs in the browser, changing the device clock can change which puzzle it shows.

Reloading or clearing only cached files normally does not erase local storage. To reset just today's game, open the developer console on `/play/` and run:

```js
localStorage.removeItem("daily-word-" + new Date().toISOString().slice(0, 10));
location.reload();
```

To erase all saved puzzles for this site in that browser, remove the `daily-word-...` entries from the site's Local Storage in the browser's developer tools, or clear the site's stored data in browser settings. Clearing site data may also remove other data saved for that site. If the word list is changed, a saved guess is restored only if it is still in the new list; changing the list or its order can also change the answer for a date.

## Editing the word list

Edit [`words.json`](./words.json) to set the game's words. The starter list contains more than 400 five-letter words related to the Bible and faith, along with common guess words. It must be a JSON array of five-letter alphabetic words, for example:

```json
[
  "faith",
  "grace",
  "trust"
]
```

Use double quotes around each word and commas between entries. Do not add a comma after the final entry or include comments in the JSON file. Uppercase entries are accepted, but lowercase is recommended. Duplicate words are ignored.

Every word in the list can be guessed, and every word is also eligible to become the daily answer. There is no separate answer list or general English dictionary. The list must contain at least one valid word.

## How the daily word is chosen

The game uses the current UTC date to choose an index in `words.json`. It cycles through the list in its current order, so visitors using the same published list see the same answer on a given day. This is date-based, not random on each visit.

Changing the list or its order can change which word is selected, including for the current day. If you want everyone to keep seeing the same daily answer, keep the published list unchanged during that day.

## Files and local preview

- `index.html` is the game page and its styling.
- `game.js` loads the word list, selects the daily answer, handles guesses, and saves browser progress.
- `words.json` is the editable word list.

To preview the game locally, start a static web server from the repository root, then open `http://localhost:8000/play/`:

```sh
python3 -m http.server 8000
```

The page is not linked from the homepage and asks search engines not to index it, but it is not password-protected. Anyone who knows the `/play/` URL can visit it.
