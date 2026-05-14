export class Segment {
	constructor(end, previous = null) {
		this.shape = null;
		this._end = end;
		this.next = null;
		this._previous = null;
		if (previous) {
			this.previous = previous;
		}
	}
	toString() {
		if (this.previous) {
			return `${this.previous}`;
		};
		return "";
	}
	get first() {
		if (this.previous) {
			return this.previous.first;
		}
		return this;
	}
	get last() {
		if (this.next) {
			return this.next.last;
		}
		return this;
	}
	get previous() {
		return this._previous;
	}
	set previous(value) {
		this._previous = value;
		if (!value) return;
		value.next = this;
		this.shape = value.shape;
	}
}

export class MoveSegment extends Segment {
	toString() {
		return `${super.toString()} m${this.end}`;
	}
}

export class LineSegment extends Segment {
	toString() {
		const prefix = (this.previous instanceof LineSegment) ? "" : "l";
		return `${super.toString()} ${prefix}${this.end}`;
	}
}

export class HorizontalSegment extends Segment {
	constructor(length, previous) {
		super(new Point(length, 0), previous);
	}
	toString() {
		const prefix = (this.previous instanceof HorizontalSegment) ? "" : "h";
		return `${super.toString()} ${prefix}${this.end.x}`;
	}
}
export class VerticalSegment extends Segment {
	constructor(length, previous) {
		super(new Point(0, length), previous);
	}
	toString() {
		const prefix = (this.previous instanceof VerticalSegment) ? "" : "v";
		return `${super.toString()} ${prefix}${this.end.y}`;
	}
}

export class CubicSegment extends Segment {
	constructor(end, previous, endCp = null, startCp = null) {
		super(end, previous);
		this.endCp = endCp;
		this.startCp = startCp;
	}
	toString() {
		const result = [
			this.previous
		];
		if (this.previous instanceof CubicSegment) {
			if (this.startCp) {
				result.push("c");
				result.push(this.startCp);
			} else {
				result.push("s");
			}
			result.push(this.endCp, this.end);
		} else {
			result.push("c");
			if (this.startCp) {
				result.push(this.startCp);
			} else {
				result.push(this.previous);
			}
			result.push(this.endCp, this.end);
		}
		return result.join(" ");
	}
}

export class QuadraticSegment extends Segment {
	constructor(end, previous, cp = null) {
		super(end, previous);
		this.cp = cp;
	}
	toString() {
		const prefix = (this.previous instanceof QuadraticSegment) ? ((this.cp) ? "" : "t") : "q";
		return `${super.toString()} ${prefix} ${this.previous}`;
	}
}

