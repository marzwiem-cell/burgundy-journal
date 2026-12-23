const met = (n: number) => `https://www.metmuseum.org/art/collection/search/${n}`
export const ART = [
  { title: 'Roses in a Bowl', by: 'Henri Fantin-Latour, 1883', url: met(437995) }, { title: 'Roses and Lilies', by: 'Henri Fantin-Latour, 1888', url: met(437996) },
  { title: 'Still Life with Roses and Fruit', by: 'Henri Fantin-Latour, 1863', url: met(436292) }, { title: 'A Woman Reading', by: 'Camille Corot, 1869 and 1870', url: met(435991) },
  { title: 'Tile Panel', by: 'second half of the 16th century', url: met(447016) }, { title: 'Pekingese', by: 'Hokusai School, 19th century', url: met(57307) }, { title: 'Panel of velvet', by: 'second half of the 16th century', url: met(199478) },
]
export const COVER_NAMES: Record<string, string> = { roses: 'Roses in a bowl', lilies: 'Roses and lilies', fruit: 'Roses and fruit', reading: 'A woman reading', tiles: 'Tile panel', pekingese: 'Pekingese', velvet: 'Velvet' }
