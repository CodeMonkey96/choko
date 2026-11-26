# Translations of the game content

Each `.txt` file holds one text per line:

    English || Afrikaans || isiZulu || Setswana

- `core` – learning layer (Tlou, predictions, playgrounds, quest map), profile, certificate, quizzes, health bar, shared words
- `budget`, `scam`, `year1`–`year3` – the stories, choices and screens of Budget, Scam Spotter and The Year

`{0}`, `{1}` stand for amounts, names or numbers that change. Keep them in every language.

**These are draft translations.** Ask a native speaker of each language to check them, especially isiZulu and Setswana.
After editing, run `python3 tools/build_i18n.py` and refresh the page.
The menus, pop-ups, Bank Match and JSE Climb keep their translations in `public/finlit-i18n.js`.
