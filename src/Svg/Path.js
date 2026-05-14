import { Point } from "../Geometry/Point.js";
import { Shape } from "../Geometry/Shape.js";
import { SvgElement } from "./SvgElement.js";

export class Path extends SvgElement {
	// constructor(start = new Point()) {
	// 	super();
	// 	this.attributes = {};
	// 	this.start = new Shape(start);
	// 	this.end = start;
	// }
	get d() {
		return this.end.toString();
	}
	set d(value) {
		console.log(this.parse(value));
	}
	toString() {
		const result = [
			'<path'
		];
		this.attributes.d = this.end.toString();
		for (const [key, value] of Object.entries(this.attributes)) {
			result.push(`${key}="${value}"`);
		}
		result.push('/>');

		return result.join(" ");
	}
	parse(pathStr) {
		const result = [];
		let currentPos = new Point(0, 0);
		let numPat = "[-+]?\\d*\\.?\\d+(?:[eE][-+]?\\d+)?";
		let sepPat = "[\\s,]*";

		let pat = `^([mM])(${numPat})${sepPat}(${numPat})`;
		const regex = new RegExp(pat);
		let match = regex.exec(pathStr);
		let coords = match.slice(2).map(Number);
		let absolute = match[1] === "M";
		if (absolute) {
			currentPos.moveTo(...coords);
		} else {
			currentPos.translate(...coords);
		}
		result.push(new Shape(currentPos));
		pathStr = pathStr.slice(match[0].length).trim();
		let cmdPat = `^([mMlLhHvVcCsSqQtTaA])`;
		let nextCmd = new RegExp(cmdPat);
		console.log(nextCmd.exec(pathStr));

		return result;
	}
	static parse(pathStr) {
		const segments = [];
		let currentPos = new Point(0, 0);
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
}
export default Path;
