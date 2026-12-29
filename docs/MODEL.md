# Exact symbolic contour model

Each plate has two or three independent axis-aligned closed rectangle subpaths, with even vertex coordinates. Probe coordinates are odd integers -1,1,3,5,7,9,11,13. At a probe y, count each vertical edge strictly to its right with half-open y-range; x sample cannot equal any edge. Add one for increasing SVG y and subtract one for decreasing y. Nonzero tests the signed count; evenodd tests parity. Reversing every odd-indexed contour reverses winding but leaves edge positions unchanged.

Independent oracle: count membership in strict rectangle interiors for signed total, and independently count both x boundaries if y lies strictly in the rectangle interval. All 512 legal states are tested. Compound path output preserves exact integer coordinates. Boundary handling is intentionally excluded, not approximated. No real-world calibration.
