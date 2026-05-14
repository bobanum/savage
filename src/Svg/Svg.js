import { Rectangle } from "../Geometry/Rectangle.js";
import { ViewBoxAttribute } from "./SvgAttribute.js";
import { SvgElement } from "./SvgElement.js";

export class Svg extends SvgElement {
	name = 'svg';
	constructor(element) {
		super(element);
	}
	get viewBox() {
		return this._viewBox;
	}
	set viewBox(value) {		
		const viewBox = this._viewBox || new ViewBoxAttribute();
		viewBox.value = value;
		this._viewBox = viewBox;
	}

	toString() {
		const attrs = [...this.attributes.entries()].map(([key, value]) => `${key}="${value.toString()}"`);
		if (this.viewBox) {
			attrs.push(this.viewBox.toString());
		}
		attrs.unshift(this.name);
		const attributesStr = attrs.join(' ');
		
		return `<${attributesStr}>${this.children.map(child => child.toString()).join('')}</${this.name}>`;
	}

	static fetch(url) {
		return fetch(url)
			.then(response => response.text())
			.then(svg => {
				const parser = new DOMParser();
				const doc = parser.parseFromString(svg, 'image/svg+xml');
				
				const result = new this(doc.activeElement);
				return result;
			});
	}
}
export default Svg;