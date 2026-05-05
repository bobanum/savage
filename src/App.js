import { parse as parseSvg } from "svgson";
import { SVGPathData } from "svg-pathdata";
import { Point } from "./Point.js";

export default class App {
    static formatJson(value) {
        return JSON.stringify(value, null, 2);
    }

    static pointToStr(p) {
        return `${p.x} ${p.y}`;
    }

    static quadraticPathFromPoints(p0, p1, p2) {
        return `M ${this.pointToStr(p0)} Q ${this.pointToStr(p1)} ${this.pointToStr(p2)}`;
    }

    static cubicPathFromPoints(p0, p1, p2, p3) {
        return `M ${this.pointToStr(p0)} C ${this.pointToStr(p1)} ${this.pointToStr(p2)} ${this.pointToStr(p3)}`;
    }

    static polylinePath(points) {
        return points.map((p, index) => `${index === 0 ? "M" : "L"} ${this.pointToStr(p)}`).join(" ");
    }

    static renderPoint(cx, cy, label, color) {
        return `
            <g>
                <circle cx="${cx}" cy="${cy}" r="0.55" fill="${color}" />
                <text x="${cx + 0.7}" y="${cy - 0.7}" font-size="1.1" fill="#1f2937">${label}</text>
            </g>
        `;
    }

    static buildBezierSceneSvg({ p0, p1, p2, originalCurve, leftCurve, rightCurve, split }) {
        const controlPolygon = this.polylinePath([p0, p1, p2]);
        const originalPath = originalCurve ? this.quadraticPathFromPoints(originalCurve[0], originalCurve[1], originalCurve[2]) : "";
        const leftPath = leftCurve ? this.quadraticPathFromPoints(leftCurve[0], leftCurve[1], leftCurve[2]) : "";
        const rightPath = rightCurve ? this.quadraticPathFromPoints(rightCurve[0], rightCurve[1], rightCurve[2]) : "";

        const q0 = split ? split.left[1] : null;
        const q1 = split ? split.right[1] : null;
        const r = split ? split.splitPoint : null;

        const pointsSvg = [
            this.renderPoint(p0.x, p0.y, "P0", "#0f172a"),
            this.renderPoint(p1.x, p1.y, "P1", "#0f172a"),
            this.renderPoint(p2.x, p2.y, "P2", "#0f172a"),
            q0 ? this.renderPoint(q0.x, q0.y, "Q0", "#2563eb") : "",
            q1 ? this.renderPoint(q1.x, q1.y, "Q1", "#16a34a") : "",
            r ? this.renderPoint(r.x, r.y, "R", "#dc2626") : "",
        ].join("");

        return `
            <svg viewBox="-2 -3 26 26" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bezier demo" style="width:100%;background:#f8fafc;border:1px solid #d1d5db;border-radius:8px;padding:8px;box-sizing:border-box;">
                <path d="${controlPolygon}" fill="none" stroke="#9ca3af" stroke-width="0.25" stroke-dasharray="0.7 0.6" />
                ${originalPath ? `<path d="${originalPath}" fill="none" stroke="#0f172a" stroke-width="0.5" />` : ""}
                ${leftPath ? `<path d="${leftPath}" fill="none" stroke="#2563eb" stroke-width="0.5" />` : ""}
                ${rightPath ? `<path d="${rightPath}" fill="none" stroke="#16a34a" stroke-width="0.5" />` : ""}
                ${pointsSvg}
            </svg>
        `;
    }

    static buildBeforeAfterBezierHtml(p0, p1, p2, split, mergedCurve) {
        const splitBeforeSvg = this.buildBezierSceneSvg({
            p0,
            p1,
            p2,
            originalCurve: [p0, p1, p2],
        });
        const splitAfterSvg = this.buildBezierSceneSvg({
            p0,
            p1,
            p2,
            leftCurve: split.left,
            rightCurve: split.right,
            split,
        });
        const mergeBeforeSvg = this.buildBezierSceneSvg({
            p0,
            p1,
            p2,
            leftCurve: split.left,
            rightCurve: split.right,
            split,
        });
        const mergeAfterSvg = this.buildBezierSceneSvg({
            p0,
            p1,
            p2,
            originalCurve: mergedCurve,
            split,
        });

        return `
            <section>
                <h2>Cission (split) - avant/apres</h2>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
                    <article>
                        <h3>Avant cission</h3>
                        ${splitBeforeSvg}
                    </article>
                    <article>
                        <h3>Apres cission</h3>
                        ${splitAfterSvg}
                    </article>
                </div>
            </section>
            <section>
                <h2>Fusion (merge) - avant/apres</h2>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
                    <article>
                        <h3>Avant fusion</h3>
                        ${mergeBeforeSvg}
                    </article>
                    <article>
                        <h3>Apres fusion</h3>
                        ${mergeAfterSvg}
                    </article>
                </div>
            </section>
        `;
    }

