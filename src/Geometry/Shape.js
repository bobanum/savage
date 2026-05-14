import { MoveSegment } from "./Segment.js";

export class Shape {
	constructor(start = new Point()) {
		this._path = null;
		this.start = new MoveSegment(start.start || start);
		this.end = this.start;
		this._previous = null;
		this._next = null;
	}
	toString() {
		const result = [this.previous, this.end];
		return result.join(" ");
	}
}