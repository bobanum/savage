import { Path } from "./Svg/Path.js";
import { Point } from "./Geometry/Point.js";

export default class App {
    static formatJson(value) {
        return JSON.stringify(value, null, 2);
    }




    static main() {
        this.renderExamples().catch(error => {
            console.error("Erreur pendant le rendu des exemples:", error);
        });
    }

    static async renderExamples() {
        const appRoot = document.getElementById("app");
        if (!appRoot) {
            return;
        }

        // Test Inkscape merge examples
        // const example3Input = "m 128,272 c 8,-80 42.51245,-160 104,-160 40,48 56,152 64,232";
        // const example3Input = "m 104,256 c 77.33333,-42.66667 154.66667,-85.33333 232,-128 16,82.66667 32,165.33333 48,248";
        // const example3Input = "m 104,256 c 112,32 313.18864,8.01338 232,-128 -171.63358,31.80163 -40,200 48,248";
        const example3Input = "m 104,256 c 112,32 192,-8 232,-128 8,144 -40,200 48,248 M 208,160 C 261.33333,125.33333 310.24477,29.343742 368,56 c 62.2495,28.73054 32,133.33333 48,200";
        const example3Optimized = this.optimizePathMerge(example3Input);
        console.log(example3Optimized);

        appRoot.innerHTML = `
            <section>
                <h2>Inkscape-style cubic merge</h2>
                ${this.visualizePathComparison(example3Input, example3Optimized.pathString, "User Example: Two cubics merge")}
                <h3>Analyse</h3>
                <pre>${this.formatJson(example3Optimized.details)}</pre>
            </section>
        `;
    }

    /**
     * Parse SVG path string et retourner les segments
     * Supporte: m (moveto), c (curveto cubique)
     */
    static parsePathString(pathStr) {
        return Path.parse(pathStr);
        const segments = [];
        let currentPos = new Point(0, 0);
        const regex = /([mMcC])([\d\s,.\-e]+)/g;
        let match;
        console.log(regex);

        while ((match = regex.exec(pathStr)) !== null) {
            const cmd = match[1];
            const argsStr = match[2].trim();
            const args = argsStr.split(/[\s,]+/).map(s => parseFloat(s));

            if (cmd === "m" || cmd === "M") {
                // moveto
                const isRelative = cmd === "m";
                for (let i = 0; i < args.length; i += 2) {
                    const delta = new Point(args[i], args[i + 1]);
                    if (isRelative) {
                        currentPos.add(delta);
                    } else {
                        currentPos = delta;
                    }
                    segments.push({
                        type: "moveto",
                        isRelative,
                        point: currentPos.clone(),
                    });
                }
            } else if (cmd === "c" || cmd === "C") {
                // cubicTo
                const isRelative = cmd === "c";
                for (let i = 0; i < args.length; i += 6) {
                    const cp1 = new Point(args[i], args[i + 1]);
                    const cp2 = new Point(args[i + 2], args[i + 3]);
                    const end = new Point(args[i + 4], args[i + 5]);

                    if (isRelative) {
                        segments.push({
                            type: "cubic",
                            isRelative,
                            start: currentPos.clone(),
                            cp1: Point.sum(currentPos, cp1),
                            cp2: Point.sum(currentPos, cp2),
                            end: Point.sum(currentPos, end),
                        });
                        currentPos = Point.sum(currentPos, end);
                    } else {
                        segments.push({
                            type: "cubic",
                            isRelative,
                            start: currentPos.clone(),
                            cp1: cp1.clone(),
                            cp2: cp2.clone(),
                            end: end.clone(),
                        });
                        currentPos = end.clone();
                    }
                }
            }
        }
        return segments;
    }

    /**
     * Fit une courbe cubique avec tangentes contraintes
     * Respecte les tangentes du début et de la fin
     */
    static evaluateCubicBezier(p0, p1, p2, p3, t) {
        const mt = 1 - t;
        const mt2 = mt ** 2;
        const mt3 = mt2 * mt;
        const t2 = t * t;
        const t3 = t2 * t;

        return Point.sum(
            Point.product(p0, mt3),
            Point.product(p1, 3 * mt2 * t),
            Point.product(p2, 3 * mt * t2),
            Point.product(p3, t3)
        );
    }

