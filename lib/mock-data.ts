// ---- Types ----

export type Component = {
  id: string;
  name: string;
  category: "flower" | "greenery" | "filler" | "hardgood";
  color: string;
  stemsPerBunch: number;
  costPerBunch: number;
  supplier: string;
};

export type RecipeComponent = {
  componentId: string;
  stemsNeeded: number;
};

export type Recipe = {
  id: string;
  name: string;
  description: string;
  components: RecipeComponent[];
};

export type EventLineItem = {
  recipeId: string;
  quantity: number;
};

export type EventServiceItem = {
  name: string;
  cost: number;
};

export type FloralEvent = {
  id: string;
  name: string;
  date: string;
  location: string;
  status: "draft" | "proposal-sent" | "confirmed" | "completed";
  plannerName: string | null;
  lineItems: EventLineItem[];
  serviceItems: EventServiceItem[];
};

export type Proposal = {
  id: string;
  clientName: string;
  eventId: string;
  dateSent: string | null;
  status: "draft" | "sent" | "accepted" | "declined";
};

// ---- Data ----

export const components: Component[] = [
  { id: "c1", name: "Garden Rose", category: "flower", color: "Blush", stemsPerBunch: 12, costPerBunch: 28.0, supplier: "Florabundance" },
  { id: "c2", name: "Ranunculus", category: "flower", color: "White", stemsPerBunch: 10, costPerBunch: 22.0, supplier: "Florabundance" },
  { id: "c3", name: "Dahlia", category: "flower", color: "Burgundy", stemsPerBunch: 5, costPerBunch: 18.0, supplier: "Sun Valley" },
  { id: "c4", name: "Peony", category: "flower", color: "Pink", stemsPerBunch: 8, costPerBunch: 42.0, supplier: "Florabundance" },
  { id: "c5", name: "Anemone", category: "flower", color: "White/Black Center", stemsPerBunch: 10, costPerBunch: 24.0, supplier: "Sun Valley" },
  { id: "c6", name: "Sweet Pea", category: "flower", color: "Lavender", stemsPerBunch: 20, costPerBunch: 16.0, supplier: "Dramm & Echter" },
  { id: "c7", name: "Lisianthus", category: "flower", color: "Cream", stemsPerBunch: 10, costPerBunch: 19.0, supplier: "Sun Valley" },
  { id: "c8", name: "Tulip", category: "flower", color: "Peach", stemsPerBunch: 10, costPerBunch: 14.0, supplier: "Sun Valley" },
  { id: "c9", name: "Seeded Eucalyptus", category: "greenery", color: "Green", stemsPerBunch: 10, costPerBunch: 12.0, supplier: "Florabundance" },
  { id: "c10", name: "Italian Ruscus", category: "greenery", color: "Green", stemsPerBunch: 12, costPerBunch: 10.0, supplier: "Florabundance" },
  { id: "c11", name: "Leather Fern", category: "greenery", color: "Green", stemsPerBunch: 25, costPerBunch: 8.0, supplier: "Dramm & Echter" },
  { id: "c12", name: "Salal", category: "greenery", color: "Green", stemsPerBunch: 25, costPerBunch: 7.5, supplier: "Dramm & Echter" },
  { id: "c13", name: "Baby's Breath", category: "filler", color: "White", stemsPerBunch: 14, costPerBunch: 9.0, supplier: "Sun Valley" },
  { id: "c14", name: "Wax Flower", category: "filler", color: "Pink", stemsPerBunch: 8, costPerBunch: 11.0, supplier: "Florabundance" },
  { id: "c15", name: "Astilbe", category: "filler", color: "Blush", stemsPerBunch: 10, costPerBunch: 15.0, supplier: "Sun Valley" },
  { id: "c16", name: "Floral Foam", category: "hardgood", color: "—", stemsPerBunch: 1, costPerBunch: 4.5, supplier: "OASIS" },
  { id: "c17", name: "Silk Ribbon", category: "hardgood", color: "Ivory", stemsPerBunch: 1, costPerBunch: 12.0, supplier: "Silk & Willow" },
  { id: "c18", name: "Cylinder Vase", category: "hardgood", color: "Clear", stemsPerBunch: 1, costPerBunch: 6.0, supplier: "Accent Décor" },
];

