Number.prototype.clamp = function(min, max) { return Math.min(Math.max(this, min), max) };

export function mobileCheck(){
  if (typeof navigator !== 'undefined') {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 600;
  }
  return null;
}

export const sample = items => items[Math.floor(Math.random()*items.length)];

export function rn(start, end) {
  if (start == null) start = 0;
  if (end == null) end = 1;
  return start + (Math.random() * (end - start));
}

export function ri(start, end) {
  if (start == null) start = 0;
  if (end == null) end = 1;
  return Math.floor(start + (Math.random() * ((end - start) + 1)));
}

export const q = sel => document.querySelector(sel);

export const color2Hex = (color) => {
  if (typeof color == 'number'){
    return '#' +  ('00000' + color.toString(16)).slice(-6);
  } else return color;
};

export const getBrightness = (threeColor) => {
  return (0.299 * threeColor.r) + (0.587 * threeColor.g) + (0.114 * threeColor.b);
};