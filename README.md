# Country Learn

An interactive world map for learning every country.

## Run

```
npm install
npm run dev
```

`npm test` clicks and hovers all 197 countries and plays one quiz in Chrome, which needs to be installed.

## Data

The data files are saved in git, so you only rebuild them to change the map or country details. Run both, in this order:

```
npm run build-map
npm run build-countries
```

`build-map` goes first because `build-countries` reads the map shapes to work out the positions in `src/countries/countries-positions.json`: the area the map zooms to when you click a country, and where the quiz puts its number.

- **Map shapes** (`public/world.json`): [world-atlas](https://github.com/topojson/world-atlas) 2.0.2, built from [Natural Earth](https://www.naturalearthdata.com). Made by `npm run build-map`.
- **Country details** (`src/countries/countries.json`): [world-countries](https://github.com/mledoze/countries) 5.1.0, under the [ODbL license](https://opendatacommons.org/licenses/odbl/1-0/). The original is `countries.raw.json`. Made by `npm run build-countries`.
- **Capital positions**: [Natural Earth](https://www.naturalearthdata.com) populated places 5.1.2. Added by `npm run build-countries`.
- **Flags**: [flag-icons](https://github.com/lipis/flag-icons).
