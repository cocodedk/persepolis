/**
 * Content model for the twelve monuments on the tour.
 * `anchor` places the floating HTML label; `camera` is the focus fly-to preset.
 */
const MONUMENT_LIST = [
  {
    id: 'apadana',
    name: 'Apadana',
    oldPersian: 'Apadāna · Audience Palace of Darius',
    builtBy: 'Darius I, completed by Xerxes I',
    date: 'c. 515–480 BCE',
    anchor: [-70, 40, -64],
    camera: { target: [-70, 26, -62], position: [-190, 56, 48] },
    summary:
      'The largest and most imposing palace on the terrace: a 60 m square audience hall of 36 towering columns, wrapped by three columned porticoes and approached by two 82 m sculpted stairways.',
    facts: [
      'Main hall 60 × 60 m with 36 columns 19.5 m high; 12 more columns in each of the north, west and east porticoes — 72 in all.',
      'Its north and east stairways carried painted reliefs of 23 subject nations bringing gifts, alongside Persian and Median guards and lion-and-bull motifs.',
      'Walls were 5.3 m thick mud-brick coated in plaster and glazed-brick friezes of trees, flowers and animals in blue, yellow and turquoise.',
      'Two-leafed doors rising about 15 m were clad in gold; foundation deposits in gold and silver plaques bore Darius’ DPh inscription.',
    ],
    sources: [
      'Encyclopaedia Iranica — “Persepolis” (Shahbazi)',
      'Wikipedia — “Apadana” · “Persepolis”',
    ],
  },
  {
    id: 'gate',
    name: 'Gate of All Nations',
    oldPersian: 'duvarθim visadahyum · Gate of All Lands',
    builtBy: 'Xerxes I',
    date: 'c. 485–470 BCE',
    anchor: [-112, 34, -152],
    camera: { target: [-112, 22, -150], position: [-192, 35, -222] },
    summary:
      'The ceremonial entrance to the terrace, a four-columned square hall where visitors passed between colossal winged bulls before emerging into the forecourt of the Apadana.',
    facts: [
      'A square hall of about 612 m² (roughly 25 m a side) with four columns over 16.5 m tall, topped by addorsed bull capitals.',
      'Three stone doorways: a western entrance from the great stairway, and eastern and southern exits toward the palace quarter.',
      'Mud-brick walls faced with blue, green and orange glazed tiles showing rosettes and palm trees; a stone bench ran along the walls.',
      'Xerxes’ trilingual XPa inscription names it the “Gate of All Lands”, built by the grace of Ahura Mazda.',
    ],
    sources: [
      'Encyclopaedia Iranica — “Persepolis” (Shahbazi)',
      'Wikipedia — “Gate of All Nations”',
    ],
  },
  {
    id: 'stairs',
    name: 'Great Stairway',
    oldPersian: 'Stairs of All Nations',
    builtBy: 'Xerxes I',
    date: 'c. 485–470 BCE',
    anchor: [-158, 22, -152],
    camera: { target: [-158, 7, -152], position: [-232, 46, -212] },
    summary:
      'The monumental double-reversing stairway ordered by Xerxes I: two mirrored routes climb 63 steps outward, cross broad landings and climb 48 steps inward to meet at a shared upper landing 12 m above the plain, directly before the Gate of All Nations.',
    facts: [
      'Each route has 111 steps — 63 on the diverging lower flight and 48 on the converging upper flight, 222 steps in all — built of huge irregular grey limestone blocks, often four or five steps hewn from one piece.',
      'Every step is 6.70 m long with a gentle riser of about 11 cm and a 38 cm tread, so large groups, including the elderly, could climb with ceremony.',
      'Parapets follow the slope of every flight and carry four-stepped Achaemenid crenellations, each decorated on its outer face with a recessed rectangular niche.',
      'Dry-jointed with metal clamps in the reign of Xerxes; Herzfeld called it “perhaps the most perfect flight of stairs ever built”.',
    ],
    sources: ['Encyclopaedia Iranica — “Persepolis” (Shahbazi)'],
  },
  {
    id: 'hundred-columns',
    name: 'Hall of 100 Columns',
    oldPersian: 'Throne Hall · Imperial Army’s Hall of Honour',
    builtBy: 'Xerxes I, completed by Artaxerxes I',
    date: 'c. 486–450 BCE',
    anchor: [62, 34, -30],
    camera: { target: [62, 21, -46], position: [2, 32, -160] },
    summary:
      'The second-largest building on the terrace: a vast 68.5 m square throne hall of ten rows of ten columns, begun by Xerxes and finished by Artaxerxes I, entered through a 16-column portico.',
    facts: [
      'Main hall 68.5 × 68.5 m with 100 columns nearly 14 m high, their capitals carved as addorsed bulls.',
      'A north portico of 16 columns with human-headed bull capitals and colossal bulls flanking the entrance.',
      'Doorway reliefs showed the king enthroned receiving an audience, the crown prince behind him, and the winged symbol of Royal Glory overhead.',
      'Charred cedar beams and altered stone show this hall burned fiercely in the fire of 330 BCE.',
    ],
    sources: [
      'Encyclopaedia Iranica — “Persepolis” (Shahbazi)',
      'Wikipedia — “Persepolis”',
    ],
  },
  {
    id: 'tachara',
    name: 'Tachara',
    oldPersian: 'Tačara · Winter Palace',
    builtBy: 'Darius I, completed by Xerxes I',
    date: 'c. 515–480 BCE',
    anchor: [-70, 27, 18],
    camera: { target: [-70, 22, 18], position: [-168, 46, 112] },
    summary:
      'Darius the Great’s own palace, the oldest building on the terrace, stands on a raised platform south of the Apadana and faces the winter sun from its southern portico.',
    facts: [
      'Measures 40 × 30 m; its main hall is 15.15 × 15.42 m with three rows of four columns on two-stepped plinths.',
      'Wooden shafts, plastered and brilliantly coloured, rose to double-bull capitals; the building was paved with a red-surfaced floor.',
      'Sixteen monolithic window frames carried a trilingual inscription: “Stone window-frames made for the royal house of King Darius.”',
      'Its doorway reliefs show Darius with attendants, Persian lance-bearers and the royal hero overcoming lions and monsters.',
      'One of the few structures that escaped the worst of Alexander’s fire — and the most intact today.',
    ],
    sources: [
      'Encyclopaedia Iranica — “Persepolis” (Shahbazi)',
      'Wikipedia — “Tachara”',
    ],
  },
  {
    id: 'hadish',
    name: 'Hadish',
    oldPersian: 'Hadiš · Palace of Xerxes',
    builtBy: 'Xerxes I',
    date: 'c. 485–466 BCE',
    anchor: [12, 30, 62],
    camera: { target: [12, 20, 66], position: [-54, 34, 132] },
    summary:
      'Xerxes’ private residence, twice the size of the Tachara and set on the highest ground of the terrace, with a 36-column hall, flanking apartments and a balcony facing south over the plain.',
    facts: [
      'A thirty-six-column square hall linked to a long south balcony, a twelve-column north portico, and flanking apartments with their own columned halls.',
      'Its stone platform was hewn from natural bedrock 18 m above the plain — the highest part of the terrace.',
      'Nineteen monolithic windows lit the hall; stairways on the west and east carried reliefs akin to those of the Tachara.',
      'The brittle stone burned badly in Alexander’s fire, which tradition holds began here or spread from here through the cedar roofs.',
    ],
    sources: [
      'Encyclopaedia Iranica — “Persepolis” (Shahbazi)',
      'Wikipedia — “Persepolis”',
    ],
  },
  {
    id: 'tripylon',
    name: 'Tripylon',
    oldPersian: 'Central Palace · Council Hall',
    builtBy: 'Xerxes I and Artaxerxes I',
    date: 'c. 480–450 BCE',
    anchor: [3, 25, 16],
    camera: { target: [3, 16, 18], position: [-15, 29, -40] },
    summary:
      'A small, lavishly decorated palace at the hinge of the complex, linking the Apadana with the Hundred Column Hall and the Harem — the ceremonial centre of the terrace.',
    facts: [
      'Main hall 15.46 × 15.46 m with four columns, standing on a platform 2.60 m above the Apadana court.',
      'Walls of sun-dried brick were faced with glazed tiles or coloured plaster; reliefs when excavated still showed purple-red, turquoise and gold.',
      'Its eastern doorway shows the king and crown prince enthroned, carried by 28 representatives of the empire.',
      'The north portico had two bull-capital columns and a sculpted parapet, approached by a double-reversed stair.',
    ],
    sources: ['Encyclopaedia Iranica — “Persepolis” (Shahbazi)'],
  },
  {
    id: 'treasury',
    name: 'Imperial Treasury',
    oldPersian: 'Khazāna',
    builtBy: 'Darius I, enlarged by Xerxes I',
    date: 'c. 515–480 BCE',
    anchor: [78, 26, 158],
    camera: { target: [84, 17, 150], position: [12, 30, 88] },
    summary:
      'A fortress-like storehouse filling the south-east corner of the terrace, where the wealth of the empire was kept under a single entrance and thick mud-brick walls.',
    facts: [
      'Built along a west–east axis, about 120 × 60 m, enclosed by a thick mud-brick wall with one entrance at the north-east corner.',
      'Columned halls rested on square and discoid plinths with wooden shafts coated in bright, ornamented plaster; floors were red-surfaced.',
      'Alexander’s seizure of the treasure was said to yield 120,000 talents in silver and gold, valued together.',
      'Excavators found 750 Elamite administrative tablets in the burnt debris, part of the Persepolis archives.',
    ],
    sources: [
      'Encyclopaedia Iranica — “Persepolis” (Shahbazi)',
      'Wikipedia — “Persepolis”',
    ],
  },
  {
    id: 'harem',
    name: 'Harem of Xerxes',
    oldPersian: 'Residential Pavilion',
    builtBy: 'Xerxes I (attribution)',
    date: 'c. 480 BCE',
    anchor: [-20, 24, 164],
    camera: { target: [-20, 20, 164], position: [-130, 62, 292] },
    summary:
      'A quiet residential complex of courtyards, columned halls and apartments behind a thick protective wall, immediately west of the Treasury.',
    facts: [
      'Two wings joined at the south-east angle, arranged around a rectangular courtyard.',
      'A 2 × 4 columned portico opens into a main hall of twelve columns (3 × 4), with apartments and storerooms off a long corridor.',
      'Access was essentially through a small entrance at the south-west corner — a private, enclosed world within the citadel.',
      'Its rebuilt eastern wing later housed the Persepolis Museum and archaeological expedition.',
    ],
    sources: ['Encyclopaedia Iranica — “Persepolis” (Shahbazi)'],
  },
  {
    id: 'tombs',
    name: 'Royal Tombs',
    oldPersian: 'Rock-cut tombs of Artaxerxes II and III',
    builtBy: 'Artaxerxes II and Artaxerxes III',
    date: '4th century BCE',
    anchor: [166, 50, -12],
    camera: { target: [166, 48, -10], position: [96, 47, -34] },
    summary:
      'Two cross-shaped sepulchres hewn high into the cliff of the Royal Hill, their facades echoing the palaces below and the king’s throne scene reproduced in stone.',
    facts: [
      'The northern tomb, overlooking the Hundred Column Hall, is attributed to Artaxerxes III; the southern, over the south-east terrace, to Artaxerxes II.',
      'Each cruciform facade is carved as a miniature palace front with engaged columns and a cavetto cornice.',
      'The relief shows the king standing before an altar and the winged symbol of Royal Glory; a panel of throne-bearers represents the empire’s peoples.',
      'A third unfinished tomb lies farther off; the earlier royal tombs (Darius I and successors) are at Naqsh-e Rostam, 6 km north-west.',
    ],
    sources: [
      'Encyclopaedia Iranica — “Persepolis” (Shahbazi)',
      'Wikipedia — “Persepolis”',
    ],
  },
  {
    id: 'palace-h',
    name: 'Palace H',
    oldPersian: 'Ancient name unknown · “Palace H” is the excavators’ label',
    builtBy: 'Xerxes I, completed by Artaxerxes I',
    date: 'Mid-5th century BCE',
    anchor: [-58, 26, 54],
    camera: { target: [-58, 18, 54], position: [-20, 40, 96] },
    summary:
      'A palace south of the Tachara courtyard, begun by Xerxes and finished by his son Artaxerxes I. Its front once carried the most richly carved facade at Persepolis.',
    facts: [
      'The facade showed 30 delegations bringing gifts to the king.',
      'Almost all of that carving was later destroyed or reused in other buildings.',
      'Only its western and southern battlements survive: small and large stepped crenellations in turn, each topped with a pair of large bull horns.',
      'The model shows the building at low detail, because so little of it remains.',
    ],
    sources: [
      'Encyclopaedia Iranica — “Persepolis” (Shahbazi)',
    ],
  },
  {
    id: 'unfinished-gate',
    name: 'Unfinished Gate',
    oldPersian: 'Ancient name unknown · modern name',
    builtBy: 'Not recorded',
    date: 'Not recorded; never completed',
    anchor: [2.5, 22, -152],
    camera: { target: [2.5, 16, -152], position: [-45.5, 40, -200] },
    summary:
      'A gatehouse planned at the end of Army Street, just north of the courtyard in front of the Hall of a Hundred Columns. Work stopped before it was finished.',
    facts: [
      'Army Street, 92 m long and 9.7 m wide, led here from the east door of the Gate of All Nations.',
      'It stood north of the Hundred Column Hall’s forecourt and east of Army Street.',
      'The garrison quarter lay to its west.',
      'The model shows its walls only partly built, to mark that it was never completed.',
      'Its two flanking columns carry griffin (Huma) capitals, a Persepolis capital type the British Museum catalogue attributes probably to this gate.',
    ],
    sources: [
      'Encyclopaedia Iranica — “Persepolis” (Shahbazi)',
      'Curtis & Tallis, Forgotten Empire: The World of Ancient Persia (British Museum Press, 2005)',
    ],
  },
];

const ORDER = [
  'stairs', 'gate', 'apadana', 'unfinished-gate', 'hundred-columns', 'tripylon',
  'tachara', 'palace-h', 'hadish', 'treasury', 'harem', 'tombs',
];
const byId = new Map(MONUMENT_LIST.map((m) => [m.id, m]));
export const MONUMENTS = ORDER.map((id) => byId.get(id));

export const MONUMENT_BY_ID = new Map(MONUMENTS.map((m) => [m.id, m]));

export function listMonumentSummaries() {
  return MONUMENTS.map((m) => ({
    id: m.id,
    name: m.name,
    oldPersian: m.oldPersian,
    builtBy: m.builtBy,
    date: m.date,
    summary: m.summary,
  }));
}
