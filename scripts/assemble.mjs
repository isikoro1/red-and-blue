import { readFileSync } from 'node:fs';

// The legacy game shares a single lexical scope. Preserve order until it is
// migrated to independent modules with explicit dependencies.
const parts = [
  "src/game/01-core-audio.js",
  "src/data/venues.js",
  "src/game/02-venues-rules.js",
  "src/game/03-profile-demographics.js",
  "src/data/dialogues.js",
  "src/data/flavor-texts.js",
  "src/data/character-dialogues.js",
  "src/data/characters.js",
  "src/game/04-archetypes.js",
  "src/data/personalities.js",
  "src/game/05-cpu-rules.js",
  "src/game/06-room-matching.js",
  "src/game/07-state-progress.js",
  "src/data/skills.js",
  "src/data/release-notes.js",
  "src/game/online-humanity.js",
  "src/game/player-review.js",
  "src/game/08-skills-ui.js",
  "src/game/09-opinion-interactions.js",
  "src/game/10-discussion.js",
  "src/game/11-monitor-voting.js",
  "src/game/12-results.js",
  "src/game/13-novel-casualties.js",
  "src/game/14-render.js",
  "src/game/15-menus-settings-debug.js"
];
const read = path => readFileSync(path, 'utf8');
export function assemble() {
  let html = read('index.html');
  const replacements = {
    '@@RB_STYLE@@': read('src/styles/game.css'),
    '@@RB_GAME@@': '\n(() => {\n' + parts.map(read).join('') + '})();\n',
    '@@RB_BOOT@@': read('src/bootstrap.js'),
  };
  for (const [marker, content] of Object.entries(replacements)) {
    if (html.split(marker).length !== 2) throw new Error('Expected one ' + marker);
    html = html.replace(marker, () => content);
  }
  const cache = new Map();
  html = html.replace(/@@RB_IMAGE:([^@]+)@@/g, (_, path) => {
    if (!/^(?:src\/media\/\d{3}|assets\/solo-portraits\/[a-zA-Z]+)\.jpg$/.test(path)) throw new Error('Invalid image path: ' + path);
    if (!cache.has(path)) cache.set(path, 'data:image/jpeg;base64,' + readFileSync(path).toString('base64'));
    return cache.get(path);
  });
  if (html.includes('@@RB_')) throw new Error('Unresolved source marker');
  return html;
}
