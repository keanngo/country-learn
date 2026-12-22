import levenshtein from 'damerau-levenshtein'
import { countries, translations, type Country } from '../countries/countries'

const normalize = (name: string) =>
  name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll('&', ' and ')
    .trim()
    .replace(/^the\s+/, '')
    .replace(/\bst\b/g, 'saint')
    .replace(/[^a-z\p{Script=Han}]/gu, '')

const namesByCountry = new Map(
  countries.map((country) => [
    country,
    [country.name, ...Object.values(translations.countries[country.name]), ...country.otherNames].map(normalize),
  ]),
)

const getAllowedTypos = (name: string) => {
  if (name.length <= 4) return 0
  return name.length <= 8 ? 1 : 2
}

const countTypos = (answer: string, name: string) => levenshtein(answer, name).steps

export const isCorrect = (typedAnswer: string, country: Country) => {
  const answer = normalize(typedAnswer)
  const typos = namesByCountry
    .get(country)!
    .filter((name) => countTypos(answer, name) <= getAllowedTypos(name))
    .map((name) => countTypos(answer, name))
  if (typos.length === 0) return false

  const fewestTypos = Math.min(...typos)
  return countries.every(
    (other) =>
      other === country ||
      namesByCountry.get(other)!.every((name) => countTypos(answer, name) >= fewestTypos),
  )
}
