export class SvgElement {
	static ready = false;
	constructor(element = null) {
		this.attributes = new AttributeMap(this);
		this.children = [];
		this.element = element;
	}
	get element() {
		return this._element;
	}
	set element(element) {
		this._element = element;
		this.attributes.clear();
		this.children = [];
		if (!element) return;
		for (const attr of element.attributes) {
			this.attributes.set(attr.name, attr.value);
		}
		this.element.childNodes.forEach(child => {
			if (child.nodeType === Node.ELEMENT_NODE) {
				this.children.push(SvgElement.fromSvg(child));
			}
		});
	}
	from(element) {
		this.element = element;
	}
	static className(tag) {
		tag = tag.tagName || tag;
		return tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase();
	}
	static guessClass(element) {
		const className = this.className(element);
		return SvgElement[className];
	}
	static from(element) {
		const result = new this(element);
		return result;
	}
	static fromSvg(element) {
		const Class = this.guessClass(element);
		return Class.from(element);
	}
	static init() {
		if (this.ready) return Promise.resolve();
		const imports = ["Svg", "G", "Path", "Rect", "Circle"].map(className => import(`../Svg/${className}.js`));
		return Promise.all(imports).then(modules => {
			modules.forEach(module => {
				SvgElement[module.default.name] = module.default;
			});
			return this.ready = true;
		}).catch(error => {
			console.error("Failed to initialize SvgElement:", error);
		});
	}
}
SvgElement.init();

class AttributeMap extends Map {
	constructor(owner, ...args) {
		super(...args);
		this.owner = owner;
	}
	get(name) {
		if (this.owner.__lookupGetter__(name) !== undefined) {
			return this.owner[name];
		}
		return super.get(name);
	}
	set(name, value) {
		if (this.owner.__lookupSetter__(name) !== undefined) {
			this.owner[name] = value;
			return this;
		}
		return super.set(name, value);
	}
	toAttributeArray() {
		return [...this.entries()].map(([key, value]) => `${key}="${value.toString()}"`);
	}
	toString() {
		return this.toAttributeArray().join(' ');
	}
}
export default SvgElement;
