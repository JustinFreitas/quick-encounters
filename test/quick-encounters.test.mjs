import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

// Mock DialogV2 as a class constructor with .addEventListener() and .render() per AGENTS.md
class MockDialogV2 {
  static instances = [];
  constructor(options = {}) {
    this.options = options;
    this.listeners = new Map();
    this.renderedWith = null;
    MockDialogV2.instances.push(this);
  }
  addEventListener(type, fn) {
    this.listeners.set(type, fn);
  }
  render(opts) {
    this.renderedWith = opts;
    return this;
  }
}

globalThis.DialogV2 = MockDialogV2;
globalThis.JournalEntryPage = class MockJournalEntryPage {
  constructor(data = {}) {
    Object.assign(this, data);
    this.documentName = "JournalEntryPage";
  }
  getFlag() { return null; }
};
globalThis.JournalEntry = class MockJournalEntry {
  constructor(data = {}) {
    Object.assign(this, data);
    this.documentName = "JournalEntry";
  }
  getFlag() { return null; }
};

globalThis.foundry = {
  utils: {
    deepClone: (v) => structuredClone(v),
    mergeObject: (target, source = {}) => ({ ...target, ...source }),
    parseUuid: (uuid) => {
      if (uuid.startsWith("Actor.")) {
        return { type: "Actor", id: uuid.slice("Actor.".length), collection: globalThis.game?.actors };
      }
      if (uuid.startsWith("Compendium.")) {
        const parts = uuid.slice("Compendium.".length).split(".");
        const id = parts.pop();
        const type = parts.pop();
        const packId = parts.join(".");
        return { type, id, collection: { metadata: { id: packId } } };
      }
      return null;
    }
  },
  applications: {
    instances: new Map(),
    api: {
      ApplicationV2: class {
        constructor(options = {}) { this.options = options; }
        render(opts) { this.renderedWith = opts; return this; }
        close() { this.closed = true; }
      },
      HandlebarsApplicationMixin: (Base) => class extends Base {},
      DialogV2: MockDialogV2
    },
    handlebars: {
      renderTemplate: async (_tpl, ctx) =>
        `<div id="QuickEncounterIntro">${ctx.totalXPLine ?? ""}<button name="addToCombatTracker">Run</button></div>`
    }
  }
};

const { QuickEncounter, Dialog3, dieRollReg } = await import("../modules/QuickEncounter.js");
const { EncounterNote } = await import("../modules/EncounterNote.js");

function makeFakeElement({ actorLinks = [], existingIntro = false } = {}) {
  let injectedHTML = existingIntro ? '<div id="QuickEncounterIntro">old</div>' : "";
  let buttonClickHandler = null;
  const buttonEl = {
    addEventListener(type, fn) {
      if (type === "click") buttonClickHandler = fn;
    },
    click(ev = { preventDefault() {} }) {
      buttonClickHandler?.(ev);
    }
  };
  const editorContent = {
    insertAdjacentHTML(_pos, html) {
      injectedHTML = html + injectedHTML;
    }
  };
  return {
    get injectedHTML() { return injectedHTML; },
    buttonEl,
    querySelector(sel) {
      if (sel === "#QuickEncounterIntro") {
        return injectedHTML.includes('id="QuickEncounterIntro"')
          ? { remove() { injectedHTML = ""; } }
          : null;
      }
      if (sel === ".editor-content") return editorContent;
      if (sel === '#QuickEncounterIntro button[name="addToCombatTracker"]') {
        return injectedHTML.includes('name="addToCombatTracker"') ? buttonEl : null;
      }
      return null;
    },
    querySelectorAll(sel) {
      if (sel === ".content-link") return actorLinks;
      return [];
    }
  };
}

