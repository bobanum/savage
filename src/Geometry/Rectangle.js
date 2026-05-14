import { Point } from "./Point.js";

export class Rectangle extends Point {
	constructor(x, y, w, h) {
		super(x, y);
		this.size = new Point(w, h);
	}
	get w() {
		return this.size.x;
	}
	set w(value) {
		this.size.x = value;
	}
	get h() {
		return this.size.y;
	}
	set h(value) {
		this.size.y = value;
	}
	get top() {
		return this.y;
	}
	set top(value) {
		this.h += this.y - value;
		this.y = value;
	}
	get right() {
		return this.x + this.w;
	}
	set right(value) {
		this.w = value - this.x;
	}
	get bottom() {
		return this.y + this.h;
	}
	set bottom(value) {
		this.h = value - this.y;
	}
	get left() {
		return this.x;
	}
	set left(value) {
		this.w += this.x - value;
		this.x = value;
	}
	get center() {
		return new Point(this.x + this.w / 2, this.y + this.h / 2);
	}
	get hypotenuse() {
		return Math.hypot(this.w, this.h);
	}
	static fromString(value) {
		return new Rectangle(...value.split(/\s+|\s*,\s*/).map(Number));
	}
	fill(...args) {
		const [x = 0, y = 0, w = 0, h = 0] = args;
		this.x = x;
		this.y = y;
		this.w = w;
		this.h = h;
		return this;
	}
	toString(separator = ' ') {
		return this.toArray().join(separator);
	}
	toArray() {
		return [this.x, this.y, this.w, this.h];
	}
}