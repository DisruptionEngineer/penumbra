# Third-party notices

## God's Eye View reference (MIT)

Penumbra's globe interaction model (click to select, a separate Track step, Esc and
empty-click to leave track mode) follows the MIT-licensed project
https://github.com/bilawalsidhu/gods-eye-view. The Penumbra code in
apps/web/src/lib/selection.ts and apps/web/src/components/Globe.tsx was written for this
repo; the reference's MIT notice is kept here as its license requires.

The MIT License text and copyright notice from that project are reproduced below, as the
license requires. "God's Eye View" is a trademark of its authors and is not used in
Penumbra's UI, title, metadata or URLs. No logos or site artwork were copied.

MIT License

Copyright (c) 2026 Bilawal Sidhu

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Penumbra uses only its own satellite data. No flight, ship, camera, traffic, earthquake,
FLIR, cockpit, voice/chat or API-key features from the reference are included.

## apps/globe: fork of the God's Eye View framework (MIT)

apps/globe is a Penumbra shell built on the framework of the MIT-licensed project
https://github.com/bilawalsidhu/gods-eye-view (Cesium viewer and its conventions, the
panel-rail shell pattern, bloom and atmosphere settings, and the satellite layer's
click-select and track behaviour). Flight, ship, camera, traffic, earthquake, FLIR,
cockpit, voice/chat, API-key UI and Google photorealistic tiles are removed. Imagery is
Cesium's bundled offline NaturalEarthII. The reference's MIT license text and copyright
notice are reproduced above and apply to this derived work. "God's Eye View" is not used
in Penumbra's UI, title, metadata or URLs.

Runtime libraries: CesiumJS (Apache-2.0), Vue 3 (MIT), Pinia (MIT), satellite.js (MIT).

## Runtime libraries used by apps/globe

- CesiumJS (Apache-2.0): 3D globe, primitives and the bundled NaturalEarthII imagery.
- satellite.js (MIT): SGP4 propagation of the CelesTrak snapshot.
- Vue 3 (MIT), Pinia (MIT).
