import { Rectangle } from "../Geometry/Rectangle.js";

export class SvgAttribute {
	name = 'attribute';
	_value = null;
	constructor(name, value) {
		this.name = name;
		this.value = value;
	}
	get value() {
		return this._value;
	}
	set value(value) {
		this._value = value;
	}
	toString(valueOnly = false) {
		if (valueOnly) {
			return `${this.value}`;
		}
		return `${this.name}="${this.value}"`;
	}
}

export class ViewBoxAttribute extends SvgAttribute {
	constructor(value) {
		super('viewBox', value);
	}
	get value() {
		return this._value;
	}
	set value(value) {
		if (!value) {
			this._value = null;
		} else if (typeof value === 'string') {
			this._value = Rectangle.fromString(value);
		} else if (Array.isArray(value)) {
			this._value = new Rectangle(...value);
		} else if (typeof value === 'object' && value !== null) {
			this._value = new Rectangle(value.x || 0, value.y || 0, value.width || 0, value.height || 0);
		} else {
			throw new Error('Invalid value for viewBox attribute');
		}
	}
	toString(valueOnly = false) {
		if (!this._value) return '';
		const valueStr = this._value.toString(' ');
		return valueOnly ? valueStr : `viewBox="${valueStr}"`;
	}
}