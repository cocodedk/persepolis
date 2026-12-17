import { MODE } from '../config/constants.js';

/**
 * The view-state controller the WebMCP tools drive (no external actions).
 * `app` supplies main.js's state and view functions.
 */
export function createController(app) {
  const { state, dismissOnWake, walkMode } = app;
  return {
    focus(id) {
      dismissOnWake();
      const m = app.selectMonument(id, { fly: true });
      return { camera: { target: m.camera.target, position: m.camera.position } };
    },
    setHour(h) {
      dismissOnWake();
      app.applyHour(h);
    },
    setDisplay({ labels: l, roofs: r }) {
      dismissOnWake();
      if (l !== undefined) app.setLabels(l);
      if (r !== undefined) app.setRoofs(r);
    },
    getState() {
      return {
        selectedId: state.selectedId,
        selectedIndex: state.tourIndex,
        hour: state.hour,
        labels: state.labels,
        roofs: state.roofs,
        tourActive: state.tourActive,
        tourIndex: state.tourIndex,
        mode: walkMode.active ? MODE.walk : MODE.fly,
      };
    },
    setMode(mode) {
      dismissOnWake();
      walkMode.set(mode === MODE.walk);
    },
    walk(metres, turnDeg) {
      return walkMode.walk(metres, turnDeg);
    },
    startTour(index) {
      dismissOnWake();
      return app.goTour(index);
    },
  };
}