    /**
     * Fusionner des courbes cubiques consécutives en une seule courbe optimisée
     */
    static optimizePathMerge(pathStr) {
        const segments = this.parsePathString(pathStr);

        // Grouper les segments: moveto + suivies de cubiques
        const groups = [];
        let currentGroup = null;

        for (const seg of segments) {
            if (seg.type === "moveto") {
                if (currentGroup) {
                    groups.push(currentGroup);
                }
                currentGroup = {
                    moveto: seg,
                    cubics: [],
                };
            } else if (seg.type === "cubic") {
                if (!currentGroup) {
                    currentGroup = { moveto: null, cubics: [] };
                }
                currentGroup.cubics.push(seg);
            }
        }
        if (currentGroup) {
            groups.push(currentGroup);
        }

        // Pour chaque groupe, fusionner les cubiques
        const result = {
            pathString: "",
            details: [],
        };

        for (const group of groups) {
            if (group.moveto) {
                const movePoint = group.moveto.point;
                result.pathString += `m ${movePoint} `;
            }

            if (group.cubics.length > 1) {
                // Dense-sampling chord-length fitting (main method)
                const merged = this.mergeConsecutiveCubicsChordLength(group.cubics);

                const delta1 = Point.difference(merged.cp1, merged.start);
                const delta2 = Point.difference(merged.cp2, merged.start);
                const delta3 = Point.difference(merged.end, merged.start);

                result.pathString += `c ${delta1} ${delta2} ${delta3} `;

                result.details.push({
                    originalCount: group.cubics.length,
                    mergedInto: 1,
                    originalCurves: group.cubics,
                    mergedCurve: merged,
                });
            } else if (group.cubics.length === 1) {
                // Une seule cubique, juste la copier
                const cubic = group.cubics[0];
                const delta1 = Point.difference(cubic.cp1, cubic.start);
                const delta2 = Point.difference(cubic.cp2, cubic.start);
                const delta3 = Point.difference(cubic.end, cubic.start);

                result.pathString += `c ${delta1} ${delta2} ${delta3} `;
            }
        }

        return result;
    }

