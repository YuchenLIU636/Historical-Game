Paper HUD Bars — health, mana and stamina
=========================================

16 light parchment HUD bar sprites: standard, slim and vertical frames, three
banded fills in each, plus segmented, ghost and shield variants. SVG plus
transparent PNG.

Bars with no outline and no shading, drawn the way the rest of this kit is
drawn: the frame is a slightly darker rectangle and the fill is one flat
colour. The bands are gaps rather than lines, because a line laid over a flat
fill would be the only stroke in a kit that has decided not to have any.

The frame is a nine-slice with 8 px end caps, so it stretches to any width
without the ends deforming — a full-width boss bar and a 40 px enemy nameplate
bar use the same file.

The fills are separate sprites rather than baked into the frame, which is the
part that matters in practice: you scale the fill's width from zero to full
and the frame never moves. Each fill is drawn in three horizontal bands — a
bright top band, a mid tone and a dark bottom edge — so it still reads as a
bar at small sizes where a flat rectangle turns into a smear.

There are three colours, one per resource: health, mana and stamina. They are
spaced apart in brightness as well as hue, which is the part that survives a
greyscale screenshot and the most common forms of colour blindness. A set
tuned to identical lightness looks balanced in a swatch row and collapses into
one grey block on screen.

The segmented variant adds 9 notch lines over the same frame, for games that
count discrete pips — hearts, charges, ammo — rather than a continuous
percentage. It is a separate file rather than an overlay, so you can drop it
in without changing your bar widget.

Three frame builds cover where bars actually sit: the standard bar, a slim one
for enemy nameplates, and a vertical one, because a mana column is not a
rotated health bar — rotating a nine-slice stretches its caps along the wrong
axis. Each build has its own set of three fills.

Two overlay fills handle the states a single bar cannot show on its own. The
ghost fill is hollow and dashed: it marks the segment just lost, so a hit
reads as a change rather than a new number. The shield fill is hatched rather
than tinted, because an absorb layer sits on top of the resource bar and a
second colour there collides with the colour underneath it. Everything is
included as editable SVG and as flat transparent PNG at 1x, 2x and 4x.

HOW TO USE

  - Draw the frame first, then the fill on top with its left edge inset by the
    8 px cap width; animating only the fill's width keeps the frame's ends
    perfectly still.
  - In Unity, set the fill image to Image Type Filled with Fill Method
    Horizontal, or use a Sliced image and animate the RectTransform width —
    both work because the fill has no rounded corners of its own.
  - In Godot 4, a TextureProgressBar with the frame as Under Texture and the
    fill as Progress Texture reproduces the whole thing with no code, and
    Stretch Mode set to Tile keeps the caps intact.
  - For pip-style resources, use the segmented frame and snap the fill width
    to multiples of one tenth of the inner width so the fill edge always lands
    on a notch.

License: CC-BY-4.0 — see LICENSE.txt
Page: https://www.colorosse.com/assets/2d/ui/paper-hud-bars
More free assets: https://www.colorosse.com
