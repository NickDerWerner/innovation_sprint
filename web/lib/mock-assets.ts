export type Tenant = {
  name: string;
  monthsLeft: number;
  areaSqm: number;
};

export type Asset = {
  id: string;
  name: string;
  street: string;
  city: string;
  manager: string;
  yearBuilt: number;
  lastRenovation: number;
  acquired: number;
  totalSqm: number;
  floors: number;
  assetClass: string;
  notes: string;
  totalUnits: number;
  occupiedUnits: number;
  tenants: Tenant[];
  imageUrl: string;
};

export const MANAGERS = ["Anna Becker"];

// Real MOMENI Group properties (momeni-group.com/en/properties) with the
// building photos from web/data/images (copied into /public/images).
export const INITIAL_ASSETS: Asset[] = [
  {
    id: "breite-2-stuttgart",
    name: "Stuttgart-Mitte",
    street: "Breite Straße 2",
    city: "Stuttgart",
    manager: " Katharina Hartmann",
    yearBuilt: 1998,
    lastRenovation: 2019,
    acquired: 2012,
    totalSqm: 4000,
    floors: 6,
    assetClass: "Office, Retail",
    notes: "Innerstädtisches Geschäftshaus in zentraler Lage. Erdgeschoss-Einzelhandel langfristig vermietet.",
    totalUnits: 17,
    occupiedUnits: 15,
    imageUrl: "/images/BreiteStrasse_2_Stuttgart.jpg",
    tenants: [
      { name: "Grüne Erde Wohnstudio", monthsLeft: 24, areaSqm: 608 },
      { name: "dm-drogerie markt", monthsLeft: 13, areaSqm: 540 },
      { name: "Vodafone Shop", monthsLeft: 6, areaSqm: 180 },
      { name: "Café Florian", monthsLeft: 31, areaSqm: 120 },
    ],
  },
  {
    id: "springer-quartier-hamburg",
    name: "Axel-Springer-Platz",
    street: "Springer Quartier",
    city: "Hamburg",
    manager: "Anna Becker",
    yearBuilt: 2021,
    lastRenovation: 2021,
    acquired: 2018,
    totalSqm: 60000,
    floors: 8,
    assetClass: "Office, Retail, Gastronomy, Residential",
    notes: "Großvolumiges Quartier in der Hamburger Neustadt. Architektur: gmp Architekten von Gerkan, Marg und Partner.",
    totalUnits: 48,
    occupiedUnits: 44,
    imageUrl: "/images/SpringerQuartier_Hamburg.jpg",
    tenants: [
      { name: "Gruner + Jahr", monthsLeft: 72, areaSqm: 14200 },
      { name: "WeWork", monthsLeft: 19, areaSqm: 6400 },
      { name: "Edeka", monthsLeft: 84, areaSqm: 1900 },
      { name: "L'Osteria", monthsLeft: 41, areaSqm: 520 },
    ],
  },
  {
    id: "dreischeibenhaus-duesseldorf",
    name: "Stadtmitte",
    street: "Dreischeibenhaus",
    city: "Düsseldorf",
    manager: "Anna Becker",
    yearBuilt: 1960,
    lastRenovation: 2013,
    acquired: 2016,
    totalSqm: 35000,
    floors: 26,
    assetClass: "Highrise Office Building",
    notes: "Ikonisches Hochhaus von 1960, kernsaniert 2013. Architektur: HPP Architekten.",
    totalUnits: 20,
    occupiedUnits: 18,
    imageUrl: "/images/Dreischeibenhaus_Duesseldorf.jpg",
    tenants: [
      { name: "McKinsey & Company", monthsLeft: 33, areaSqm: 4200 },
      { name: "Linklaters LLP", monthsLeft: 47, areaSqm: 3100 },
      { name: "Allianz Global Investors", monthsLeft: 28, areaSqm: 2600 },
    ],
  },
  {
    id: "hohe-bleichen-11-hamburg",
    name: "Neustadt",
    street: "Hohe Bleichen 11",
    city: "Hamburg",
    manager: "Anna Becker",
    yearBuilt: 2008,
    lastRenovation: 2020,
    acquired: 2015,
    totalSqm: 12000,
    floors: 6,
    assetClass: "Office, Retail",
    notes: "Geschäftshaus im Hamburger Mode- und Galerienviertel. Architektur: gmp Architekten von Gerkan, Marg und Partner.",
    totalUnits: 14,
    occupiedUnits: 13,
    imageUrl: "/images/HoheBleichen_11_Hamburg.jpg",
    tenants: [
      { name: "Deloitte", monthsLeft: 36, areaSqm: 3400 },
      { name: "Apple Reseller", monthsLeft: 22, areaSqm: 700 },
      { name: "Tommy Hilfiger", monthsLeft: 55, areaSqm: 640 },
    ],
  },
];

// Pool of assets that can be added (e.g. covering for an absent colleague).
export const ASSET_POOL: Asset[] = [
  {
    id: "trinkaus-karree-duesseldorf",
    name: "Königsallee",
    street: "Trinkaus Karree",
    city: "Düsseldorf",
    manager: "Markus Vogel",
    yearBuilt: 2004,
    lastRenovation: 2022,
    acquired: 2014,
    totalSqm: 40000,
    floors: 7,
    assetClass: "Office, Retail, Gastronomy",
    notes: "Quartier am CBD zwischen Königsallee und Heinrich-Heine-Allee. Architektur: David Chipperfield Architects.",
    totalUnits: 30,
    occupiedUnits: 27,
    imageUrl: "/images/TrinkausKarree_Duesseldorf.jpg",
    tenants: [
      { name: "Roland Berger", monthsLeft: 18, areaSqm: 3200 },
      { name: "Breuninger", monthsLeft: 60, areaSqm: 4800 },
      { name: "PwC", monthsLeft: 24, areaSqm: 2900 },
    ],
  },
  {
    id: "wallarkaden-koeln",
    name: "Rudolfplatz",
    street: "Wallarkaden",
    city: "Köln",
    manager: "Markus Vogel",
    yearBuilt: 2009,
    lastRenovation: 2019,
    acquired: 2017,
    totalSqm: 20000,
    floors: 5,
    assetClass: "Office, Retail, Gastronomy",
    notes: "Gemischt genutztes Objekt am Rudolfplatz im Kölner Zentrum. Architektur: Caruso St John Architects.",
    totalUnits: 22,
    occupiedUnits: 20,
    imageUrl: "/images/WallArkaden_Koeln.jpg",
    tenants: [
      { name: "Zara", monthsLeft: 41, areaSqm: 2400 },
      { name: "REWE City", monthsLeft: 84, areaSqm: 1100 },
      { name: "Ströer Media", monthsLeft: 30, areaSqm: 3600 },
    ],
  },
];