    /**
     * Visualiser un path SVG avec contrôle points
     */
    static visualizePathComparison(pathBefore, pathAfter, title) {
        const segsBefore = this.parsePathString(pathBefore);
        const segsAfter = this.parsePathString(pathAfter);

        const updateBounds = (point) => {
            min = Point.min(min, point);
            max = Point.max(max, point);
        };

        // Calculer le bounding box
        let min = new Point(Infinity, Infinity);
        let max = new Point(-Infinity, -Infinity);

        // Parcourir les segments avant et après
        for (const seg of segsBefore) {
            if (seg.type === "moveto") {
                updateBounds(seg.point);
            } else if (seg.type === "cubic") {
                updateBounds(seg.start);
                updateBounds(seg.cp1);
                updateBounds(seg.cp2);
                updateBounds(seg.end);
            }
        }
        for (const seg of segsAfter) {
            if (seg.type === "moveto") {
                updateBounds(seg.point);
            } else if (seg.type === "cubic") {
                updateBounds(seg.start);
                updateBounds(seg.cp1);
                updateBounds(seg.cp2);
                updateBounds(seg.end);
            }
        }

        const padding = 50;
        const size = Point.difference(max, min).add(padding * 2);
        const viewBox = `${min.subtract(padding)} ${size.toString(" ")}`;

        // Générer le SVG pour avant
        let svgBeforeContent = "";
        for (const seg of segsBefore) {
            if (seg.type === "cubic") {
                // Tracer les control points et les lignes
                svgBeforeContent += `<path d="M${seg.start} C${seg.cp1} ${seg.cp2} ${seg.end}" fill="none" stroke="#0f172a" stroke-width="2" />`;
                // Polygon des control points
                svgBeforeContent += `<polyline points="${seg.start} ${seg.cp1} ${seg.cp2} ${seg.end}" fill="none" stroke="#9ca3af" stroke-width="0.5" stroke-dasharray="2 2" />`;
                // Points
                svgBeforeContent += `<circle ${seg.start.toSvgCenter()} r="2" fill="#0f172a" />`;
                svgBeforeContent += `<circle ${seg.cp1.toSvgCenter()} r="1.5" fill="#2563eb" />`;
                svgBeforeContent += `<circle ${seg.cp2.toSvgCenter()} r="1.5" fill="#2563eb" />`;
                svgBeforeContent += `<circle ${seg.end.toSvgCenter()} r="2" fill="#0f172a" />`;
            }
        }

        // Générer le SVG pour après
        let svgAfterContent = "";
        for (const seg of segsAfter) {
            if (seg.type === "cubic") {
                // Tracer la courbe fusionnée
                svgAfterContent += `<path d="M${seg.start} C${seg.cp1} ${seg.cp2} ${seg.end}" fill="none" stroke="#16a34a" stroke-width="2" />`;
                // Polygon des control points
                svgAfterContent += `<polyline points="${seg.start} ${seg.cp1} ${seg.cp2} ${seg.end}" fill="none" stroke="#9ca3af" stroke-width="0.5" stroke-dasharray="2 2" />`;
                // Points
                svgAfterContent += `<circle ${seg.start.toSvgCenter()} r="2" fill="#0f172a" />`;
                svgAfterContent += `<circle ${seg.cp1.toSvgCenter()} r="1.5" fill="#dc2626" />`;
                svgAfterContent += `<circle ${seg.cp2.toSvgCenter()} r="1.5" fill="#dc2626" />`;
                svgAfterContent += `<circle ${seg.end.toSvgCenter()} r="2" fill="#0f172a" />`;
            }
        }

        const svgBefore = `
            <svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" style="border:1px solid #e5e7eb; background:#f9fafb; width:100%;">
                ${svgBeforeContent}
            </svg>
        `;

        const svgAfter = `
            <svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" style="border:1px solid #e5e7eb; background:#f9fafb; width:100%;">
                ${svgAfterContent}
            </svg>
        `;

        return `
            <article>
                <h4>${title}</h4>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:16px 0;">
                    <div>
                        <h5>Avant (original)</h5>
                        <small style="color:#0f172a;"><strong>Bleu:</strong> Control points</small>
                        ${svgBefore}
                        <pre style="font-size:11px;margin-top:8px;"><code>${pathBefore}</code></pre>
                    </div>
                    <div>
                        <h5>Après (fusionné)</h5>
                        <small style="color:#16a34a;"><strong>Rouge:</strong> Control points optimisés</small>
                        ${svgAfter}
                        <pre style="font-size:11px;margin-top:8px;"><code>${pathAfter}</code></pre>
                    </div>
                </div>
            </article>
        `;
    }

    /**
     * EXPERIMENTAL: Merge cubics using chord-length parameterization
     * This is an alternative approach that might match Inkscape better
     */
    /**
     * Merge consecutive cubics using the Raph Levien / Inkscape algorithm:
     * - Sample N points per segment using local t (not global)
     * - Parameterize by chord-length across all samples
     * - Solve for arm lengths by matching signed area and x-moment (Levien method)
     * This is the same approach as Inkscape's _deleteStretch with mt_levien.
     */
    static mergeConsecutiveCubicsChordLength(cubicSegments, samplesPerSegment = 10) {
        if (!cubicSegments || cubicSegments.length === 0) return null;
        if (cubicSegments.length === 1) return cubicSegments[0];

        const startPoint = cubicSegments[0].start;
        const endPoint = cubicSegments[cubicSegments.length - 1].end;

        // --- Tangents at endpoints (preserved from input) ---
        const firstCubic = cubicSegments[0];
        let tangentStart = Point.difference(firstCubic.cp1, firstCubic.start);

        if (tangentStart.r < 1e-6) {
            tangentStart = Point.difference(endPoint, startPoint);
        }

        const lastCubic = cubicSegments[cubicSegments.length - 1];
        let tangentEnd = Point.difference(lastCubic.end, lastCubic.cp2);
        if (tangentEnd.r < 1e-6) {
            tangentEnd = Point.difference(endPoint, startPoint);
        }

        // --- Dense sampling: N points per segment (local t), Inkscape style ---
        // Inkscape samples at t=0, 0.1, ..., 0.9 (NOT including endpoint), then adds endpoint
        const sampledPoints = [];
        const tStep = 1.0 / samplesPerSegment;
        for (let i = 0; i < cubicSegments.length; i++) {
            const seg = cubicSegments[i];
            for (let j = 0; j < samplesPerSegment; j++) {
                sampledPoints.push(this.evaluateCubicBezier(seg.start, seg.cp1, seg.cp2, seg.end, j * tStep));
            }
        }
        // Add the final endpoint explicitly
        sampledPoints.push(endPoint);

        // --- Chord-length parameterization ---
        const chordDists = [0];
        for (let i = 1; i < sampledPoints.length; i++) {
            const d = Point.difference(sampledPoints[i], sampledPoints[i - 1]);
            chordDists.push(chordDists[i - 1] + d.r);
        }
        const totalChord = chordDists[chordDists.length - 1];
        if (totalChord < 1e-10) {
            return { start: startPoint, cp1: startPoint, cp2: endPoint, end: endPoint };
        }
        const tValues = chordDists.map(d => d / totalChord);

        // --- Levien area+moment fitting ---
        return this._fitCubicLevien(startPoint, endPoint, sampledPoints, tValues, tangentStart, tangentEnd);
    }

