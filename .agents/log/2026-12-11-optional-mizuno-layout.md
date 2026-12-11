# Optional Mizuno vacuum layout

On 11 December 2026 queezz asked for the optional physical layout and clarified, “Try is good. With an option to accept. We already have ‘practice’ mode, similar?” Version 0.31.0 uses the Vacuum layout selector to enter Practice. An operator can accept the rig and its rehearsed equipment marks as one event. The timer cannot accept a change of layout in the browser or on the server. The standard line remains the default for earlier records. The four crossover configurations keep their own annotation.

## Drawing and prediction

The geometry comes from the Dochi–Suzuki E5 draft in `drafts/2026-12-09-vacuum-variants`. Its printable trial colours, sample pump states and caption are excluded from the interactive asset. The versioned station additions extend this repository’s plumbing map. GV-L connects the plasma vessel to the ICF70 cross. GVC is on the inlet of TMP 3, and RP 3 backs it. Teal follows the running cross turbo, using #007f8c on stone and #16a3b8 on slate. Removing the station clears its equipment marks. A dated History entry carries its own layout, including in a saved SVG.

Source correspondence comprises Posts `20261210-df1dd894-32c417`, `20261210-84d913be-d5d79e`, `20261210-342fbfd2-2ce210` and `20261211-8d1538ff-9ea2f1`. The first post also requests figure references and a valve-name table. Post `20261210-8d2f5cd0-c326e0` requests separate thesis-run figures. Those deliverables remain open. E5 is a proposed assembly until an operator accepts it on the actual rig.

## Verification

- 187 Python tests and 35 Node tests passed. Regression coverage exercises layout-only acceptance, multiple changes in one event, stale clients, warning review, legacy records, the per-volume memory and two different layouts in the same second.
- An offline wheel built from a temporary source copy contained the optional SVG and map. The package passed a Python 3.9 grammar check.
- The Perimeter Walk ran on a loopback scratch Lab service with a synthetic roster and state. A separate headless Chrome profile exercised Undo, Discard, cancelled and accepted confirmations, the second client's poll, reload, current and earlier History links, the navigation tabs, Back and Forward, dark mode, pipe width, compact readouts and the phone drawer. The trial stayed private past the 30-second autosave interval. Both rails held at 76 px across scroll depths at 700 px and 1000 px window heights. The 390 px viewport had no horizontal overflow. Lab stopped the scratch process tree and its port was free.
- The screenshot in `docs/mizuno-layout-practice.png` shows an unsaved trial on synthetic data. README gives the operator workflow.

## Other incoming correspondence

Post `20261113-2924d3be-ae67d9` records ControlUnit's dependency on the flat ion-gauge states from `/elements-state`. Those identifiers still resolve. Separate requests await their own work: the Services link to Code Depot (`20261124-c285eb7e-9d4261`), hydrogen-isotope selection (`20261126-f1a7dc4c-c64671`) and a depot app card (`20261127-fb4c1854-af9fc0`).
