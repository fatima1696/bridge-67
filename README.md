# London Millennium Bridge — Cel-Shaded 3D Explainer (Remotion + Three.js)

Vertical **9:16 (1080×1920, 30 fps, 1740 frames / 58.0s)** cel-shaded 3D engineering explainer built with **Remotion**, **Three.js**, and **React Three Fiber**, integrating all five production skills:

1. **Cel-Shaded Explainer Blueprint (`cel-shaded-explainer-video`)**: Color-coded functional engineering palette (Slate Blue housing `#4A607A`, Gold active instability `#F5B700`, Red damper/closure alerts `#E63946`, Bright Green tuned mass/viscous dampers & pass badges `#2EC4B6`, Cyan resonance rings `#00F5D4`), dual-unit callout badges (`70 mm / 2.75 in`, `320 m / 1,050 ft`, `160–275 pax`, `37 Viscous + 52 Tuned Mass Dampers`), and lower-third bold outlined word-by-word captions.
2. **Shot Director (`shot-director`)**: Six-layer continuous camera choreography (Establishing Crane/Pedestal → Crowd Flow Tracking → Low-Angle Deck Dolly-In → Macro Lateral Sway Zoom → Resonance Feedback Loop Orbit → Cutaway Damper Retro-Fit Pull-Out) with zero hard jump cuts and upper-two-thirds framing margin.
3. **Three.js Materials & Outlines (`threejs-materials` + `threejs-lighting`)**: Custom 4-step quantized toon gradient ramp (`THREE.DataTexture` with `NearestFilter`), crisp inverted-hull cel outlines (`BackSide` mesh shells), and directional cast shadows.
4. **Deterministic Frame-Accurate Animation (`threejs-animation` + `threejs-react-three-fiber`)**: Pure deterministic `useCurrentFrame()` physics simulation modeling lateral deck oscillation $x(t) = A(t)\sin(\omega_n t)$, pedestrian gait synchronization phase-locking (Kuramoto order parameter $r(t)$), and viscous/TMD energy dissipation.
5. **Post-Processing & Film Finish (`threejs-postprocessing` + `still-to-film`)**: Subtle paper-grain & vignette overlay plus headless GitHub Actions WebGL (`--gl=swangle`) rendering pipeline.

## Render on GitHub Actions

1. Push this folder to a GitHub repository.
2. Open the **Actions** tab → select **Render Millennium Bridge 3D Explainer** → click **Run workflow** (or push to `main`).
3. Download `millennium-bridge-explainer-1080x1920` from the workflow **Artifacts** section.

## Local Preview & Render

```bash
npm install
npm run dev     # Open Remotion Studio
npm run render  # Export out/millennium-bridge.mp4
```