    /**
     * Fit a single cubic Bézier to sampled points, constraining tangent directions at
     * both endpoints (only arm lengths δ0, δ1 are free). This is a 2×2 least-squares
     * problem — equivalent to Inkscape's mt_levien approach but solved directly.
     *
     * The parametric form is:
     *   B(t) = b0(t)*P0 + b3(t)*P3 + f0(t)*δ0*CL*T0 - f1(t)*δ1*CL*T1
     * where:
     *   b0(t) = (1-t)²(1+2t), b3(t) = t²(3-2t)
     *   f0(t) = 3(1-t)²t, f1(t) = 3(1-t)t²
     * Minimizes Σ|B(t_i) - P_i|².
     */
    static _fitCubicLevien(startPoint, endPoint, points, tValues, tangentStart, tangentEnd) {
        const P0 = startPoint, P3 = endPoint;

        const ts0mag = tangentStart.r;
        const te1mag = tangentEnd.r;
        if (ts0mag < 1e-10 || te1mag < 1e-10) {
            return this._fitCubicWithTValues(P0, P3, points, tValues, tangentStart, tangentEnd);
        }
        const T0 = Point.quotient(tangentStart, ts0mag);
        const T1 = Point.quotient(tangentEnd, te1mag);
        const dot01 = T0.dot(T1);

        // Evaluate Bezier at t given cp1 and cp2
        const evalBez = (cp1, cp2, t) => {
            const mt = 1 - t, mt2 = mt * mt, mt3 = mt2 * mt, t2 = t * t, t3 = t2 * t;
            return Point.sum(
                Point.product(P0, mt3),
                Point.product(cp1, 3 * mt2 * t),
                Point.product(cp2, 3 * mt * t2),
                Point.product(P3, t3)
            );
        };

        // One LS step: fit arm lengths a,b given t-params (b0c/b3c baseline, unit tangents)
        const fitStep = (tVs) => {
            let M00 = 0, M01 = 0, M11 = 0, rhs0 = 0, rhs1 = 0;
            for (let i = 0; i < points.length; i++) {
                const t = tVs[i], t1 = 1 - t, t12 = t1 * t1, t2 = t * t;
                const f0 = 3 * t12 * t, f1 = 3 * t1 * t2;
                const b0c = t12 * (1 + 2 * t), b3c = t2 * (3 - 2 * t);
                const r = Point.difference(points[i], Point.sum(Point.product(P0, b0c), Point.product(P3, b3c)));
                M00 += f0 * f0; M01 -= f0 * f1 * dot01; M11 += f1 * f1;
                rhs0 += f0 * r.dot(T0);
                rhs1 -= f1 * r.dot(T1);
            }
            const det = M00 * M11 - M01 * M01;
            if (Math.abs(det) < 1e-10) return null;
            const a = Math.max(0, (rhs0 * M11 - rhs1 * M01) / det);
            const b = Math.max(0, (M00 * rhs1 - M01 * rhs0) / det);
            return {
                cp1: Point.sum(P0, Point.product(T0, a)),
                cp2: Point.sum(P3, Point.product(T1, -b)),
            };
        };

        // Reparameterize: find closest t on the curve for each sample point
        const reparameterize = (cp1, cp2, tVs) => tVs.map((t, i) => {
            if (i === 0) return 0;
            if (i === points.length - 1) return 1;
            let best = Infinity, bestT = t;
            for (let k = 0; k <= 400; k++) {
                const tk = k / 400, B = evalBez(cp1, cp2, tk);
                const d = Point.difference(B, points[i]).r;
                if (d < best) { best = d; bestT = tk; }
            }
            return bestT;
        });

        // Iterate: start from uniform t, alternate fit ↔ reparameterize
        let tCurr = points.map((_, i) => i / (points.length - 1));
        let result = fitStep(tCurr);
        if (!result) return this._fitCubicWithTValues(P0, P3, points, tValues, tangentStart, tangentEnd);

        for (let iter = 0; iter < 50; iter++) {
            tCurr = reparameterize(result.cp1, result.cp2, tCurr);
            const next = fitStep(tCurr);
            if (!next) break;
            const dcp1 = Point.difference(next.cp1, result.cp1).r;
            const dcp2 = Point.difference(next.cp2, result.cp2).r;
            result = next;
            if (dcp1 < 0.001 && dcp2 < 0.001) break;
        }

        return { start: P0, cp1: result.cp1, cp2: result.cp2, end: P3 };
    }

