import test from "node:test";
import assert from "node:assert/strict";
import {
  buildExternalSearchUrl,
  haversineKm,
  isStaleEntry,
  sanitizePhoneForTel,
  sortEntriesByDistance,
  validatePersonalContact,
} from "./emergencyLogic.js";

test("sanitizePhoneForTel accepts safe ASCII numbers and rejects USSD/DTMF/Burmese digits", () => {
  assert.equal(sanitizePhoneForTel("192"), "192");
  assert.equal(sanitizePhoneForTel("09-264592227"), "09264592227");
  assert.equal(sanitizePhoneForTel(" +95 9 4200-31107 "), "+959420031107");

  assert.equal(sanitizePhoneForTel("*123#"), null);
  assert.equal(sanitizePhoneForTel("09123456;12"), null);
  assert.equal(sanitizePhoneForTel("091234,56"), null);
  assert.equal(sanitizePhoneForTel("၀၉၁၂၃၄၅၆"), null);
  assert.equal(sanitizePhoneForTel("call-me"), null);
});

test("validatePersonalContact catches empty label and invalid phone", () => {
  assert.equal(validatePersonalContact({ label: "", phone: "09-264592227" }), "labelRequired");
  assert.equal(validatePersonalContact({ label: "Parahita", phone: "*999#" }), "phoneInvalid");
  assert.equal(validatePersonalContact({ label: "Parahita", phone: "09-264592227" }), null);
});

test("haversineKm and sortEntriesByDistance rank nearest locations first", () => {
  const ygnCenter = { lat: 16.78, lng: 96.15 };
  const entries = [
    { id: "mdy", lat: 21.97, lng: 96.09 },
    { id: "ygn", lat: 16.783, lng: 96.158 },
  ];

  const sorted = sortEntriesByDistance(entries, ygnCenter);
  assert.equal(sorted[0].id, "ygn");
  assert.ok(sorted[0].distanceKm < 2);
  assert.equal(sorted[1].id, "mdy");
  assert.ok(sorted[1].distanceKm > 500);
  assert.equal(haversineKm(16.78, 96.15, 16.78, 96.15), 0);
});

test("isStaleEntry flags dates older than 180 days", () => {
  const now = new Date("2026-12-13T00:00:00Z");
  assert.equal(isStaleEntry("2026-12-01", now), false);
  assert.equal(isStaleEntry("2026-06-01", now), true);
  assert.equal(isStaleEntry("invalid", now), true);
});

test("buildExternalSearchUrl encodes Myanmar search query cleanly", () => {
  const url = buildExternalSearchUrl("Bago ပရဟိတ");
  assert.ok(url.startsWith("https://www.google.com/search?q="));
  assert.ok(url.includes(encodeURIComponent("Bago")));
});
