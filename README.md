# Merry Christmas Tree — SillyTavern Extension

A small, phone-friendly Christmas tree decoration panel for SillyTavern.

## Install

1. Extract this folder into your SillyTavern `data/<user>/extensions/` directory (or use your extension manager's local/import ZIP option if it supports ZIP imports).
2. Enable **Merry Christmas Tree** in Extensions.
3. Reload SillyTavern. Tap the floating 🎄 button to open the tree.

If your Android/HarmonyOS build only supports Git URL installation through an extension helper, use:
`https://github.com/USER221-13/MerryChristmas-ST-Extension`

## Features
- Tap an ornament, then tap the tree to place it.
- Undo, clear, and export the tree as SVG.
- Saves decorations in browser local storage, keyed by the current character/chat label.
- Experimental AI marker: `[TREE_ACTION:{"item":"star"}]` in a newly added chat message can add an ornament. Supported item values: `star`, `red`, `gold`, `blue`, `bell`, `bow`, `candy`, `gift`, `snow`, `light`.

## Compatibility note
This is a lightweight DOM-based extension, not an officially tested build for every SillyTavern mobile fork. The AI marker watcher is experimental and may need adjustment for a particular APK's chat DOM. It does not send messages or call external services.
