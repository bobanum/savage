export default class App {
    static lerpPoint(a, b, t) {
        return {
            x: (1 - t) * a.x + t * b.x,
            y: (1 - t) * a.y + t * b.y,
        };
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

        const p1FromQ0 = {
            x: (q0.x - (1 - t) * p0.x) / t,
            y: (q0.y - (1 - t) * p0.y) / t,
        };
        const p1FromQ1 = {
            x: (q1.x - t * p2.x) / (1 - t),
            y: (q1.y - t * p2.y) / (1 - t),
        };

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

    static runBezierTests() {
        const tests = [this.testSplitQuadraticBezier(), this.testMergeQuadraticBezier()];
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
        console.log("Ready to crumble!");
    }

}