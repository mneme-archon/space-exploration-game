// Native ES-module entry. Each dependency keeps a private block scope and registers
// its API once, so the exact same files also work from a file: URL in Chrome.
import './config.js';
import './random.js';
import './world.js';
import './ship.js';
import './audio.js';
import './game.js';
import './render.js';
import './ui.js';
import './input.js';
import './shots.js';
import './boot.js';