export const recipes: Recipe[] = [
  {
    id: "r1",
    name: "Bridal Bouquet",
    description: "Lush hand-tied bouquet with garden roses, ranunculus, and peonies",
    components: [
      { componentId: "c1", stemsNeeded: 8 },
      { componentId: "c2", stemsNeeded: 6 },
      { componentId: "c4", stemsNeeded: 4 },
      { componentId: "c9", stemsNeeded: 5 },
      { componentId: "c17", stemsNeeded: 1 },
    ],
  },
  {
    id: "r2",
    name: "Bridesmaid Bouquet",
    description: "Smaller complementary bouquet with ranunculus and lisianthus",
    components: [
      { componentId: "c2", stemsNeeded: 5 },
      { componentId: "c7", stemsNeeded: 4 },
      { componentId: "c9", stemsNeeded: 4 },
      { componentId: "c17", stemsNeeded: 1 },
    ],
  },
  {
    id: "r3",
    name: "Guest Table Centerpiece",
    description: "Low arrangement in cylinder vase with dahlias and garden roses",
    components: [
      { componentId: "c3", stemsNeeded: 3 },
      { componentId: "c1", stemsNeeded: 4 },
      { componentId: "c9", stemsNeeded: 3 },
      { componentId: "c10", stemsNeeded: 4 },
      { componentId: "c16", stemsNeeded: 1 },
      { componentId: "c18", stemsNeeded: 1 },
    ],
  },
  {
    id: "r4",
    name: "Head Table Garland",
    description: "Long greenery garland with focal flowers for the head table",
    components: [
      { componentId: "c4", stemsNeeded: 6 },
      { componentId: "c1", stemsNeeded: 8 },
      { componentId: "c2", stemsNeeded: 6 },
      { componentId: "c9", stemsNeeded: 10 },
      { componentId: "c10", stemsNeeded: 10 },
      { componentId: "c11", stemsNeeded: 8 },
    ],
  },
  {
    id: "r5",
    name: "Boutonniere",
    description: "Single bloom with greenery accent",
    components: [
      { componentId: "c2", stemsNeeded: 1 },
      { componentId: "c9", stemsNeeded: 1 },
    ],
  },
  {
    id: "r6",
    name: "Ceremony Arch Piece",
    description: "Large asymmetric arrangement for ceremony arch corner",
    components: [
      { componentId: "c3", stemsNeeded: 8 },
      { componentId: "c1", stemsNeeded: 10 },
      { componentId: "c4", stemsNeeded: 5 },
      { componentId: "c9", stemsNeeded: 8 },
      { componentId: "c10", stemsNeeded: 8 },
      { componentId: "c11", stemsNeeded: 6 },
    ],
  },
  {
    id: "r7",
    name: "Bud Vase",
    description: "Simple single-stem arrangement in small vase",
    components: [
      { componentId: "c6", stemsNeeded: 3 },
      { componentId: "c5", stemsNeeded: 2 },
      { componentId: "c18", stemsNeeded: 1 },
    ],
  },
];

