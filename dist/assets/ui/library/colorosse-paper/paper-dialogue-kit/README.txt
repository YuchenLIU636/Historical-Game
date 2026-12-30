Paper Dialogue Kit
==================

15 flat dialogue components for light interfaces — warm paper with rust red
accents. SVG plus transparent PNG at 1x, 2x and 4x.

Paper Dialogue Kit is a set of 15 dialogue components drawn in the flat style,
where there are no outlines and no shading at all. It contains speech,
thought, shout and whisper boxes, a world-space bark bubble, a speaker name
plate and a portrait frame, dim and bright continue indicators, idle,
selected, locked and visited choice rows, a timed choice bar and a tooltip
panel.

A dialogue box is the single most-read surface in a story game, and it is not
the same thing as a window panel: it needs a tail that points at whoever is
talking, a name plate that sits on top of it without covering the first line,
and a continue indicator with two frames so the engine can blink it.

Depth comes only from a layered soft shadow — three stacked passes rather than
a blur filter, because some SVG rasterisers scale a blur wrongly and the 4x
PNG comes out as a smear. Everything else is one solid colour.

Inside that style this is the Paper reading of it: a light interface on a warm
paper palette with rust red accents, built around a single bordered frame,
fully rounded pill buttons at 140x44, banded bars divided into 10 segments,
and outlined icons on a 24px grid. Those measurements are why two families can
share an art style without being interchangeable: the style decides how an
edge is drawn, the numbers decide what the interface is for.

The selected choice row is marked by an indent and a pointer rather than by a
colour change, so the state survives a colourblind mode and a greyscale
shader. That matters more here than anywhere else: choosing the wrong dialogue
option is a mistake a player cannot undo.

Every sprite ships as an editable SVG and as transparent PNG at 1x, 2x and 4x,
so you can drop the PNGs straight into an engine or open the vector and change
a colour. Built to the same measurements as the rest of the Paper family,
which means this kit and the Paper panel kit line up without either being
resized. A good fit for minimal and mobile interfaces.

HOW TO USE

  - Nine-slice the dialogue box on its flat regions and leave the tail in the
    fixed corner, or it stretches into a wedge when the box grows.
  - Blink the continue indicator by alternating the dim and bright frames at
    about 2 Hz — the two frames exist so you do not have to tint one at
    runtime.
  - Anchor the name plate to the top-left of the dialogue box with a negative
    offset of about half its height so it overlaps the frame.

License: CC-BY-4.0 — see LICENSE.txt
Page: https://www.colorosse.com/assets/2d/ui/paper-dialogue-kit
More free assets: https://www.colorosse.com