    static buildCubicSceneSvg({ p0, p1, p2, p3, originalCurve, leftCurve, rightCurve, split }) {
        const controlPolygon = this.polylinePath([p0, p1, p2, p3]);
        const originalPath = originalCurve ? this.cubicPathFromPoints(originalCurve[0], originalCurve[1], originalCurve[2], originalCurve[3]) : "";
        const leftPath = leftCurve ? this.cubicPathFromPoints(leftCurve[0], leftCurve[1], leftCurve[2], leftCurve[3]) : "";
        const rightPath = rightCurve ? this.cubicPathFromPoints(rightCurve[0], rightCurve[1], rightCurve[2], rightCurve[3]) : "";

        const a0 = split ? split.a0 : null;
        const a1 = split ? split.a1 : null;
        const a2 = split ? split.a2 : null;
        const b0 = split ? split.b0 : null;
        const b1 = split ? split.b1 : null;
        const c = split ? split.splitPoint : null;

        const pointsSvg = [
            this.renderPoint(p0.x, p0.y, "P0", "#0f172a"),
            this.renderPoint(p1.x, p1.y, "P1", "#0f172a"),
            this.renderPoint(p2.x, p2.y, "P2", "#0f172a"),
            this.renderPoint(p3.x, p3.y, "P3", "#0f172a"),
            a0 ? this.renderPoint(a0.x, a0.y, "A0", "#2563eb") : "",
            a1 ? this.renderPoint(a1.x, a1.y, "A1", "#2563eb") : "",
            a2 ? this.renderPoint(a2.x, a2.y, "A2", "#16a34a") : "",
            b0 ? this.renderPoint(b0.x, b0.y, "B0", "#0ea5e9") : "",
            b1 ? this.renderPoint(b1.x, b1.y, "B1", "#22c55e") : "",
            c ? this.renderPoint(c.x, c.y, "C", "#dc2626") : "",
        ].join("");

        return `
            <svg viewBox="-2 -3 26 26" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bezier cubic demo" style="width:100%;background:#f8fafc;border:1px solid #d1d5db;border-radius:8px;padding:8px;box-sizing:border-box;">
                <path d="${controlPolygon}" fill="none" stroke="#9ca3af" stroke-width="0.25" stroke-dasharray="0.7 0.6" />
                ${originalPath ? `<path d="${originalPath}" fill="none" stroke="#0f172a" stroke-width="0.5" />` : ""}
                ${leftPath ? `<path d="${leftPath}" fill="none" stroke="#2563eb" stroke-width="0.5" />` : ""}
                ${rightPath ? `<path d="${rightPath}" fill="none" stroke="#16a34a" stroke-width="0.5" />` : ""}
                ${pointsSvg}
            </svg>
        `;
    }

    static buildBeforeAfterCubicHtml(p0, p1, p2, p3, split, mergedCurve) {
        const splitBeforeSvg = this.buildCubicSceneSvg({
            p0,
            p1,
            p2,
            p3,
            originalCurve: [p0, p1, p2, p3],
        });
        const splitAfterSvg = this.buildCubicSceneSvg({
            p0,
            p1,
            p2,
            p3,
            leftCurve: split.left,
            rightCurve: split.right,
            split,
        });
        const mergeBeforeSvg = this.buildCubicSceneSvg({
            p0,
            p1,
            p2,
            p3,
            leftCurve: split.left,
            rightCurve: split.right,
            split,
        });
        const mergeAfterSvg = this.buildCubicSceneSvg({
            p0,
            p1,
            p2,
            p3,
            originalCurve: mergedCurve,
            split,
        });

        return `
            <section>
                <h2>Cission cubique (split) - avant/apres</h2>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
                    <article>
                        <h3>Avant cission</h3>
                        ${splitBeforeSvg}
                    </article>
                    <article>
                        <h3>Apres cission</h3>
                        ${splitAfterSvg}
                    </article>
                </div>
            </section>
            <section>
                <h2>Fusion cubique (merge) - avant/apres</h2>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
                    <article>
                        <h3>Avant fusion</h3>
                        ${mergeBeforeSvg}
                    </article>
                    <article>
                        <h3>Apres fusion</h3>
                        ${mergeAfterSvg}
                    </article>
                </div>
            </section>
        `;
    }

    static parsePathData(d) {
        if (typeof d !== "string" || d.trim() === "") {
            return [];
        }
        return new SVGPathData(d).commands;
    }

    static collectPathsFromSvgNode(node, acc = []) {
        if (!node || typeof node !== "object") {
            return acc;
        }

        if (node.name === "path" && node.attributes && typeof node.attributes.d === "string") {
            acc.push({
                d: node.attributes.d,
                commands: this.parsePathData(node.attributes.d),
                attributes: node.attributes,
            });
        }

        if (Array.isArray(node.children)) {
            node.children.forEach(child => this.collectPathsFromSvgNode(child, acc));
        }

        return acc;
    }

    static async deconstructSvg(svgMarkup) {
        if (typeof svgMarkup !== "string" || svgMarkup.trim() === "") {
            throw new Error("svgMarkup doit etre une chaine SVG non vide");
        }

        const ast = await parseSvg(svgMarkup);
        const paths = this.collectPathsFromSvgNode(ast);

        return {
            ast,
            paths,
        };
    }

    static lerpPoint(a, b, t) {
        return new Point(
            (1 - t) * a.x + t * b.x,
            (1 - t) * a.y + t * b.y
        );
    }

    static splitQuadraticBezier(p0, p1, p2, t = 0.5) {
        const q0 = this.lerpPoint(p0, p1, t);
        const q1 = this.lerpPoint(p1, p2, t);
        const r = this.lerpPoint(q0, q1, t);

        return {
            left: [p0, q0, r],
            right: [r, q1, p2],
            splitPoint: r,
        };
    }

    static splitCubicBezier(p0, p1, p2, p3, t = 0.5) {
        const a0 = this.lerpPoint(p0, p1, t);
        const a1 = this.lerpPoint(p1, p2, t);
        const a2 = this.lerpPoint(p2, p3, t);

        const b0 = this.lerpPoint(a0, a1, t);
        const b1 = this.lerpPoint(a1, a2, t);

        const c = this.lerpPoint(b0, b1, t);

        return {
            left: [p0, a0, b0, c],
            right: [c, b1, a2, p3],
            splitPoint: c,
            a0,
            a1,
            a2,
            b0,
            b1,
        };
    }

