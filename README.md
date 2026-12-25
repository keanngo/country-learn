# Country Learn

An interactive world map for learning every country.

## Run

```
npm install
npm run dev
```

`npm test` clicks and hovers all 197 countries and plays one quiz in Chrome, which needs to be installed.

## Data

The code is under the [MIT licence](LICENSE). The data keeps the licences listed here.

The data files are saved in git, so you only rebuild them to change the map or country details. Run both, in this order:

```
npm run build-map
npm run build-countries
```

`build-map` goes first because `build-countries` reads the map shapes to work out the positions in `src/countries/countries-positions.json`: the area the map zooms to when you click a country, and where the quiz puts its number.

- **Map shapes** (`public/world.json`): [world-atlas](https://github.com/topojson/world-atlas) 2.0.2, built from [Natural Earth](https://www.naturalearthdata.com). Crimea, the Golan Heights and Western Sahara are redrawn to follow the UN, using Natural Earth 5.1.2 disputed areas. Made by `npm run build-map`.
- **Country details** (`src/countries/countries.json`): [world-countries](https://github.com/mledoze/countries) 5.1.0, under the [ODbL license](https://opendatacommons.org/licenses/odbl/1-0/). The original is `countries.raw.json`. Made by `npm run build-countries`.
- **Capital positions**: [Natural Earth](https://www.naturalearthdata.com) populated places 5.1.2. Added by `npm run build-countries`.
- **Chinese country, continent and region names** (`src/countries/translations.json`): [Unicode CLDR](https://cldr.unicode.org), which comes with Node, under the [Unicode license](https://www.unicode.org/license.txt). Added by `npm run build-countries`.
- **Chinese capital names** (`src/countries/translations.json`): [Natural Earth](https://www.naturalearthdata.com) populated places 5.1.2. 31 that are missing or not the mainland China name come from the country pages of [China's foreign ministry](https://www.mfa.gov.cn/web/gjhdq_676201/), and 3 more from [Chinese Wikipedia](https://zh.wikipedia.org). Those 34 are listed in `scripts/build-countries.js`.
- **Population**: [World Bank](https://data.worldbank.org/indicator/SP.POP.TOTL) 2025, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Added by `npm run build-countries`.
- **Flags**: [flag-icons](https://github.com/lipis/flag-icons).

## Deploy

```
npm run deploy
```

It builds the app and uploads it to Cloudflare Workers at [countries.keanngo.com](https://countries.keanngo.com), using the settings in `cloudflare.config.ts`. Run `npx cf auth login` once first.
