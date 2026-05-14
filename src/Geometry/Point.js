export class Point {
	constructor(x = 0, y = 0) {
		this._x = x;
		this._y = y;
		this._a = null; // Angle in radians, if needed for polar coordinates
		this._r = null; // Radius, if needed for polar coordinates
	}
	get x() {
		if (this._x === undefined) {
			this._x = this._r * Math.cos(this._a);
		}
		return this._x;
	}
	set x(value) {
		if (this._x === value) return; // No change
		this._x = value;
		this._a = this._r = null; // Invalidate polar coordinates
	}
	get y() {
		if (this._y === undefined) {
			this._y = this.r * Math.sin(this._a);
		}
		return this._y;
	}
	set y(value) {
		if (this._y === value) return; // No change
		this._y = value;
		this._a = this._r = null; // Invalidate polar coordinates
	}
	get a() {
		if (this._a === null) {
			this._a = Math.atan2(this.y, this.x);
		}
		return this._a;
	}
	set a(value) {
		if (this._a === value) return; // No change
		this._a = value;
		this._x = this._y = null; // Invalidate Cartesian coordinates
	}
	get r() {
		if (this._r === null) {
			this._r = Math.sqrt(this.x * this.x + this.y * this.y);
		}
		return this._r;
	}
	set r(value) {
		if (this._r === value) return; // No change
		this._r = value;
		this._x = this._y = null; // Invalidate Cartesian coordinates
	}
	moveTo(x, y) {
		this.x = x;
		this.y = y;
	}
	translate(dx, dy) {
		this.x += dx;
		this.y += dy;
	}
	rotate(angle) {
		this.a += angle;
	}
	scale(factor) {
		this.r *= factor;
	}
	toString(sep = ",") {
		return `${this.x.toFixed(5)}${sep}${this.y.toFixed(5)}`;
	}
	clone() {
		return new Point(this.x, this.y);
	}
	toObject() {
		return { x: this.x, y: this.y };
	}
	add(other) {
		if (typeof other === "number") {
			other = {x: other, y: other};
		}
		this.x += other.x;
		this.y += other.y;
		return this;
	}
	negate() {
		this.x = -this.x;
		this.y = -this.y;
		return this;
	}
	dot(other) {
		return this.x * other.x + this.y * other.y;
	}
	subtract(other) {
		if (typeof other === "number") {
			other = {x: other, y: other};
		}
		this.x -= other.x;
		this.y -= other.y;
		return this;
	}
	multiply(factor) {
		this.x *= factor.x ? factor.x : factor;
		this.y *= factor.y ? factor.y : factor;
		return this;
	}
	divide(factor) {
		if (factor === 0) {
			throw new Error("Division by zero");
		}
		this.x /= factor.x ? factor.x : factor;
		this.y /= factor.y ? factor.y : factor;
		return this;
	}
	isEqualTo(p) {
		return this.x === p.x && this.y === p.y;
	}
	lowerEqual(epsilon = 1e-6) {
		return this.x <= epsilon && this.y <= epsilon;
	}
    isCloseTo(p, epsilon = 1e-6) {
        return Point.difference(this, p).abs().lowerEqual(epsilon);
    }
	abs() {
		this.x = Math.abs(this.x);
		this.y = Math.abs(this.y);
		return this;
	}
	transpose() {
		[this.x, this.y] = [this.y, this.x];
		return this;
	}
	toSvgCenter() {
		return `cx="${this.x.toFixed(5)}" cy="${this.y.toFixed(5)}"`;
	}
	fill(...args) {
		const [x = 0, y = 0] = args;
		this.x = x;
		this.y = y;
		return this;
	}
	static sum(...points) {
		const result = new this();
		points.forEach(p => result.add(p));
		return result;
	}
	static difference(p1, ...p) {
		const result = p1.clone();
		p.forEach(p2 => result.subtract(p2));
		return result;
	}
	static product(p, factor) {
		return p.clone().multiply(factor);
	}
	static quotient(p, factor) {
		if (factor === 0) {
			throw new Error("Division by zero");
		}
		return p.clone().divide(factor);
	}
	static determinant(p1,p2) {
		return p1.determinant(p2);
	} 
	static areClose(p1, p2, epsilon = 1e-6) {
		return this.difference(p1, p2).abs().lowerEqual(epsilon);
	}
    static lerp(p1, p2, t) {
        return this.product(p1, 1 - t).add(this.product(p2, t));
    }
	static unlerp(p1, p2, t) {
		return Point.difference(p1, Point.product(p2, 1 - t)).divide(t);
	}
	static min(...points) {
		const result = new Point(
			Math.min(...points.map(p => p.x)),
			Math.min(...points.map(p => p.y))
		);
		return result;
	}
	static max(...points) {
		const result = new Point(
			Math.max(...points.map(p => p.x)),
			Math.max(...points.map(p => p.y))
		);
		return result;
	}
}