    static arePointsClose(a, b, epsilon = 1e-6) {
        return Math.abs(a.x - b.x) <= epsilon && Math.abs(a.y - b.y) <= epsilon;
    }

    static mergeQuadraticBezier(left, right, t = 0.5, epsilon = 1e-6) {
        if (!Array.isArray(left) || !Array.isArray(right) || left.length !== 3 || right.length !== 3) {
            throw new Error("left et right doivent etre des tableaux de 3 points");
        }
        if (t <= 0 || t >= 1) {
            throw new Error("t doit etre strictement compris entre 0 et 1");
        }

        const [p0, q0] = left;
        const [r0, q1, p2] = right;

        const joined = Math.abs(r0.x - left[2].x) <= epsilon && Math.abs(r0.y - left[2].y) <= epsilon;
        if (!joined) {
            throw new Error("Les 2 segments ne se rejoignent pas au meme point");
        }

        const p1FromQ0 = new Point(
            (q0.x - (1 - t) * p0.x) / t,
            (q0.y - (1 - t) * p0.y) / t
        );
        const p1FromQ1 = new Point(
            (q1.x - t * p2.x) / (1 - t),
            (q1.y - t * p2.y) / (1 - t),
        );

        const consistent =
            Math.abs(p1FromQ0.x - p1FromQ1.x) <= epsilon &&
            Math.abs(p1FromQ0.y - p1FromQ1.y) <= epsilon;

        return {
            curve: [p0, p1FromQ0, p2],
            consistent,
            p1FromQ0,
            p1FromQ1,
        };
    }

    static mergeCubicBezier(left, right, t = 0.5, epsilon = 1e-6) {
        if (!Array.isArray(left) || !Array.isArray(right) || left.length !== 4 || right.length !== 4) {
            throw new Error("left et right doivent etre des tableaux de 4 points");
        }
        if (t <= 0 || t >= 1) {
            throw new Error("t doit etre strictement compris entre 0 et 1");
        }

        const [p0, a0, b0, c0] = left;
        const [c1, b1, a2, p3] = right;

        const joined = Math.abs(c0.x - c1.x) <= epsilon && Math.abs(c0.y - c1.y) <= epsilon;
        if (!joined) {
            throw new Error("Les 2 segments ne se rejoignent pas au meme point");
        }

        const p1 = {
            x: (a0.x - (1 - t) * p0.x) / t,
            y: (a0.y - (1 - t) * p0.y) / t,
        };

        const p2FromA2 = {
            x: (a2.x - t * p3.x) / (1 - t),
            y: (a2.y - t * p3.y) / (1 - t),
        };

        const a1FromB0 = {
            x: (b0.x - (1 - t) * a0.x) / t,
            y: (b0.y - (1 - t) * a0.y) / t,
        };
        const a1FromB1 = {
            x: (b1.x - t * a2.x) / (1 - t),
            y: (b1.y - t * a2.y) / (1 - t),
        };

        const p2FromA1 = {
            x: (a1FromB0.x - (1 - t) * p1.x) / t,
            y: (a1FromB0.y - (1 - t) * p1.y) / t,
        };

        const consistent =
            this.arePointsClose(a1FromB0, a1FromB1, epsilon) &&
            this.arePointsClose(p2FromA1, p2FromA2, epsilon);

        return {
            curve: [p0, p1, p2FromA2, p3],
            consistent,
            diagnostics: {
                a1FromB0,
                a1FromB1,
                p2FromA1,
                p2FromA2,
            },
        };
    }

    static testSplitQuadraticBezier() {
        const p0 = { x: 0, y: 0 };
        const p1 = { x: 10, y: 20 };
        const p2 = { x: 20, y: 0 };
        const t = 0.5;

        const { left, right, splitPoint } = this.splitQuadraticBezier(p0, p1, p2, t);
        const expectedSplit = { x: 10, y: 10 };

        const ok =
            this.arePointsClose(left[0], p0) &&
            this.arePointsClose(right[2], p2) &&
            this.arePointsClose(left[2], right[0]) &&
            this.arePointsClose(splitPoint, expectedSplit);

        return {
            name: "testSplitQuadraticBezier",
            ok,
            details: {
                left,
                right,
                splitPoint,
                expectedSplit,
            },
        };
    }

    static testMergeQuadraticBezier() {
        const p0 = { x: 0, y: 0 };
        const p1 = { x: 10, y: 20 };
        const p2 = { x: 20, y: 0 };
        const t = 0.5;

        const split = this.splitQuadraticBezier(p0, p1, p2, t);
        const merged = this.mergeQuadraticBezier(split.left, split.right, t);
        const [m0, m1, m2] = merged.curve;

        const ok =
            merged.consistent &&
            this.arePointsClose(m0, p0) &&
            this.arePointsClose(m1, p1) &&
            this.arePointsClose(m2, p2);

        return {
            name: "testMergeQuadraticBezier",
            ok,
            details: merged,
        };
    }

    static testSplitCubicBezier() {
        const p0 = { x: 0, y: 0 };
        const p1 = { x: 6, y: 15 };
        const p2 = { x: 14, y: 15 };
        const p3 = { x: 20, y: 0 };
        const t = 0.5;

        const split = this.splitCubicBezier(p0, p1, p2, p3, t);

        const ok =
            this.arePointsClose(split.left[0], p0) &&
            this.arePointsClose(split.right[3], p3) &&
            this.arePointsClose(split.left[3], split.right[0]);

        return {
            name: "testSplitCubicBezier",
            ok,
            details: split,
        };
    }

