# Santa's Gift Room 🎁

A Christmas mini-game in **English, فارسی and Français**. Tap the present to untie it, open it and discover a gift with a link to Amazon. Every opened box moves under the tree and lights one bulb. Fill the tree to light the star: the tree moves centre stage, all ten gifts line up under it with short names, and a luck percentage, a personal sentence and a joke are worked out from that exact set. You can tap any gift for its Amazon link, and save or share a 1080×1920 picture with everything on it. Visitors enter their name on arrival and see it carved on a wooden sign on their tree.

Plain HTML, CSS and JavaScript. No framework, no dependencies, no external requests.

## Publish on GitHub Pages

1. Sign in to GitHub and create a **new public repository**, for example `santas-gift-room`. Leave "Add a README" unticked.
2. Upload the project. Either way works.
   - **In the browser:** unzip the download, open the new repository, choose **uploading an existing file**, then drag in everything *inside* the folder (`index.html`, `assets`, `tools` and the rest). `index.html` must end up at the top level. Click **Commit changes**.
   - **With Git**, from inside the project folder:
     ```bash
     git init
     git add .
     git commit -m "Santa's Gift Room"
     git branch -M main
     git remote add origin https://github.com/YOUR-USERNAME/santas-gift-room.git
     git push -u origin main
     ```
3. In the repository go to **Settings → Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose **main** and **/ (root)**, then **Save**.
4. Wait a few minutes and refresh that page. Your public address is shown there:
   `https://YOUR-USERNAME.github.io/santas-gift-room/`

Share that link with anyone. To update the site, push or upload the changed files again.

Sharing from the photo window uses the phone's share sheet where the browser supports it, and needs HTTPS (GitHub Pages provides it).

## Run locally

Quickest: double-click `index.html`.

With a local server (needs [Node.js](https://nodejs.org) 18 or newer):

```bash
npm start        # then open http://localhost:8080
```

There is nothing to install, so `npm install` is not required.

## Develop and build

| Command | What it does |
| --- | --- |
| `npm run dev` | Local server. Refresh the browser after editing. |
| `npm test` | Checks for missing files, script errors and missing translations. |
| `npm run build` | Runs the checks and copies the site into `dist/`. |

GitHub Pages serves the source files directly, so **no build is needed to publish**.

## Project structure

```
index.html              Page layout
assets/
  css/styles.css        Styles, animations, responsive and right-to-left rules
  js/config.js          Settings: affiliate tag, gift goal, default language
  js/i18n.js            Text and jokes in the three languages
  js/products.js        Real products and drawings
  js/ideas.js           Wildcard gift ideas
  js/catalogue.js       Picks a never-seen gift
  js/scene.js           Tree, fireplace, decorations, gift boxes
  js/effects.js         Snow, confetti, fireworks, sound
  js/keepsake.js        Luck score, personal sentence, joke and short names
  js/photo.js           Picture of the finished tree
  js/game.js            Game logic and saved progress
  fonts/                Self-hosted fonts and their licences
  images/products/      Optional product photos
tools/                  serve.js, build.js, check.js
```

## Customise

- **Products:** edit `assets/js/products.js`. `asin` is the code after `/dp/` in an Amazon product address. To add one, copy a line, give it names in all three languages and reuse an `art` drawing or add one to `ART`.
- **Odds:** edit `assets/js/prices.js` (estimated prices and the North Pole trip settings).
- **Affiliate links:** set `affiliateTag` in `assets/js/config.js`. If you do, follow the Amazon Associates rules, which include showing an affiliate disclosure on your site.
- **Gift goal:** `giftGoal` in `config.js` (1 to 12).
- **Finale text:** `fates` (low, medium, high luck) and `quips` in `i18n.js`; short product names in `keepsake.js`.
- **Jokes:** edit the `jokes` lists in `i18n.js`. Keep the same number in each language.

## Good to know

- **No repeats:** each browser remembers every gift it has been shown, including after "Play again". The memory is per visitor and per device; clearing site data or using a private window starts it afresh.
- **Variety:** real product pages (`products.js`), one-off oddities and theme + object combinations (`ideas.js`), more than 1,200 gifts in all. The last two open an Amazon *search* and are labelled "Santa's wildcard idea". The set is large but not infinite; if someone sees everything, the game says the sack is empty.
- It does not query Amazon live. That needs Amazon's Creators API, an eligible Associates account and a server to keep the secret keys, which GitHub Pages cannot do.
- The pictures are drawings and emoji, not Amazon product photos.
- Product links were collected in December 2026. Check them now and then, as listings, prices and stock change.
- The name, progress and language are saved in each visitor's browser only.

Fonts: Mountains of Christmas, Nunito and Vazirmatn. Their licences are in `assets/fonts/`.
