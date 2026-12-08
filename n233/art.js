// The orb images: real photographs, cropped square and embedded by
// tools/build-photos.py (see photos/manifest.json and photos/CREDITS.md).
(function () {
  const ART = (window.ART = {});
  ART.build = function () {
    return (window.PHOTOS || []).map((p) => {
      const img = new Image();
      img.decoding = "async";
      img.src = p.src;
      return { name: p.name, kind: "disc", img };
    });
  };
  // true once a photo has decoded and can be drawn
  ART.ready = (item) => item.img.complete && item.img.naturalWidth > 0;
})();