    static testMergeCubicBezier() {
        const p0 = { x: 0, y: 0 };
        const p1 = { x: 0, y: 20 };
        const p2 = { x: 14, y: 20 };
        const p3 = { x: 20, y: 0 };
        const t = 0.5;

        const split = this.splitCubicBezier(p0, p1, p2, p3, t);
        const merged = this.mergeCubicBezier(split.left, split.right, t);
        const [m0, m1, m2, m3] = merged.curve;

        const ok =
            merged.consistent &&
            this.arePointsClose(m0, p0) &&
            this.arePointsClose(m1, p1) &&
            this.arePointsClose(m2, p2) &&
            this.arePointsClose(m3, p3);

        return {
            name: "testMergeCubicBezier",
            ok,
            details: merged,
        };
    }

    static runBezierTests() {
        const tests = [
            this.testSplitQuadraticBezier(),
            this.testMergeQuadraticBezier(),
            this.testSplitCubicBezier(),
            this.testMergeCubicBezier(),
        ];
        const allPassed = tests.every(test => test.ok);

        console.group("Bezier tests");
        tests.forEach(test => {
            if (test.ok) {
                console.log("PASS", test.name);
            } else {
                console.error("FAIL", test.name, test.details);
            }
        });
        console.groupEnd();

        return {
            allPassed,
            tests,
        };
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
        const example3Input = "m 128,272 c 8,-80 42.51245,-160 104,-160 40,48 56,152 64,232";
        const example3Optimized = this.optimizePathMerge(example3Input);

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
        const segments = [];
        let currentPos = { x: 0, y: 0 };
        const regex = /([mMcC])([\d\s,.\-e]+)/g;
        let match;

        while ((match = regex.exec(pathStr)) !== null) {
            const cmd = match[1];
            const argsStr = match[2].trim();
            const args = argsStr.split(/[\s,]+/).map(s => parseFloat(s));

            if (cmd === "m" || cmd === "M") {
                // moveto
                const isRelative = cmd === "m";
                for (let i = 0; i < args.length; i += 2) {
                    const x = args[i];
                    const y = args[i + 1];
                    if (isRelative) {
                        currentPos = { x: currentPos.x + x, y: currentPos.y + y };
                    } else {
                        currentPos = { x, y };
                    }
                    segments.push({
                        type: "moveto",
                        isRelative,
                        point: { ...currentPos },
                    });
                }
            } else if (cmd === "c" || cmd === "C") {
                // cubicTo
                const isRelative = cmd === "c";
                for (let i = 0; i < args.length; i += 6) {
                    const cp1x = args[i];
                    const cp1y = args[i + 1];
                    const cp2x = args[i + 2];
                    const cp2y = args[i + 3];
                    const endx = args[i + 4];
                    const endy = args[i + 5];

                    if (isRelative) {
                        segments.push({
                            type: "cubic",
                            isRelative,
                            start: { ...currentPos },
                            cp1: { x: currentPos.x + cp1x, y: currentPos.y + cp1y },
                            cp2: { x: currentPos.x + cp2x, y: currentPos.y + cp2y },
                            end: { x: currentPos.x + endx, y: currentPos.y + endy },
                        });
                        currentPos = { x: currentPos.x + endx, y: currentPos.y + endy };
                    } else {
                        segments.push({
                            type: "cubic",
                            isRelative,
                            start: { ...currentPos },
                            cp1: { x: cp1x, y: cp1y },
                            cp2: { x: cp2x, y: cp2y },
                            end: { x: endx, y: endy },
                        });
                        currentPos = { x: endx, y: endy };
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
    static fitCubicBezierWithTangents(startPoint, endPoint, intermediatePoints, tangentStart, tangentEnd) {
        // Si aucun point intermédiaire, utiliser les tangentes directement
        if (!intermediatePoints || intermediatePoints.length === 0) {
            return {
                cp1: { x: startPoint.x + tangentStart.x / 3, y: startPoint.y + tangentStart.y / 3 },
                cp2: { x: endPoint.x - tangentEnd.x / 3, y: endPoint.y - tangentEnd.y / 3 },
            };
        }

        // Les control points sont exprimés comme :
        // cp1 = start + t1 * tangentStart
        // cp2 = end - t2 * tangentEnd
        // où t1 et t2 sont des scalaires à trouver via least-squares

        const n = intermediatePoints.length + 2;
        const tValues = [];
        for (let i = 0; i < n; i++) {
            tValues.push(i / (n - 1));
        }

        // Résoudre pour t1 et t2
        let sumT2_t2 = 0, sumT3_t2 = 0, sumT4_t2 = 0;
        let sumT2_t1 = 0, sumT3_t1 = 0, sumT4_t1 = 0;
        let sumT2_t1t2 = 0, sumT3_t1t2 = 0, sumT4_t1t2 = 0;

        let sumDxT2_t1 = 0, sumDxT3_t1 = 0, sumDxT4_t1 = 0;
        let sumDxT2_t2 = 0, sumDxT3_t2 = 0, sumDxT4_t2 = 0;
        let sumDyT2_t1 = 0, sumDyT3_t1 = 0, sumDyT4_t1 = 0;
        let sumDyT2_t2 = 0, sumDyT3_t2 = 0, sumDyT4_t2 = 0;

        for (let i = 1; i < n - 1; i++) {
            const t = tValues[i];
            const point = intermediatePoints[i - 1];

            const mt = 1 - t;
            const mt2 = mt * mt;
            const mt3 = mt2 * mt;
            const t2 = t * t;
            const t3 = t2 * t;

            // Coefficient pour cp1: 3 * (1-t)^2 * t
            const coeff1 = 3 * mt2 * t;
            // Coefficient pour cp2: 3 * (1-t) * t^2
            const coeff2 = 3 * mt * t2;

            // Delta = point - (start*(1-t)^3 - end*t^3)
            const deltaX = point.x - (startPoint.x * mt3 + endPoint.x * t3);
            const deltaY = point.y - (startPoint.y * mt3 + endPoint.y * t3);

            const c1TgX = coeff1 * tangentStart.x;
            const c1TgY = coeff1 * tangentStart.y;
            const c2TgX = coeff2 * tangentEnd.x;
            const c2TgY = coeff2 * tangentEnd.y;

            sumT2_t1 += c1TgX * c1TgX + c1TgY * c1TgY;
            sumT3_t1 += c1TgX * c2TgX + c1TgY * c2TgY;
            sumT2_t2 += c2TgX * c2TgX + c2TgY * c2TgY;

            sumDxT2_t1 += c1TgX * deltaX;
            sumDxT2_t2 += c2TgX * deltaX;
            sumDyT2_t1 += c1TgY * deltaY;
            sumDyT2_t2 += c2TgY * deltaY;
        }

        // Résoudre le système 2x2
        const det = sumT2_t1 * sumT2_t2 - sumT3_t1 * sumT3_t1;
        if (Math.abs(det) < 1e-10) {
            // Fallback
            return {
                cp1: { x: startPoint.x + tangentStart.x / 3, y: startPoint.y + tangentStart.y / 3 },
                cp2: { x: endPoint.x - tangentEnd.x / 3, y: endPoint.y - tangentEnd.y / 3 },
            };
        }

        const scale1X = (sumDxT2_t1 * sumT2_t2 - sumDxT2_t2 * sumT3_t1) / det;
        const scale1Y = (sumDyT2_t1 * sumT2_t2 - sumDyT2_t2 * sumT3_t1) / det;
        const scale2X = (sumT2_t1 * sumDxT2_t2 - sumT3_t1 * sumDxT2_t1) / det;
        const scale2Y = (sumT2_t1 * sumDyT2_t2 - sumT3_t1 * sumDyT2_t1) / det;

        return {
            cp1: { x: startPoint.x + scale1X * tangentStart.x, y: startPoint.y + scale1Y * tangentStart.y },
            cp2: { x: endPoint.x - scale2X * tangentEnd.x, y: endPoint.y - scale2Y * tangentEnd.y },
        };
    }

    /**
     * Évaluer une courbe cubique Bézier à un paramètre t
     */
    static evaluateCubicBezier(p0, p1, p2, p3, t) {
        const mt = 1 - t;
        const mt2 = mt * mt;
        const mt3 = mt2 * mt;
        const t2 = t * t;
        const t3 = t2 * t;

        return {
            x: mt3 * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t3 * p3.x,
            y: mt3 * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t3 * p3.y,
        };
    }

    /**
     * Fusionner des courbes cubiques consécutives en une seule courbe optimisée
     */
    static mergeConsecutiveCubics(cubicSegments) {
        if (!cubicSegments || cubicSegments.length === 0) {
            return null;
        }
        if (cubicSegments.length === 1) {
            return cubicSegments[0];
        }

        const startPoint = cubicSegments[0].start;
        const endPoint = cubicSegments[cubicSegments.length - 1].end;

        // Tangente au début: direction de cp1_first vers start
        const firstCubic = cubicSegments[0];
        let tangentStart = {
            x: firstCubic.cp1.x - firstCubic.start.x,
            y: firstCubic.cp1.y - firstCubic.start.y,
        };

        // Si tangente dégénérée, utiliser direction vers le point final
        const mag1 = Math.sqrt(tangentStart.x * tangentStart.x + tangentStart.y * tangentStart.y);
        if (mag1 < 1e-6) {
            tangentStart = {
                x: endPoint.x - startPoint.x,
                y: endPoint.y - startPoint.y,
            };
        }

        // Tangente à la fin: direction de end vers cp2_last
        const lastCubic = cubicSegments[cubicSegments.length - 1];
        let tangentEnd = {
            x: lastCubic.end.x - lastCubic.cp2.x,
            y: lastCubic.end.y - lastCubic.cp2.y,
        };

        // Si tangente dégénérée, utiliser direction de start vers end
        const mag2 = Math.sqrt(tangentEnd.x * tangentEnd.x + tangentEnd.y * tangentEnd.y);
        if (mag2 < 1e-6) {
            tangentEnd = {
                x: endPoint.x - startPoint.x,
                y: endPoint.y - startPoint.y,
            };
        }

        // Collecter les points intermédiaires
        const intermediatePoints = [];
        for (let i = 0; i < cubicSegments.length; i++) {
            const seg = cubicSegments[i];
            // Ajouter des points intermédiaires de la courbe (t=0.5)
            const mid = this.evaluateCubicBezier(seg.start, seg.cp1, seg.cp2, seg.end, 0.5);
            intermediatePoints.push(mid);
            // Si ce n'est pas le dernier segment, ajouter aussi le point final
            if (i < cubicSegments.length - 1) {
                intermediatePoints.push(seg.end);
            }
        }

        // Fit avec tangentes contraintes
        const fitted = this.fitCubicBezierWithTangents(startPoint, endPoint, intermediatePoints, tangentStart, tangentEnd);

        return {
            start: startPoint,
            cp1: fitted.cp1,
            cp2: fitted.cp2,
            end: endPoint,
        };
    }

    /**
     * Optimiser un path SVG en fusionnant les cubiques consécutives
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
                result.pathString += `m ${movePoint.x},${movePoint.y} `;
            }

            if (group.cubics.length > 1) {
                // Dense-sampling chord-length fitting (main method)
                const merged = this.mergeConsecutiveCubicsChordLength(group.cubics);

                const deltaX1 = merged.cp1.x - merged.start.x;
                const deltaY1 = merged.cp1.y - merged.start.y;
                const deltaX2 = merged.cp2.x - merged.start.x;
                const deltaY2 = merged.cp2.y - merged.start.y;
                const deltaX3 = merged.end.x - merged.start.x;
                const deltaY3 = merged.end.y - merged.start.y;

                result.pathString += `c ${deltaX1.toFixed(5)},${deltaY1.toFixed(5)} ${deltaX2.toFixed(5)},${deltaY2.toFixed(5)} ${deltaX3.toFixed(5)},${deltaY3.toFixed(5)} `;

                result.details.push({
                    originalCount: group.cubics.length,
                    mergedInto: 1,
                    originalCurves: group.cubics,
                    mergedCurve: merged,
                });
            } else if (group.cubics.length === 1) {
                // Une seule cubique, juste la copier
                const cubic = group.cubics[0];
                const deltaX1 = cubic.cp1.x - cubic.start.x;
                const deltaY1 = cubic.cp1.y - cubic.start.y;
                const deltaX2 = cubic.cp2.x - cubic.start.x;
                const deltaY2 = cubic.cp2.y - cubic.start.y;
                const deltaX3 = cubic.end.x - cubic.start.x;
                const deltaY3 = cubic.end.y - cubic.start.y;

                result.pathString += `c ${deltaX1},${deltaY1} ${deltaX2},${deltaY2} ${deltaX3},${deltaY3} `;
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

        // Calculer le bounding box
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

        const updateBounds = (point) => {
            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
        };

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
        const width = maxX - minX + padding * 2;
        const height = maxY - minY + padding * 2;
        const viewBox = `${minX - padding} ${minY - padding} ${width} ${height}`;

        // Générer le SVG pour avant
        let svgBeforeContent = "";
        for (const seg of segsBefore) {
            if (seg.type === "cubic") {
                // Tracer les control points et les lignes
                svgBeforeContent += `<path d="M${seg.start.x},${seg.start.y} C${seg.cp1.x},${seg.cp1.y} ${seg.cp2.x},${seg.cp2.y} ${seg.end.x},${seg.end.y}" fill="none" stroke="#0f172a" stroke-width="2" />`;
                // Polygon des control points
                svgBeforeContent += `<polyline points="${seg.start.x},${seg.start.y} ${seg.cp1.x},${seg.cp1.y} ${seg.cp2.x},${seg.cp2.y} ${seg.end.x},${seg.end.y}" fill="none" stroke="#9ca3af" stroke-width="0.5" stroke-dasharray="2 2" />`;
                // Points
                svgBeforeContent += `<circle cx="${seg.start.x}" cy="${seg.start.y}" r="2" fill="#0f172a" />`;
                svgBeforeContent += `<circle cx="${seg.cp1.x}" cy="${seg.cp1.y}" r="1.5" fill="#2563eb" />`;
                svgBeforeContent += `<circle cx="${seg.cp2.x}" cy="${seg.cp2.y}" r="1.5" fill="#2563eb" />`;
                svgBeforeContent += `<circle cx="${seg.end.x}" cy="${seg.end.y}" r="2" fill="#0f172a" />`;
            }
        }

        // Générer le SVG pour après
        let svgAfterContent = "";
        for (const seg of segsAfter) {
            if (seg.type === "cubic") {
                // Tracer la courbe fusionnée
                svgAfterContent += `<path d="M${seg.start.x},${seg.start.y} C${seg.cp1.x},${seg.cp1.y} ${seg.cp2.x},${seg.cp2.y} ${seg.end.x},${seg.end.y}" fill="none" stroke="#16a34a" stroke-width="2" />`;
                // Polygon des control points
                svgAfterContent += `<polyline points="${seg.start.x},${seg.start.y} ${seg.cp1.x},${seg.cp1.y} ${seg.cp2.x},${seg.cp2.y} ${seg.end.x},${seg.end.y}" fill="none" stroke="#9ca3af" stroke-width="0.5" stroke-dasharray="2 2" />`;
                // Points
                svgAfterContent += `<circle cx="${seg.start.x}" cy="${seg.start.y}" r="2" fill="#0f172a" />`;
                svgAfterContent += `<circle cx="${seg.cp1.x}" cy="${seg.cp1.y}" r="1.5" fill="#dc2626" />`;
                svgAfterContent += `<circle cx="${seg.cp2.x}" cy="${seg.cp2.y}" r="1.5" fill="#dc2626" />`;
                svgAfterContent += `<circle cx="${seg.end.x}" cy="${seg.end.y}" r="2" fill="#0f172a" />`;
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
        let tangentStart = {
            x: firstCubic.cp1.x - firstCubic.start.x,
            y: firstCubic.cp1.y - firstCubic.start.y,
        };
        if (Math.hypot(tangentStart.x, tangentStart.y) < 1e-6) {
            tangentStart = { x: endPoint.x - startPoint.x, y: endPoint.y - startPoint.y };
        }

        const lastCubic = cubicSegments[cubicSegments.length - 1];
        let tangentEnd = {
            x: lastCubic.end.x - lastCubic.cp2.x,
            y: lastCubic.end.y - lastCubic.cp2.y,
        };
        if (Math.hypot(tangentEnd.x, tangentEnd.y) < 1e-6) {
            tangentEnd = { x: endPoint.x - startPoint.x, y: endPoint.y - startPoint.y };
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
            const dx = sampledPoints[i].x - sampledPoints[i - 1].x;
            const dy = sampledPoints[i].y - sampledPoints[i - 1].y;
            chordDists.push(chordDists[i - 1] + Math.sqrt(dx * dx + dy * dy));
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

        const ts0mag = Math.hypot(tangentStart.x, tangentStart.y);
        const te1mag = Math.hypot(tangentEnd.x, tangentEnd.y);
        if (ts0mag < 1e-10 || te1mag < 1e-10) {
            return this._fitCubicWithTValues(P0, P3, points, tValues, tangentStart, tangentEnd);
        }
        const T0 = { x: tangentStart.x / ts0mag, y: tangentStart.y / ts0mag };
        const T1 = { x: tangentEnd.x / te1mag, y: tangentEnd.y / te1mag };
        const dot01 = T0.x * T1.x + T0.y * T1.y;

        // Evaluate Bezier at t given cp1 and cp2
        const evalBez = (cp1, cp2, t) => {
            const mt = 1 - t, mt2 = mt * mt, mt3 = mt2 * mt, t2 = t * t, t3 = t2 * t;
            return {
                x: mt3 * P0.x + 3 * mt2 * t * cp1.x + 3 * mt * t2 * cp2.x + t3 * P3.x,
                y: mt3 * P0.y + 3 * mt2 * t * cp1.y + 3 * mt * t2 * cp2.y + t3 * P3.y,
            };
        };

        // One LS step: fit arm lengths a,b given t-params (b0c/b3c baseline, unit tangents)
        const fitStep = (tVs) => {
            let M00 = 0, M01 = 0, M11 = 0, rhs0 = 0, rhs1 = 0;
            for (let i = 0; i < points.length; i++) {
                const t = tVs[i], t1 = 1 - t, t12 = t1 * t1, t2 = t * t;
                const f0 = 3 * t12 * t, f1 = 3 * t1 * t2;
                const b0c = t12 * (1 + 2 * t), b3c = t2 * (3 - 2 * t);
                const Rx = points[i].x - b0c * P0.x - b3c * P3.x;
                const Ry = points[i].y - b0c * P0.y - b3c * P3.y;
                M00 += f0 * f0; M01 -= f0 * f1 * dot01; M11 += f1 * f1;
                rhs0 += f0 * (Rx * T0.x + Ry * T0.y);
                rhs1 -= f1 * (Rx * T1.x + Ry * T1.y);
            }
            const det = M00 * M11 - M01 * M01;
            if (Math.abs(det) < 1e-10) return null;
            const a = Math.max(0, (rhs0 * M11 - rhs1 * M01) / det);
            const b = Math.max(0, (M00 * rhs1 - M01 * rhs0) / det);
            return {
                cp1: { x: P0.x + a * T0.x, y: P0.y + a * T0.y },
                cp2: { x: P3.x - b * T1.x, y: P3.y - b * T1.y },
            };
        };

        // Reparameterize: find closest t on the curve for each sample point
        const reparameterize = (cp1, cp2, tVs) => tVs.map((t, i) => {
            if (i === 0) return 0;
            if (i === points.length - 1) return 1;
            let best = Infinity, bestT = t;
            for (let k = 0; k <= 400; k++) {
                const tk = k / 400, B = evalBez(cp1, cp2, tk);
                const d = (B.x - points[i].x) ** 2 + (B.y - points[i].y) ** 2;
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
            const dcp1 = Math.hypot(next.cp1.x - result.cp1.x, next.cp1.y - result.cp1.y);
            const dcp2 = Math.hypot(next.cp2.x - result.cp2.x, next.cp2.y - result.cp2.y);
            result = next;
            if (dcp1 < 0.001 && dcp2 < 0.001) break;
        }

        return { start: P0, cp1: result.cp1, cp2: result.cp2, end: P3 };
    }

    /**
     * EXPERIMENTAL: Merge cubics using arc-length parameterization
     * Arc-length gives more accurate parameterization than chord-length
     */
    static mergeConsecutiveCubicsArcLength(cubicSegments) {
        if (!cubicSegments || cubicSegments.length === 0) return null;
        if (cubicSegments.length === 1) return cubicSegments[0];

        const startPoint = cubicSegments[0].start;
        const endPoint = cubicSegments[cubicSegments.length - 1].end;

        // Extract tangents (same as before)
        const firstCubic = cubicSegments[0];
        let tangentStart = {
            x: firstCubic.cp1.x - firstCubic.start.x,
            y: firstCubic.cp1.y - firstCubic.start.y,
        };
        const mag1 = Math.sqrt(tangentStart.x * tangentStart.x + tangentStart.y * tangentStart.y);
        if (mag1 < 1e-6) {
            tangentStart = {
                x: endPoint.x - startPoint.x,
                y: endPoint.y - startPoint.y,
            };
        }

        const lastCubic = cubicSegments[cubicSegments.length - 1];
        let tangentEnd = {
            x: lastCubic.end.x - lastCubic.cp2.x,
            y: lastCubic.end.y - lastCubic.cp2.y,
        };
        const mag2 = Math.sqrt(tangentEnd.x * tangentEnd.x + tangentEnd.y * tangentEnd.y);
        if (mag2 < 1e-6) {
            tangentEnd = {
                x: endPoint.x - startPoint.x,
                y: endPoint.y - startPoint.y,
            };
        }

        // Collect intermediate points with arc-length parameterization
        const pointsWithArcLength = [];
        let totalArcLength = 0;

        // Helper to compute arc-length approximation
        const arcLengthStep = (p0, p1, p2, p3, samples = 10) => {
            let length = 0;
            let prevPoint = this.evaluateCubicBezier(p0, p1, p2, p3, 0);
            for (let i = 1; i <= samples; i++) {
                const t = i / samples;
                const point = this.evaluateCubicBezier(p0, p1, p2, p3, t);
                const dx = point.x - prevPoint.x;
                const dy = point.y - prevPoint.y;
                length += Math.sqrt(dx * dx + dy * dy);
                prevPoint = point;
            }
            return length;
        };

        // First point
        pointsWithArcLength.push({ point: startPoint, arcDist: 0 });

        for (let i = 0; i < cubicSegments.length; i++) {
            const seg = cubicSegments[i];

            // Arc-length of this segment
            const segmentArcLength = arcLengthStep(seg.start, seg.cp1, seg.cp2, seg.end, 15);

            // Mid-point of this segment (t=0.5)
            const mid = this.evaluateCubicBezier(seg.start, seg.cp1, seg.cp2, seg.end, 0.5);

            // Approximate arc-length to midpoint (half of segment)
            const midArcLength = segmentArcLength * 0.5;
            totalArcLength += midArcLength;
            pointsWithArcLength.push({ point: mid, arcDist: totalArcLength });

            // If not last segment, add end point
            if (i < cubicSegments.length - 1) {
                totalArcLength += (segmentArcLength - midArcLength);
                pointsWithArcLength.push({ point: seg.end, arcDist: totalArcLength });
            }
        }

        // Add final segment arc-length for end point
        const lastSeg = cubicSegments[cubicSegments.length - 1];
        const lastSegArcLength = arcLengthStep(lastSeg.start, lastSeg.cp1, lastSeg.cp2, lastSeg.end, 15);
        const lastMidArc = lastSegArcLength * 0.5;
        totalArcLength -= lastMidArc;
        totalArcLength += lastSegArcLength;
        pointsWithArcLength.push({ point: endPoint, arcDist: totalArcLength });

        // Convert to [0,1] parameter
        const tValues = pointsWithArcLength.map(pt => pt.arcDist / totalArcLength);
        const intermediatePoints = pointsWithArcLength.map(pt => pt.point);

        // Fit with arc-length parameterized t-values
        return this._fitCubicWithTValues(startPoint, endPoint, intermediatePoints, tValues, tangentStart, tangentEnd);
    }

    static _fitCubicWithTValues(startPoint, endPoint, points, tValues, tangentStart, tangentEnd) {
        if (!points || points.length < 2) {
            return {
                start: startPoint,
                cp1: { x: startPoint.x + tangentStart.x / 3, y: startPoint.y + tangentStart.y / 3 },
                cp2: { x: endPoint.x - tangentEnd.x / 3, y: endPoint.y - tangentEnd.y / 3 },
                end: endPoint,
            };
        }

        // Solve: cp1 = start + s1 * tangentStart, cp2 = end - s2 * tangentEnd
        let sumCoeff1Sq = 0, sumCoeff2Sq = 0, sumCoeff1Coeff2 = 0;
        let sumResidX_coeff1 = 0, sumResidX_coeff2 = 0;
        let sumResidY_coeff1 = 0, sumResidY_coeff2 = 0;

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
            const residX = point.x - (startPoint.x * mt3 + endPoint.x * t3);
            const residY = point.y - (startPoint.y * mt3 + endPoint.y * t3);

            const c1TgX = coeff1 * tangentStart.x;
            const c1TgY = coeff1 * tangentStart.y;
            const c2TgX = coeff2 * tangentEnd.x;
            const c2TgY = coeff2 * tangentEnd.y;

            sumCoeff1Sq += c1TgX * c1TgX + c1TgY * c1TgY;
            sumCoeff2Sq += c2TgX * c2TgX + c2TgY * c2TgY;
            sumCoeff1Coeff2 += c1TgX * c2TgX + c1TgY * c2TgY;

            sumResidX_coeff1 += c1TgX * residX;
            sumResidX_coeff2 += c2TgX * residX;
            sumResidY_coeff1 += c1TgY * residY;
            sumResidY_coeff2 += c2TgY * residY;
        }

        const det = sumCoeff1Sq * sumCoeff2Sq - sumCoeff1Coeff2 * sumCoeff1Coeff2;
        if (Math.abs(det) < 1e-10) {
            return {
                start: startPoint,
                cp1: { x: startPoint.x + tangentStart.x / 3, y: startPoint.y + tangentStart.y / 3 },
                cp2: { x: endPoint.x - tangentEnd.x / 3, y: endPoint.y - tangentEnd.y / 3 },
                end: endPoint,
            };
        }

        const scale1X = (sumResidX_coeff1 * sumCoeff2Sq - sumResidX_coeff2 * sumCoeff1Coeff2) / det;
        const scale1Y = (sumResidY_coeff1 * sumCoeff2Sq - sumResidY_coeff2 * sumCoeff1Coeff2) / det;
        const scale2X = (sumCoeff1Sq * sumResidX_coeff2 - sumCoeff1Coeff2 * sumResidX_coeff1) / det;
        const scale2Y = (sumCoeff1Sq * sumResidY_coeff2 - sumCoeff1Coeff2 * sumResidY_coeff1) / det;

        return {
            start: startPoint,
            cp1: { x: startPoint.x + scale1X * tangentStart.x, y: startPoint.y + scale1Y * tangentStart.y },
            cp2: { x: endPoint.x - scale2X * tangentEnd.x, y: endPoint.y - scale2Y * tangentEnd.y },
            end: endPoint,
        };
    }


    static init(config = {}) {
        for (const k in config) {
            if (Object.hasOwnProperty.call(config, k)) {
                this[k] = config[k];
            }
        }
        window.addEventListener("load", e => {
            this.main();
        });
    }
}