describe("quick-encounters v14.1.7", () => {
  beforeEach(() => {
    MockDialogV2.instances.length = 0;
    QuickEncounter.isFoundryV8Plus = true;
    QuickEncounter.isFoundryV10Plus = true;
    QuickEncounter.isFoundryV12Plus = true;
    QuickEncounter.isFoundryV14Plus = true;

    const actors = new Map([
      ["goblin1234567890", { id: "goblin1234567890", name: "Goblin", type: "monster", system: { details: { xp: 5 } } }],
      ["ogre123456789012", { id: "ogre123456789012", name: "Ogre", type: "monster", system: { details: { xp: "125" } } }],
      ["hero123456789012", { id: "hero123456789012", name: "Fighter", type: "character", system: { details: { xp: 2000 } } }]
    ]);

    globalThis.game = {
      system: { id: "ose" },
      user: { isGM: true },
      actors,
      packs: new Map([
        ["ose-advancedfantasytome.monsters", { documentName: "Actor", metadata: { id: "ose-advancedfantasytome.monsters" } }]
      ]),
      scenes: [
        {
          notes: []
        }
      ],
      settings: {
        get: (_mod, key) => {
          if (key === "extractActorRollTables") return true;
          if (key === "showQEAutomatically") return true;
          return false;
        }
      },
      i18n: {
        localize: (k) => k
      }
    };
  });

  it("parses multi-digit dice formulas cleanly in dieRollReg and extractFromRawText", () => {
    assert.equal("1d12+2".match(dieRollReg)?.[1], "1d12+2");
    assert.equal("2d10".match(dieRollReg)?.[1], "2d10");
    assert.equal("1d20-1".match(dieRollReg)?.[1], "1d20-1");

    const markdown = [
      "#### Monsters",
      "- **3x @UUID[Actor.goblin1234567890]{Goblin}** [Hostile] (guarding chest)",
      "- **1d12x @UUID[Compendium.ose-advancedfantasytome.monsters.Actor.skeleton12345678]{Skeleton}** [Hostile]",
      "- **[[/r 2d4+1]] @UUID[RollTable.wandering1234567]{Dungeon Level 1}**"
    ].join("\n");

    const { extractedActors, extractedRollTables } = QuickEncounter.extractFromRawText(markdown);
    assert.equal(extractedActors.length, 2);
    assert.deepEqual(extractedActors[0], {
      numActors: 3,
      dataPackName: null,
      actorID: "goblin1234567890",
      name: "Goblin"
    });
    assert.deepEqual(extractedActors[1], {
      numActors: "1d12",
      dataPackName: "ose-advancedfantasytome.monsters",
      actorID: "skeleton12345678",
      name: "Skeleton"
    });
    assert.equal(extractedRollTables.length, 1);
    assert.deepEqual(extractedRollTables[0], {
      numActors: "2d4+1",
      rollTableId: "wandering1234567",
      name: "Dungeon Level 1"
    });
  });

  it("extracts Method 2 actors from native DOM links safely and handles null/closed sheets", () => {
    assert.deepEqual(QuickEncounter.extractFromEmbedded(null), {
      extractedActors: [],
      extractedRollTables: []
    });

    const inlineRollPrev = {
      nodeType: 1,
      classList: { contains: (c) => c === "inline-roll" },
      getAttribute: (attr) => (attr === "data-formula" ? "1d6+1" : null),
      textContent: "1d6+1"
    };
    const whitespaceNode = {
      nodeType: 3,
      textContent: "   ",
      previousSibling: inlineRollPrev
    };

    const worldLink = {
      previousSibling: { nodeType: 3, textContent: "4x " },
      textContent: " Goblin ",
      getAttribute(attr) {
        if (attr === "data-type") return "Actor";
        if (attr === "data-uuid") return "Actor.goblin1234567890";
        if (attr === "data-id") return "goblin1234567890";
        return null;
      }
    };
    const compLink = {
      previousSibling: whitespaceNode,
      textContent: "Compendium Orc",
      getAttribute(attr) {
        if (attr === "data-type") return "Actor";
        if (attr === "data-uuid") return "Compendium.ose-advancedfantasytome.monsters.Actor.orc1234567890123";
        if (attr === "data-id") return "orc1234567890123";
        if (attr === "data-pack") return "ose-advancedfantasytome.monsters";
        return null;
      }
    };

    const el = makeFakeElement({ actorLinks: [worldLink, compLink] });
    const { extractedActors } = QuickEncounter.extractFromEmbedded(el);
    assert.equal(extractedActors.length, 2);
    assert.deepEqual(extractedActors[0], {
      numActors: 4,
      dataPackName: null,
      actorID: "goblin1234567890",
      name: "Goblin"
    });
    assert.deepEqual(extractedActors[1], {
      numActors: "1d6+1",
      dataPackName: "ose-advancedfantasytome.monsters",
      actorID: "orc1234567890123",
      name: "Compendium Orc"
    });
  });

  it("computes OSE monster XP without crashing on actor.data and ignores character actors", () => {
    const qe = new QuickEncounter({
      extractedActors: [
        { actorID: "goblin1234567890", numActors: 4 },
        { actorID: "ogre123456789012", numActors: 1 },
        { actorID: "hero123456789012", numActors: 1 }
      ]
    });
    assert.equal(qe.computeTotalXP(), 145);

    const tokenTotal = QuickEncounter.computeTotalXPFromTokens([
      { actor: globalThis.game.actors.get("goblin1234567890") },
      { actor: globalThis.game.actors.get("ogre123456789012") }
    ]);
    assert.equal(tokenTotal, 130);
  });

  it("detects Method 2 embedded encounters in V14 journal page views and skips standalone edit mode", async () => {
    const page = new globalThis.JournalEntryPage({
      id: "page123456789012",
      name: "Area 4: Guardroom",
      text: { content: "- **3x @UUID[Actor.goblin1234567890]{Goblin}** [Hostile]" },
      parent: new globalThis.JournalEntry({ id: "je12345678901234", pages: new Map() })
    });

    const editElement = makeFakeElement();
    const editApp = { document: page, isView: false, options: { mode: "edit" } };
    await QuickEncounter.onRenderJournalEntryPageSheetV14(editApp, editElement, {}, {});
    assert.equal(editElement.injectedHTML, "");
    assert.equal(editApp.qeDialog, undefined);

    const viewElement = makeFakeElement({
      actorLinks: [
        {
          previousSibling: { nodeType: 3, textContent: "3x " },
          textContent: "Goblin",
          getAttribute(attr) {
            if (attr === "data-type") return "Actor";
            if (attr === "data-uuid") return "Actor.goblin1234567890";
            return null;
          }
        }
      ]
    });
    const viewApp = { document: page, isView: true, options: { mode: "view" }, title: page.name };
    await QuickEncounter.onRenderJournalEntryPageSheetV14(viewApp, viewElement, {}, {});
    assert.match(viewElement.injectedHTML, /15XP/);
    assert.ok(viewApp.qeDialog);
    assert.deepEqual(viewApp.qeDialog.renderedWith, { force: true });
  });

  it("draws V14 TableResult.documentUuid actors in run() and drops non-QE JournalEntryPages with entryId + pageId", async () => {
    // 1. V14 RollTable documentUuid support in run()
    const drawnActors = [];
    globalThis.game.tables = new Map([
      [
        "tbl1234567890123",
        {
          async draw() {
            return {
              roll: {},
              results: [
                {
                  type: "document",
                  name: "Goblin",
                  documentUuid: "Actor.goblin1234567890"
                },
                {
                  type: "document",
                  name: "Compendium Skeleton",
                  documentUuid: "Compendium.ose-advancedfantasytome.monsters.Actor.skel123456789012"
                }
              ]
            };
          }
        }
      ]
    ]);

    const page = new globalThis.JournalEntryPage({ id: "page123456789012" });
    const qe = new QuickEncounter({
      journalEntry: page,
      extractedActors: [],
      extractedRollTables: [{ rollTableId: "tbl1234567890123", numActors: 2, name: "Wandering" }]
    });
    qe.generateFullExtractedActorTokenData = async function () {
      drawnActors.push(...this.extractedActors);
    };
    qe.combineTokenData = () => {};
    qe.createTokens = async () => [];

    await qe.run(null, { isInstantEncounter: true, qeAnchor: { x: 100, y: 200 }, runAsGrouping: true });
    assert.equal(drawnActors.length, 2);
    assert.deepEqual(drawnActors[0], {
      numActors: 2,
      dataPackName: null,
      actorID: "goblin1234567890",
      name: "Goblin"
    });
    assert.deepEqual(drawnActors[1], {
      numActors: 2,
      dataPackName: "ose-advancedfantasytome.monsters",
      actorID: "skel123456789012",
      name: "Compendium Skeleton"
    });

    // 2. Non-QE JournalEntryPage drop passes entryId + pageId to canvas.notes._createPreview
    let previewData = null;
    const droppedPage = new globalThis.JournalEntryPage({
      id: "pageNonQE1234567",
      name: "Area 1: Entrance",
      text: { content: "<p>Empty stone corridor.</p>" },
      parent: new globalThis.JournalEntry({ id: "entryParent12345" })
    });
    globalThis.canvas = {
      notes: {
        getMaxSort: () => 4,
        paletteCreateData: { texture: { src: "icons/svg/book.svg" } },
        _createPreview: async (createData) => {
          previewData = createData;
          return false;
        }
      }
    };

    const handled = await EncounterNote.checkForQEAndCreateNote(
      droppedPage,
      { type: "JournalEntryPage", uuid: "JournalEntry.entryParent12345.JournalEntryPage.pageNonQE1234567", x: 300, y: 400 }
    );
    assert.equal(handled, false);
    assert.deepEqual(previewData, {
      entryId: "entryParent12345",
      pageId: "pageNonQE1234567",
      x: 300,
      y: 400,
      texture: { src: "icons/svg/book.svg" },
      sort: 5
    });

    // 3. Dialog3.buttons3 configures classes: ["ose", "dialog"], position, and render({ force: true })
    const dlg = await Dialog3.buttons3({
      title: "Delete Tokens",
      content: "<p>Delete?</p>",
      button1cb: () => true,
      button2cb: () => false,
      button3cb: null,
      buttonLabels: ["All", "Defeated"]
    });
    assert.ok(dlg instanceof MockDialogV2);
    assert.deepEqual(dlg.options.classes, ["ose", "dialog"]);
    assert.deepEqual(dlg.options.position, { width: 400, height: "auto" });
    assert.deepEqual(dlg.renderedWith, { force: true });
  });
});
