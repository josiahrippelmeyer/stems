import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { nanoid } from "nanoid";

export const components = sqliteTable("components", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  name: text("name").notNull(),
  category: text("category").notNull(),
  quantity: integer("quantity").notNull(),
  unit: text("unit").notNull(),
  type: text("type").notNull(),
  costPerUnit: real("cost_per_unit").notNull(),
  costPerBunch: real("cost_per_bunch").notNull(),
  imageUrl: text("image_url"),
});

export const recipes = sqliteTable("recipes", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  name: text("name").notNull(),
  description: text("description"),
  notes: text("notes"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt: text("updated_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const recipeComponents = sqliteTable("recipe_components", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  recipeId: text("recipe_id").notNull().references(() => recipes.id, { onDelete: "cascade" }),
  componentId: text("component_id").notNull().references(() => components.id),
  stemsNeeded: real("stems_needed").notNull(),
});

export const events = sqliteTable("events", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  name: text("name").notNull(),
  date: text("date").notNull(),
  location: text("location"),
  status: text("status").notNull().default("draft"),
  plannerName: text("planner_name"),
  notes: text("notes"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt: text("updated_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const eventLineItems = sqliteTable("event_line_items", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  eventId: text("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  recipeId: text("recipe_id").notNull().references(() => recipes.id),
  quantity: integer("quantity").notNull().default(1),
});

export const eventServiceItems = sqliteTable("event_service_items", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  eventId: text("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  cost: real("cost").notNull(),
});

export const markups = sqliteTable("markups", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  category: text("category").notNull().unique(),
  multiplier: real("multiplier").notNull().default(1),
});

export const shareTokens = sqliteTable("share_tokens", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  eventId: text("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const proposals = sqliteTable("proposals", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  clientName: text("client_name").notNull(),
  eventId: text("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  dateSent: text("date_sent"),
  status: text("status").notNull().default("draft"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});
