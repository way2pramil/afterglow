# Examples

Both were made with Afterglow. Each is one HTML file, so you can download it and open it. The businesses are invented.

| | Idea | Made for |
|---|---|---|
| [Load the lorry](load-the-lorry/) ([live](https://way2pramil.github.io/afterglow/examples/load-the-lorry/)) | Load your own furniture, the lorry grows and the price moves | A landing page for a moving company |
| [Standby](standby/) ([live](https://way2pramil.github.io/afterglow/examples/standby/)) | Drag the light across the stage and the cue writes itself | An app screen for theatre lighting |

`DESIGN.md` in each folder holds the thinking: the buyer, the ideas that were thrown out, and the colours and type. To change a page, edit `src/` and run `python src/build.py`.

They load [three.js](https://threejs.org) (MIT) from jsDelivr and fonts from Google Fonts, so they need a connection to look right.

Known limits: the booking form and the lights are not connected to anything, and neither page has been tried on a real phone yet.
