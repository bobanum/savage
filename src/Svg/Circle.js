import { Point } from "../Geometry/Point.js";
import { SvgElement } from "./SvgElement.js";

export class Circle extends SvgElement {
	constructor(...args) {
		super(...args);
	}
	get center() {
		this._center = this._center || new Point();
		return this._center;
	}
	get cx() {
		return this.center.x;
	}
	set cx(value) {
		this.center.x = value;
	}
	get cy() {
		return this.center.y;
	}
	set cy(value) {
		this.center.y = value;
	}
	get r() {
		return this._r;
	}
	set r(value) {
		this._r = Number(value);
	}
	toString() {
		const result = [
			"circle",
			`cx="${this.cx}"`,
			`cy="${this.cy}"`,
			`r="${this.r}"`,
			...this.attributes.toAttributeArray(),
		];
		if (this.children.length === 0) {
			return `<${result.join(' ')}/>`;
		} else {
			const childrenStr = this.children.join(' ');
			return `<${result.join(' ')}>${childrenStr}</circle>`;
		}
	}
}
export default Circle;