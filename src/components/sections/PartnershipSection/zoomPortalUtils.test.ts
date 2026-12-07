import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeAntiBlurCssBox,
  computeRectSeparation,
  computeVisualRectAtProgress,
  SWISS_PILLAR_LEDGER,
  ZOOM_EXIT_COORDINATES,
  ZOOM_EXIT_COPY,
  ZOOM_MANIFESTO_COPY,
  ZOOM_PORTAL_VEIL_COPY,
  ZOOM_TILE_SPECS,
} from "./zoomPortalUtils";

describe("zoomPortalUtils — Anti-Blur Math, Zero Overlap & Layer-1 Copy Lock", () => {
  it("rasterizes center portal at native 100vw×100svh and hits full-bleed >=100% at progress=1 on both Desktop and Mobile", () => {
    const center = ZOOM_TILE_SPECS.find((t) => t.id === "center-portal");
    assert.ok(center && center.mobile);

    const deskBox = computeAntiBlurCssBox(center.desktop);
    assert.equal(deskBox.rawWidthVw, 100);
    assert.equal(deskBox.rawHeightSvh, 100);
    assert.equal(deskBox.startScale, 0.25);

    const deskEnd = computeVisualRectAtProgress(center.desktop, 1);
    assert.ok(deskEnd.width >= 100 && deskEnd.height >= 100, "Desktop center must cover 100% viewport");

    const mobBox = computeAntiBlurCssBox(center.mobile);
    assert.equal(mobBox.rawWidthVw, 100);
    assert.equal(mobBox.rawHeightSvh, 100);

    const mobEnd = computeVisualRectAtProgress(center.mobile, 1);
    assert.ok(mobEnd.width >= 100 && mobEnd.height >= 100, "Mobile center must cover 100% viewport with zero black bars");
  });

  it("doubles both size and center offset for 2x-rasterized satellites and guarantees >=2.0 unit Swiss gutters at progress=0 (Desktop 7 tiles)", () => {
    const rects = ZOOM_TILE_SPECS.map((t) => {
      if (t.id !== "center-portal") {
        const box = computeAntiBlurCssBox(t.desktop);
        assert.equal(box.startScale, 0.5, `${t.id} desktop must use 2x anti-blur base`);
        assert.equal(box.rawLeftVw, t.desktop.cx * 2, `${t.id} desktop offset must scale with 2x base`);
        assert.equal(box.rawTopSvh, t.desktop.cy * 2, `${t.id} desktop top offset must scale with 2x base`);
      }
      return { id: t.id, rect: computeVisualRectAtProgress(t.desktop, 0) };
    });

    for (let i = 0; i < rects.length; i++) {
      const a = rects[i]!;
      assert.ok(a.rect.left >= -45 && a.rect.right <= 45, `${a.id} desktop X within viewport`);
      assert.ok(a.rect.top >= -46 && a.rect.bottom <= 46, `${a.id} desktop Y within viewport`);
      for (let j = i + 1; j < rects.length; j++) {
        const b = rects[j]!;
        const gap = computeRectSeparation(a.rect, b.rect);
        assert.ok(gap >= 2.0, `Desktop overlap/tight gap (${gap}) between ${a.id} and ${b.id}`);
      }
    }
  });

  it("guarantees exact 5 non-overlapping portrait tiles with >=2.0 unit Swiss gutters at progress=0 (Mobile Portrait)", () => {
    const mobileTiles = ZOOM_TILE_SPECS.filter((t) => t.mobile !== null);
    assert.equal(mobileTiles.length, 5, "Portrait mobile must render exactly 5 tiles");

    const rects = mobileTiles.map((t) => {
      const m = t.mobile!;
      if (t.id !== "center-portal") {
        const box = computeAntiBlurCssBox(m);
        assert.equal(box.startScale, 0.5, `${t.id} mobile must use 2x anti-blur base`);
        assert.equal(box.rawLeftVw, m.cx * 2);
        assert.equal(box.rawTopSvh, m.cy * 2);
      }
      return { id: t.id, rect: computeVisualRectAtProgress(m, 0) };
    });

    for (let i = 0; i < rects.length; i++) {
      const a = rects[i]!;
      assert.ok(a.rect.left >= -49 && a.rect.right <= 49, `${a.id} mobile X within viewport`);
      assert.ok(a.rect.top >= -45 && a.rect.bottom <= 45, `${a.id} mobile Y within viewport`);
      for (let j = i + 1; j < rects.length; j++) {
        const b = rects[j]!;
        const gap = computeRectSeparation(a.rect, b.rect);
        assert.ok(gap >= 2.0, `Mobile overlap/tight gap (${gap}) between ${a.id} and ${b.id}`);
      }
    }
  });

  it("keeps Act II typo tiles atmospheric (zero duplication of Act III 70+ / −25% / 1 на 1)", () => {
    const act2TypoText = ZOOM_TILE_SPECS.filter((t) => t.kind === "typo")
      .flatMap((t) => [t.typoEyebrow, t.typoDisplay, t.typoCaption, t.typoMobileCaption])
      .filter(Boolean)
      .join(" | ");

    assert.equal(/70\+/.test(act2TypoText), false, "70+ reserved fresh for Act III");
    assert.equal(/25%/.test(act2TypoText), false, "−25% reserved fresh for Act III");
    assert.equal(/1\s*на\s*1/i.test(act2TypoText), false, "1 на 1 reserved fresh for Act III");

    assert.equal(SWISS_PILLAR_LEDGER[0].metric, "70+");
    assert.equal(SWISS_PILLAR_LEDGER[1].metric, "−25%");
    assert.equal(SWISS_PILLAR_LEDGER[2].metric, "1 на 1");
  });

  it("enforces Layer-1 Russian Copywriting Constitution (zero MLM/bureaucratic/jargon/emoji clichés)", () => {
    const corpus = [
      ZOOM_MANIFESTO_COPY.eyebrow,
      ZOOM_MANIFESTO_COPY.coordinateCenter,
      ZOOM_MANIFESTO_COPY.coordinateRight,
      ZOOM_MANIFESTO_COPY.headlineLine1,
      ZOOM_MANIFESTO_COPY.headlineLine2Italic,
      ZOOM_MANIFESTO_COPY.lead,
      ZOOM_PORTAL_VEIL_COPY.eyebrow,
      ZOOM_PORTAL_VEIL_COPY.headline,
      ZOOM_PORTAL_VEIL_COPY.caption,
      ...SWISS_PILLAR_LEDGER.flatMap((p) => [
        p.category,
        p.metric,
        p.metricUnit,
        p.title,
        p.insight,
        p.detailLabel,
        p.detailText,
      ]),
      ...ZOOM_EXIT_COORDINATES.flatMap((c) => [c.label, c.value]),
      ZOOM_EXIT_COPY.eyebrow,
      ZOOM_EXIT_COPY.statement,
      ZOOM_EXIT_COPY.primaryCta,
      ZOOM_EXIT_COPY.secondaryCta,
    ].join(" | ");

    const forbidden: readonly { label: string; re: RegExp }[] = [
      { label: "bureaucratic logistics", re: /региональная\s+логистика|операционный\s+штат/i },
      { label: "bureaucratic media campaigns", re: /медийных\s+кампаний/i },
      { label: "defensive hands selling", re: /из\s+рук\s+в\s+руки|банки\s+с\s+рук/i },
      { label: "inaccurate RF storefront", re: /цифров\w+\s+витрин/i },
      { label: "pharmacy bash", re: /аптек/i },
      { label: "context-free 64%", re: /64\s*%/ },
      { label: "Layer-1 jargon", re: /\b(LP|TV|L3V|НПД|СГР|MyShop)\b|РЦ\s*67/i },
      { label: "US town on Layer 1", re: /vineyard|utah|юта/i },
      { label: "infantile buddy", re: /\bдругу\b|\bсемьям\b/i },
      { label: "wholesale misnomer", re: /\bопт(ов\w*|ом)?\b/i },
      { label: "Unicode emojis", re: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u },
    ];

    for (const rule of forbidden) {
      assert.equal(rule.re.test(corpus), false, `Forbidden Layer-1 copy pattern: ${rule.label}`);
    }
  });
});
