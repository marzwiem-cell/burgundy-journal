# The Burgundy Journal

A private lifestyle, wellness and growth planner that runs entirely in the browser. It is built around rotating shifts: a day begins when you wake up, not at midnight.

Everything written in the journal stays in the browser it was written in. There is no account, no server and no tracking, and this repository contains no personal information.

- [How to use the journal](docs/GUIDE.md)
- Built with React, TypeScript, Vite and Tailwind CSS. Data is kept in IndexedDB, settings in localStorage.

## Publish it on GitHub Pages

1. Put these files in a **public** repository, on the `main` branch. (Private repositories need a paid GitHub plan for Pages.)
2. Open **Settings, Pages** in the repository, and under **Build and deployment** choose **GitHub Actions** as the source.
3. Open the **Actions** tab, choose **Publish to GitHub Pages** and press **Run workflow**. Later changes to `main` publish by themselves.
4. After a minute or two the address appears in **Settings, Pages**. It looks like `https://YOUR-NAME.github.io/REPOSITORY-NAME/`.

No setting depends on the name of the repository, so it can be renamed freely. Renaming keeps the journal's data, because browsers store it per `YOUR-NAME.github.io` address. For the same reason, other sites published under the same account could technically read it; publish only pages you trust there.

## Run it on a computer

Needs Node.js 22 or newer.

```sh
npm install
npm run dev        # work on it
npm run build      # make the site in dist/
```

Tests drive the built site in a real browser, served from a subpath as GitHub Pages does:

```sh
npx playwright install chromium
npm run build && npm test
```

## Where things are

| Folder | Contents |
| --- | --- |
| `src/pages` | One file for each room |
| `src/ui` | Shared pieces: forms, charts, drawings, the PDF and EPUB views |
| `src/lib` | Storage, day and shift logic, cycle estimates, money, film and book search |
| `src/data` | Exercises, programme, adhkar, credits |
| `tests` | Browser tests |

## Limits worth knowing

- **No sync.** Each browser has its own journal. A backup file moves it from one device to another.
- **Reminders** appear only while the journal is open. A static site cannot wake a closed app.
- **The passcode** hides pages from curious eyes. It does not encrypt the data.
- **Film search** uses Wikipedia and Wikidata. A personal, free TMDB key can be added in Settings; it is stored only in the browser and left out of backups.
- **Steps** are typed in, as websites cannot read a phone's step counter.
- **Health information** is general and never a diagnosis. Cycle estimates are not contraception.

## Credits

Sources for paintings, Qur'anic text, adhkar, fonts and libraries are listed in the journal under Settings, About.
