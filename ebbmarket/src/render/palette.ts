import { Color, Vector3 } from 'three';

/** Sun: 12 degrees high, ahead and to the left of the street, over the basin. */
export const SUN_ELEVATION = 12.5;
export const SUN_AZIMUTH = 40;

const el = (SUN_ELEVATION * Math.PI) / 180;
const az = (SUN_AZIMUTH * Math.PI) / 180;

/** Unit vector pointing from the world to the sun. The street runs along -Z. */
export const SUN_DIR = new Vector3(-Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
export const SUN_COLOR = new Color('#FFD2A0');
export const SUN_INTENSITY = 13.5;
export const LAMP_COLOR = new Color('#FFB061');

export const STREET = {
  shadow: '#1A1310',
  mid: '#6B5140',
  high: '#D8BC98',
  teal: '#3F7A70',
  brick: '#A8432F',
};
