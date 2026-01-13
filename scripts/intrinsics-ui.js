/**
 * Intrinsics UI - A PF2E Character Sheet Styling Module
 * Inspired by Carolingian UI
 */

const MODULE_ID = "intrinsics-ui";
const LOG_PREFIX = ["%cIntrinsics UI", "color: #9b59b6; font-weight: bold;", "|"];

/**
 * Available themes
 */
const THEMES = {
  "purple-black": "Amethyst (Purple/Black)",
  "green-black": "Emerald (Green/Black)"
};

/**
 * Default settings
 */
const DEFAULT_SETTINGS = {
  theme: "purple-black",
  enableCharacterSheets: true,
  enableNPCSheets: true,
  enableItemSheets: true
};

/**
 * Logger utility
 */
class Logger {
  static log(...args) {
    console.log(...LOG_PREFIX, ...args);
  }

  static debug(...args) {
    if (game.settings.get(MODULE_ID, "debug") ?? false) {
      console.debug(...LOG_PREFIX, ...args);
    }
  }

  static error(...args) {
    console.error(...LOG_PREFIX, ...args);
  }
}

/**
 * Main module class
 */
class IntrinsicsUI {
  static instance = null;
  
  constructor() {
    if (IntrinsicsUI.instance) {
      return IntrinsicsUI.instance;
    }
    IntrinsicsUI.instance = this;
    
    this.currentTheme = null;
    this.themeStyleElement = null;
  }

  /**
   * Initialize the module
   */
  static init() {
    Logger.log("Initializing...");
    
    const instance = new IntrinsicsUI();
    instance.registerSettings();
  }

  /**
   * Called when Foundry is ready
   */
  static ready() {
    Logger.log("Ready!");
    
    const instance = IntrinsicsUI.instance;
    instance.applyTheme();
    instance.registerHooks();
  }

  /**
   * Register module settings
   */
  registerSettings() {
    // Theme selection
    game.settings.register(MODULE_ID, "theme", {
      name: game.i18n.localize("INTRINSICS_UI.settings.theme.name"),
      hint: game.i18n.localize("INTRINSICS_UI.settings.theme.hint"),
      scope: "client",
      config: true,
      type: String,
      choices: THEMES,
      default: DEFAULT_SETTINGS.theme,
      onChange: (value) => this.applyTheme(value)
    });

    // Enable character sheet styling
    game.settings.register(MODULE_ID, "enableCharacterSheets", {
      name: game.i18n.localize("INTRINSICS_UI.settings.enableCharacterSheets.name"),
      hint: game.i18n.localize("INTRINSICS_UI.settings.enableCharacterSheets.hint"),
      scope: "client",
      config: true,
      type: Boolean,
      default: DEFAULT_SETTINGS.enableCharacterSheets,
      onChange: () => this.refreshOpenSheets()
    });

    // Enable NPC sheet styling
    game.settings.register(MODULE_ID, "enableNPCSheets", {
      name: game.i18n.localize("INTRINSICS_UI.settings.enableNPCSheets.name"),
      hint: game.i18n.localize("INTRINSICS_UI.settings.enableNPCSheets.hint"),
      scope: "client",
      config: true,
      type: Boolean,
      default: DEFAULT_SETTINGS.enableNPCSheets,
      onChange: () => this.refreshOpenSheets()
    });

    // Enable item sheet styling
    game.settings.register(MODULE_ID, "enableItemSheets", {
      name: game.i18n.localize("INTRINSICS_UI.settings.enableItemSheets.name"),
      hint: game.i18n.localize("INTRINSICS_UI.settings.enableItemSheets.hint"),
      scope: "client",
      config: true,
      type: Boolean,
      default: DEFAULT_SETTINGS.enableItemSheets,
      onChange: () => this.refreshOpenSheets()
    });

    Logger.log("Settings registered");
  }

  /**
   * Register Foundry hooks
   */
  registerHooks() {
    // Hook into PF2E character sheet rendering
    Hooks.on("renderCharacterSheetPF2e", (app, html, data) => {
      if (game.settings.get(MODULE_ID, "enableCharacterSheets")) {
        this.styleSheet(app, html, "character");
      }
    });

    // Hook into PF2E NPC sheet rendering
    Hooks.on("renderNPCSheetPF2e", (app, html, data) => {
      if (game.settings.get(MODULE_ID, "enableNPCSheets")) {
        this.styleSheet(app, html, "npc");
      }
    });

    // Hook into PF2E item sheet rendering
    Hooks.on("renderItemSheetPF2e", (app, html, data) => {
      if (game.settings.get(MODULE_ID, "enableItemSheets")) {
        this.styleSheet(app, html, "item");
      }
    });

    Logger.log("Hooks registered");
  }

  /**
   * Apply the selected theme
   * @param {string} themeName - The theme to apply
   */
  applyTheme(themeName = null) {
    const theme = themeName || game.settings.get(MODULE_ID, "theme");
    
    if (this.currentTheme === theme) {
      return;
    }

    // Remove existing theme class
    if (this.currentTheme) {
      document.body.classList.remove(`intrinsics-theme-${this.currentTheme}`);
    }

    // Add new theme class
    document.body.classList.add(`intrinsics-theme-${theme}`);
    this.currentTheme = theme;

    Logger.log(`Applied theme: ${theme}`);
  }

  /**
   * Apply styling to a sheet
   * @param {Application} app - The application
   * @param {jQuery} html - The HTML element
   * @param {string} sheetType - The type of sheet (character, npc, item)
   */
  styleSheet(app, html, sheetType) {
    const element = html[0] || html;
    
    // Add our styling class
    element.classList.add("intrinsics-ui-sheet");
    element.classList.add(`intrinsics-ui-${sheetType}-sheet`);
    
    // Add the current theme class to the sheet element as well
    if (this.currentTheme) {
      element.classList.add(`intrinsics-theme-${this.currentTheme}`);
    }

    Logger.debug(`Styled ${sheetType} sheet:`, app.title);
  }

  /**
   * Refresh all open sheets to apply/remove styling
   */
  refreshOpenSheets() {
    // Re-render all open actor sheets
    Object.values(ui.windows).forEach(app => {
      if (app.constructor.name.includes("Sheet")) {
        app.render(false);
      }
    });
  }
}

// ============================================================================
// Foundry VTT Hooks
// ============================================================================

Hooks.once("init", () => {
  IntrinsicsUI.init();
});

Hooks.once("ready", () => {
  // Check if PF2E system is active
  if (game.system.id !== "pf2e") {
    Logger.error("Intrinsics UI is designed for the PF2E system. Some features may not work correctly.");
  }
  
  IntrinsicsUI.ready();
});