    /**
     * EXPERIMENTAL: Merge cubics using arc-length parameterization
     * Arc-length gives more accurate parameterization than chord-length
     */
    static _fitCubicWithTValues(startPoint, endPoint, points, tValues, tangentStart, tangentEnd) {
        console.log(123);

        if (!points || points.length < 2) {
            return {
                start: startPoint,
                cp1: Point.add(startPoint, Point.divide(tangentStart, 3)),
                cp2: Point.subtract(endPoint, Point.divide(tangentEnd, 3)),
                end: endPoint,
            };
        }

        // Solve: cp1 = start + s1 * tangentStart, cp2 = end - s2 * tangentEnd
        let sumCoeff1Sq = 0, sumCoeff2Sq = 0, sumCoeff1Coeff2 = 0;
        let sumResid_coeff1 = new Point(0, 0);
        let sumResid_coeff2 = new Point(0, 0);

        for (let i = 1; i < points.length - 1; i++) {
            const t = tValues[i];
            const point = points[i];

            const mt = 1 - t;
            const mt2 = mt * mt;
            const mt3 = mt2 * mt;
            const t2 = t * t;
            const t3 = t2 * t;

            // Basis coefficients for cp1 and cp2
            const coeff1 = 3 * mt2 * t;
            const coeff2 = 3 * mt * t2;

            // Residual (what we need to fit)
            const resid = Point.subtract(point, Point.add(Point.multiply(startPoint, mt3), Point.multiply(endPoint, t3)));

            const c1Tg = Point.multiply(tangentStart, coeff1);
            const c2Tg = Point.multiply(tangentEnd, coeff2);

            sumCoeff1Sq += c1Tg.r ** 2;
            sumCoeff2Sq += c2Tg.r ** 2;
            sumCoeff1Coeff2 += c1Tg.dot(c2Tg);

            sumResid_coeff1.translate(Point.multiply(c1Tg, resid));
            sumResid_coeff2.translate(Point.multiply(c2Tg, resid));
        }

        const det = sumCoeff1Sq * sumCoeff2Sq - sumCoeff1Coeff2 * sumCoeff1Coeff2;
        if (Math.abs(det) < 1e-10) {
            return {
                start: startPoint,
                cp1: Point.add(startPoint, Point.divide(tangentStart, 3)),
                cp2: Point.subtract(endPoint, Point.divide(tangentEnd, 3)),
                end: endPoint,
            };
        }

        const scale1 = Point.subtract(Point.multiply(sumResid_coeff1, sumCoeff2Sq), Point.multiply(sumResid_coeff2, sumCoeff1Coeff2)).divide(det);
        const scale2 = Point.subtract(Point.multiply(sumResid_coeff2, sumCoeff1Sq), Point.multiply(sumResid_coeff1, sumCoeff1Coeff2)).divide(det);

        return {
            start: startPoint,
            cp1: Point.add(startPoint, Point.multiply(tangentStart, scale1)),
            cp2: Point.subtract(endPoint, Point.multiply(tangentEnd, scale2)),
            end: endPoint,
        };
    }


    static init(config = {}) {
        for (const k in config) {
            if (Object.hasOwnProperty.call(config, k)) {
                this[k] = config[k];
            }
        }
    }
}
