// The game's rectangle helper calls roundRect with (x, y, radius) for
// rounded controls. Translate that legacy call to the standard 5-argument API.
(() => {
  const proto = CanvasRenderingContext2D.prototype;
  if (!proto.roundRect || proto.roundRect.__gameCompat) return;

  const nativeRoundRect = proto.roundRect;
  function compatibleRoundRect(x, y, width, height, radii) {
    if (arguments.length === 3) {
      radii = width;
      if (y < 50 && x > 600) {
        width = 120;
        height = 26;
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
