# Rover Rescue
 
**Teach a rover to get unstuck.** Draw a maze around a trapped rover. See which walls it needs removed and replay the cheapest escape.

[Live demo](https://rover-rescue-rafay.netlify.app/) · [Technical notes](GUIDE.md) · [Release notes](RELEASE.md)

![Rover Rescue workspace](preview.webp)

## Try it

Seal a gap in the wall, compare the new repair plan and run the rover.

## Approach

A lexicographic path search first minimizes the number of removed walls and then minimizes path cost, with water priced at four steps. Costs refer to the toy grid. The separate lab trains policies by trial and error.

The companion **Train rover** view lets you explore a second workflow. Train a rover in an editable world and compare its learned policy with a planner that knows the terrain.

## Run locally

Serve the static directory with Python 3 and open [localhost](http://127.0.0.1:8000/).

    python -m http.server 8000 --bind 127.0.0.1 --directory web

Run the 10 checks with Node.js 22 or newer.

    npm test

## Layout

- `web/core.js` implements the new experiment, with interaction and rendering in `web/tool.js`.
- `web/lab.html` contains the companion workspace.
- `tests/` includes automated numerical and behavior checks.
- `GUIDE.md` documents the method, limitations and data.

Inputs are processed locally. No hosted API, secret or package installation is required for the demo. See the bundled notices for font, icon and data credits.

Part of Rafay Qureshi’s studio. Built with AI assistance.
