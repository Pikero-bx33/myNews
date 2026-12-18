import assert from "node:assert/strict";
import { test } from "node:test";

import { userPreferencesSchema } from "../api/src/schemas/userPreferences.ts";
import { feedPreferencesChanged } from "../../front-app/lib/feed-preferences.ts";
import { formatFeedUpdatedAt } from "../../front-app/lib/feed-freshness.ts";
import { uiText } from "../../front-app/data/ui.ts";

const preferences = {
  contentLanguages: ["fr", "en"], topics: ["sport", "technology"], keywords: ["AI"],
  preferredSources: [], blockedSources: [],
};

test("interface language is optional for existing accounts and constrained to French or English", () => {
  assert.equal(userPreferencesSchema.parse(preferences).interfaceLanguage, undefined);
  assert.equal(userPreferencesSchema.parse({ ...preferences, interfaceLanguage: "en" }).interfaceLanguage, "en");
  assert.equal(userPreferencesSchema.safeParse({ ...preferences, interfaceLanguage: "de" }).success, false);
});

test("changing the interface language or selection order does not invalidate the feed", () => {
  assert.equal(feedPreferencesChanged({ ...preferences, interfaceLanguage: "fr" }, { ...preferences, interfaceLanguage: "en" }), false);
  assert.equal(feedPreferencesChanged(preferences, { ...preferences, topics: [...preferences.topics].reverse() }), false);
  assert.equal(feedPreferencesChanged(preferences, { ...preferences, contentLanguages: ["fr"] }), true);
  assert.equal(feedPreferencesChanged(preferences, { ...preferences, keywords: ["SpaceX"] }), true);
});

test("freshness and quota feedback use the selected interface locale", () => {
  const date = new Date(2026, 11, 18, 14, 30);
  const later = new Date(2026, 11, 18, 15, 0);
  const tomorrow = new Date(2026, 11, 19, 15, 0);
  assert.equal(formatFeedUpdatedAt(date.toISOString(), "fr", later), "Mis à jour à 14 h 30");
  assert.equal(formatFeedUpdatedAt(date.toISOString(), "en", later), "Updated at 14:30");
  assert.match(formatFeedUpdatedAt(date.toISOString(), "en", tomorrow), /Updated on 18 Dec at 14:30/);
  assert.equal(formatFeedUpdatedAt("invalid", "fr", later), null);
  assert.match(uiText.fr.errors.quota_exhausted, /limite quotidienne/);
  assert.match(uiText.en.errors.quota_exhausted, /daily news refresh limit/);
});
