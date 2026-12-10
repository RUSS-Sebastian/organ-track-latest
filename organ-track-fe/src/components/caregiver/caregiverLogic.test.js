import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildShareUrl,
  copyTextSafe,
  formatCaregiverDigits,
  formatShareDate,
  smallStepLocalizedTitle,
  splitActiveShares,
} from "./caregiverLogic.js";

test("buildShareUrl joins origin and sharePath without double slashes", () => {
  assert.equal(buildShareUrl("/caregiver/abc123", "https://organtrack.app"), "https://organtrack.app/caregiver/abc123");
  assert.equal(buildShareUrl("caregiver/abc123", "https://organtrack.app///"), "https://organtrack.app/caregiver/abc123");
  assert.equal(buildShareUrl("///caregiver/abc123", "http://localhost:5173/"), "http://localhost:5173/caregiver/abc123");
  assert.equal(buildShareUrl("/caregiver/abc123", ""), "/caregiver/abc123");
  assert.equal(buildShareUrl("https://example.com/caregiver/xyz", "https://organtrack.app"), "https://example.com/caregiver/xyz");
  assert.equal(buildShareUrl("", "https://organtrack.app"), "");
  assert.equal(buildShareUrl(null, "https://organtrack.app"), "");
});

test("formatShareDate formats YYYY-MM-DD and ISO timestamps in en and mm, and returns em dash for invalid", () => {
  assert.equal(formatShareDate("2026-12-10", "en"), "10 Dec 2026");
  assert.equal(formatShareDate("2026-12-10", "mm"), "ဒီဇင်ဘာ ၁၀၊ ၂၀၂၆");
  assert.equal(formatShareDate("2026-01-05T08:30:00Z", "en").includes("Jan 2026"), true);
  assert.equal(formatShareDate(null, "en"), "—");
  assert.equal(formatShareDate(undefined, "mm"), "—");
  assert.equal(formatShareDate("", "en"), "—");
  assert.equal(formatShareDate("not-a-date", "en"), "—");
  assert.equal(formatShareDate("2026-02-31", "en"), "—");
});

test("splitActiveShares keeps only active non-revoked shares", () => {
  const input = [
    { id: 1, label: "Daughter", is_active: true, revoked_at: null },
    { id: 2, label: "Son", is_active: false, revoked_at: null },
    { id: 3, label: "Spouse", is_active: true, revoked_at: "2026-12-09T10:00:00Z" },
    { id: 4, label: "Sibling", is_active: true },
    null,
  ];
  assert.deepEqual(
    splitActiveShares(input).map((s) => s.id),
    [1, 4],
  );
  assert.deepEqual(splitActiveShares(null), []);
  assert.deepEqual(splitActiveShares(undefined), []);
});

test("formatCaregiverDigits and smallStepLocalizedTitle localize safely", () => {
  assert.equal(formatCaregiverDigits("5 / 7", "mm"), "၅ / ၇");
  assert.equal(formatCaregiverDigits("5 / 7", "en"), "5 / 7");
  assert.equal(formatCaregiverDigits(null, "mm"), "");

  assert.equal(smallStepLocalizedTitle({ title_en: "15-min walk", title_mm: "၁၅ မိနစ် လမ်းလျှောက်ရန်" }, "en"), "15-min walk");
  assert.equal(smallStepLocalizedTitle({ title_en: "15-min walk", title_mm: "၁၅ မိနစ် လမ်းလျှောက်ရန်" }, "mm"), "၁၅ မိနစ် လမ်းလျှောက်ရန်");
  assert.equal(smallStepLocalizedTitle({ title_en: "Walk", title_mm: "" }, "mm"), "Walk");
  assert.equal(smallStepLocalizedTitle(null, "en"), "");
});

test("copyTextSafe uses navigator.clipboard when available", async () => {
  const prevDescriptor = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  let copied = null;
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      clipboard: {
        writeText: async (txt) => {
          copied = txt;
        },
      },
    },
  });

  try {
    assert.equal(await copyTextSafe("https://organtrack.app/caregiver/tok"), true);
    assert.equal(copied, "https://organtrack.app/caregiver/tok");
    assert.equal(await copyTextSafe(""), false);
    assert.equal(await copyTextSafe(null), false);
  } finally {
    if (prevDescriptor) {
      Object.defineProperty(globalThis, "navigator", prevDescriptor);
    } else {
      delete globalThis.navigator;
    }
  }
});

test("copyTextSafe falls back to textarea + execCommand when clipboard API fails or is absent", async () => {
  const prevNav = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const prevDoc = Object.getOwnPropertyDescriptor(globalThis, "document");

  let removed = false;
  let execArg = null;
  let createdNode = null;

  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      clipboard: {
        writeText: async () => {
          throw new Error("Permission denied");
        },
      },
    },
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      body: {
        appendChild: (node) => {
          createdNode = node;
        },
      },
      createElement: () => ({
        value: "",
        style: {},
        setAttribute: () => {},
        focus: () => {},
        select: () => {},
        setSelectionRange: () => {},
        remove: () => {
          removed = true;
        },
      }),
      execCommand: (cmd) => {
        execArg = cmd;
        return true;
      },
    },
  });

  try {
    const ok = await copyTextSafe("Weekly summary text");
    assert.equal(ok, true);
    assert.equal(execArg, "copy");
    assert.equal(createdNode.value, "Weekly summary text");
    assert.equal(removed, true);
  } finally {
    if (prevNav) Object.defineProperty(globalThis, "navigator", prevNav);
    else delete globalThis.navigator;
    if (prevDoc) Object.defineProperty(globalThis, "document", prevDoc);
    else delete globalThis.document;
  }
});
