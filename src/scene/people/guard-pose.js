/**
 * Where the guard's hands are: both kinds hold the spear upright before the body (as the
 * guard files at Persepolis and Susa do); a Persian grips it with both hands, right above
 * left, while a Mede's left forearm carries the shield. The shaft stands at the guard's right,
 * clear of his face and of his stride. Figure space, metres, facing +z, so his right is -x.
 */
export const SPEAR_AXIS = { x: -0.25, z: 0.3 };
export const GRIP_HIGH = 1.17;
export const GRIP_LOW = 0.98;
export const SHAFT_R = 0.023;

export const SHOULDER_L = [0.235, 1.35, 0];
export const SHOULDER_R = [-0.235, 1.35, 0];
export const ELBOW_R = [-0.33, 1.1, 0.1];
export const ELBOW_L_PERSIAN = [0.04, 1.04, 0.24];
export const ELBOW_L_MEDE = [0.3, 1.07, 0.05];
/** The Mede's left fist, holding the shield's grip on its inner face. */
export const SHIELD_FIST = [0.33, 1.02, 0.29];
/** Shield centre: its inner face rests on the fist. */
export const SHIELD_AT = { x: 0.35, y: 1.02, z: 0.36 };

/** The hand's centre on the shaft at height y. */
export const gripAt = (y) => [SPEAR_AXIS.x, y, SPEAR_AXIS.z];
