# Tree vectorizer

Rebuilds `../tree.svg` from the source illustration (1616×2624 JPEG).

```sh
pip install opencv-python-headless scikit-image numpy
python3 build.py source.jpg   # finds the 166 nodes, splits wood / leaves / plaques into masks
python3 trace.py source.jpg   # traces masks into smooth paths: wood shading bands, one shaded path per leaf
python3 emit.py               # writes tree.svg (static copy)
python3 emit_data.py          # writes ../data.js for the interactive editor
```

Nodes are real `<circle>` elements (fill and outline colour sampled per node), leaves are
one path each with a linear gradient fitted to the original shading, and the trunk grain
is nested tone bands softened with a blur and clipped to the wood silhouette.
