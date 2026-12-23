import { all, put, type Rec } from './store'

/** The grocery list: written by hand, ticked in the shop. Amounts are kept exactly as written. */
export interface Item extends Rec { name: string; qty: string; aisle: string; done: boolean }
export interface Usual extends Rec { name: string; aisle: string; n: number }
export const AISLES: [string, string][] = [['fresh', 'Fruit and vegetables'], ['bakery', 'Bakery'], ['dairy', 'Dairy and eggs'], ['meat', 'Meat and fish'], ['pantry', 'Pantry'], ['drinks', 'Drinks'], ['frozen', 'Frozen'], ['hygiene', 'Hygiene and beauty'], ['house', 'Household'], ['other', 'Other']]
export const aisleName = (k: string) => AISLES.find(a => a[0] === k)?.[1] ?? 'Other'
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim()
export const sameName = (a: string, b: string) => plain(a) === plain(b)
const UNIT = 'kg|g|gr|l|ml|cl|packs?|packets?|boxes|box|bottles?|cans?|bags?|jars?|paquets?|bouteilles?|boites?|boîtes?|sachets?|pots?|pieces?|pièces?';
export function parse(s: string): { qty: string; name: string } {
  s = s.replace(/\s+/g, ' ').trim(); let m: RegExpMatchArray | null;
  if ((m = s.match(new RegExp(`^(\\d+(?:[.,/]\\d+)?\\s?(?:${UNIT}))\\s+(?:of |de |d['’])?(.+)$`, 'i'))) || (m = s.match(/^(\d+(?:[.,/]\d+)?)\s+(.+)$/))) return { qty: m[1], name: m[2] };
  if ((m = s.match(/^(.+?)\s+[x×]\s?(\d+)$/i))) return { qty: m[2], name: m[1] };
  if ((m = s.match(new RegExp(`^(.+?)\\s+(\\d+(?:[.,/]\\d+)?\\s?(?:${UNIT}))$`, 'i')))) return { qty: m[2], name: m[1] };
  return { qty: '', name: s };
}
// A first guess at the aisle, in English and French. A correction is remembered and always wins.
const GUESS = ([
  ['frozen', 'frozen|surgele[a-z]*|glace|ice cream|glacons?'],
  ['house', 'detergent|lessive|javel|bleach|sponges?|eponges?|bin bags?|sacs? poubelle|foil|aluminium|dish ?soap|liquide vaisselle|bulbs?|ampoules?|batter(?:y|ies)|piles|napkins?|serviettes en papier|paper towels?|essuie.tout|candles?|bougies?|softener|adoucissant'],
  ['hygiene', 'shampoo|shampooing|conditioner|apres.shampooing|soap|savon|toothpaste|dentifrice|toothbrush|brosse a dents|deodorant|cotton|coton|tissues?|mouchoirs?|toilet paper|papier toilette|pads|tampons?|razors?|rasoirs?|shower gel|gel douche|sunscreen|wipes|lingettes'],
  ['pantry', 'tomato paste|concentre de tomate|coconut milk|lait de coco|peanut butter|beurre de cacahuetes?|chocolate|chocolat'],
  ['drinks', 'water|eau|juice|jus|coffee|cafe|tea|^the$|the vert|soda|cola|lemonade|citronnade'],
  ['dairy', 'milk|lait|yog(?:h)?urts?|yaourts?|cheese|fromage|butter|beurre|cream|creme|eggs?|oeufs?|ricotta|mozzarella|gruyere|leben|raib'],
  ['meat', 'chicken|poulet|meat|viande|beef|boeuf|lamb|agneau|turkey|dinde|escalopes?|fish|poissons?|tuna steak|salmon|saumon|shrimps?|crevettes?|merguez|minced|sardines? fraiches?'],
  ['bakery', 'bread|pain|baguettes?|croissants?|tabouna|toast|brioche|cakes?|gateaux?|pita'],
  ['pantry', 'pasta|pates?|spaghetti|macaroni|rice|riz|couscous|flour|farine|sugar|sucre|salt|sel|pepper|poivre|oil|huile|olive oil|vinegar|vinaigre|harissa|tuna|thon|canned|conserves?|honey|miel|jam|confiture|cereals?|cereales|oats|avoine|biscuits?|cookies|chips|nuts|almonds?|amandes?|walnuts?|noix|dates|dattes|spices?|epices|cumin|cinnamon|cannelle|lentils?|lentilles?|chickpeas?|pois chiches|beans|semolina|semoule|yeast|levure|vanilla|vanille|ketchup|mayonnaise|mustard|moutarde|olives?|mloukhia'],
  ['fresh', 'tomato(?:es)?|tomates?|potato(?:es)?|pommes? de terre|onions?|oignons?|garlic|ail|carrots?|carottes?|cucumbers?|concombres?|lettuce|laitue|salade|salad|spinach|epinards?|zucchini|courgettes?|eggplants?|aubergines?|bell peppers?|poivrons?|piments?|mushrooms?|champignons?|apples?|pommes?|bananas?|bananes?|oranges?|lemons?|citrons?|strawberr(?:y|ies)|fraises?|grapes?|raisins?|avocado(?:s|es)?|avocats?|fruits?|vegetables?|legumes?|parsley|persil|mint|menthe|coriander|coriandre|pears?|poires?|kiwis?|clementines?|mandarines?|broccoli|brocolis?|cabbage|chou|fennel|fenouil|artichokes?|artichauts?|pumpkin|citrouille|potiron|celery|celeri|ginger|gingembre|pomegranates?|grenades?|melon|watermelon|pasteque'],
] as [string, string][]).map(([k, r]) => [k, new RegExp(`(?:^|[^a-z])(?:${r})(?![a-z])`)] as const)
export function aisleOf(name: string) {
  const known = all<Usual>('usuals').find(u => sameName(u.name, name)); if (known) return known.aisle
  const n = plain(name).replace(/œ/g, 'oe'); return GUESS.find(([, r]) => r.test(n))?.[0] ?? 'other'
}
export function addItems(text: string) {
  let n = 0
  for (const part of text.split(/[\n;]+|,(?!\d)|(?<!\d),/)) {
    const p = parse(part); if (!p.name) continue
    p.name = p.name.slice(0, 80); n++
    const old = all<Item>('groceries').find(x => sameName(x.name, p.name)), aisle = old?.aisle ?? aisleOf(p.name)
    if (old) put('groceries', { ...old, done: false, qty: p.qty || (old.done ? '' : old.qty) }); else put('groceries', { ...p, aisle, done: false })
    const u = all<Usual>('usuals').find(x => sameName(x.name, p.name)); if (!old || old.done) put('usuals', u ? { ...u, n: u.n + 1 } : { name: p.name, aisle, n: 1 })
  }
  return n
}
