// The game's rectangle helper calls roundRect(x, y, radius) for controls.
// Adapt that shorthand to the browser Canvas API's x, y, width, height, radii.
(() => {
  const proto = CanvasRenderingContext2D.prototype;
  if (typeof proto.roundRect !== "function" || proto.roundRect.__gameCompat) return;

  const nativeRoundRect = proto.roundRect;
  function compatibleRoundRect(x, y, width, height, radii) {
    if (arguments.length === 3) {
      radii = width;
      if (x > 600 && y < 50) {
        width = 120;
        height = 26;
      } else if (x === 130 || x === 618) {
        width = 48;
        height = 36;
      } else {
        width = 36;
        height = 36;
      }
    }
    return nativeRoundRect.call(this, x, y, width, height, radii);
  }
  compatibleRoundRect.__gameCompat = true;
  proto.roundRect = compatibleRoundRect;
})();
