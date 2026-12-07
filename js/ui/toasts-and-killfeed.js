/* ==========================================================================
 * ui/toasts-and-killfeed.js
 * msg() on-screen toast and feed() kill feed.
 * Moved as-is from the original index.html (lines 3813-3813, 3814-3814). No code was changed.
 * ========================================================================== */

function msg(t,s){toast=t;toastT=s}
function feed(t){G.feed.unshift({t,l:5});G.feed.length=Math.min(G.feed.length,4)}