export const events: FloralEvent[] = [
  {
    id: "e1",
    name: "Martinez Wedding",
    date: "2026-04-12",
    location: "The Fig House, Los Angeles",
    status: "confirmed",
    plannerName: "Lisa Chen",
    lineItems: [
      { recipeId: "r1", quantity: 1 },
      { recipeId: "r2", quantity: 4 },
      { recipeId: "r3", quantity: 10 },
      { recipeId: "r4", quantity: 1 },
      { recipeId: "r5", quantity: 6 },
      { recipeId: "r6", quantity: 2 },
    ],
    serviceItems: [
      { name: "Labor (2 assistants × 8 hrs)", cost: 640 },
      { name: "Delivery & Setup", cost: 350 },
      { name: "Breakdown & Cleanup", cost: 200 },
    ],
  },
  {
    id: "e2",
    name: "Chen Anniversary",
    date: "2026-04-19",
    location: "Elysian, Downtown LA",
    status: "proposal-sent",
    plannerName: null,
    lineItems: [
      { recipeId: "r3", quantity: 6 },
      { recipeId: "r7", quantity: 10 },
    ],
    serviceItems: [
      { name: "Delivery & Setup", cost: 200 },
      { name: "Breakdown", cost: 100 },
    ],
  },
  {
    id: "e3",
    name: "Bloom Gala",
    date: "2026-05-02",
    location: "Vibiana, Arts District",
    status: "confirmed",
    plannerName: "Amy Torres",
    lineItems: [
      { recipeId: "r3", quantity: 20 },
      { recipeId: "r4", quantity: 2 },
      { recipeId: "r6", quantity: 4 },
      { recipeId: "r7", quantity: 30 },
    ],
    serviceItems: [
      { name: "Labor (4 assistants × 10 hrs)", cost: 1600 },
      { name: "Delivery & Setup", cost: 500 },
      { name: "Breakdown & Cleanup", cost: 350 },
      { name: "Rental: Arch structures (2)", cost: 400 },
    ],
  },
  {
    id: "e4",
    name: "Patel Rehearsal Dinner",
    date: "2026-05-10",
    location: "Terranea Resort, Palos Verdes",
    status: "draft",
    plannerName: "Diana Reyes",
    lineItems: [
      { recipeId: "r3", quantity: 8 },
      { recipeId: "r7", quantity: 5 },
    ],
    serviceItems: [
      { name: "Delivery & Setup", cost: 300 },
      { name: "Breakdown", cost: 150 },
    ],
  },
  {
    id: "e5",
    name: "Rivera Baby Shower",
    date: "2026-05-24",
    location: "Private Residence, Pasadena",
    status: "proposal-sent",
    plannerName: null,
    lineItems: [
      { recipeId: "r3", quantity: 3 },
      { recipeId: "r7", quantity: 6 },
    ],
    serviceItems: [
      { name: "Delivery & Setup", cost: 150 },
    ],
  },
  {
    id: "e6",
    name: "Thompson Wedding",
    date: "2026-06-07",
    location: "Malibu Rocky Oaks, Malibu",
    status: "draft",
    plannerName: null,
    lineItems: [
      { recipeId: "r1", quantity: 1 },
      { recipeId: "r2", quantity: 6 },
      { recipeId: "r3", quantity: 12 },
      { recipeId: "r4", quantity: 1 },
      { recipeId: "r5", quantity: 8 },
      { recipeId: "r6", quantity: 2 },
    ],
    serviceItems: [
      { name: "Labor (3 assistants × 10 hrs)", cost: 1200 },
      { name: "Delivery & Setup", cost: 450 },
      { name: "Breakdown & Cleanup", cost: 250 },
    ],
  },
];

export const proposals: Proposal[] = [
  { id: "p1", clientName: "Maria & Carlos Martinez", eventId: "e1", dateSent: "2026-03-15", status: "accepted" },
  { id: "p2", clientName: "David & Lynn Chen", eventId: "e2", dateSent: "2026-04-05", status: "sent" },
  { id: "p3", clientName: "Bloom Foundation", eventId: "e3", dateSent: "2026-03-28", status: "accepted" },
  { id: "p4", clientName: "Priya Patel", eventId: "e4", dateSent: null, status: "draft" },
  { id: "p5", clientName: "Ana Rivera", eventId: "e5", dateSent: "2026-04-01", status: "sent" },
];

// ---- Helpers ----

export function getRecipeCost(recipe: Recipe): number {
  return recipe.components.reduce((sum, rc) => {
    const comp = components.find((c) => c.id === rc.componentId);
    if (!comp) return sum;
    const bunchesNeeded = Math.ceil(rc.stemsNeeded / comp.stemsPerBunch);
    return sum + bunchesNeeded * comp.costPerBunch;
  }, 0);
}

export function getEventTotal(event: FloralEvent): number {
  const flowerCost = event.lineItems.reduce((sum, li) => {
    const recipe = recipes.find((r) => r.id === li.recipeId);
    if (!recipe) return sum;
    return sum + getRecipeCost(recipe) * li.quantity;
  }, 0);
  const serviceCost = event.serviceItems.reduce((sum, si) => sum + si.cost, 0);
  return flowerCost + serviceCost;
}
