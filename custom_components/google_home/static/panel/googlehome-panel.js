// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, ee = h.trustedTypes, te = ee ? ee.emptyScript : "", ne = h.reactiveElementPolyfillSupport, g = (e, t) => e, re = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? te : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, ie = (e, t) => !l(e, t), ae = {
	attribute: !0,
	type: String,
	converter: re,
	reflect: !1,
	useDefault: !1,
	hasChanged: ie
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var _ = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ae) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? ae;
	}
	static _$Ei() {
		if (this.hasOwnProperty(g("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(g("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(g("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? re : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? re : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ie)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
_.elementStyles = [], _.shadowRootOptions = { mode: "open" }, _[g("elementProperties")] = /* @__PURE__ */ new Map(), _[g("finalized")] = /* @__PURE__ */ new Map(), ne?.({ ReactiveElement: _ }), (h.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var oe = globalThis, se = (e) => e, ce = oe.trustedTypes, le = ce ? ce.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ue = "$lit$", v = `lit$${Math.random().toFixed(9).slice(2)}$`, de = "?" + v, fe = `<${de}>`, y = document, b = () => y.createComment(""), x = (e) => e === null || typeof e != "object" && typeof e != "function", pe = Array.isArray, me = (e) => pe(e) || typeof e?.[Symbol.iterator] == "function", he = "[ 	\n\f\r]", S = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ge = /-->/g, _e = />/g, C = RegExp(`>|${he}(?:([^\\s"'>=/]+)(${he}*=${he}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ve = /'/g, ye = /"/g, be = /^(?:script|style|textarea|title)$/i, xe = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), w = xe(1), Se = xe(2), T = Symbol.for("lit-noChange"), E = Symbol.for("lit-nothing"), Ce = /* @__PURE__ */ new WeakMap(), D = y.createTreeWalker(y, 129);
function we(e, t) {
	if (!pe(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return le === void 0 ? t : le.createHTML(t);
}
var Te = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = S;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === S ? c[1] === "!--" ? o = ge : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = C) : (be.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = C) : o = _e : o === C ? c[0] === ">" ? (o = i ?? S, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? C : c[3] === "\"" ? ye : ve) : o === ye || o === ve ? o = C : o === ge || o === _e ? o = S : (o = C, i = void 0);
		let d = o === C && e[t + 1].startsWith("/>") ? " " : "";
		a += o === S ? n + fe : l >= 0 ? (r.push(s), n.slice(0, l) + ue + n.slice(l) + v + d) : n + v + (l === -2 ? t : d);
	}
	return [we(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Ee = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Te(t, n);
		if (this.el = e.createElement(l, r), D.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = D.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(ue)) {
					let t = u[o++], n = i.getAttribute(e).split(v), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ae : r[1] === "?" ? je : r[1] === "@" ? Me : ke
					}), i.removeAttribute(e);
				} else e.startsWith(v) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (be.test(i.tagName)) {
					let e = i.textContent.split(v), t = e.length - 1;
					if (t > 0) {
						i.textContent = ce ? ce.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], b()), D.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], b());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === de) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(v, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += v.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = y.createElement("template");
		return n.innerHTML = e, n;
	}
};
function O(e, t, n = e, r) {
	if (t === T) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = x(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = O(e, i._$AS(e, t.values), i, r)), t;
}
var De = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? y).importNode(t, !0);
		D.currentNode = r;
		let i = D.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Oe(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ne(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = D.nextNode(), a++);
		}
		return D.currentNode = y, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Oe = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = E, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = O(this, e, t), x(e) ? e === E || e == null || e === "" ? (this._$AH !== E && this._$AR(), this._$AH = E) : e !== this._$AH && e !== T && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? me(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== E && x(this._$AH) ? this._$AA.nextSibling.data = e : this.T(y.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Ee.createElement(we(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new De(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Ce.get(e.strings);
		return t === void 0 && Ce.set(e.strings, t = new Ee(e)), t;
	}
	k(t) {
		pe(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(b()), this.O(b()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = se(e).nextSibling;
			se(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, ke = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = E, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = E;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = O(this, e, t, 0), a = !x(e) || e !== this._$AH && e !== T, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = O(this, r[n + o], t, o), s === T && (s = this._$AH[o]), a ||= !x(s) || s !== this._$AH[o], s === E ? e = E : e !== E && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === E ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ae = class extends ke {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === E ? void 0 : e;
	}
}, je = class extends ke {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== E);
	}
}, Me = class extends ke {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = O(this, e, t, 0) ?? E) === T) return;
		let n = this._$AH, r = e === E && n !== E || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== E && (n === E || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ne = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		O(this, e);
	}
};
(0, oe.litHtmlPolyfillSupport)?.(Ee, Oe), (oe.litHtmlVersions ??= []).push("3.3.3");
var Pe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Oe(t.insertBefore(b(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Fe = globalThis, k = class extends _ {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Pe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return T;
	}
};
k._$litElement$ = !0, k.finalized = !0, Fe.litElementHydrateSupport?.({ LitElement: k }), (0, Fe.litElementPolyfillSupport)?.({ LitElement: k }), (Fe.litElementVersions ??= []).push("4.2.2");
// node_modules/@lit/reactive-element/decorators/custom-element.js
var Ie = (e) => (t, n) => {
	n === void 0 ? customElements.define(e, t) : n.addInitializer(() => {
		customElements.define(e, t);
	});
}, Le = {
	attribute: !0,
	type: String,
	converter: re,
	reflect: !1,
	hasChanged: ie
}, Re = (e = Le, t, n) => {
	let { kind: r, metadata: i } = n, a = globalThis.litPropertyMetadata.get(i);
	if (a === void 0 && globalThis.litPropertyMetadata.set(i, a = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(n.name, e), r === "accessor") {
		let { name: r } = n;
		return {
			set(n) {
				let i = t.get.call(this);
				t.set.call(this, n), this.requestUpdate(r, i, e, !0, n);
			},
			init(t) {
				return t !== void 0 && this.C(r, void 0, e, t), t;
			}
		};
	}
	if (r === "setter") {
		let { name: r } = n;
		return function(n) {
			let i = this[r];
			t.call(this, n), this.requestUpdate(r, i, e, !0, n);
		};
	}
	throw Error("Unsupported decorator location: " + r);
};
function ze(e) {
	return (t, n) => typeof n == "object" ? Re(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// node_modules/@lit/reactive-element/decorators/state.js
function A(e) {
	return ze({
		...e,
		state: !0,
		attribute: !1
	});
}
// \0virtual:ha-repo-meta
var j = {
	name: "Google Home",
	domain: "google_home",
	version: "1.3.1-dev0",
	githubRepo: "FaserF/ha-googlehome",
	documentation: "https://github.com/FaserF/ha-googlehome",
	issueTracker: "https://github.com/FaserF/ha-googlehome/issues",
	codeowners: ["@FaserF"],
	license: "MIT",
	credits: [],
	readmeSections: [
		{
			id: "overview",
			title: "Overview",
			html: "<p><a href=\"https://github.com/FaserF/ha-googlehome/actions/workflows/ci.yml/badge.svg\" target=\"_blank\" rel=\"noopener noreferrer\">![CI</a>](https://github.com/FaserF/ha-googlehome/actions/workflows/ci.yml)</p>\n<p><a href=\"https://img.shields.io/github/downloads/FaserF/ha-googlehome/latest/google_home.zip?label=Downloads%20(Current%20release\" target=\"_blank\" rel=\"noopener noreferrer\">![Downloads (Current release)</a>&amp;style=flat-square)](https://github.com/FaserF/ha-googlehome/releases)</p>\n<p><a href=\"https://img.shields.io/github/v/release/FaserF/ha-googlehome?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![GitHub Release</a>](https://github.com/FaserF/ha-googlehome/releases)</p>\n<p><a href=\"https://img.shields.io/github/license/FaserF/ha-googlehome.svg?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![License</a>](LICENSE)</p>\n<p><a href=\"https://img.shields.io/badge/HA-Marketplace-blue.svg?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![Home Assistant Marketplace (fka HACS)</a>](https://my.home-assistant.io/redirect/marketplace_repository/?repository=FaserF/ha-googlehome&amp;category=integration)</p>\n<p><a href=\"https://my.home-assistant.io/badges/config_flow_start.svg\" target=\"_blank\" rel=\"noopener noreferrer\">![Add to Home Assistant</a>](https://my.home-assistant.io/redirect/config_flow_start/?domain=google_home)</p>\n<p><a href=\"https://img.shields.io/badge/docs-Material--MkDocs-blue.svg?style=flat-square\" target=\"_blank\" rel=\"noopener noreferrer\">![Documentation</a>](https://faserf.github.io/ha-googlehome/)</p>"
		},
		{
			id: "quick-links",
			title: "🧭 Quick Links",
			html: "<p>| | | | |</p>\n<p>| :--- | :--- | :--- | :--- |</p>\n<p>| <a href=\"https://faserf.github.io/ha-googlehome/\" target=\"_blank\" rel=\"noopener noreferrer\">📖 Docs</a> | [✨ Features](#-features) | [📦 Installation](#-installation) | <a href=\"https://github.com/FaserF/ha-googlehome/issues\" target=\"_blank\" rel=\"noopener noreferrer\">🐛 Issues</a> |</p>\n<p>| [🛡️ Security](SECURITY.md) | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |</p>\n<p>A modern, fast, and feature-complete Home Assistant integration offering <strong>Hybrid Local &amp; Google Cloud HomeGraph control</strong> for all Google Home &amp; Nest speakers, smart home devices, household routines, and multi-home structures.</p>\n<p>---</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;&lt;h2&gt;🔄 Operation Modes Comparison&lt;/h2&gt;&lt;/summary&gt;</p>\n<p>Choose the best mode during setup or change it anytime in the Options Flow:</p>\n<p>| Feature / Device Type | 🏠 <strong>Local Only</strong> (<code>local</code>) | ☁️ <strong>Cloud Only</strong> (<code>cloud</code>) | ⚡ <strong>Hybrid (Recommended)</strong> (<code>hybrid</code>) |</p>\n<p>|---|:---:|:---:|:---:|</p>\n<p>| <strong>Internet Dependency</strong> | ❌ None (local network) | 🌐 Internet required | 🌐 Internet for cloud sync, local fallback |</p>\n<p>| <strong>Speaker Alarms &amp; Timers</strong> | ✅ Yes (zero latency) | ❌ No | ✅ Yes (zero latency via local API) |</p>\n<p>| <strong>Next Alarm / Timer Timestamps</strong> | ✅ Yes | ❌ No | ✅ Yes |</p>\n<p>| <strong>Speaker Volume &amp; Alarm Volume</strong> | ✅ Yes (Local &amp; Restored) | ❌ No | ✅ Yes (Local &amp; Restored) |</p>\n<p>| <strong>Do Not Disturb &amp; Night Mode</strong> | ✅ Yes | ❌ No | ✅ Yes |</p>\n<p>| <strong>Firmware Update Entity (<code>update</code>)</strong> | ✅ Yes (Local Version &amp; Status) | ❌ No | ✅ Yes (Local Version &amp; Status) |</p>\n<p>| <strong>Smart Clock Nightlight (<code>light</code> &amp; Brightness)</strong> | ❌ No | 🗣️ Via <a href=\"https://www.home-assistant.io/integrations/google_assistant_sdk/\" target=\"_blank\" rel=\"noopener noreferrer\">Assistant SDK</a> | 🗣️ Via <a href=\"https://www.home-assistant.io/integrations/google_assistant_sdk/\" target=\"_blank\" rel=\"noopener noreferrer\">Assistant SDK</a> |</p>\n<p>| <strong>Reboot Speaker &amp; Diagnostics</strong> | ✅ Yes (IP, Wi-Fi RSSI, Bluetooth) | ❌ No | ✅ Yes |</p>\n<p>| <strong>Cloud Device Live Telemetry &amp; Status Sensors</strong> | ❌ No | ✅ Yes (State, Brightness, Fan Speed %, Covers, etc.) | ✅ Yes |</p>\n<p>| <strong>Cloud Device Control (Lights, Switches, Fans, etc.)</strong> | ❌ No | 🗣️ Via <a href=\"https://www.home-assistant.io/integrations/google_assistant_sdk/\" target=\"_blank\" rel=\"noopener noreferrer\">Assistant SDK</a> | 🗣️ Via <a href=\"https://www.home-assistant.io/integrations/google_assistant_sdk/\" target=\"_blank\" rel=\"noopener noreferrer\">Assistant SDK</a> |</p>\n<p>| <strong>Google Routines &amp; Scenes (<code>scene</code>)</strong> | ❌ No | ✅ Yes (Trigger any routine/scene) | ✅ Yes |</p>\n<p>| <strong>Household Presence &amp; Attendance Tracker</strong> | ⚠️ Partly (Bluetooth Tracking only) | ✅ Yes | ✅ Yes |</p>\n<p>| <strong>Multi-Home Structure Filtering</strong> | ⚠️ Partly | ✅ Yes | ✅ Yes |</p>\n<p>&lt;/details&gt;</p>\n<p>---</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;&lt;h2&gt;✨ Features&lt;/h2&gt;&lt;/summary&gt;</p>\n<ul>\n<li><strong>👥 Multi-Account Support</strong>:</li>\n</ul>\n<p>  - Add <strong>multiple distinct Google Accounts</strong> simultaneously to your Home Assistant instance.</p>\n<p>  - Automatic deduplication prevents accidental duplicate setups of the same account.</p>\n<ul>\n<li><strong>🏡 Dynamic Multi-Home (Structure) Discovery &amp; Filtering</strong>:</li>\n</ul>\n<p>  - Automatically discovers all homes (structures) linked to your Google Account (e.g. *Main Home*, *Parents' House*, *Holiday Home*).</p>\n<p>  - Dynamically displays human-readable home names while internally binding to stable UUIDs (renaming a home in the Google Home app will never break your Home Assistant setup).</p>\n<p>  - Multi-select filter allows you to synchronize only specific homes into Home Assistant.</p>\n<ul>\n<li><strong>🌐 Full Google Home Ecosystem Support (Local &amp; Cloud HomeGraph)</strong>:</li>\n</ul>\n<p>  - <strong>Google Home &amp; Nest Speakers</strong>: Live Media &amp; Speech Volume Slider (0-100% with live local sync), Alarm Volume Slider, Timers, Alarms, Next Alarm/Timer timestamps, Do Not Disturb, Night Mode, Reboot, Wi-Fi RSSI, Bluetooth MAC diagnostics, call pickup status, and <strong>Firmware Update (<code>update</code>)</strong>:</p>\n<p>    - Speaker volume uses live Google Cast entity telemetry when available, then local device readings, with restored values used only as a historical fallback. If HTTP does not report media volume, the integration reads receiver status directly over local Cast TCP port 8009. This needs no enabled Google Cast integration or media player entity and refreshes at the configured local speaker polling interval. The direct reader sends no playback or volume commands. Cloud volume and alarm volume are never used as speaker-volume fallbacks. The slider exposes <code>volume_source</code> (<code>cast_direct</code> for the direct reader), <code>cast_volume</code>, <code>local_volume</code>, <code>restored_volume</code>, and <code>direct_cast_status</code> for diagnostics. An enabled HA Cast entity provides immediate volume updates through its state events.</p>\n<p>    - Missing local IP addresses are retried through mDNS during polling and before local commands such as Do Not Disturb. Recovery matches Google discovery IDs or Cast UUIDs and needs no enabled HA Cast entity. Home Assistant must be able to receive the speaker's mDNS announcements.</p>\n<p>    - Displays installed Cast / System firmware version, active OTA download progress/state, and direct links to the official <a href=\"https://support.google.com/googlehome/answer/7365257?hl=en\" target=\"_blank\" rel=\"noopener noreferrer\">Google Home Release Notes</a>.</p>\n<p>    - Nest displays use their <strong>System firmware version</strong> for update checks; speakers use their <strong>Cast firmware version</strong>. Both values, when available, are exposed as update entity attributes. If a display only reports its Cast component, it is not compared against the system firmware catalog, preventing false update alerts.</p>\n<p>    - <strong>Automated Firmware Tracking</strong>: A nightly GitHub Action scrapes Google's official release page into <code>firmware_versions.json</code> in this repository. The integration queries this remote catalog every 24 hours to accurately determine available firmware updates and release notes per model.</p>\n<p>    - <strong>Update Installation Limitation</strong>: Google Home and Nest devices do not provide an open public API to force an OTA flash. Clicking <strong>&quot;Install&quot;</strong> initiates a device reboot, which triggers Google's automated OTA check and download process upon boot. If Google has not yet rolled out the staged update to your device's specific unit or serial number, the update will simply reappear on the next coordinator poll. This is expected Google Home behavior rather than an integration bug.</p>\n<p>  - <strong>Smart Clocks &amp; Nightlights</strong>: Specialized Lenovo Smart Clock and smart clock nightlight support (<code>light.wohnzimmer_uhr</code> with On/Off &amp; Brightness), display brightness diagnostics, and alarm synchronization.</p>\n<p>  - <strong>Lights &amp; Dimmers</strong>: On/Off, Brightness, Color temperature, and RGB color control (<code>light</code>).</p>\n<p>  - <strong>Fans &amp; Air Purifiers</strong>: Power, oscillation, and percentage speed controls (<code>fan</code>).</p>\n<p>  - <strong>Media Players &amp; Smart TVs</strong>: Real-time state tracking, volume control, mute, play/pause, input selection, app listing, and transport control (<code>media_player</code>).</p>\n<p>  - <strong>Switches &amp; Smart Plugs</strong>: Control power and inspect real-time state (<code>switch</code>).</p>\n<p>  - <strong>Robot Vacuum Cleaners</strong>: Start, stop, dock, zone cleaning metadata, and status tracking for connected vacuums (<code>vacuum</code>).</p>\n<p>  - <strong>Thermostats &amp; Climate</strong>: Nest Thermostats and AC units with temperature setpoints, humidity, and HVAC modes (<code>climate</code>).</p>\n<p>  - <strong>Smart Locks</strong>: Lock/unlock Google Home and Nest x Yale locks (<code>lock</code>).</p>\n<p>  - <strong>Covers, Blinds &amp; Garage Doors</strong>: Open, close, and set position (0-100%) (<code>cover</code>).</p>\n<p>  - <strong>Cameras &amp; Video Doorbells</strong>: Live streams for Nest Cam, Nest Doorbell, and partner cameras (<code>camera</code>).</p>\n<p>  - <strong>Automations, Routines &amp; Partner Scenes (<code>scene</code>)</strong>:</p>\n<p>    - Trigger and activate Google Home household routines (such as *Home* / *Away*) and cloud scenes imported from partner bridges (Philips Hue, Tuya, WiZ, Smart Life etc.) directly from Home Assistant.</p>\n<p>    - Synchronizes all available scenes per selected home structure.</p>\n<p>    - Personal Google Assistant voice routines or trigger scripts without an executable cloud scene endpoint can be dispatched anytime via the <a href=\"https://www.home-assistant.io/integrations/google_assistant_sdk/\" target=\"_blank\" rel=\"noopener noreferrer\">Google Assistant SDK</a> (<code>google_assistant_sdk.send_text_command</code>).</p>\n<p>  - <strong>Security Systems</strong>: Arm home, arm away, disarm Nest Secure and security alarms (<code>alarm_control_panel</code>).</p>\n<p>  - <strong>Sensors &amp; Doorbells</strong>: Motion, occupancy, contact, presence, sound, and doorbell press binary sensors (<code>binary_sensor</code>).</p>\n<p>  - <strong>Household Presence &amp; Attendance Tracker</strong>: Real-time Home &amp; Away tracking (<code>device_tracker</code>) leveraging live Google HomeGraph <code>AreaPresenceStateTrait</code> and <code>AreaAttendanceStateTrait</code> (tracking whether *all household members* or individual members are present).</p>\n<p>  - <strong>Nest Aware Sound &amp; Smoke/CO Alarm Sensing</strong>: Acoustic smoke alarm, carbon monoxide, and glass break detection binary sensors for Nest speakers (<code>binary_sensor.xxx_rauch_co_alarmton</code>, disabled by default).</p>\n<p>  - <strong>Nest Aware Familiar Face Library</strong>: Sensor exposing recognized familiar face names and counts per household (<code>sensor.xxx_bekannte_gesichter</code>, disabled by default).</p>\n<p>  - <strong>Gemini Activity Briefs</strong>: Daily AI-generated activity summaries from Google Home Gemini AI (<code>sensor.xxx_home_briefs</code>, disabled by default).</p>\n<ul>\n<li><strong>🔄 Intelligent Home Assistant Loop Prevention &amp; Dynamic Cleanup</strong>:</li>\n</ul>\n<p>  - Automatically identifies devices that originated from Home Assistant (e.g., via Nabu Casa / Cloud Sync).</p>\n<p>  - Configurable toggle: <strong>&quot;Ignore devices synced from Home Assistant&quot;</strong> (default: <code>True</code>) to prevent duplicate entities and infinite automation loops.</p>\n<p>  - <strong>Dynamic Entity &amp; Device Registry Purge</strong>: When deselecting a home or switching third-party representation modes, stale or orphaned entities and devices are automatically and cleanly removed from Home Assistant's entity registry without leaving ghost entities.</p>\n<ul>\n<li><strong>🏛️ Google Home Cloud Architecture, Capabilities &amp; Third-Party Control</strong>:</li>\n</ul>\n<p>  - <strong>Universal Capability &amp; Attribute Extraction</strong>: The integration dynamically inspects all Google HomeGraph key-value pairs (<code>message20</code> and <code>message30</code>), uncovering hidden capabilities across all your devices:</p>\n<p>    - *Smart TVs*: Available streaming apps (<code>availableApplications</code>), HDMI inputs (<code>availableInputs</code>), supported media types, and toggle states.</p>\n<p>    - *Robot Vacuums*: Configured cleaning zones (<code>availableZones</code>) and pause capabilities (<code>pausable</code>).</p>\n<p>  - <strong>HomeGraph Discovery &amp; Third-Party Architecture (3 Modes in Options Flow)</strong>:</p>\n<p>    - <strong><code>readonly_sensors</code> (Default &amp; Recommended)</strong>: Cloud devices and specialized speaker/clock traits are represented as clean, descriptive status sensors (<code>sensor.xxx_status</code>) with real-world dynamic states (e.g. <code>on (75%)</code>, <code>cleaning</code>, <code>docked</code>). No duplicate control entities are created.</p>\n<p>    - <strong><code>control_entities</code></strong>: Exposes controllable entities (<code>light</code>, <code>fan</code>, <code>switch</code>, <code>cover</code>, <code>vacuum</code>, <code>climate</code>) reflecting live telemetry via Google HomeGraph without dispatching outbound voice commands.</p>\n<p>    - <strong><code>assistant_sdk_control</code></strong>: Dynamically available if the official <a href=\"https://www.home-assistant.io/integrations/google_assistant_sdk/\" target=\"_blank\" rel=\"noopener noreferrer\">Google Assistant SDK</a> integration is installed. Universal text commands are automatically dispatched (e.g. <code>&quot;Turn on night light on Wohnzimmer Uhr&quot;</code>, <code>&quot;Set fan speed on Bedroom Fan to 50%&quot;</code>, <code>&quot;Turn off Living Room Light&quot;</code>) while maintaining real-time telemetry from Google HomeGraph!</p>\n<ul>\n<li><strong>⚡ Direct Local Speaker Communication</strong>:</li>\n</ul>\n<p>  - <strong>Device identity repair</strong>: Zero, broadcast, and malformed MAC addresses are excluded from device matching. On startup, the integration removes old placeholder MAC connections and repairs unambiguous merges reported in <a href=\"https://github.com/FaserF/ha-googlehome/issues/8\" target=\"_blank\" rel=\"noopener noreferrer\">issue #8</a>, including disabled entities. It saves the affected identities and entity assignments in <code>.storage/google_home_device_registry_repair.&lt;config_entry_id&gt;</code> before making changes. Entity IDs and entity settings are preserved. Review areas and automations using device IDs after a split; the original device ID is retained for one device. Incomplete discovery or shared ownership defers the split until a later reload instead of guessing.</p>\n<p>  - Direct local HTTPS/REST polling and control for speakers within your local network (no cloud delay for alarms/timers).</p>\n<p>  - Automatic token management and background recovery when local authorization tokens expire.</p>\n<p>  - Zeroconf local IP resolution with intelligent caching &amp; dynamic discovery.</p>\n<p>  - Concurrently polled endpoints to minimize latency and eliminate timeout freezes.</p>\n<ul>\n<li><strong>Native User-Friendly Configuration</strong>:</li>\n</ul>\n<p>  - Clear multi-step Config Flow:</p>\n<p>    - <strong>Token Authentication (Recommended)</strong>: 100% reliable 30-second setup using a browser token from Google setup page, automatically exchanged for a permanent Master Token.</p>\n<p>    - <strong>Embedded Google Auth Hub (Web Panel)</strong>: Built-in 1-click Google Device Tracker (<code>GoogleFindMy-HA</code>) setup &amp; auto-reload, Master Token verification, ADM token minting, and shared Google Cloud OAuth2 <code>application_credentials</code> distribution.</p>\n<ul>\n<li><strong>Alarm &amp; Timer Management</strong>:</li>\n</ul>\n<p>  - <strong>Next Alarm Sensor</strong>: Native timestamp sensor (<code>datetime | None</code>) with full alarm list, repeat days, and status in state attributes.</p>\n<p>  - <strong>Next Timer Sensor</strong>: Native timestamp sensor with duration, remaining time, and state details.</p>\n<p>  - <strong>Set Timer (<code>number</code>) &amp; Set Alarm (<code>time</code>) Entities</strong>: When *Hybrid mode* is configured with *Google Assistant SDK execution*, dedicated <code>number</code> (duration in minutes) and <code>time</code> (alarm clock time) entities are exposed per local speaker to schedule timers and alarms directly at the targeted device via voice command forwarding. Automatically cleaned up when SDK mode is disabled.</p>\n<p>  - <strong>Delete Buttons</strong>: Convenient <strong>Delete All Alarms</strong> and <strong>Delete All Timers</strong> buttons (<code>button.xxx_alle_wecker_loschen</code> &amp; <code>button.xxx_alle_timer_loschen</code>, disabled by default) to purge all active alarms and timers with one click.</p>\n<p>  - <strong>Native Bus Events</strong>: Automatically fires <code>google_home_timer_finished</code> and <code>google_home_alarm_triggered</code> on the Home Assistant event bus for easy automations.</p>\n<p>  - Dedicated entity services to delete alarms, delete timers, broadcast local announcements, and set alarm volume via automations or dashboard buttons.</p>\n<ul>\n<li><strong>Diagnostics &amp; Network Info</strong>:</li>\n</ul>\n<p>  - <strong>Device IP Sensor</strong>: Diagnostic sensor exposing speaker IP, hardware model, availability, and tokens.</p>\n<p>  - <strong>Wi-Fi Network Sensor</strong>: Shows connected Wi-Fi SSID with signal strength (RSSI in dBm) and IP in attributes.</p>\n<p>  - <strong>Bluetooth Sensor</strong>: Diagnostic sensor exposing the speaker local Bluetooth MAC address.</p>\n<p>  - Full English, German, and Greek (<code>de</code>, <code>en</code>, <code>el</code>) native translations.</p>\n<p>&lt;/details&gt;</p>\n<p>---</p>\n<h4>Via Home Assistant Marketplace (fka HACS) (Recommended)</h4>\n<p>1. Click the &quot;Add Repository&quot; button above, or open <strong>Marketplace</strong> (or <strong>Home Assistant Marketplace (fka HACS)</strong> in older versions) in Home Assistant.</p>\n<p>2. Click on the 3 dots in the top right corner and select <strong>Custom repositories</strong>.</p>\n<p>3. Add the repository URL: <code>https://github.com/FaserF/ha-googlehome</code> with category <strong>Integration</strong>.</p>\n<p>4. Search for <strong>Google Home</strong>, click <strong>Download</strong>, and restart Home Assistant.</p>\n<h4>Manual Installation</h4>\n<p>1. Download <code>google_home.zip</code> from the <a href=\"https://github.com/FaserF/ha-googlehome/releases\" target=\"_blank\" rel=\"noopener noreferrer\">Latest Release</a>.</p>\n<p>2. Unpack and copy the <code>custom_components/google_home</code> folder to your Home Assistant <code>custom_components</code> directory.</p>\n<p>3. Restart Home Assistant.</p>\n<p>---</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;&lt;strong&gt;🔄 Migration from &lt;a href=&quot;https://github.com/leikoilja/ha-google-home&quot;&gt;leikoilja/ha-google-home&lt;/a&gt;&lt;/strong&gt;&lt;/summary&gt;</p>\n<p>Already running the original community integration by <a href=\"https://github.com/leikoilja\" target=\"_blank\" rel=\"noopener noreferrer\">@leikoilja</a>? <strong>Migration is fully automatic — no manual steps required.</strong></p>\n<h4>How it works</h4>\n<p>Both integrations use the same <code>google_home</code> domain. When you replace the files and restart Home Assistant, the new integration detects your existing config entry by its legacy schema (VERSION 1, no <code>auth_method</code> key) and automatically migrates it:</p>\n<p>| What is migrated | Notes |</p>\n<p>|---|---|</p>\n<p>| <strong>Google Account Email</strong> (<code>username</code>) | Carried over 1:1 |</p>\n<p>| <strong>Master Token</strong> (<code>aas_et/...</code>) | Carried over 1:1 |</p>\n<p>| <strong>Password</strong> | Carried over if no master token was present |</p>\n<p>| <strong>Android ID</strong> | Carried over 1:1 |</p>\n<p>| <strong>Polling interval</strong> (<code>update_interval</code>) | Mapped to <code>local_update_interval</code>; enforced min 60s |</p>\n<p>| <strong>Operation mode</strong> | Defaulted to <strong>Local Only</strong> (safe, identical to original behavior) |</p>\n<p>| <strong>Entity IDs &amp; device registry</strong> | All existing entities keep their IDs — no automations break |</p>\n<h4>Migration steps</h4>\n<p>1. <strong>Remove</strong> the old integration files (or let Marketplace/HACS replace them):</p>\n<p>   - Via <strong>Marketplace / Home Assistant Marketplace (fka HACS)</strong>: Add <code>https://github.com/FaserF/ha-googlehome</code> as a Custom Repository → Download → overwrite.</p>\n<p>   - Manually: copy the new <code>custom_components/google_home/</code> folder, replacing the old one.</p>\n<p>2. <strong>Restart</strong> Home Assistant.</p>\n<p>3. ✅ Done — the migration runs silently on startup. Check <strong>Settings → System → Logs</strong> for a <code>&quot;Successfully auto-migrated leikoilja entry&quot;</code> confirmation line.</p>\n<p>&gt; <strong>Tip:</strong> After migration the integration starts in <strong>Local Only</strong> mode (identical to leikoilja). To unlock cloud device support (lights, fans, thermostats, cameras, locks, vacuums, routines, etc.), go to <strong>Settings → Devices &amp; Services → Google Home → Configure</strong> and switch the Operation Mode to <strong>Hybrid (Local &amp; Cloud)</strong>.</p>\n<p>&lt;/details&gt;</p>\n<p>---</p>\n<p>&lt;details&gt;</p>\n<p>&lt;summary&gt;&lt;strong&gt;📊 Comparison with leikoilja/ha-google-home&lt;/strong&gt; &lt;em&gt;(as of 2026-08-27)&lt;/em&gt;&lt;/summary&gt;</p>\n<p>Both integrations share the same <code>google_home</code> domain and the same underlying library (<a href=\"https://github.com/leikoilja/glocaltokens\" target=\"_blank\" rel=\"noopener noreferrer\">glocaltokens</a>) to obtain local auth tokens.</p>\n<h4>🏗️ Architecture &amp; Setup</h4>\n<p>| Feature | <strong>This integration</strong> | <a href=\"https://github.com/leikoilja/ha-google-home\" target=\"_blank\" rel=\"noopener noreferrer\">leikoilja/ha-google-home</a> |</p>\n<p>|---|---|---|</p>\n<p>| <strong>Operation modes</strong> | ✅ Three modes: <code>local</code>, <code>cloud</code>, <code>hybrid</code> (configurable in Options Flow) | ❌ Local-only |</p>\n<p>| <strong>Authentication methods</strong> | ✅ Browser token (recommended), Add-on (auto-detected) | ✅ Username + password (glocaltokens) |</p>\n<p>| <strong>Multi-account support</strong> | ✅ Multiple distinct Google accounts per HA instance | ❌ One account per entry |</p>\n<p>| <strong>Multi-home (structure) filtering</strong> | ✅ Selectively sync specific homes; stable UUID binding | ❌ No concept of homes/structures |</p>\n<p>| <strong>Zeroconf discovery</strong> | ✅ <code>_googlecast._tcp.local.</code> + <code>_googlezone._tcp.local.</code> | ✅ <code>_googlecast._tcp.local.</code> |</p>\n<p>| <strong>HA-loop prevention</strong> | ✅ Filters out devices synced from HA (configurable) | ❌ Not present |</p>\n<p>| <strong>Dynamic entity/device cleanup</strong> | ✅ Stale entities auto-removed when homes are deselected | ❌ Not present |</p>\n<p>| <strong>Update intervals</strong> | ✅ Separate local (120s default) and cloud (300s default) | ⚠️ Single interval (default 180s, configurable) |</p>\n<p>| <strong>Maintenance status</strong> | ✅ Actively maintained (2025–2026) | ⚠️ Unmaintained since ~2023 |</p>\n<h4>🔌 Platforms &amp; Entity Types</h4>\n<p>| Platform | <strong>This integration</strong> | <strong>leikoilja</strong> |</p>\n<p>|---|---|---|</p>\n<p>| <code>sensor</code> | ✅ Alarms, Timers, Device Info, Wi-Fi SSID/RSSI, Bluetooth MAC, Familiar Faces, Gemini Briefs, cloud status sensors | ✅ Alarms, Timers, Device Info (IP) |</p>\n<p>| <code>switch</code> | ✅ Do Not Disturb + cloud smart plug/switch control | ✅ Do Not Disturb only |</p>\n<p>| <code>number</code> | ✅ Media Volume, Alarm Volume | ✅ Alarm Volume only |</p>\n<p>| <code>button</code> | ✅ Reboot, Delete All Alarms, Delete All Timers | ❌ Not present |</p>\n<p>| <code>binary_sensor</code> | ✅ Motion, occupancy, contact, presence, doorbell, smoke/CO (Nest Aware) | ❌ Not present |</p>\n<p>| <code>light</code> | ✅ Lights, dimmers, RGB, color temp, Smart Clock nightlight | ❌ Not present |</p>\n<p>| <code>fan</code> | ✅ Power, oscillation, speed % (fans &amp; air purifiers) | ❌ Not present |</p>\n<p>| <code>media_player</code> | ✅ Real-time state, volume, mute, play/pause, inputs, app listing | ❌ Not present |</p>\n<p>| <code>climate</code> | ✅ Nest Thermostat/AC (setpoint, humidity, HVAC mode) | ❌ Not present |</p>\n<p>| <code>lock</code> | ✅ Google Home / Nest x Yale locks | ❌ Not present |</p>\n<p>| <code>cover</code> | ✅ Blinds, garage doors (open/close/position) | ❌ Not present |</p>\n<p>| <code>camera</code> | ✅ Live streams for Nest Cam / Doorbell | ❌ Not present |</p>\n<p>| <code>vacuum</code> | ✅ Start/stop/dock, zone metadata | ❌ Not present |</p>\n<p>| <code>alarm_control_panel</code> | ✅ Nest Secure (arm home/away/disarm) | ❌ Not present |</p>\n<p>| <code>scene</code> | ✅ Trigger Google Home routines &amp; automations | ❌ Not present |</p>\n<p>| <code>event</code> | ✅ Speaker Alarm &amp; Timer state transitions (<code>ringing</code>, <code>snoozed</code>, <code>stopped</code>) | ✅ Speaker Alarm &amp; Timer state transitions (<code>ringing</code>, <code>snoozed</code>, <code>stopped</code>) |</p>\n<p>| <code>device_tracker</code> | ✅ Household presence (HomeGraph AreaPresenceState) &amp; Local Bluetooth presence tracker via speaker scanning (IRK / MAC) | ✅ Local Bluetooth presence tracker via speaker scanning (IRK / MAC) |</p>\n<h4>📡 Data Sources</h4>\n<p>| | <strong>This integration</strong> | <strong>leikoilja</strong> |</p>\n<p>|---|---|---|</p>\n<p>| <strong>Local speaker API</strong> | ✅ Alarms, timers, volume, DND, night mode, reboot, Wi-Fi, Bluetooth | ✅ Same local endpoints |</p>\n<p>| <strong>Google HomeGraph (Cloud)</strong> | ✅ Full device graph, traits, telemetry for all smart home device types | ❌ Not present |</p>\n<p>| <strong>Third-party entity modes</strong> | ✅ <code>readonly_sensors</code> / <code>control_entities</code> / <code>assistant_sdk_control</code> | ❌ Not applicable |</p>\n<p>| <strong>Google Assistant SDK integration</strong> | ✅ Optional – auto-detects installed SDK and dispatches voice commands | ❌ Not present |</p>\n<h4>⚡ Events &amp; Services</h4>\n<p>| | <strong>This integration</strong> | <strong>leikoilja</strong> |</p>\n<p>|---|---|---|</p>\n<p>| <strong>HA event bus events</strong> | ✅ <code>google_home_timer_finished</code>, <code>google_home_alarm_triggered</code> | ❌ Not present |</p>\n<p>| <strong>Services</strong> | <code>reboot_device</code>, <code>delete_alarm</code>, <code>delete_timer</code>, <code>delete_all_alarms</code>, <code>delete_all_timers</code>, <code>refresh_devices</code>, <code>set_alarm_volume</code>, <code>broadcast</code> | <code>reboot_device</code>, <code>delete_alarm</code>, <code>delete_timer</code>, <code>delete_all_alarms</code>, <code>delete_all_timers</code>, <code>refresh_devices</code> |</p>\n<p>| <strong><code>broadcast</code> service</strong> | ✅ Local TTS announcement via speaker | ❌ Not present |</p>\n<p>| <strong><code>set_alarm_volume</code> service</strong> | ✅ Yes | ❌ Not present |</p>\n<h4>🌍 Maintenance &amp; Quality</h4>\n<p>| | <strong>This integration</strong> | <strong>leikoilja</strong> |</p>\n<p>|---|---|---|</p>\n<p>| <strong>Marketplace / Home Assistant Marketplace (fka HACS) status</strong> | ⚠️ Custom repository | ✅ Official default |</p>\n<p>| <strong>Diagnostics support</strong> | ✅ Yes | ❌ Not present |</p>\n<p>| <strong>Repairs support</strong> | ✅ Built-in Home Assistant Repairs flow | ✅ Repairs flow |</p>\n<p>| <strong>Translations</strong> | ✅ 27 languages (English, German, and 25 community translations) | ✅ English + community translations |</p>\n<p>| <strong>Type hints / mypy + ruff CI</strong> | ✅ Full | ✅ Basic |</p>\n<p>&lt;/details&gt;</p>\n<p>---</p>"
		},
		{
			id: "configuration",
			title: "⚙️ Configuration",
			html: "<p>1. In Home Assistant, go to <strong>Settings</strong> -&gt; <strong>Devices &amp; Services</strong> -&gt; <strong>Add Integration</strong> -&gt; <strong>Google Home</strong>.</p>\n<p>2. Select your preferred authentication method:</p>\n<h4>Option 1: Token Authentication (Recommended - 100% Reliable)</h4>\n<p>1. Open <strong><a href=\"https://accounts.google.com/EmbeddedSetup\" target=\"_blank\" rel=\"noopener noreferrer\">accounts.google.com/EmbeddedSetup</a></strong> in your browser and log in with your Google account.</p>\n<p>2. *Note*: The final page will remain on a loading/blank screen (this is normal and indicates the token was created!).</p>\n<p>3. Press <strong>F12</strong> (Developer Tools) -&gt; <strong>Application</strong> (or Storage) -&gt; <strong>Cookies</strong> (<code>https://accounts.google.com</code>).</p>\n<p>4. Copy the value of the <strong><code>oauth_token</code></strong> cookie (starts with <code>oauth2_4/...</code> or <code>1//...</code>).</p>\n<p>5. Enter your <strong>Google Email Address</strong>, paste the token into the <strong>Token</strong> field, and click <strong>Submit</strong>.</p>\n<p>6. ✨ <strong>Done!</strong> The integration automatically exchanges this token for a permanent Master Token (<code>aas_et/...</code>) in the background.</p>\n<p>*(If you already have a permanent Master Token starting with <code>aas_et/...</code>, you can also paste it directly into the Token field).*</p>\n<h4>Option 2: Embedded Google Auth Hub (Web Panel)</h4>\n<p>1. Open the <strong>Google Home</strong> panel in the Home Assistant sidebar.</p>\n<p>2. Verify your Google Master Token, mint the Find My ADM Token, and use <strong>1-Click Setup &amp; Reload Device Tracker</strong> to deploy <code>secrets.json</code> and automatically reload <code>GoogleFindMy-HA</code>.</p>\n<p>3. Optionally share one Google Cloud OAuth2 Client ID &amp; Secret across Calendar, Assistant SDK, Drive, Photos, and YouTube via <strong>Share OAuth2 Application Credentials</strong>.</p>\n<p>---</p>"
		},
		{
			id: "options-flow",
			title: "🛠️ Options Flow",
			html: "<p>You can customize your integration settings at any time without reinstalling:</p>\n<p>1. Navigate to <strong>Settings</strong> -&gt; <strong>Devices &amp; Services</strong> -&gt; <strong>Google Home</strong>.</p>\n<p>2. Click <strong>Configure</strong> on the integration card.</p>\n<p>3. Available options:</p>\n<p>   - <strong>Operation Mode</strong>: Switch between *Hybrid (Local &amp; Cloud)*, *Local Only*, or *Cloud Only*.</p>\n<p>   - <strong>Third-Party Devices Representation</strong>:</p>\n<p>     - <strong>Read-Only Status Entities &amp; Attributes</strong>: Third-party partner devices (Xiaomi/Tuya/Hue/Smart Life) are represented as clean diagnostic status sensors (<code>sensor.xxx_status</code>) with live state, brightness, fan speed, and attributes without duplicate control entities. (Default when Google Assistant SDK is not configured).</p>\n<p>     - <strong>Control Entities with Google Assistant SDK Execution</strong>: Third-party devices are mapped as native HA control domains (<code>fan</code>, <code>light</code>, <code>switch</code>, <code>cover</code>, <code>vacuum</code>, <code>climate</code>) that automatically dispatch voice commands through the official <a href=\"https://www.home-assistant.io/integrations/google_assistant_sdk/\" target=\"_blank\" rel=\"noopener noreferrer\">Google Assistant SDK</a> while synchronizing live state from Google Cloud. (Automatically preselected when Assistant SDK is installed!).</p>\n<p>     - <strong>Control Entities without Execution</strong>: Exposes native control entities tracking live HomeGraph state without sending outbound voice commands.</p>\n<p>   - <strong>Google Homes to synchronize</strong>: Select or deselect individual homes/structures.</p>\n<p>   - <strong>Linked services to exclude</strong>: Skip cloud devices and routines from providers such as Lutron or Philips Hue when they are already integrated directly in Home Assistant. Leave empty to include all services. This does not unlink the service from Google Home or affect its native Home Assistant integration. Removing an exclusion imports the devices again on reload. Local speaker polling is unaffected.</p>\n<p>   - <strong>Ignore devices synced from Home Assistant</strong>: Toggle loop prevention on/off.</p>\n<p>   - <strong>Local Speaker Polling Interval</strong>: Adjust local LAN speaker polling frequency (min: 5s, default: 120s / 2 min).</p>\n<p>   - <strong>Cloud HomeGraph Polling Interval</strong>: Adjust cloud HomeGraph synchronization frequency (min: 60s, default: 300s / 5 min).</p>\n<p>   - <strong>Known Hosts</strong>: Enter static IP addresses of Google Home speakers or displays located across different VLANs or subnets where mDNS broadcast traffic cannot cross network boundaries.</p>\n<p>   - <strong>Bluetooth Tracking</strong>: Enable or disable local Bluetooth presence scanning on Google Home speakers.</p>\n<p>   - <strong>Speakers excluded from Bluetooth scanning</strong>: Exclude individual speakers from scanning.</p>\n<p>   - <strong>Master Token</strong>: View or update your Master Token if you refreshed credentials.</p>\n<p>   - <strong>Re-authenticate / Switch Account now</strong>: Trigger the guided 4-option re-authentication wizard directly from Options.</p>\n<h4>📱 Tracked Bluetooth Devices (Subentries)</h4>\n<p>Track Bluetooth devices (smartphones, fitness trackers, BLE beacons) using your Google Home speakers as distributed room scanners:</p>\n<p>1. Navigate to <strong>Settings</strong> -&gt; <strong>Devices &amp; Services</strong> -&gt; <strong>Google Home</strong>.</p>\n<p>2. Click <strong>Add Subentry</strong> (or <strong>Track Bluetooth Device</strong>).</p>\n<p>3. Enter the device <strong>Name</strong>, and either:</p>\n<p>   - <strong>IRK (Identity Resolving Key)</strong>: For modern smartphones (iOS &amp; Android) that rotate their Bluetooth MAC address every few minutes for privacy.</p>\n<p>   - <strong>Static MAC Address</strong>: For beacon tags, smartwatches, or peripherals with fixed MAC addresses (<code>AA:BB:CC:DD:EE:FF</code>).</p>\n<p>4. Set an optional <strong>Additional Departure Delay</strong> (0s to 15m) to prevent brief signal dips from marking the device as away.</p>\n<p>---</p>"
		},
		{
			id: "automation-events-event-entities",
			title: "⚡ Automation Events & Event Entities",
			html: "<p>The integration provides both modern Home Assistant <strong>Event Entities</strong> (<code>event</code>) and native event bus signals:</p>\n<h4>1. Modern Event Entities (<code>event</code>)</h4>\n<p>Each speaker provides dedicated event entities that fire state changes when alarms or timers change status:</p>\n<ul>\n<li><strong><code>event.&lt;speaker&gt;_alarm_events</code></strong>: Event types: <code>ringing</code>, <code>snoozed</code>, <code>stopped</code>.</li>\n<li><strong><code>event.&lt;speaker&gt;_timer_events</code></strong>: Event types: <code>ringing</code>, <code>stopped</code>.</li>\n</ul>\n<p>Example state-based automation:</p>\n<pre><code>\ntrigger:\n  - platform: state\n    entity_id: event.kitchen_speaker_timer_events\n    attribute: event_type\n    to: ringing\naction:\n  - action: light.flash\n    target:\n      entity_id: light.kitchen_counter\n</code></pre>\n<h4>2. Event Bus Signals</h4>\n<p>Legacy event bus events remain supported:</p>\n<ul>\n<li><strong><code>google_home_timer_finished</code></strong>: Fired when a timer finishes on a speaker. Includes <code>label</code>, <code>duration</code>, and <code>duration_seconds</code>.</li>\n</ul>\n<p>  ```yaml</p>\n<p>  trigger:</p>\n<p>    - platform: event</p>\n<p>      event_type: google_home_timer_finished</p>\n<p>      event_data:</p>\n<p>        device_name: &quot;Kitchen Speaker&quot;</p>\n<p>        label: &quot;pizza in oven&quot;</p>\n<p>  ```</p>\n<ul>\n<li><strong><code>google_home_alarm_triggered</code></strong>: Fired when an alarm goes off.</li>\n</ul>\n<p>  ```yaml</p>\n<p>  trigger:</p>\n<p>    - platform: event</p>\n<p>      event_type: google_home_alarm_triggered</p>\n<p>  ```</p>\n<p>---</p>"
		},
		{
			id: "services",
			title: "🧱 Services",
			html: "<p>| Service | Description | Parameters |</p>\n<p>|---|---|---|</p>\n<p>| <code>google_home.delete_alarm</code> | Deletes a specific alarm from a Google Home device | <code>alarm_id</code>, <code>skip_refresh</code> |</p>\n<p>| <code>google_home.delete_timer</code> | Deletes a specific timer from a Google Home device | <code>timer_id</code>, <code>skip_refresh</code> |</p>\n<p>| <code>google_home.delete_all_alarms</code> | Deletes all active alarms from targeted Google Home devices | <code>entity_id</code>, <code>skip_refresh</code> |</p>\n<p>| <code>google_home.delete_all_timers</code> | Deletes all active timers from targeted Google Home devices | <code>entity_id</code>, <code>skip_refresh</code> |</p>\n<p>| <code>google_home.set_alarm_volume</code> | Sets the alarm and timer volume (0-100%) | <code>volume</code> |</p>\n<p>| <code>google_home.broadcast</code> | Broadcasts an announcement locally to a Google Home speaker | <code>message</code> |</p>\n<p>| <code>google_home.reboot_device</code> | Reboots the Google Home speaker | <code>entity_id</code> |</p>\n<p>| <code>google_home.refresh_devices</code> | Triggers an immediate coordinator refresh | - |</p>\n<p>---</p>"
		},
		{
			id: "known-limitations-technical-details",
			title: "⚠️ Known Limitations & Technical Details",
			html: "<ul>\n<li><strong>Speaker Timers &amp; Alarms Scheduling</strong>:</li>\n</ul>\n<p>  - <strong>Reading &amp; Deleting</strong>: Real-time monitoring (<code>sensor.&lt;speaker&gt;_alarms</code>, <code>sensor.&lt;speaker&gt;_timers</code>), event firing (<code>google_home_timer_finished</code>, <code>google_home_alarm_triggered</code>), and deletion (<code>delete_alarm</code>, <code>delete_timer</code>, delete-all buttons) work <strong>100% locally</strong> via the speaker's port 8443 API.</p>\n<p>  - <strong>Creating Timers/Alarms via Home Assistant</strong>: Google does <strong>not</strong> expose an API endpoint (neither local nor cloud HomeGraph) to create/set timers or alarms programmatically on Google Home / Nest speakers. Creating timers/alarms must be spoken directly to the speaker or scheduled natively via Google Assistant voice input.</p>\n<ul>\n<li><strong>Third-Party Devices in Google Home</strong>:</li>\n</ul>\n<p>  - Devices synced into Google Home from proprietary cloud integrations (e.g. Tuya, Smart Life, Dreame) can either be monitored as read-only sensors or controlled via Home Assistant's Google Assistant SDK integration or direct cloud commands depending on the selected Third-Party Mode in the Options Flow.</p>\n<ul>\n<li><strong>Smart Clock Nightlight (Lenovo Smart Clock, etc.) State Tracking</strong>:</li>\n</ul>\n<p>  - Google's HomeGraph cloud protobuf does not expose a separate telemetry state for the built-in nightlight on Smart Clock speakers (the general <code>OnOff</code> state in HomeGraph represents media player/playback power, not the nightlight).</p>\n<p>  - The integration tracks and persists the <strong>last known state triggered via Home Assistant</strong> (stored in persistent Home Assistant storage). When you toggle the nightlight or adjust brightness from Home Assistant (via Google Assistant SDK or direct cloud commands), the integration remembers and preserves this state across coordinator polls and Home Assistant restarts. Physical touches directly on the clock or external voice commands issued outside Home Assistant cannot be reported back by Google's cloud API.</p>\n<p>---</p>"
		},
		{
			id: "support-sponsoring",
			title: "❤️ Support & Sponsoring",
			html: "<p>If you appreciate this integration and want to support ongoing maintenance:</p>\n<ul>\n<li><a href=\"https://github.com/sponsors/FaserF\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub Sponsors</a></li>\n<li><a href=\"https://paypal.me/FaserF\" target=\"_blank\" rel=\"noopener noreferrer\">PayPal</a></li>\n</ul>\n<p>---</p>"
		},
		{
			id: "credits-acknowledgements",
			title: "💖 Credits & Acknowledgements",
			html: "<p>A huge thank you to <strong><a href=\"https://github.com/leikoilja\" target=\"_blank\" rel=\"noopener noreferrer\">@leikoilja</a></strong>, <strong><a href=\"https://github.com/KapJI\" target=\"_blank\" rel=\"noopener noreferrer\">@KapJI</a></strong>, <strong><a href=\"https://github.com/IoannisArmamentos\" target=\"_blank\" rel=\"noopener noreferrer\">@IoannisArmamentos</a></strong>, <strong><a href=\"https://github.com/Lash-L\" target=\"_blank\" rel=\"noopener noreferrer\">@Lash-L</a></strong>, <strong><a href=\"https://github.com/marcusds\" target=\"_blank\" rel=\"noopener noreferrer\">@marcusds</a></strong>, <strong><a href=\"https://github.com/nikwilliamson\" target=\"_blank\" rel=\"noopener noreferrer\">@nikwilliamson</a></strong>, and the entire community of contributors to the original <a href=\"https://github.com/leikoilja/ha-google-home\" target=\"_blank\" rel=\"noopener noreferrer\">ha-google-home</a> repository.</p>\n<p>The original concept, reverse engineering, and foundational local API interactions were pioneered by their outstanding work. In particular, this integration incorporates and adapts key features, bug fixes, and improvements introduced across upstream releases (v1.14.0 through v1.17.0+):</p>\n<ul>\n<li><strong>Event Entities</strong>: Dedicated <code>event</code> platform for speaker alarm &amp; timer state transitions (<code>ringing</code>, <code>snoozed</code>, <code>stopped</code>).</li>\n<li><strong>Bulk Action Services</strong>: <code>delete_all_alarms</code> and <code>delete_all_timers</code> entity services with instant UI action buttons.</li>\n<li><strong>Diagnostic Attributes</strong>: Live device telemetry integrated directly into existing entities (device uptime, Wi-Fi SSID, Wi-Fi RSSI signal strength, BSSID, and remaining duration for paused timers).</li>\n<li><strong>Bluetooth Device Tracking</strong>: Subentry-based Bluetooth tracker supporting both static MAC and Resolving Private Addresses via Identity Resolving Keys (IRK) with <code>bluetooth-data-tools</code>.</li>\n<li><strong>Cross-VLAN Known Hosts</strong>: Direct IP configuration to reliably discover speakers located on separate subnets or VLANs when mDNS does not cross network boundaries.</li>\n<li><strong>Home Assistant Repairs &amp; Modern UI</strong>: Built-in repairs flows for polling and update intervals, standard <code>icons.json</code> definitions, and quality scale adherence.</li>\n<li><strong>Global Localization</strong>: Community translation files spanning 27 languages.</li>\n</ul>\n<p>---</p>"
		},
		{
			id: "recommended-hardware-ecosystem-links",
			title: "🔌 Recommended Hardware & Ecosystem Links",
			html: "<p>| Device / Service | Integration Use Case | Link |</p>\n<p>| :--- | :--- | :--- |</p>\n<p>| <strong>Home Assistant Green &amp; Official Hardware</strong> | Recommended hardware foundation for local Home Assistant integrations | <a href=\"https://fabiseitz.de/go/ha-hardware\" target=\"_blank\" rel=\"noopener noreferrer\">Official Device Page →</a> |</p>\n<p>| <strong>Home Assistant Connect ZBT-1 (Zigbee / Thread)</strong> | Local Zigbee2MQTT, ZHA &amp; Matter-over-Thread wireless mesh | <a href=\"https://fabiseitz.de/go/ha-zigbee\" target=\"_blank\" rel=\"noopener noreferrer\">Official Device Page →</a> |</p>"
		},
		{
			id: "installation",
			title: "📦 Installation",
			html: "<h4>Home Assistant Marketplace (fka HACS) (Recommended)</h4>\n<p>1. Open <strong>Home Assistant Marketplace</strong> (or <strong>HACS</strong>) in Home Assistant.</p>\n<p>2. Search for <strong>ha-googlehome</strong> (or add <code>https://github.com/FaserF/ha-googlehome</code> as a custom repository).</p>\n<p>3. Download the integration and restart Home Assistant.</p>\n<p>4. Add the integration via <strong>Settings → Devices &amp; Services → Add Integration</strong> (<code>google_home</code>).</p>"
		},
		{
			id: "support-this-project",
			title: "❤️ Support This Project",
			html: "<p>&gt; I maintain this project in my <strong>free time</strong> — bug hunting, new features, and testing on real hardware. Every donation helps keep open-source projects independent and 100% free.</p>\n<p>&lt;div align=&quot;center&quot;&gt;</p>\n<p><a href=\"https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&amp;logo=github-sponsors&amp;logoColor=white\" target=\"_blank\" rel=\"noopener noreferrer\">![GitHub Sponsors</a>](https://github.com/sponsors/FaserF)&amp;nbsp;&amp;nbsp;</p>\n<p><a href=\"https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&amp;logo=paypal&amp;logoColor=white\" target=\"_blank\" rel=\"noopener noreferrer\">![PayPal</a>](https://paypal.me/FaserF)</p>\n<p>&lt;/div&gt;</p>"
		},
		{
			id: "autonomous-agent-commands",
			title: "🤖 Autonomous Agent Commands",
			html: "<p>Interact with <code>faserf-hermes-agent[bot]</code> in issues and pull requests:</p>\n<ul>\n<li><code>@faserf-hermes-agent review</code> — Request an on-demand automated code review.</li>\n<li><code>@faserf-hermes-agent resolve</code> — Request autonomous investigation and bugfix PR generation.</li>\n<li><code>@faserf-hermes-agent help</code> — Display supported commands and capabilities.</li>\n</ul>"
		},
		{
			id: "contributing",
			title: "🤝 Contributing",
			html: "<p>Contributions, issues, and feature requests are welcome via the <a href=\"https://github.com/FaserF/ha-googlehome/issues\" target=\"_blank\" rel=\"noopener noreferrer\">issues page</a>.</p>"
		},
		{
			id: "license",
			title: "📄 License",
			html: "<p>Distributed under the [MIT License](LICENSE).</p>"
		}
	],
	readmeConfigSectionId: "configuration",
	panelConfig: {
		showInSidebar: !1,
		startTab: "overview",
		overviewMode: "default",
		customSubpage: {
			enabled: !0,
			id: "custom",
			label: "Details"
		},
		title: "Google Home",
		icon: "mdi:puzzle"
	},
	fieldDocs: {
		steps: {
			user: {
				data: { auth_method: "Authentication Method" },
				dataDescriptions: {},
				title: "Google Home Setup",
				description: "{discovery_intro}{addon_info_hint}Google requires authentication to communicate with your Google Home speakers and HomeGraph devices.\n\n### 🔐 Choose an authentication method:\n- **Token (Master Token / Web OAuth Token)**: 100% reliable, recommended by Google Home community.\n- **Google Auth Hub Add-on**: Automatic setup via Add-on (auto-detected, auto-starts via Supervisor, includes Live Browser)."
			},
			token: {
				data: {
					username: "Google Account Email",
					master_token: "Token (oauth2_4/... or aas_et/...)"
				},
				dataDescriptions: {},
				title: "Token Authentication",
				description: "### 🔑 30-Second Token Guide (Recommended):\n1. Open [{setup_url}]({setup_url}) in your browser and log in with your Google account.\n2. **Important**: The final page will remain on a loading/blank screen (this is normal and indicates the token was created!).\n3. Press **F12** (Developer Tools) -> **Application** (or Storage) -> **Cookies** ({cookies_url}).\n4. Copy the value of the **oauth_token** cookie (starts with oauth2_4/...).\n5. Enter your Google Email and paste the token below.\n\n*(If you already have a Master Token aas_et/..., you can also paste it directly below)*."
			},
			mode: {
				data: {
					operation_mode: "Operation Mode",
					third_party_entity_mode: "Third-Party Devices Representation",
					selected_homes: "Google Homes to synchronize",
					ignore_ha_synced_devices: "Ignore devices already synced from Home Assistant (prevents duplicate entities & automation loops)",
					mute_sdk_nightlight: "Mute speaker during nightlight control via Assistant SDK (when no media is playing)",
					excluded_services: "Linked services to exclude"
				},
				dataDescriptions: { excluded_services: "Devices and routines from the selected services will not be imported. Leave empty to include all services." },
				title: "Integration Mode & Device Filtering",
				description: "### ⚙️ Choose how Google Home should integrate with Home Assistant:\n- **Local & Cloud (Hybrid)**: Fast local control for alarms/timers + cloud discovery for all Google Home devices.\n- **Local Only**: Pure local network communication for speakers.\n- **Cloud Only**: Cloud HomeGraph without local speaker polling."
			},
			addon: {
				data: {
					addon_host: "Add-on Host",
					addon_port: "Add-on Port"
				},
				dataDescriptions: {},
				title: "Connect with Google Auth Hub Add-on",
				description: "Ensure the **Google Auth Hub** Add-on is installed and running."
			},
			addon_login: {
				data: {
					username: "Google Account Email",
					password: "Password (optional if providing token or using Ingress)",
					master_token: "Master / OAuth Token (optional: aas_et/... or oauth2_4/...)",
					open_ingress: "Open Google Auth Hub Ingress Web UI (Live Browser)"
				},
				dataDescriptions: {},
				title: "Add-on Login",
				description: "{discovery_intro}Enter your Google email and password, or provide a token directly (`aas_et/...` or `oauth2_4/...`). Alternatively check **Open Google Auth Hub Ingress Web UI** for interactive Live Browser login.\n\nManual token fallback: [{setup_url}]({setup_url})"
			},
			addon_existing: {
				data: { existing_action: "Action" },
				dataDescriptions: {},
				title: "Existing Master Token Found",
				description: "An active Master Token for **{email}** was detected in the Google Auth Hub Add-on.\n\nWould you like to use this existing token or generate a new one?"
			},
			addon_2fa: {
				data: {
					two_factor_code: "Verification Code (SMS / Authenticator App)",
					open_ingress: "Switch to Google Auth Hub Ingress Web UI (Live Browser)"
				},
				dataDescriptions: {},
				title: "Google Authentication in Progress",
				description: "{two_factor_instruction}"
			},
			addon_ingress: {
				data: {},
				dataDescriptions: {},
				title: "Google Auth Hub — Interactive Login",
				description: "Complete your Google sign-in, 2FA, or browser verification inside the interactive **Google Auth Hub** Live Browser:\n\n👉 [Open Google Auth Hub Web UI]({ingress_url})\n\nOnce logged in there, click **Submit** below to automatically import your Master Token."
			},
			addon_action: {
				data: { addon_action: "Action for Add-on" },
				dataDescriptions: {},
				title: "Setup Complete - Add-on Status",
				description: "✅ **Master Token successfully acquired for {email}!**\n\nThe Google Home integration runs locally/cloud and does not require the Add-on to keep running.\n\nWhat would you like to do with the Add-on?"
			},
			reauth_addon: {
				data: { reauth_action: "Action" },
				dataDescriptions: {},
				title: "New Master Token Detected",
				description: "A new active Google Home Master Token for **{username}** was detected from the Google Auth Hub Add-on.\n\nWould you like to automatically apply this token to restore integration functionality?"
			},
			reauth_confirm: {
				data: { reauth_action: "Authentication Method" },
				dataDescriptions: {},
				title: "Reauthenticate Google Home",
				description: "✅ An active Google Auth Hub session was detected on `{addon_host}:{addon_port}` for **{username}**.\n\nChoose how to refresh or switch your Google credentials:"
			},
			reauth_confirm_no_session: {
				data: { reauth_action: "Authentication Method" },
				dataDescriptions: {},
				title: "Reauthenticate Google Home",
				description: "⚠️ Google Auth Hub is reachable on `{addon_host}:{addon_port}`, but no active Master Token is stored yet for **{username}**.\n\nChoose how to re-authenticate:"
			},
			reauth_confirm_offline: {
				data: { reauth_action: "Authentication Method" },
				dataDescriptions: {},
				title: "Reauthenticate Google Home",
				description: "Google Home needs fresh authentication for **{username}** (Google Auth Hub Add-on was not reachable at `{addon_host}:{addon_port}`).\n\nChoose how to re-authenticate:"
			},
			privacy: {
				data: { privacy_accepted: "I understand and accept this data processing" },
				dataDescriptions: {},
				title: "Data Processing & Privacy",
				description: "**{integration_name}** — Transparency Summary:\n\n- **Data processed:** {data_scope}\n- **Destination:** {destination}\n- **Update frequency:** {frequency}\n- **Local storage:** {storage}"
			},
			init: {
				data: {
					operation_mode: "Operation Mode",
					third_party_entity_mode: "Third-Party Devices Representation",
					selected_homes: "Google Homes to synchronize",
					ignore_ha_synced_devices: "Ignore devices synced from Home Assistant",
					mute_sdk_nightlight: "Mute speaker during nightlight control via Assistant SDK (when no media is playing)",
					local_update_interval: "Local Speaker Polling Interval (seconds, min 5s, default 120s)",
					cloud_update_interval: "Cloud HomeGraph Polling Interval (seconds, min 60s, default 300s)",
					master_token: "Master Token (hidden - paste new aas_et/... or oauth2_4/... token to update)",
					trigger_reauth: "Re-authenticate / Switch Account now (opens guided login flow)",
					excluded_services: "Linked services to exclude",
					known_hosts: "Known hosts"
				},
				dataDescriptions: {
					excluded_services: "Devices and routines from the selected services will not be imported. Leave empty to include all services.",
					known_hosts: "IP addresses of speakers and displays that the integration can't find on its own, for example because they're on another network or VLAN."
				},
				title: "Google Home Options",
				description: "Configure operation mode, Home Assistant device filtering, polling interval, and view/update your Master Token."
			}
		},
		flatLabels: {
			auth_method: "Authentication Method",
			username: "Google Account Email",
			master_token: "Master Token (hidden - paste new aas_et/... or oauth2_4/... token to update)",
			operation_mode: "Operation Mode",
			third_party_entity_mode: "Third-Party Devices Representation",
			selected_homes: "Google Homes to synchronize",
			ignore_ha_synced_devices: "Ignore devices synced from Home Assistant",
			mute_sdk_nightlight: "Mute speaker during nightlight control via Assistant SDK (when no media is playing)",
			excluded_services: "Linked services to exclude",
			addon_host: "Add-on Host",
			addon_port: "Add-on Port",
			password: "Password (optional if providing token or using Ingress)",
			open_ingress: "Switch to Google Auth Hub Ingress Web UI (Live Browser)",
			existing_action: "Action",
			two_factor_code: "Verification Code (SMS / Authenticator App)",
			addon_action: "Action for Add-on",
			reauth_action: "Authentication Method",
			privacy_accepted: "I understand and accept this data processing",
			local_update_interval: "Local Speaker Polling Interval (seconds, min 5s, default 120s)",
			cloud_update_interval: "Cloud HomeGraph Polling Interval (seconds, min 60s, default 300s)",
			trigger_reauth: "Re-authenticate / Switch Account now (opens guided login flow)",
			known_hosts: "Known hosts"
		},
		flatDescriptions: {
			excluded_services: "Devices and routines from the selected services will not be imported. Leave empty to include all services.",
			known_hosts: "IP addresses of speakers and displays that the integration can't find on its own, for example because they're on another network or VLAN."
		}
	}
}, Be = globalThis, Ve = Be.ShadowRoot && (Be.ShadyCSS === void 0 || Be.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, He = Symbol(), Ue = /* @__PURE__ */ new WeakMap(), We = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== He) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (Ve && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = Ue.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && Ue.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, Ge = (e) => new We(typeof e == "string" ? e : e + "", void 0, He), M = (e, ...t) => new We(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, He), Ke = (e, t) => {
	if (Ve) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = Be.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, qe = Ve ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return Ge(t);
})(e) : e, { is: Je, defineProperty: Ye, getOwnPropertyDescriptor: Xe, getOwnPropertyNames: Ze, getOwnPropertySymbols: Qe, getPrototypeOf: $e } = Object, et = globalThis, tt = et.trustedTypes, nt = tt ? tt.emptyScript : "", rt = et.reactiveElementPolyfillSupport, N = (e, t) => e, it = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? nt : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, at = (e, t) => !Je(e, t), ot = {
	attribute: !0,
	type: String,
	converter: it,
	reflect: !1,
	useDefault: !1,
	hasChanged: at
};
Symbol.metadata ??= Symbol("metadata"), et.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var P = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ot) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && Ye(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = Xe(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? ot;
	}
	static _$Ei() {
		if (this.hasOwnProperty(N("elementProperties"))) return;
		let e = $e(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(N("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(N("properties"))) {
			let e = this.properties, t = [...Ze(e), ...Qe(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(qe(e));
		} else e !== void 0 && t.push(qe(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return Ke(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? it : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? it : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? at)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
P.elementStyles = [], P.shadowRootOptions = { mode: "open" }, P[N("elementProperties")] = /* @__PURE__ */ new Map(), P[N("finalized")] = /* @__PURE__ */ new Map(), rt?.({ ReactiveElement: P }), (et.reactiveElementVersions ??= []).push("2.1.2");
// ../../repo-template/frontend-template/node_modules/lit-html/lit-html.js
var st = globalThis, ct = (e) => e, lt = st.trustedTypes, ut = lt ? lt.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, dt = "$lit$", F = `lit$${Math.random().toFixed(9).slice(2)}$`, ft = "?" + F, pt = `<${ft}>`, I = document, L = () => I.createComment(""), R = (e) => e === null || typeof e != "object" && typeof e != "function", mt = Array.isArray, ht = (e) => mt(e) || typeof e?.[Symbol.iterator] == "function", gt = "[ 	\n\f\r]", z = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, _t = /-->/g, vt = />/g, B = RegExp(`>|${gt}(?:([^\\s"'>=/]+)(${gt}*=${gt}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), yt = /'/g, bt = /"/g, xt = /^(?:script|style|textarea|title)$/i, St = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), V = St(1), Ct = St(2), H = Symbol.for("lit-noChange"), U = Symbol.for("lit-nothing"), wt = /* @__PURE__ */ new WeakMap(), W = I.createTreeWalker(I, 129);
function Tt(e, t) {
	if (!mt(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ut === void 0 ? t : ut.createHTML(t);
}
var Et = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = z;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === z ? c[1] === "!--" ? o = _t : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = B) : (xt.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = B) : o = vt : o === B ? c[0] === ">" ? (o = i ?? z, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? B : c[3] === "\"" ? bt : yt) : o === bt || o === yt ? o = B : o === _t || o === vt ? o = z : (o = B, i = void 0);
		let d = o === B && e[t + 1].startsWith("/>") ? " " : "";
		a += o === z ? n + pt : l >= 0 ? (r.push(s), n.slice(0, l) + dt + n.slice(l) + F + d) : n + F + (l === -2 ? t : d);
	}
	return [Tt(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Dt = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Et(t, n);
		if (this.el = e.createElement(l, r), W.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = W.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(dt)) {
					let t = u[o++], n = i.getAttribute(e).split(F), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? jt : r[1] === "?" ? Mt : r[1] === "@" ? Nt : At
					}), i.removeAttribute(e);
				} else e.startsWith(F) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (xt.test(i.tagName)) {
					let e = i.textContent.split(F), t = e.length - 1;
					if (t > 0) {
						i.textContent = lt ? lt.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], L()), W.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], L());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === ft) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(F, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += F.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = I.createElement("template");
		return n.innerHTML = e, n;
	}
};
function G(e, t, n = e, r) {
	if (t === H) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = R(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = G(e, i._$AS(e, t.values), i, r)), t;
}
var Ot = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? I).importNode(t, !0);
		W.currentNode = r;
		let i = W.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new kt(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Pt(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = W.nextNode(), a++);
		}
		return W.currentNode = I, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, kt = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = U, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = G(this, e, t), R(e) ? e === U || e == null || e === "" ? (this._$AH !== U && this._$AR(), this._$AH = U) : e !== this._$AH && e !== H && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? ht(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== U && R(this._$AH) ? this._$AA.nextSibling.data = e : this.T(I.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Dt.createElement(Tt(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Ot(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = wt.get(e.strings);
		return t === void 0 && wt.set(e.strings, t = new Dt(e)), t;
	}
	k(t) {
		mt(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(L()), this.O(L()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ct(e).nextSibling;
			ct(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, At = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = U, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = U;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = G(this, e, t, 0), a = !R(e) || e !== this._$AH && e !== H, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = G(this, r[n + o], t, o), s === H && (s = this._$AH[o]), a ||= !R(s) || s !== this._$AH[o], s === U ? e = U : e !== U && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === U ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, jt = class extends At {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === U ? void 0 : e;
	}
}, Mt = class extends At {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== U);
	}
}, Nt = class extends At {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = G(this, e, t, 0) ?? U) === H) return;
		let n = this._$AH, r = e === U && n !== U || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== U && (n === U || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Pt = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		G(this, e);
	}
};
(0, st.litHtmlPolyfillSupport)?.(Dt, kt), (st.litHtmlVersions ??= []).push("3.3.3");
var Ft = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new kt(t.insertBefore(L(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, It = globalThis, K = class extends P {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ft(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return H;
	}
};
K._$litElement$ = !0, K.finalized = !0, It.litElementHydrateSupport?.({ LitElement: K }), (0, It.litElementPolyfillSupport)?.({ LitElement: K }), (It.litElementVersions ??= []).push("4.2.2");
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/tokens.css.js
var Lt = [
	{
		id: "glass",
		label: "FaserF Glass"
	},
	{
		id: "oled",
		label: "OLED Dark"
	},
	{
		id: "minimal",
		label: "Minimal"
	}
], Rt = "faserf_ui_theme";
function zt() {
	try {
		let e = globalThis.localStorage?.getItem(Rt);
		if (e === "oled" || e === "minimal" || e === "glass") return e;
	} catch {}
	return "glass";
}
function Bt(e, t) {
	try {
		globalThis.localStorage?.setItem(Rt, e);
	} catch {}
	return t && t.setAttribute("data-faserf-theme", e), e;
}
var Vt = M`
  :host {
    --ha-ui-spring: var(--faserf-spring, cubic-bezier(0.22, 1, 0.36, 1));
    --ha-ui-spring-fast: var(--faserf-spring-fast, 180ms cubic-bezier(0.22, 1, 0.36, 1));
    --ha-ui-spring-slow: var(--faserf-spring-slow, 320ms cubic-bezier(0.19, 1, 0.22, 1));

    --ha-ui-glass-bg: var(
      --faserf-glass-bg,
      color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #1c1c1c)) 76%, transparent)
    );
    --ha-ui-glass-elevated: var(
      --faserf-glass-elevated,
      color-mix(in srgb, var(--ha-card-background, var(--card-background-color, #1c1c1c)) 88%, transparent)
    );
    --ha-ui-glass-border: var(
      --faserf-glass-border,
      color-mix(in srgb, var(--primary-text-color, #ffffff) 11%, transparent)
    );
    --ha-ui-glass-highlight: var(
      --faserf-glass-highlight,
      inset 0 1px 0 color-mix(in srgb, var(--primary-text-color, #ffffff) 8%, transparent)
    );
    --ha-ui-glass-blur: var(--faserf-glass-blur, blur(26px) saturate(170%));
    --ha-ui-shadow-soft: var(--faserf-shadow-soft, 0 8px 28px rgba(0, 0, 0, 0.14));
    --ha-ui-shadow-float: var(--faserf-shadow-float, 0 14px 36px rgba(0, 0, 0, 0.28));
    --ha-ui-focus-ring: var(--faserf-focus-ring, 0 0 0 2px color-mix(in srgb, var(--accent, #03a9f4) 45%, transparent));
    --ha-list-padding: 8px 0;
    --ha-list-gap: 4px;
  }

  :host([data-faserf-theme="oled"]) {
    --primary-background-color: #000000;
    --ha-panel-background: #000000;
    --ha-panel-toolbar-background: rgba(10, 10, 14, 0.9);
    --card-background-color: #0a0a0e;
    --ha-card-background: #0a0a0e;
    --secondary-background-color: rgba(255, 255, 255, 0.045);
    --primary-text-color: #f8fafc;
    --secondary-text-color: #94a3b8;
    --divider-color: rgba(255, 255, 255, 0.12);
    --ha-ui-glass-bg: rgba(14, 14, 18, 0.84);
    --ha-ui-glass-elevated: rgba(20, 20, 26, 0.92);
    --ha-ui-glass-border: rgba(255, 255, 255, 0.13);
    --ha-ui-glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.1);
  }

  :host([data-faserf-theme="minimal"]) {
    --ha-ui-glass-blur: blur(8px) saturate(110%);
    --ha-ui-glass-bg: var(--ha-card-background, var(--card-background-color, #181a1f));
    --ha-ui-glass-elevated: var(--ha-card-background, var(--card-background-color, #1e2128));
    --ha-ui-glass-highlight: none;
    --ha-ui-shadow-soft: 0 2px 10px rgba(0, 0, 0, 0.1);
    --ha-ui-shadow-float: 0 8px 24px rgba(0, 0, 0, 0.22);
    font-family: "IBM Plex Sans", var(--paper-font-body1_-_font-family, system-ui, -apple-system, sans-serif);
  }

  .gpu-layer {
    transform: translate3d(0, 0, 0);
    backface-visibility: hidden;
    will-change: transform, opacity;
    contain: layout style;
  }

  .ha-ui-spring {
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      transform var(--ha-ui-spring-slow),
      opacity 220ms var(--ha-ui-spring),
      border-color 160ms ease,
      background-color 160ms ease,
      box-shadow 180ms ease;
  }

  @keyframes ha-tab-enter {
    from {
      opacity: 0;
      transform: translate3d(0, 8px, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }

  .ha-tab-enter {
    animation: ha-tab-enter 240ms var(--ha-ui-spring) both;
  }

  @keyframes ha-modal-in {
    from {
      opacity: 0;
      transform: translate3d(0, 12px, 0) scale(0.985);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ha-ui-spring,
    .ha-tab-enter,
    .ha-skeleton,
    .ha-ui-skeleton,
    .ha-ui-skeleton::after {
      animation: none !important;
      transition: none !important;
    }
  }
`, Ht = M`
  :host {
    display: block;
    min-height: 100vh;
    background: var(--ha-panel-background, var(--primary-background-color, #111827));
    color: var(--primary-text-color, #f3f4f6);
    font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
    -webkit-font-smoothing: antialiased;
    --accent: var(--primary-color, #03a9f4);
    --accent-fg: var(--text-primary-color, #ffffff);
    --surface: var(--ha-card-background, var(--card-background-color, #1c1c1c));
    --surface-2: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
    --border: var(--divider-color, rgba(127, 127, 127, 0.22));
    --muted: var(--secondary-text-color, #9ca3af);
    --pos: var(--success-color, #10b981);
    --neg: var(--error-color, #ef4444);
    --warn: var(--warning-color, #f59e0b);
    --card-radius: var(--ha-card-border-radius, 14px);
    --ha-rail-width: 224px;
  }

  * {
    box-sizing: border-box;
  }

  .ha-topbar {
    position: sticky;
    top: 0;
    z-index: 30;
    height: calc(56px + env(safe-area-inset-top, 0px));
    padding: env(safe-area-inset-top, 0px) 10px 0 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: var(--ha-panel-toolbar-background, var(--ha-ui-glass-elevated, var(--surface)));
    color: var(--app-header-text-color, var(--primary-text-color));
    border-bottom: 1px solid var(--ha-ui-glass-border, var(--border));
    backdrop-filter: var(--ha-ui-glass-blur, blur(24px) saturate(165%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(24px) saturate(165%));
  }

  .ha-topbar-left,
  .ha-topbar-right {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }

  .ha-mobile-more-wrap {
    display: inline-flex;
    position: relative;
  }

  .ha-desktop-action {
    display: none !important;
  }

  @media (min-width: 520px) {
    .ha-mobile-more-wrap {
      display: none !important;
    }
    .ha-desktop-action {
      display: inline-flex !important;
    }
  }

  .ha-overflow-menu {
    position: absolute;
    top: 46px;
    right: 0;
    z-index: 60;
    min-width: 196px;
    background: var(--ha-ui-glass-elevated, var(--surface));
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    border-radius: 14px;
    box-shadow: var(--ha-ui-shadow-float, 0 10px 28px rgba(0, 0, 0, 0.28));
    backdrop-filter: var(--ha-ui-glass-blur, blur(24px) saturate(165%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(24px) saturate(165%));
    padding: 6px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .ha-overflow-item {
    border: none;
    background: transparent;
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.84rem;
    padding: 9px 10px;
    border-radius: 9px;
    text-align: left;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .ha-overflow-item:hover {
    background: var(--surface-2);
  }

  .ha-topbar-title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    margin-left: 2px;
  }

  .ha-topbar-icon {
    width: 30px;
    height: 30px;
    border-radius: 9px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    background: color-mix(in srgb, var(--accent) 16%, transparent);
    color: var(--accent);
  }

  .ha-topbar-title {
    margin: 0;
    font-size: 1.04rem;
    font-weight: 700;
    letter-spacing: -0.015em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ha-icon-btn {
    position: relative;
    width: 40px;
    height: 40px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--app-header-text-color, var(--primary-text-color));
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.15s ease, transform 0.14s ease;
  }

  .ha-icon-btn:hover:not(:disabled) {
    background: var(--surface-2);
  }

  .ha-icon-btn:active:not(:disabled) {
    transform: scale(0.94);
  }

  .ha-icon-btn.active {
    color: var(--accent);
    background: color-mix(in srgb, var(--accent) 14%, transparent);
  }

  .ha-icon-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .ha-badge-dot {
    position: absolute;
    top: 7px;
    right: 7px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent);
    border: 2px solid var(--app-header-background-color, var(--surface));
  }

  @keyframes ha-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .ha-spin {
    animation: ha-spin 0.9s linear infinite;
  }

  /* Mobile (<960px): Revera-Style Floating Thumb Dock */
  .ha-dock {
    position: fixed;
    left: max(12px, env(safe-area-inset-left, 0px));
    right: max(12px, env(safe-area-inset-right, 0px));
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    z-index: 35;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    pointer-events: none;
  }

  .ha-nav-strip {
    pointer-events: auto;
    flex: 1 1 auto;
    max-width: 480px;
    display: flex;
    align-items: stretch;
    justify-content: space-around;
    gap: 4px;
    padding: 5px;
    border-radius: 999px;
    background: var(--ha-ui-glass-elevated, var(--surface));
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float, 0 12px 32px rgba(0, 0, 0, 0.28));
    backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
  }

  .ha-dock-action {
    pointer-events: auto;
    width: 54px;
    height: 54px;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    background: var(--ha-ui-glass-elevated, var(--surface));
    color: var(--primary-text-color);
    font: inherit;
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float, 0 12px 32px rgba(0, 0, 0, 0.28));
    backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
    cursor: pointer;
    transition: transform var(--ha-ui-spring-fast, 200ms ease), color 160ms ease, border-color 160ms ease;
  }

  .ha-dock-action-label {
    display: none;
    font-size: 0.84rem;
    font-weight: 600;
  }

  .ha-dock-action:hover {
    border-color: var(--accent);
  }

  .ha-dock-action:active {
    transform: scale(0.94);
  }

  .ha-dock-action.active {
    color: var(--accent);
    border-color: color-mix(in srgb, var(--accent) 45%, var(--ha-ui-glass-border));
    background: color-mix(in srgb, var(--accent) 16%, var(--ha-ui-glass-elevated));
  }

  .ha-nav-strip button {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
    border: none;
    border-radius: 999px;
    padding: 7px 8px;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 0.69rem;
    font-weight: 600;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    cursor: pointer;
    transition: background 180ms ease, color 180ms ease, transform 140ms ease;
  }

  .ha-nav-strip button .ha-nav-label {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ha-nav-badge {
    font-size: 0.66rem;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 18%, transparent);
    color: var(--accent);
    display: none;
  }

  .ha-nav-strip button:hover {
    color: var(--primary-text-color);
    background: var(--surface-2);
  }

  .ha-nav-strip button.active {
    background: color-mix(in srgb, var(--accent) 14%, transparent);
    color: var(--accent);
  }

  .ha-content {
    max-width: 1280px;
    margin: 0 auto;
    padding: 14px max(12px, env(safe-area-inset-right, 0px)) calc(84px + env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
  }

  .ha-kpi-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 12px;
  }

  .ha-desktop-only {
    display: none;
  }

  .ha-mobile-only {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ha-mobile-row {
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 10px 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }

  @keyframes ha-shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }

  .ha-skeleton {
    border-radius: 10px;
    background: linear-gradient(
      90deg,
      var(--surface-2) 25%,
      color-mix(in srgb, var(--muted) 18%, transparent) 50%,
      var(--surface-2) 75%
    );
    background-size: 200% 100%;
    animation: ha-shimmer 1.3s ease-in-out infinite;
  }

  .ha-toast {
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: calc(76px + env(safe-area-inset-bottom, 0px));
    z-index: 45;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 12px;
    background: var(--ha-ui-glass-elevated, var(--surface));
    color: var(--primary-text-color);
    border: 1px solid var(--ha-ui-glass-border, var(--border));
    border-left: 4px solid var(--accent);
    backdrop-filter: var(--ha-ui-glass-blur, blur(20px));
    -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(20px));
    box-shadow: var(--ha-ui-shadow-float, 0 6px 20px rgba(0, 0, 0, 0.22));
    font-size: 0.85rem;
  }

  .ha-toast.ok {
    border-left-color: var(--pos);
  }

  .ha-toast.err {
    border-left-color: var(--neg);
  }

  .ha-theme-pills {
    display: inline-flex;
    gap: 4px;
    padding: 3px;
    border-radius: 999px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border, var(--border));
  }
  .ha-theme-pill {
    border: none;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 0.72rem;
    font-weight: 600;
    padding: 4px 9px;
    border-radius: 999px;
    cursor: pointer;
  }
  .ha-theme-pill.active {
    background: var(--accent);
    color: var(--accent-fg, #fff);
  }

  @media (min-width: 640px) {
    .ha-kpi-grid {
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 12px;
    }
    .ha-desktop-only {
      display: block;
    }
    .ha-mobile-only {
      display: none;
    }
    .ha-toast {
      left: auto;
      right: 20px;
      bottom: 20px;
      max-width: 420px;
    }
  }

  /* Desktop (>=960px): Adaptive Glass Left Navigation Rail */
  @media (min-width: 960px) {
    .ha-topbar {
      padding-left: calc(var(--ha-rail-width) + 16px);
      padding-right: 18px;
    }
    .ha-dock {
      top: 0;
      bottom: 0;
      left: 0;
      right: auto;
      width: var(--ha-rail-width);
      flex-direction: column;
      justify-content: space-between;
      align-items: stretch;
      padding: 14px 10px 16px;
      background: var(--ha-ui-glass-elevated, var(--surface));
      border-right: 1px solid var(--ha-ui-glass-border, var(--border));
      backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
      -webkit-backdrop-filter: var(--ha-ui-glass-blur, blur(28px) saturate(180%));
      pointer-events: auto;
      gap: 12px;
    }
    .ha-nav-strip {
      max-width: none;
      flex-direction: column;
      justify-content: flex-start;
      gap: 4px;
      padding: 0;
      border-radius: 0;
      background: transparent;
      border: none;
      box-shadow: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    .ha-nav-strip button {
      flex: 0 0 auto;
      flex-direction: row;
      justify-content: flex-start;
      gap: 10px;
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 0.84rem;
    }
    .ha-nav-badge {
      display: inline-block;
      margin-left: auto;
    }
    .ha-dock-action {
      width: 100%;
      height: auto;
      border-radius: 12px;
      padding: 10px 12px;
      justify-content: flex-start;
      box-shadow: none;
      background: var(--surface-2);
    }
    .ha-dock-action-label {
      display: inline;
    }
    .ha-content {
      max-width: none;
      margin-left: var(--ha-rail-width);
      padding: 20px 24px 36px;
    }
  }
`;
function Ut(e) {
	e.dispatchEvent(new CustomEvent("hass-toggle-menu", {
		bubbles: !0,
		composed: !0
	}));
	try {
		((window.parent?.document)?.querySelector("home-assistant"))?.dispatchEvent(new CustomEvent("hass-toggle-menu", {
			bubbles: !0,
			composed: !0
		}));
	} catch {}
}
function Wt() {
	try {
		if (window.parent && window.parent !== window) {
			if (window.parent.history.length > 1) {
				window.parent.history.back();
				return;
			}
			window.parent.location.assign("/");
			return;
		}
	} catch {}
	window.history.length > 1 ? window.history.back() : window.location.assign("/");
}
function Gt(e) {
	let t = zt();
	return e.setAttribute("data-faserf-theme", t), t;
}
function Kt(e) {
	e.host.hasAttribute("data-faserf-theme") || Gt(e.host);
	let t = e.showSidebarToggle ?? !0, n = e.showBack ?? !0;
	return V`
    <header class="ha-topbar">
      <div class="ha-topbar-left">
        ${t ? V`
              <button
                class="ha-icon-btn"
                title="Toggle Home Assistant sidebar"
                aria-label="Toggle Home Assistant sidebar"
                @click=${() => Ut(e.host)}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
                </svg>
              </button>
            ` : U}
        ${n ? V`
              <button
                class="ha-icon-btn"
                title="Back to Home Assistant"
                aria-label="Back to Home Assistant"
                @click=${() => e.onBack ? e.onBack() : Wt()}
              >
                <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
              </button>
            ` : U}
        <div class="ha-topbar-title-wrap">
          <div class="ha-topbar-icon" aria-hidden="true">${e.icon}</div>
          <h1 class="ha-topbar-title">${e.title}</h1>
        </div>
      </div>
      <div class="ha-topbar-right">${e.actions ?? U}</div>
    </header>
  `;
}
function qt(e, t, n, r = "Panel sections", i) {
	let a = V`
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/>
    </svg>
  `;
	return V`
    <div class="ha-dock">
      <nav class="ha-nav-strip" aria-label=${r}>
        ${e.map((e) => V`
            <button
              class=${t === e.id ? "active" : ""}
              aria-current=${t === e.id ? "page" : "false"}
              @click=${() => n(e.id)}
            >
              ${e.icon ?? U}
              <span class="ha-nav-label">${e.shortLabel ?? e.label}</span>
              ${e.badge === void 0 ? U : V`<span class="ha-nav-badge">${e.badge}</span>`}
            </button>
          `)}
      </nav>
      ${i ? V`
            <button
              class="ha-dock-action ${i.active ? "active" : ""}"
              title=${i.label ?? "Settings & About"}
              aria-label=${i.label ?? "Settings & About"}
              @click=${i.onClick}
            >
              ${i.icon ?? a}
              <span class="ha-dock-action-label">${i.label ?? "System"}</span>
            </button>
          ` : U}
    </div>
  `;
}
function Jt(e, t = typeof window < "u" ? window.location.search : "") {
	let n = new URLSearchParams(t), r = n.get("config_entry") || void 0, i = (n.get("tab") || n.get("view") || "").toLowerCase();
	if (r || i === "settings" || i === "config") return {
		tab: "system",
		sysTab: "config",
		entryId: r
	};
	if (i === "about") return {
		tab: "system",
		sysTab: "about"
	};
	if (i === "custom" && e?.customSubpage?.enabled !== !1) return {
		tab: "custom",
		sysTab: "config"
	};
	if (i === "overview" && e?.overviewMode !== "disabled") return {
		tab: "overview",
		sysTab: "config"
	};
	let a = e?.startTab;
	return a === "settings" ? {
		tab: "system",
		sysTab: "config"
	} : a === "about" ? {
		tab: "system",
		sysTab: "about"
	} : a === "custom" && e?.customSubpage?.enabled !== !1 || e?.overviewMode === "disabled" && e?.customSubpage?.enabled !== !1 ? {
		tab: "custom",
		sysTab: "config"
	} : {
		tab: "overview",
		sysTab: "config"
	};
}
// ../../repo-template/frontend-template/node_modules/lit-html/directive.js
var Yt = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Xt = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Zt = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, Qt = class extends Zt {
	constructor(e) {
		if (super(e), this.it = U, e.type !== Yt.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === U || e == null) return this._t = void 0, this.it = e;
		if (e === H) return e;
		if (typeof e != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
		if (e === this.it) return this._t;
		this.it = e;
		let t = [e];
		return t.raw = t, this._t = {
			_$litType$: this.constructor.resultType,
			strings: t,
			values: []
		};
	}
};
Qt.directiveName = "unsafeHTML", Qt.resultType = 1;
var $t = Xt(Qt), en = M`
  .ha-glass-card {
    background: var(--ha-ui-glass-bg);
    border: 1px solid var(--ha-ui-glass-border);
    border-radius: var(--card-radius, 14px);
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-card-box-shadow, 0 4px 18px rgba(0, 0, 0, 0.08));
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    padding: 16px;
    margin-bottom: 12px;
    contain: layout style;
    transition:
      transform var(--ha-ui-spring-fast),
      border-color 160ms ease,
      box-shadow 180ms ease;
  }

  .ha-glass-card.interactive:hover {
    border-color: color-mix(in srgb, var(--accent) 42%, var(--ha-ui-glass-border));
    transform: translate3d(0, -1px, 0);
  }

  .ha-hero-card {
    position: relative;
    overflow: hidden;
    background:
      radial-gradient(
        120% 90% at 10% 0%,
        color-mix(in srgb, var(--accent) 16%, transparent) 0%,
        transparent 60%
      ),
      var(--ha-ui-glass-elevated);
    border: 1px solid color-mix(in srgb, var(--accent) 24%, var(--ha-ui-glass-border));
    border-radius: calc(var(--card-radius, 14px) + 2px);
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-soft);
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    padding: 18px 20px;
    margin-bottom: 14px;
  }

  .ha-hero-eyebrow {
    font-size: 0.74rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
  }

  .ha-hero-value {
    font-size: clamp(1.7rem, 3.6vw, 2.35rem);
    font-weight: 800;
    letter-spacing: -0.03em;
    margin: 4px 0 6px;
    line-height: 1.1;
  }

  .ha-hero-sub {
    font-size: 0.84rem;
    color: var(--muted);
  }

  .ha-ui-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--primary-text-color);
    border: 1px solid transparent;
    white-space: nowrap;
  }

  .ha-ui-pill.pos {
    background: rgba(16, 185, 129, 0.14);
    border-color: rgba(16, 185, 129, 0.25);
    color: var(--pos);
  }

  .ha-ui-pill.neg {
    background: rgba(239, 68, 68, 0.14);
    border-color: rgba(239, 68, 68, 0.25);
    color: var(--neg);
  }

  .ha-ui-pill.warn {
    background: rgba(245, 158, 11, 0.14);
    border-color: rgba(245, 158, 11, 0.25);
    color: var(--warn);
  }

  .ha-ui-pill.accent {
    background: color-mix(in srgb, var(--accent) 16%, transparent);
    border-color: color-mix(in srgb, var(--accent) 30%, transparent);
    color: color-mix(in srgb, var(--accent) 82%, var(--primary-text-color));
  }

  .ha-ui-btn {
    border: 1px solid var(--ha-ui-glass-border);
    border-radius: 10px;
    padding: 8px 14px;
    cursor: pointer;
    font: inherit;
    font-size: 0.84rem;
    font-weight: 600;
    background: var(--surface);
    color: var(--primary-text-color);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition:
      transform 120ms var(--ha-ui-spring),
      border-color 160ms ease,
      background-color 160ms ease;
  }

  .ha-ui-btn:hover:not(:disabled) {
    border-color: var(--accent);
  }

  .ha-ui-btn:active:not(:disabled) {
    transform: scale(0.97);
  }

  .ha-ui-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .ha-ui-btn.primary {
    background: var(--accent);
    color: var(--accent-fg, #ffffff);
    border-color: transparent;
  }

  .ha-ui-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: grid;
    place-items: center;
    padding: 16px;
    background: rgba(0, 0, 0, 0.56);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }

  .ha-ui-modal {
    width: min(560px, 100%);
    max-height: 86vh;
    overflow-y: auto;
    border-radius: 16px;
    background: var(--ha-ui-glass-elevated);
    border: 1px solid var(--ha-ui-glass-border);
    box-shadow: var(--ha-ui-glass-highlight), var(--ha-ui-shadow-float);
    backdrop-filter: var(--ha-ui-glass-blur);
    -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    padding: 18px 20px;
    animation: ha-modal-in 240ms var(--ha-ui-spring) both;
  }

  .ha-ui-empty {
    text-align: center;
    padding: 28px 16px;
    color: var(--muted);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .ha-ui-empty-title {
    font-size: 0.96rem;
    font-weight: 600;
    color: var(--primary-text-color);
  }

  .ha-ui-skeleton {
    position: relative;
    overflow: hidden;
    border-radius: 12px;
    background: var(--surface-2);
    contain: strict;
  }

  .ha-ui-skeleton::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent 0%,
      color-mix(in srgb, var(--muted) 16%, transparent) 50%,
      transparent 100%
    );
    animation: ha-shimmer-gpu 1.35s var(--ha-ui-spring) infinite;
    will-change: transform;
  }

  @keyframes ha-shimmer-gpu {
    from {
      transform: translate3d(-100%, 0, 0);
    }
    to {
      transform: translate3d(100%, 0, 0);
    }
  }
`;
function q(e, t = "neutral") {
	return V`<span class="ha-ui-pill ${t === "neutral" ? "" : t}">${e}</span>`;
}
function tn(e) {
	return V`
    <section class="ha-hero-card gpu-layer">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
        <div>
          <div class="ha-hero-eyebrow">${e.eyebrow}</div>
          <div class="ha-hero-value">${e.value}</div>
          ${e.subtitle ? V`<div class="ha-hero-sub">${e.subtitle}</div>` : U}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          ${e.badge ?? U}
          ${e.actions ?? U}
        </div>
      </div>
    </section>
  `;
}
function nn(e = 4, t = 88) {
	return V`
    <div class="ha-kpi-grid" aria-busy="true" aria-label="Loading">
      ${Array.from({ length: e }).map(() => V`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function rn(e = 4, t = 44) {
	return V`
    <div style="display:flex;flex-direction:column;gap:8px" aria-busy="true">
      ${Array.from({ length: e }).map(() => V`<div class="ha-ui-skeleton" style="height:${t}px"></div>`)}
    </div>
  `;
}
function J(e) {
	return V`
    <div class="ha-ui-empty">
      <div class="ha-ui-empty-title">${e.title}</div>
      ${e.subtitle ? V`<div style="font-size:0.84rem;max-width:380px">${e.subtitle}</div>` : U}
      ${e.actionLabel && e.onAction ? V`<button class="ha-ui-btn primary" @click=${e.onAction}>${e.actionLabel}</button>` : U}
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/about-view.js
var an = M`
  .ha-subtabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 14px;
  }
  .ha-subtab {
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--muted);
    border-radius: 999px;
    padding: 6px 14px;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 180ms var(--ha-ui-spring);
  }
  .ha-subtab.active {
    background: var(--accent);
    color: var(--accent-fg, #fff);
    border-color: transparent;
  }
  .ha-link-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 10px;
    margin-bottom: 12px;
  }
  .ha-link-tile {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
    color: var(--primary-text-color);
    text-decoration: none;
    transition: transform var(--ha-ui-spring-fast), border-color 180ms ease;
  }
  .ha-link-tile:hover {
    border-color: var(--accent);
    transform: translate3d(0, -1px, 0);
  }
  .ha-md h4 {
    margin: 14px 0 6px;
    font-size: 0.94rem;
    color: var(--primary-text-color);
  }
  .ha-md p,
  .ha-md li {
    font-size: 0.85rem;
    line-height: 1.55;
    color: var(--primary-text-color);
  }
  .ha-md code {
    padding: 1px 5px;
    border-radius: 5px;
    background: var(--surface-2);
    font-size: 0.8em;
  }
  .ha-md pre {
    overflow-x: auto;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
    font-size: 0.78rem;
  }
  .ha-md a {
    color: var(--accent);
  }
  .ha-issue-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 0;
    border-bottom: 1px solid var(--ha-ui-glass-border);
    text-decoration: none;
    color: inherit;
  }
  .ha-issue-row:last-child {
    border-bottom: none;
  }
  .ha-issue-row:hover strong {
    color: var(--accent);
  }
`;
async function on(e) {
	if (!e) return [];
	let t = await fetch(`https://api.github.com/repos/${e}/issues?state=open&per_page=8`, { headers: { Accept: "application/vnd.github+json" } });
	if (!t.ok) throw Error(`GitHub API ${t.status}`);
	return (await t.json()).filter((e) => !e.pull_request);
}
function sn(e, t, n, r) {
	let i = e.issueTracker ? `${e.issueTracker.replace(/\/$/, "")}/new/choose` : "";
	return V`
    <div class="ha-tab-enter">
      ${tn({
		eyebrow: e.domain,
		value: e.name,
		subtitle: `License: ${e.license}${e.codeowners.length ? ` • Maintainers: ${e.codeowners.join(", ")}` : ""}`,
		badge: q(`v${e.version}`, "accent"),
		actions: i ? V`
              <a class="ha-ui-btn primary" href=${i} target="_blank" rel="noopener noreferrer">
                Report Issue
              </a>
            ` : void 0
	})}

      <div class="ha-subtabs" role="tablist" aria-label="About sections">
        <button class="ha-subtab ${t.subTab === "overview" ? "active" : ""}" @click=${() => n({ subTab: "overview" })}>
          Overview & Credits
        </button>
        <button class="ha-subtab ${t.subTab === "readme" ? "active" : ""}" @click=${() => n({ subTab: "readme" })}>
          README (${e.readmeSections.length})
        </button>
        <button class="ha-subtab ${t.subTab === "issues" ? "active" : ""}" @click=${() => n({ subTab: "issues" })}>
          Open Issues ${t.issues ? `(${t.issues.length})` : ""}
        </button>
      </div>

      ${t.subTab === "overview" ? V`
            <div class="ha-link-grid">
              ${e.documentation ? V`
                    <a class="ha-link-tile" href=${e.documentation} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Repository</span>
                      <strong>GitHub & Docs ↗</strong>
                    </a>
                  ` : U}
              ${e.issueTracker ? V`
                    <a class="ha-link-tile" href=${e.issueTracker} target="_blank" rel="noopener noreferrer">
                      <span class="ha-hero-eyebrow">Support</span>
                      <strong>Issue Tracker ↗</strong>
                    </a>
                  ` : U}
              <div class="ha-link-tile">
                <span class="ha-hero-eyebrow">License</span>
                <strong>${e.license}</strong>
              </div>
            </div>

            <div class="ha-glass-card">
              <div class="ha-hero-eyebrow">Credits & Attribution</div>
              <p style="margin:8px 0 0;font-size:0.86rem;line-height:1.55">
                Powered by the
                <a href="https://github.com/FaserF/repo-template" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-weight:600;text-decoration:none">
                  HA-UI Standard (FaserF/repo-template) ↗
                </a>
                — a unified, glassmorphic Home Assistant panel &amp; configuration framework maintained by
                <a href="https://github.com/FaserF" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-weight:600;text-decoration:none">@FaserF</a>${e.codeowners.length ? ` (${e.codeowners.join(", ")})` : ""}.
              </p>
              ${e.credits.length ? V`
                    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
                      ${e.credits.map((e) => q(e, "neutral"))}
                    </div>
                  ` : U}
            </div>
          ` : t.subTab === "readme" ? cn(e, t, n) : ln(e, t, i, r)}
    </div>
  `;
}
function cn(e, t, n) {
	if (!e.readmeSections.length) return J({
		title: "No README found",
		subtitle: "Add a README.md to the repository root."
	});
	let r = e.readmeSections.find((e) => e.id === t.readmeSectionId) ?? e.readmeSections[0];
	return V`
    <div class="ha-subtabs" aria-label="README chapters">
      ${e.readmeSections.map((e) => V`
          <button
            class="ha-subtab ${e.id === r.id ? "active" : ""}"
            @click=${() => n({ readmeSectionId: e.id })}
          >
            ${e.title}
          </button>
        `)}
    </div>
    <div class="ha-glass-card ha-md">
      <h3 style="margin:0 0 8px;font-size:1.05rem">${r.title}</h3>
      ${$t(r.html)}
    </div>
  `;
}
function ln(e, t, n, r) {
	if (t.issuesLoading) return rn(4, 52);
	if (t.issuesError) return J({
		title: "Could not load GitHub issues",
		subtitle: t.issuesError,
		actionLabel: r ? "Retry" : void 0,
		onAction: r
	});
	let i = t.issues ?? [];
	return i.length ? V`
    <div class="ha-glass-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span class="ha-hero-eyebrow">Open GitHub Issues (${e.githubRepo})</span>
        ${r ? V`<button class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem" @click=${r}>Refresh</button>` : U}
      </div>
      ${i.map((e) => V`
          <a class="ha-issue-row" href=${e.html_url} target="_blank" rel="noopener noreferrer">
            <div>
              <strong>#${e.number} ${e.title}</strong>
              <div style="font-size:0.76rem;color:var(--muted);margin-top:3px">
                Opened ${e.created_at.slice(0, 10)}
              </div>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              ${(e.labels ?? []).slice(0, 2).map((e) => q(e.name, "accent"))}
            </div>
          </a>
        `)}
    </div>
  ` : J({
		title: "No Open Issues",
		subtitle: e.githubRepo ? `Everything looks clean in ${e.githubRepo}.` : "No GitHub repository linked.",
		actionLabel: n ? "Open New Issue" : void 0,
		onAction: n ? () => window.open(n, "_blank", "noopener,noreferrer") : void 0
	});
}
M`
  .ha-md-rich {
    font-size: 0.88rem;
    line-height: 1.52;
    word-break: break-word;
  }
  .ha-md-rich h1,
  .ha-md-rich h2,
  .ha-md-rich h3,
  .ha-md-rich h4 {
    margin: 10px 0 4px;
    font-weight: 700;
    line-height: 1.3;
  }
  .ha-md-rich p {
    margin: 0 0 8px;
  }
  .ha-md-rich p:last-child {
    margin-bottom: 0;
  }
  .ha-md-rich ul,
  .ha-md-rich ol {
    margin: 4px 0 8px;
    padding-left: 20px;
  }
  .ha-md-rich blockquote {
    margin: 6px 0;
    padding: 6px 12px;
    border-left: 3px solid var(--accent);
    background: var(--surface-2);
    border-radius: 0 8px 8px 0;
    color: var(--muted);
  }
  .ha-md-rich code {
    font-family: var(--paper-font-code_-_font-family, ui-monospace, SFMono-Regular, monospace);
    font-size: 0.82em;
    padding: 1px 5px;
    border-radius: 5px;
    background: var(--surface-2);
  }
  .ha-md-rich pre {
    margin: 8px 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: rgba(0, 0, 0, 0.28);
    border: 1px solid var(--ha-ui-glass-border);
    overflow-x: auto;
    font-size: 0.8rem;
  }
  .ha-md-rich pre code {
    background: transparent;
    padding: 0;
  }
  .ha-md-rich table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0;
    font-size: 0.82rem;
  }
  .ha-md-rich th,
  .ha-md-rich td {
    padding: 6px 8px;
    border: 1px solid var(--ha-ui-glass-border);
    text-align: left;
  }
  .ha-file-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 1px 8px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 14%, transparent);
    border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
    color: var(--accent);
    font-family: var(--paper-font-code_-_font-family, ui-monospace, monospace);
    font-size: 0.78em;
    cursor: pointer;
    text-decoration: none;
  }
`, M`
    .ha-chat-shell {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .ha-chat-feed {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 58vh;
      overflow-y: auto;
      padding: 4px 2px;
    }
    .ha-chat-msg {
      max-width: min(88%, 680px);
      padding: 11px 14px;
      border-radius: 16px;
      border: 1px solid var(--ha-ui-glass-border);
      background: var(--ha-ui-glass-bg);
      backdrop-filter: var(--ha-ui-glass-blur);
      -webkit-backdrop-filter: var(--ha-ui-glass-blur);
      animation: ha-tab-enter 220ms var(--ha-ui-spring) both;
    }
    .ha-chat-msg.user {
      align-self: flex-end;
      background: color-mix(in srgb, var(--accent) 18%, var(--ha-ui-glass-elevated));
      border-color: color-mix(in srgb, var(--accent) 34%, var(--ha-ui-glass-border));
      border-bottom-right-radius: 5px;
    }
    .ha-chat-msg.assistant {
      align-self: flex-start;
      border-bottom-left-radius: 5px;
    }
    .ha-chat-msg.system {
      align-self: center;
      max-width: 100%;
      font-size: 0.8rem;
      color: var(--muted);
    }
    .ha-chat-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.72rem;
      color: var(--muted);
      margin-bottom: 5px;
    }
    .ha-chat-time {
      font-size: 0.68rem;
      color: var(--muted);
      text-align: right;
      margin-top: 5px;
      opacity: 0.78;
    }
    .ha-steps-card,
    .ha-tool-group {
      margin-top: 8px;
      padding: 8px 10px;
      border-radius: 12px;
      background: var(--surface-2);
      border: 1px solid var(--ha-ui-glass-border);
      font-size: 0.8rem;
    }
    .ha-step-row {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 3px 0;
    }
    .ha-diff-block {
      margin-top: 8px;
      padding: 8px 10px;
      border-radius: 10px;
      background: rgba(0, 0, 0, 0.25);
      border: 1px solid var(--ha-ui-glass-border);
      font-family: var(--paper-font-code_-_font-family, ui-monospace, monospace);
      font-size: 0.76rem;
      white-space: pre-wrap;
      overflow-x: auto;
    }
    .ha-quick-replies {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .ha-chat-composer {
      display: flex;
      gap: 8px;
      align-items: flex-end;
      padding: 8px;
      border-radius: 16px;
      background: var(--ha-ui-glass-elevated);
      border: 1px solid var(--ha-ui-glass-border);
      backdrop-filter: var(--ha-ui-glass-blur);
      -webkit-backdrop-filter: var(--ha-ui-glass-blur);
    }
    .ha-chat-input {
      flex: 1 1 auto;
      min-height: 40px;
      max-height: 150px;
      resize: vertical;
      border: none;
      background: transparent;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 0.88rem;
      padding: 6px 8px;
      outline: none;
    }
  `;
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/config-view.js
var un = M`
  .ha-cfg-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 14px;
  }
  .ha-cfg-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .ha-cfg-label {
    font-size: 0.81rem;
    font-weight: 600;
    color: var(--primary-text-color);
  }
  .ha-cfg-info-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--muted);
    font-size: 0.72rem;
    font-weight: 700;
    cursor: pointer;
    flex-shrink: 0;
    transition: border-color 150ms ease, color 150ms ease, background 150ms ease;
  }
  .ha-cfg-info-btn:hover,
  .ha-cfg-info-btn.active {
    border-color: var(--accent);
    color: var(--accent);
    background: color-mix(in srgb, var(--accent) 14%, transparent);
  }
  .ha-cfg-info-box {
    padding: 10px 12px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--accent) 8%, var(--surface-2));
    border: 1px solid color-mix(in srgb, var(--accent) 28%, var(--ha-ui-glass-border));
    font-size: 0.78rem;
    line-height: 1.45;
    color: var(--primary-text-color);
  }
  .ha-cfg-info-links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }
  .ha-cfg-input,
  .ha-cfg-select,
  .ha-cfg-textarea {
    width: 100%;
    padding: 9px 12px;
    border-radius: 10px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.86rem;
    outline: none;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .ha-cfg-input:focus,
  .ha-cfg-select:focus,
  .ha-cfg-textarea:focus {
    border-color: var(--accent);
    box-shadow: var(--ha-ui-focus-ring);
  }
  .ha-cfg-toggle-card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 11px 13px;
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
    margin-bottom: 12px;
  }
  .ha-cfg-toggle-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .ha-switch {
    position: relative;
    display: inline-flex;
    align-items: center;
    width: 44px;
    height: 24px;
    flex-shrink: 0;
    cursor: pointer;
  }
  .ha-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }
  .ha-switch-track {
    position: absolute;
    inset: 0;
    border-radius: 999px;
    background: color-mix(in srgb, var(--muted) 35%, transparent);
    border: 1px solid var(--ha-ui-glass-border);
    transition: background 180ms ease, border-color 180ms ease;
  }
  .ha-switch-track::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.25);
    transition: transform 180ms var(--ha-ui-spring);
  }
  .ha-switch input:checked + .ha-switch-track {
    background: var(--accent);
    border-color: transparent;
  }
  .ha-switch input:checked + .ha-switch-track::after {
    transform: translateX(20px);
  }
  .ha-cfg-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .ha-cfg-pill-opt {
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--muted);
    border-radius: 10px;
    padding: 7px 12px;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 150ms ease;
  }
  .ha-cfg-pill-opt.active {
    background: color-mix(in srgb, var(--accent) 18%, transparent);
    color: var(--accent);
    border-color: color-mix(in srgb, var(--accent) 50%, transparent);
  }
  .ha-cfg-range-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .ha-cfg-range-row input[type="range"] {
    flex: 1 1 auto;
    accent-color: var(--accent);
  }
  .ha-cfg-menu-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 10px;
  }
  .ha-cfg-menu-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 14px;
    border-radius: 12px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--surface-2);
    color: var(--primary-text-color);
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition: border-color 160ms ease, transform var(--ha-ui-spring-fast);
  }
  .ha-cfg-menu-card:hover {
    border-color: var(--accent);
    transform: translate3d(0, -1px, 0);
  }
  .ha-cfg-err {
    font-size: 0.77rem;
    color: var(--neg);
    margin-top: 2px;
  }
  .ha-cfg-step-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--ha-ui-glass-border);
  }
`;
function dn(e) {
	let t = {};
	for (let n of e?.data_schema ?? []) {
		let e = n.description?.suggested_value;
		e === void 0 ? n.default === void 0 ? n.type === "boolean" || n.selector?.boolean !== void 0 ? t[n.name] = !1 : n.selector?.select?.multiple ? t[n.name] = [] : t[n.name] = "" : t[n.name] = n.default : t[n.name] = e;
	}
	return t;
}
async function fn(e, t, n) {
	let r = await e.callApi("GET", `config/config_entries/entry?domain=${encodeURIComponent(t)}`);
	if (!r.length) return {
		entries: [],
		flow: null,
		values: {},
		stepHistory: [],
		loading: !1
	};
	let i = r.find((e) => e.entry_id === n) ?? r[0];
	if (i.supports_options === !1) return {
		entries: r,
		selectedEntryId: i.entry_id,
		flow: null,
		values: {},
		stepHistory: [],
		loading: !1
	};
	let a = await e.callApi("POST", "config/config_entries/options/flow", { handler: i.entry_id }), o = {};
	if (e.callWS) try {
		o = (await e.callWS({
			type: "frontend/get_translations",
			category: "options",
			integration: t,
			language: e.language || "en"
		}))?.resources ?? {};
	} catch {
		o = {};
	}
	return {
		entries: r,
		selectedEntryId: i.entry_id,
		flow: a,
		stepHistory: a.step_id ? [a.step_id] : [],
		values: dn(a),
		liveTranslations: o,
		loading: !1,
		error: ""
	};
}
async function pn(e, t, n) {
	return e.callApi("POST", `config/config_entries/options/flow/${t}`, n);
}
async function mn(e, t) {
	await e.callApi("POST", `config/config_entries/entry/${encodeURIComponent(t)}/reload`);
}
function hn(e) {
	return e.replace(/_/g, " ").replace(/\b\w/g, (e) => e.toUpperCase());
}
function gn(e, t, n, r, i) {
	let a = t ? n?.fieldDocs?.steps?.[t] : void 0, o = r && t ? i?.[`component.${r}.options.step.${t}.data.${e}`] : void 0, s = r && t ? i?.[`component.${r}.options.step.${t}.data_description.${e}`] : void 0;
	return {
		label: o || a?.data?.[e] || n?.fieldDocs?.flatLabels?.[e] || hn(e),
		description: s || a?.dataDescriptions?.[e] || n?.fieldDocs?.flatDescriptions?.[e] || void 0
	};
}
function _n(e, t, n, r) {
	if (!n) return U;
	let i = r?.meta, a = [`Type: ${e.type || "custom"}`];
	e.default !== void 0 && e.default !== "" && a.push(`Default: ${String(e.default)}`);
	let o = e.selector?.number?.min ?? e.valueMin, s = e.selector?.number?.max ?? e.valueMax;
	return (o !== void 0 || s !== void 0) && a.push(`Range: ${o ?? "—"} .. ${s ?? "—"}`), V`
    <div class="ha-cfg-info-box">
      <div>${t || "No detailed inline description configured for this setting."}</div>
      <div style="font-size:0.72rem;color:var(--muted);margin-top:5px">${a.join(" • ")}</div>
      <div class="ha-cfg-info-links">
        ${r?.onOpenReadme && i?.readmeConfigSectionId ? V`
              <button
                type="button"
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem"
                @click=${() => r.onOpenReadme?.(i.readmeConfigSectionId)}
              >
                Open README & Config
              </button>
            ` : U}
        ${i?.documentation ? V`
              <a
                class="ha-ui-btn"
                style="padding:4px 10px;font-size:0.74rem"
                href=${i.documentation}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Docs ↗
              </a>
            ` : U}
      </div>
    </div>
  `;
}
function vn(e, t, n) {
	return n ? V`
    <button
      type="button"
      class="ha-cfg-info-btn ${t ? "active" : ""}"
      title="Show setting details & documentation"
      aria-expanded=${t ? "true" : "false"}
      @click=${(t) => {
		t.preventDefault(), t.stopPropagation(), n(e);
	}}
    >
      i
    </button>
  ` : U;
}
function yn(e, t, n, r, i, a, o) {
	let s = zt(), c = a ? V`
        <div class="ha-glass-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div>
              <div class="ha-hero-eyebrow">Appearance (This Device)</div>
              <div style="font-size:0.82rem;color:var(--muted);margin-top:2px">Choose your preferred theme preset.</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${Lt.map((e) => V`
                  <button
                    class="ha-ui-btn ${s === e.id ? "primary" : ""}"
                    style="padding:6px 12px;font-size:0.78rem"
                    @click=${() => {
		Bt(e.id, a), a.requestUpdate?.();
	}}
                  >
                    ${e.label}
                  </button>
                `)}
            </div>
          </div>
        </div>
      ` : U;
	if (t.loading) return V`${c}${rn(4, 54)}`;
	let l = t.entries ?? [];
	if (!l.length) return V`${c}${J({
		title: "No Config Entries Found",
		subtitle: `Configure ${e} in Home Assistant Settings -> Devices & Services.`,
		actionLabel: "Open HA Integrations",
		onAction: () => window.parent?.location?.assign("/config/integrations")
	})}`;
	let u = l.find((e) => e.entry_id === t.selectedEntryId) ?? l[0], d = t.flow, f = d?.data_schema ?? [], p = d?.step_id ? o?.meta?.fieldDocs?.steps?.[d.step_id] : void 0, m = p?.title || (d?.step_id ? hn(d.step_id) : "Options");
	return V`
    <div class="ha-tab-enter">
      ${c}
      ${tn({
		eyebrow: "Integration Settings",
		value: u.title || e,
		subtitle: `Entry state: ${u.state}${d?.step_id ? ` • Step: ${m}` : ""}`,
		badge: q(u.state === "loaded" ? "Loaded" : u.state, u.state === "loaded" ? "pos" : "warn"),
		actions: V`
          ${o?.onReloadEntry ? V`
                <button
                  class="ha-ui-btn"
                  ?disabled=${t.reloadingEntry}
                  @click=${() => o.onReloadEntry?.(u.entry_id)}
                >
                  ${t.reloadingEntry ? "Reloading..." : "Reload Entry"}
                </button>
              ` : U}
          <a class="ha-ui-btn" href=${`/config/integrations/integration/${e}`} target="_top">
            HA Settings ↗
          </a>
        `
	})}

      ${l.length > 1 ? V`
            <div class="ha-glass-card">
              <label class="ha-cfg-label" for="ha-cfg-entry">Config Entry</label>
              <select
                id="ha-cfg-entry"
                class="ha-cfg-select"
                style="margin-top:6px"
                .value=${u.entry_id}
                @change=${(e) => i(e.target.value)}
              >
                ${l.map((e) => V`<option value=${e.entry_id}>${e.title}</option>`)}
              </select>
            </div>
          ` : U}

      <div class="ha-glass-card">
        ${d?.type === "create_entry" ? J({
		title: "Settings Saved",
		subtitle: "Your configuration changes have been applied.",
		actionLabel: "Re-open Options",
		onAction: () => i(u.entry_id)
	}) : d?.type === "abort" ? J({
		title: "Options Flow Aborted",
		subtitle: d.reason ? `Reason: ${d.reason}` : "The configuration flow ended.",
		actionLabel: "Restart Flow",
		onAction: () => i(u.entry_id)
	}) : d?.type === "menu" && d.menu_options ? bn(d, m, p?.description, o) : f.length ? V`
                    <div class="ha-cfg-step-head">
                      <div>
                        <strong style="font-size:0.96rem">${m}</strong>
                        ${p?.description ? V`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${p.description}</div>` : U}
                      </div>
                      ${(t.stepHistory?.length ?? 0) > 1 ? q(`Step ${t.stepHistory?.length}`, "accent") : U}
                    </div>
                    ${d?.errors?.base ? V`<div class="ha-cfg-err" style="margin-bottom:10px">${d.errors.base}</div>` : U}
                    ${f.map((e) => xn(e, t.values[e.name], t, d?.step_id, d?.errors?.[e.name], n, o))}
                    ${t.error ? V`<div class="ha-cfg-err" style="margin-bottom:10px">${t.error}</div>` : U}
                    ${t.savedMsg ? V`<div style="color:var(--pos);font-size:0.84rem;margin-bottom:10px">${t.savedMsg}</div>` : U}
                    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">
                      <button class="ha-ui-btn" ?disabled=${t.saving} @click=${() => i(u.entry_id)}>
                        Reset
                      </button>
                      <button class="ha-ui-btn primary" ?disabled=${t.saving} @click=${r}>
                        ${t.saving ? "Applying..." : "Save & Continue"}
                      </button>
                    </div>
                  ` : J({
		title: "No Inline Options Available",
		subtitle: "This integration uses entity-based or zero-config settings.",
		actionLabel: "Open in HA Settings",
		onAction: () => window.parent?.location?.assign(`/config/integrations/integration/${e}`)
	})}
      </div>
    </div>
  `;
}
function bn(e, t, n, r) {
	let i = e.menu_options ?? [], a = Array.isArray(i) ? i.map((e) => [e, hn(e)]) : Object.entries(i).map(([e, t]) => [e, String(t)]);
	return V`
    <div class="ha-cfg-step-head">
      <div>
        <strong style="font-size:0.96rem">${t}</strong>
        ${n ? V`<div style="font-size:0.8rem;color:var(--muted);margin-top:2px">${n}</div>` : U}
      </div>
      ${q("Choose Action", "accent")}
    </div>
    <div class="ha-cfg-menu-grid">
      ${a.map(([e, t]) => V`
          <button
            type="button"
            class="ha-cfg-menu-card"
            @click=${() => r?.onSelectMenu?.(e)}
          >
            <strong style="font-size:0.9rem">${t}</strong>
            <span style="font-size:0.75rem;color:var(--muted)">Open ${t} step →</span>
          </button>
        `)}
    </div>
  `;
}
function xn(e, t, n, r, i, a, o) {
	let { label: s, description: c } = gn(e.name, r, o?.meta, o?.meta?.domain, n.liveTranslations), l = !!n.openInfoKeys?.[e.name], u = vn(e.name, l, o?.onToggleInfo), d = _n(e, c, l, o), f = i ? V`<div class="ha-cfg-err">${i}</div>` : U;
	if (e.type === "boolean" || e.selector?.boolean !== void 0) return V`
      <div class="ha-cfg-toggle-card">
        <div class="ha-cfg-toggle-top">
          <div style="display:flex;align-items:center;gap:8px;min-width:0">
            <span class="ha-cfg-label">${s}</span>
            ${u}
          </div>
          <label class="ha-switch">
            <input
              type="checkbox"
              .checked=${!!t}
              @change=${(t) => a(e.name, t.target.checked)}
            />
            <span class="ha-switch-track"></span>
          </label>
        </div>
        ${d}
        ${f}
      </div>
    `;
	let p = e.selector?.select, m = e.options ?? p?.options;
	if (m) {
		let n = Array.isArray(m) ? m.map((e) => Array.isArray(e) ? [String(e[0]), String(e[1])] : e && typeof e == "object" && "value" in e ? [String(e.value), String(e.label ?? e.value)] : [String(e), String(e)]) : Object.entries(m).map(([e, t]) => [e, String(t)]);
		if (p?.multiple) {
			let r = Array.isArray(t) ? t.map(String) : [];
			return V`
        <div class="ha-cfg-field">
          <div class="ha-cfg-label-row">
            <label class="ha-cfg-label">${s}</label>
            ${u}
          </div>
          ${d}
          <div class="ha-cfg-pills">
            ${n.map(([t, n]) => {
				let i = r.includes(t);
				return V`
                <button
                  type="button"
                  class="ha-cfg-pill-opt ${i ? "active" : ""}"
                  @click=${() => {
					let n = i ? r.filter((e) => e !== t) : [...r, t];
					a(e.name, n);
				}}
                >
                  ${n}
                </button>
              `;
			})}
          </div>
          ${f}
        </div>
      `;
		}
		if (n.length > 0 && n.length <= 4) {
			let r = String(t ?? "");
			return V`
        <div class="ha-cfg-field">
          <div class="ha-cfg-label-row">
            <label class="ha-cfg-label">${s}</label>
            ${u}
          </div>
          ${d}
          <div class="ha-cfg-pills">
            ${n.map(([t, n]) => V`
                <button
                  type="button"
                  class="ha-cfg-pill-opt ${r === t ? "active" : ""}"
                  @click=${() => a(e.name, t)}
                >
                  ${n}
                </button>
              `)}
          </div>
          ${f}
        </div>
      `;
		}
		return V`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}</label>
          ${u}
        </div>
        ${d}
        <select
          class="ha-cfg-select"
          .value=${String(t ?? "")}
          @change=${(t) => a(e.name, t.target.value)}
        >
          ${n.map(([e, n]) => V`<option value=${e} ?selected=${String(t ?? "") === e}>${n}</option>`)}
        </select>
        ${f}
      </div>
    `;
	}
	if (e.selector?.entity && o?.hass?.states) {
		let n = e.selector.entity.domain, r = Object.keys(o.hass.states).filter((e) => !n || e.startsWith(`${n}.`)).sort();
		return V`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}</label>
          ${u}
        </div>
        ${d}
        <select
          class="ha-cfg-select"
          .value=${String(t ?? "")}
          @change=${(t) => a(e.name, t.target.value)}
        >
          <option value="">— Select Entity —</option>
          ${r.map((e) => {
			let n = o.hass?.states?.[e]?.attributes?.friendly_name;
			return V`<option value=${e} ?selected=${String(t ?? "") === e}>${n ? `${n} (${e})` : e}</option>`;
		})}
        </select>
        ${f}
      </div>
    `;
	}
	let h = e.selector?.number;
	if (e.type === "integer" || e.type === "float" || h) {
		let n = h?.min ?? e.valueMin, r = h?.max ?? e.valueMax, i = h?.step ?? (e.type === "float" ? .1 : 1), o = h?.unit_of_measurement, c = n !== void 0 && r !== void 0 && r > n, l = Number(t ?? n ?? 0);
		return V`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}${o ? ` (${o})` : ""}</label>
          ${u}
        </div>
        ${d}
        <div class="ha-cfg-range-row">
          ${c ? V`
                <input
                  type="range"
                  min=${n}
                  max=${r}
                  step=${i}
                  .value=${String(l)}
                  @input=${(t) => a(e.name, Number(t.target.value))}
                />
              ` : U}
          <input
            class="ha-cfg-input"
            style=${c ? "max-width:110px" : ""}
            type="number"
            min=${n ?? U}
            max=${r ?? U}
            step=${i}
            .value=${String(t ?? "")}
            @input=${(t) => {
			let n = t.target.value;
			a(e.name, n === "" ? 0 : Number(n));
		}}
          />
        </div>
        ${f}
      </div>
    `;
	}
	if (e.selector?.object !== void 0) return V`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}</label>
          ${u}
        </div>
        ${d}
        <textarea
          class="ha-cfg-textarea"
          rows="4"
          .value=${typeof t == "string" ? t : JSON.stringify(t ?? {}, null, 2)}
          @change=${(t) => {
		let n = t.target.value;
		try {
			a(e.name, JSON.parse(n));
		} catch {
			a(e.name, n);
		}
	}}
        ></textarea>
        ${f}
      </div>
    `;
	if (e.selector?.text?.multiline) return V`
      <div class="ha-cfg-field">
        <div class="ha-cfg-label-row">
          <label class="ha-cfg-label">${s}</label>
          ${u}
        </div>
        ${d}
        <textarea
          class="ha-cfg-textarea"
          rows="3"
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}
        ></textarea>
        ${f}
      </div>
    `;
	let ee = e.selector?.text?.type === "password" || /token|password|secret|api_key|passphrase/i.test(e.name), te = !!n.revealedSecrets?.[e.name];
	return V`
    <div class="ha-cfg-field">
      <div class="ha-cfg-label-row">
        <label class="ha-cfg-label">${s}</label>
        ${u}
      </div>
      ${d}
      <div style="display:flex;gap:6px;align-items:center">
        <input
          class="ha-cfg-input"
          type=${ee && !te ? "password" : "text"}
          .value=${String(t ?? "")}
          @input=${(t) => a(e.name, t.target.value)}
        />
        ${ee && o?.onToggleSecret ? V`
              <button
                type="button"
                class="ha-ui-btn"
                style="padding:8px 10px;font-size:0.76rem"
                @click=${() => o.onToggleSecret?.(e.name)}
              >
                ${te ? "Hide" : "Show"}
              </button>
            ` : U}
      </div>
      ${f}
    </div>
  `;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/controls.js
var Sn = M`
  .ha-filter-bar {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 12px;
  }
  .ha-filter-top {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .ha-search-wrap {
    position: relative;
    flex: 1 1 220px;
    min-width: 0;
  }
  .ha-search-input {
    width: 100%;
    padding: 9px 12px 9px 34px;
    border-radius: 12px;
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--primary-text-color);
    font: inherit;
    font-size: 0.86rem;
    outline: none;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .ha-search-input:focus {
    border-color: var(--accent);
    box-shadow: var(--ha-ui-focus-ring);
  }
  .ha-search-icon {
    position: absolute;
    left: 11px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--muted);
    pointer-events: none;
  }
  .ha-chip-row {
    display: flex;
    align-items: center;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: none;
  }
  .ha-chip-row::-webkit-scrollbar {
    display: none;
  }
  .ha-chip {
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--muted);
    border-radius: 999px;
    padding: 5px 12px;
    font: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: all 160ms var(--ha-ui-spring);
  }
  .ha-chip.active {
    background: color-mix(in srgb, var(--accent) 18%, transparent);
    color: var(--accent);
    border-color: color-mix(in srgb, var(--accent) 42%, transparent);
  }
  .ha-seg {
    display: inline-flex;
    padding: 3px;
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
    gap: 2px;
  }
  .ha-seg button {
    border: none;
    border-radius: 9px;
    padding: 6px 12px;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 150ms ease, color 150ms ease;
  }
  .ha-seg button.active {
    background: var(--ha-ui-glass-elevated);
    color: var(--primary-text-color);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
  }
  .ha-prog-track {
    height: 8px;
    border-radius: 999px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .ha-prog-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--accent);
    transition: width 320ms var(--ha-ui-spring);
  }
  .ha-prog-fill.pos { background: var(--pos); }
  .ha-prog-fill.warn { background: var(--warn); }
  .ha-prog-fill.neg { background: var(--neg); }

  .ha-table-wrap {
    overflow-x: auto;
    border-radius: 12px;
  }
  .ha-data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.85rem;
  }
  .ha-data-table th {
    text-align: left;
    font-size: 0.74rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--muted);
    padding: 9px 10px;
    border-bottom: 1px solid var(--ha-ui-glass-border);
    white-space: nowrap;
  }
  .ha-data-table td {
    padding: 10px;
    border-bottom: 1px solid color-mix(in srgb, var(--ha-ui-glass-border) 65%, transparent);
    vertical-align: middle;
  }
  .ha-data-table tr:last-child td {
    border-bottom: none;
  }
  .ha-data-table tr:hover td {
    background: color-mix(in srgb, var(--surface-2) 60%, transparent);
  }
  .ha-mobile-cards {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .ha-mobile-card {
    padding: 12px;
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid var(--ha-ui-glass-border);
  }
  @media (min-width: 640px) {
    .ha-mobile-cards {
      display: none;
    }
  }
  @media (max-width: 639px) {
    .ha-table-wrap {
      display: none;
    }
  }

  .ha-drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 65;
    background: rgba(0, 0, 0, 0.52);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    display: flex;
    justify-content: flex-end;
    align-items: flex-end;
  }
  .ha-drawer {
    width: 100%;
    max-height: 84vh;
    overflow-y: auto;
    border-radius: 20px 20px 0 0;
    background: var(--ha-ui-glass-elevated);
    border-top: 1px solid var(--ha-ui-glass-border);
    box-shadow: var(--ha-ui-shadow-float);
    padding: 18px 18px calc(18px + env(safe-area-inset-bottom, 0px));
    animation: ha-modal-in 220ms var(--ha-ui-spring) both;
  }
  @media (min-width: 640px) {
    .ha-drawer-backdrop {
      align-items: stretch;
    }
    .ha-drawer {
      width: min(440px, 92vw);
      height: 100%;
      max-height: 100%;
      border-radius: 20px 0 0 20px;
      border-top: none;
      border-left: 1px solid var(--ha-ui-glass-border);
      padding: 20px;
    }
  }

  .ha-pulse {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.76rem;
    color: var(--muted);
  }
  .ha-pulse-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--pos);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--pos) 22%, transparent);
  }
  .ha-pulse-dot.off {
    background: var(--neg);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--neg) 22%, transparent);
  }
`;
function Cn(e) {
	return V`
    <div class="ha-filter-bar">
      <div class="ha-filter-top">
        <div class="ha-search-wrap">
          <svg class="ha-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input
            class="ha-search-input"
            type="search"
            data-ha-search
            placeholder=${e.placeholder ?? "Search..."}
            .value=${e.query}
            @input=${(t) => e.onQueryChange(t.target.value)}
          />
        </div>
        ${e.countLabel ? q(e.countLabel, "neutral") : U}
        ${e.rightSlot ?? U}
      </div>
      ${e.chips?.length && e.onChipChange ? V`
            <div class="ha-chip-row" role="tablist">
              ${e.chips.map((t) => V`
                  <button
                    class="ha-chip ${e.activeChip === t.id ? "active" : ""}"
                    @click=${() => e.onChipChange?.(t.id)}
                  >
                    ${t.label}${t.count === void 0 ? "" : ` (${t.count})`}
                  </button>
                `)}
            </div>
          ` : U}
    </div>
  `;
}
function wn(e, t = "info", n, r, i) {
	return e ? V`
    <div class="ha-toast ${t === "info" ? "" : t}" role="status" aria-live="polite">
      <span>${e}</span>
      <div style="display:flex;align-items:center;gap:6px">
        ${n && r ? V`<button class="ha-ui-btn" style="padding:4px 10px;font-size:0.76rem" @click=${r}>${n}</button>` : U}
        ${i ? V`<button class="ha-icon-btn" style="width:28px;height:28px" aria-label="Dismiss" @click=${i}>✕</button>` : U}
      </div>
    </div>
  ` : U;
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/overview-view.js
var Tn = M`
  .ha-ov-kpi-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 8px;
    margin-bottom: 12px;
  }
  .ha-ov-kpi {
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--ha-ui-glass-bg);
    border: 1px solid var(--ha-ui-glass-border);
  }
  .ha-ov-kpi-val {
    font-size: 1.35rem;
    font-weight: 800;
    line-height: 1.15;
    margin-top: 4px;
  }
  .ha-ov-dev-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    flex-wrap: wrap;
    padding-bottom: 10px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--ha-ui-glass-border);
  }
  .ha-ov-dev-meta {
    font-size: 0.76rem;
    color: var(--muted);
    margin-top: 2px;
  }
  .ha-ov-ent-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .ha-ov-ent-row {
    border-radius: 12px;
    background: var(--surface-2);
    border: 1px solid color-mix(in srgb, var(--ha-ui-glass-border) 75%, transparent);
    padding: 10px 12px;
    transition: border-color 150ms ease;
  }
  .ha-ov-ent-row:hover {
    border-color: color-mix(in srgb, var(--accent) 42%, var(--ha-ui-glass-border));
  }
  .ha-ov-ent-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  .ha-ov-ent-info {
    min-width: 0;
    flex: 1 1 200px;
  }
  .ha-ov-ent-name {
    font-size: 0.87rem;
    font-weight: 600;
    color: var(--primary-text-color);
    word-break: break-word;
  }
  .ha-ov-ent-id {
    font-size: 0.73rem;
    color: var(--muted);
    font-family: var(--ha-font-family-code, ui-monospace, monospace);
    word-break: break-all;
  }
  .ha-ov-ent-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .ha-ov-attr-box {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px dashed var(--ha-ui-glass-border);
  }
  .ha-ov-attr-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
    gap: 6px 12px;
    font-size: 0.78rem;
  }
  .ha-ov-attr-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 6px 8px;
    border-radius: 8px;
    background: var(--ha-ui-glass-bg);
    border: 1px solid color-mix(in srgb, var(--ha-ui-glass-border) 55%, transparent);
    min-width: 0;
  }
  .ha-ov-attr-k {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .ha-ov-attr-v {
    font-size: 0.78rem;
    color: var(--primary-text-color);
    word-break: break-word;
    white-space: pre-wrap;
  }
  .ha-ov-inline-btn {
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--primary-text-color);
    border-radius: 8px;
    padding: 4px 10px;
    font: inherit;
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
  }
  .ha-ov-inline-btn:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
  .ha-ov-inline-input {
    border: 1px solid var(--ha-ui-glass-border);
    background: var(--ha-ui-glass-bg);
    color: var(--primary-text-color);
    border-radius: 8px;
    padding: 4px 8px;
    font: inherit;
    font-size: 0.78rem;
    max-width: 150px;
  }
`;
async function En(e, t) {
	if (!e.callWS) return {
		entities: Object.keys(e.states ?? {}).filter((e) => e.includes(t)).map((e) => ({
			entity_id: e,
			platform: t
		})),
		devices: {},
		loading: !1
	};
	let [n, r] = await Promise.all([e.callWS({ type: "config/entity_registry/list" }), e.callWS({ type: "config/device_registry/list" })]), i = {}, a = /* @__PURE__ */ new Set();
	for (let e of r ?? []) i[e.id] = e, e.identifiers?.some(([e]) => e === t) && a.add(e.id);
	return {
		entities: (n ?? []).filter((e) => !e.disabled_by && (e.platform === t || (e.device_id ? a.has(e.device_id) : !1))),
		devices: i,
		loading: !1,
		error: ""
	};
}
function Dn(e, t) {
	let n = e.toLowerCase();
	return n === "unavailable" || n === "unknown" || n === "error" || n === "problem" ? "neg" : n === "on" || n === "connected" || n === "ok" || n === "home" || n === "active" ? "pos" : n === "off" || n === "idle" || n === "standby" || n === "not_home" ? "neutral" : t === "update" && n === "on" ? "warn" : "accent";
}
function On(e) {
	if (e == null) return "—";
	if (typeof e == "object") try {
		return JSON.stringify(e, null, 2);
	} catch {
		return String(e);
	}
	return String(e);
}
async function kn(e, t, n, r, i) {
	if (!e.callService) return;
	let [a] = t.split(".");
	i.onStateChange({ busyEntityId: t });
	try {
		await e.callService(a, n, {
			entity_id: t,
			...r
		}), i.onNotify?.(`Updated ${t}`);
	} catch (e) {
		i.onNotify?.(e instanceof Error ? e.message : String(e), !0);
	} finally {
		i.onStateChange({ busyEntityId: void 0 });
	}
}
function An(e, t) {
	e && e.dispatchEvent(new CustomEvent("hass-more-info", {
		detail: { entityId: t },
		bubbles: !0,
		composed: !0
	}));
}
async function jn(e, t) {
	try {
		await navigator.clipboard?.writeText(e), t.onNotify?.(`Copied ${e}`);
	} catch {
		t.onNotify?.(e);
	}
}
function Mn(e, t, n, r, i, a) {
	if (!t || !e.callService || t.state === "unavailable") return U;
	let [o] = n.split(".");
	if (o === "switch" || o === "light" || o === "input_boolean") {
		let r = t.state === "on";
		return V`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void kn(e, n, r ? "turn_off" : "turn_on", {}, a)}
      >
        ${r ? "Turn Off" : "Turn On"}
      </button>
    `;
	}
	if (o === "button" || o === "input_button") return V`
      <button
        class="ha-ov-inline-btn"
        ?disabled=${i}
        @click=${() => void kn(e, n, "press", {}, a)}
      >
        Press
      </button>
    `;
	if (o === "select" && Array.isArray(t.attributes?.options)) {
		let r = t.attributes.options;
		return V`
      <select
        class="ha-ov-inline-input"
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void kn(e, n, "select_option", { option: t.target.value }, a)}
      >
        ${r.map((e) => V`<option value=${e} ?selected=${e === t.state}>${e}</option>`)}
      </select>
    `;
	}
	return o === "number" ? V`
      <input
        class="ha-ov-inline-input"
        type="number"
        min=${Number(t.attributes?.min ?? 0)}
        max=${Number(t.attributes?.max ?? 100)}
        step=${Number(t.attributes?.step ?? 1)}
        .value=${t.state}
        ?disabled=${i}
        @change=${(t) => void kn(e, n, "set_value", { value: Number(t.target.value) }, a)}
      />
    ` : U;
}
function Nn(e, t, n, r, i) {
	if (n.loading && !n.entities.length) return V`<div class="ha-tab-enter">${i?.headerSlot ?? U}${nn(3, 92)}</div>`;
	if (n.error) return J({
		title: "Could not load integration entities",
		subtitle: n.error,
		actionLabel: "Retry",
		onAction: r.onReload
	});
	let a = e?.states ?? {}, o = n.query.trim().toLowerCase(), s = /* @__PURE__ */ new Set(), c = 0;
	for (let e of n.entities) {
		let t = e.entity_id.split(".")[0] || "entity";
		s.add(t);
		let n = a[e.entity_id]?.state ?? "unknown";
		(n === "unavailable" || n === "unknown") && c++;
	}
	let l = n.entities.filter((e) => {
		let t = e.entity_id.split(".")[0] || "entity";
		if (n.platformFilter !== "all" && t !== n.platformFilter) return !1;
		let r = a[e.entity_id], i = r?.state ?? "unknown";
		if (n.onlyIssues && i !== "unavailable" && i !== "unknown") return !1;
		if (!o) return !0;
		let s = String(r?.attributes?.friendly_name || e.name || e.original_name || "").toLowerCase();
		return e.entity_id.toLowerCase().includes(o) || s.includes(o) || i.toLowerCase().includes(o);
	}), u = /* @__PURE__ */ new Map();
	for (let e of l) {
		let t = e.device_id || "__integration__", n = u.get(t) ?? [];
		n.push(e), u.set(t, n);
	}
	let d = [{
		id: "all",
		label: "All",
		count: n.entities.length
	}, ...Array.from(s).sort().map((e) => ({
		id: e,
		label: e.replace(/_/g, " "),
		count: n.entities.filter((t) => t.entity_id.startsWith(`${e}.`)).length
	}))], f = new Set(n.entities.map((e) => e.device_id).filter(Boolean)).size;
	return V`
    <div class="ha-tab-enter">
      ${i?.headerSlot ?? tn({
		eyebrow: t.domain,
		value: t.name,
		subtitle: `v${t.version} • ${n.entities.length} entities across ${f || 1} device(s)`,
		badge: q(c === 0 ? "Healthy" : `${c} Attention`, c === 0 ? "pos" : "warn"),
		actions: V`
          <button class="ha-ui-btn" @click=${r.onReload}>Refresh</button>
          ${r.onOpenSettings ? V`<button class="ha-ui-btn primary" @click=${r.onOpenSettings}>Settings</button>` : U}
        `
	})}

      <div class="ha-ov-kpi-row">
        <div class="ha-ov-kpi">
          <div class="ha-hero-eyebrow">Entities</div>
          <div class="ha-ov-kpi-val">${n.entities.length}</div>
        </div>
        <div class="ha-ov-kpi">
          <div class="ha-hero-eyebrow">Devices</div>
          <div class="ha-ov-kpi-val">${f || 1}</div>
        </div>
        <div class="ha-ov-kpi">
          <div class="ha-hero-eyebrow">Active</div>
          <div class="ha-ov-kpi-val" style="color:var(--pos)">${Math.max(0, n.entities.length - c)}</div>
        </div>
        <div class="ha-ov-kpi" style="cursor:pointer" @click=${() => r.onStateChange({ onlyIssues: !n.onlyIssues })}>
          <div class="ha-hero-eyebrow">${n.onlyIssues ? "Filter: Issues" : "Issues"}</div>
          <div class="ha-ov-kpi-val" style="color:${c ? "var(--warn)" : "var(--muted)"}">${c}</div>
        </div>
      </div>

      ${i?.beforeDevicesSlot ?? U}

      ${Cn({
		query: n.query,
		placeholder: "Search entities, states, or IDs...",
		onQueryChange: (e) => r.onStateChange({ query: e }),
		chips: d,
		activeChip: n.platformFilter,
		onChipChange: (e) => r.onStateChange({ platformFilter: e })
	})}

      ${l.length ? Array.from(u.entries()).map(([i, o]) => {
		let s = i === "__integration__" ? void 0 : n.devices[i];
		return V`
              <div class="ha-glass-card">
                <div class="ha-ov-dev-head">
                  <div>
                    <strong style="font-size:0.96rem">${s ? s.name_by_user || s.name || s.model || "Device" : `${t.name} Entities`}</strong>
                    <div class="ha-ov-dev-meta">${(s ? [
			s.manufacturer,
			s.model,
			s.sw_version ? `FW ${s.sw_version}` : ""
		].filter(Boolean) : [`${o.length} ungrouped entity(s)`]).join(" • ") || "Integration Device"}</div>
                  </div>
                  ${q(`${o.length} entities`, "neutral")}
                </div>
                <div class="ha-ov-ent-list">
                  ${o.map((t) => {
			let i = a[t.entity_id], o = t.entity_id.split(".")[0] || "entity", s = String(i?.attributes?.friendly_name || t.name || t.original_name || t.entity_id), c = i ? String(i.state) : "unknown", l = i?.attributes?.unit_of_measurement ? ` ${i.attributes.unit_of_measurement}` : "", u = !!n.expandedEntityIds[t.entity_id], d = Object.entries(i?.attributes ?? {}).filter(([e]) => e !== "friendly_name" && e !== "icon");
			return V`
                      <div class="ha-ov-ent-row">
                        <div class="ha-ov-ent-main">
                          <div class="ha-ov-ent-info" style="cursor:pointer" @click=${(e) => An(e.currentTarget, t.entity_id)}>
                            <div class="ha-ov-ent-name">${s}</div>
                            <div class="ha-ov-ent-id">${t.entity_id}</div>
                          </div>
                          <div class="ha-ov-ent-actions">
                            ${e ? Mn(e, i, t.entity_id, o, n.busyEntityId === t.entity_id, r) : U}
                            ${q(`${c}${l}`, Dn(c, o))}
                            <button
                              class="ha-ov-inline-btn"
                              title="Copy Entity ID"
                              @click=${() => void jn(t.entity_id, r)}
                            >
                              Copy ID
                            </button>
                            <button
                              class="ha-ov-inline-btn"
                              title="Open HA History & More Info"
                              @click=${(e) => An(e.currentTarget, t.entity_id)}
                            >
                              Details
                            </button>
                            <button
                              class="ha-ov-inline-btn"
                              title="Inspect Attributes"
                              aria-expanded=${u ? "true" : "false"}
                              @click=${() => r.onStateChange({ expandedEntityIds: {
				...n.expandedEntityIds,
				[t.entity_id]: !u
			} })}
                            >
                              ${u ? "Hide Attrs" : `Attrs (${d.length})`}
                            </button>
                          </div>
                        </div>
                        ${u ? V`
                              <div class="ha-ov-attr-box">
                                ${d.length ? V`
                                      <div class="ha-ov-attr-grid">
                                        ${d.map(([e, t]) => V`
                                            <div class="ha-ov-attr-item">
                                              <span class="ha-ov-attr-k">${e}</span>
                                              <span class="ha-ov-attr-v">${On(t)}</span>
                                            </div>
                                          `)}
                                      </div>
                                    ` : V`<div style="font-size:0.78rem;color:var(--muted)">No extra attributes reported.</div>`}
                              </div>
                            ` : U}
                      </div>
                    `;
		})}
                </div>
              </div>
            `;
	}) : J({
		title: n.entities.length ? "No matching entities" : "No entities registered yet",
		subtitle: n.entities.length ? "Try clearing the search query or platform filter." : `Configure ${t.name} in Settings to add devices and entities.`,
		actionLabel: n.entities.length ? "Clear Filters" : r.onOpenSettings ? "Open Settings" : void 0,
		onAction: n.entities.length ? () => r.onStateChange({
			query: "",
			platformFilter: "all",
			onlyIssues: !1
		}) : r.onOpenSettings
	})}

      ${i?.afterDevicesSlot ?? U}
    </div>
  `;
}
// ../../repo-template/frontend-template/node_modules/@lit/reactive-element/decorators/property.js
var Pn = {
	attribute: !0,
	type: String,
	converter: it,
	reflect: !1,
	hasChanged: at
}, Fn = (e = Pn, t, n) => {
	let { kind: r, metadata: i } = n, a = globalThis.litPropertyMetadata.get(i);
	if (a === void 0 && globalThis.litPropertyMetadata.set(i, a = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(n.name, e), r === "accessor") {
		let { name: r } = n;
		return {
			set(n) {
				let i = t.get.call(this);
				t.set.call(this, n), this.requestUpdate(r, i, e, !0, n);
			},
			init(t) {
				return t !== void 0 && this.C(r, void 0, e, t), t;
			}
		};
	}
	if (r === "setter") {
		let { name: r } = n;
		return function(n) {
			let i = this[r];
			t.call(this, n), this.requestUpdate(r, i, e, !0, n);
		};
	}
	throw Error("Unsupported decorator location: " + r);
};
function In(e) {
	return (t, n) => typeof n == "object" ? Fn(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
// ../../repo-template/frontend-template/node_modules/@lit/reactive-element/decorators/state.js
function Y(e) {
	return In({
		...e,
		state: !0,
		attribute: !1
	});
}
// ../../repo-template/frontend-template/ha-ui/dist/ha-ui/panel-base.js
var Ln, X = function(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}, Z = class extends K {
	constructor() {
		super(...arguments), this.narrow = !1, this._tab = "overview", this._sysTab = "config", this._toast = "", this._overview = {
			entities: [],
			devices: {},
			query: "",
			platformFilter: "all",
			expandedEntityIds: {}
		}, this._about = {
			subTab: "overview",
			readmeSectionId: "overview"
		}, this._cfg = { values: {} };
	}
	renderHomeSection() {
		return U;
	}
	renderCustomSection() {
		return U;
	}
	getOverviewSlots() {}
	connectedCallback() {
		super.connectedCallback();
		let e = this.repoMeta;
		this._about = {
			...this._about,
			readmeSectionId: e.readmeSections[0]?.id ?? "overview"
		};
		let t = Jt(e.panelConfig);
		this._tab = t.tab, this._sysTab = t.sysTab, this._preferredEntryId = t.entryId;
	}
	disconnectedCallback() {
		this._toastTimer !== void 0 && (window.clearTimeout(this._toastTimer), this._toastTimer = void 0), super.disconnectedCallback();
	}
	willUpdate(e) {
		e.has("hass") && this.hass && (this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading && this._loadConfig(this._preferredEntryId), this._overview.entities.length || this._overview.loading || this._overview.error || this._loadOverview());
	}
	showToast(e, t = 2600) {
		this._toast = e, this._toastTimer !== void 0 && window.clearTimeout(this._toastTimer), this._toastTimer = window.setTimeout(() => {
			this._toast = "", this._toastTimer = void 0;
		}, t);
	}
	async _loadOverview() {
		if (this.hass) {
			this._overview = {
				...this._overview,
				loading: !0,
				error: ""
			};
			try {
				let e = await En(this.hass, this.repoMeta.domain);
				this._overview = {
					...this._overview,
					...e
				};
			} catch (e) {
				this._overview = {
					...this._overview,
					loading: !1,
					error: e instanceof Error ? e.message : String(e)
				};
			}
		}
	}
	_openSystem(e = "config", t) {
		this._tab = "system", this._sysTab = e, e === "config" && this.hass && (!this._cfg.entries || t) && !this._cfg.loading && this._loadConfig(t ?? this._preferredEntryId), e === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
	}
	async _loadConfig(e) {
		if (this.hass) {
			this._cfg = {
				...this._cfg,
				loading: !0,
				error: "",
				savedMsg: ""
			};
			try {
				let t = await fn(this.hass, this.repoMeta.domain, e);
				this._cfg = {
					...this._cfg,
					...t
				};
			} catch (e) {
				this._cfg = {
					...this._cfg,
					loading: !1,
					error: e instanceof Error ? e.message : String(e)
				};
			}
		}
	}
	async _saveConfig(e) {
		let t = this._cfg.flow?.flow_id;
		if (this.hass && t) {
			this._cfg = {
				...this._cfg,
				saving: !0,
				error: "",
				savedMsg: ""
			};
			try {
				let n = await pn(this.hass, t, e ?? this._cfg.values);
				if (n.type === "form" || n.type === "menu") {
					let e = [...this._cfg.stepHistory ?? [], n.step_id || n.type];
					this._cfg = {
						...this._cfg,
						saving: !1,
						flow: n,
						stepHistory: e,
						values: n.type === "form" ? dn(n) : this._cfg.values
					};
				} else this._cfg = {
					...this._cfg,
					saving: !1,
					flow: n,
					savedMsg: "Settings saved."
				};
			} catch (e) {
				this._cfg = {
					...this._cfg,
					saving: !1,
					error: e instanceof Error ? e.message : String(e)
				};
			}
		}
	}
	async _reloadEntry(e) {
		if (this.hass) {
			this._cfg = {
				...this._cfg,
				reloadingEntry: !0,
				error: ""
			};
			try {
				await mn(this.hass, e), this.showToast("Integration entry reloaded."), await this._loadConfig(e), await this._loadOverview();
			} catch (e) {
				this._cfg = {
					...this._cfg,
					error: e instanceof Error ? e.message : String(e)
				};
			} finally {
				this._cfg = {
					...this._cfg,
					reloadingEntry: !1
				};
			}
		}
	}
	async _loadIssues() {
		this._about = {
			...this._about,
			issuesLoading: !0,
			issuesError: ""
		};
		try {
			let e = await on(this.repoMeta.githubRepo);
			this._about = {
				...this._about,
				issues: e,
				issuesLoading: !1
			};
		} catch (e) {
			this._about = {
				...this._about,
				issuesLoading: !1,
				issuesError: e instanceof Error ? e.message : String(e)
			};
		}
	}
	getOverviewCallbacks() {
		return {
			onStateChange: (e) => {
				this._overview = {
					...this._overview,
					...e
				};
			},
			onReload: () => void this._loadOverview(),
			onNotify: (e) => this.showToast(e),
			onOpenSettings: () => this._openSystem("config")
		};
	}
	render() {
		let e = this.repoMeta, t = e.panelConfig, n = t?.overviewMode !== "disabled", r = t?.customSubpage?.enabled !== !1, i = [], a = {
			id: "overview",
			label: "Overview",
			badge: this._overview.entities.length || void 0,
			icon: Ct`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`
		}, o = {
			id: "custom",
			label: t?.customSubpage?.label || "Details",
			icon: Ct`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7h7l-5.5 4.2 2.1 6.8L12 16l-6.6 4 2.1-6.8L2 9h7z"/></svg>`
		};
		n && i.push(a), r && i.push(o);
		let s = n ? "overview" : "custom", c = this._tab === "system" ? s : this._tab, l = Ct`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 12h6M12 9v6"/></svg>`;
		return V`
      ${Kt({
			host: this,
			title: e.name || t?.title || e.domain,
			icon: l,
			showBack: this._tab !== s,
			onBack: () => {
				this._tab = s;
			}
		})}
      <div class="ha-content">
        ${this._tab === "overview" && n ? V`
              ${this.renderHomeSection()}
              ${Nn(this.hass, e, this._overview, this.getOverviewCallbacks(), this.getOverviewSlots())}
            ` : this._tab === "custom" && r ? V`${this.renderCustomSection()}` : V`
                <div class="ha-subtabs">
                  <button
                    class="ha-subtab ${this._sysTab === "config" ? "active" : ""}"
                    @click=${() => this._openSystem("config")}
                  >
                    Settings
                  </button>
                  <button
                    class="ha-subtab ${this._sysTab === "about" ? "active" : ""}"
                    @click=${() => this._openSystem("about")}
                  >
                    About &amp; README
                  </button>
                </div>
                ${this._sysTab === "config" ? yn(e.domain, this._cfg, (e, t) => {
			this._cfg = {
				...this._cfg,
				values: {
					...this._cfg.values,
					[e]: t
				}
			};
		}, () => void this._saveConfig(), (e) => void this._loadConfig(e), this, {
			meta: e,
			hass: this.hass,
			onToggleInfo: (e) => {
				this._cfg = {
					...this._cfg,
					openInfoKeys: {
						...this._cfg.openInfoKeys,
						[e]: !this._cfg.openInfoKeys?.[e]
					}
				};
			},
			onToggleSecret: (e) => {
				this._cfg = {
					...this._cfg,
					revealedSecrets: {
						...this._cfg.revealedSecrets,
						[e]: !this._cfg.revealedSecrets?.[e]
					}
				};
			},
			onSelectMenu: (e) => void this._saveConfig({ next_step_id: e }),
			onOpenReadme: (e) => {
				this._about = {
					...this._about,
					subTab: "readme",
					readmeSectionId: e
				}, this._openSystem("about");
			},
			onReloadEntry: (e) => void this._reloadEntry(e)
		}) : sn(e, this._about, (e) => {
			this._about = {
				...this._about,
				...e
			}, e.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
		}, () => void this._loadIssues())}
              `}
      </div>
      ${this._toast ? wn(this._toast, "info", void 0, void 0, () => {
			this._toast = "";
		}) : U}
      ${qt(i, c, (e) => {
			this._tab = e;
		}, "Navigation", {
			active: this._tab === "system",
			label: "Settings & About",
			onClick: () => this._openSystem(this._sysTab)
		})}
    `;
	}
};
Ln = Z, Ln.baseStyles = [
	Vt,
	Ht,
	en,
	Sn,
	Tn,
	an,
	un
], X([In({ attribute: !1 })], Z.prototype, "hass", void 0), X([In({ type: Boolean })], Z.prototype, "narrow", void 0), X([Y()], Z.prototype, "_tab", void 0), X([Y()], Z.prototype, "_sysTab", void 0), X([Y()], Z.prototype, "_preferredEntryId", void 0), X([Y()], Z.prototype, "_toast", void 0), X([Y()], Z.prototype, "_overview", void 0), X([Y()], Z.prototype, "_about", void 0), X([Y()], Z.prototype, "_cfg", void 0);
// \0@oxc-project+runtime@0.161.0/helpers/esm/decorate.js
function Q(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// panel/src/index.ts
var Rn = class extends k {
	constructor(...e) {
		super(...e), this._tab = "overview", this._sysTab = "config", this._about = {
			subTab: "overview",
			readmeSectionId: j.readmeSections[0]?.id ?? "overview"
		}, this._cfg = { values: {} }, this._busy = !1, this._msg = "", this._err = "", this._email = "", this._token = "", this._oauthToken = "", this._sharedKey = "", this._ownerKey = "", this._interactiveUrl = "", this._oauthClientId = "", this._oauthClientSecret = "";
	}
	connectedCallback() {
		super.connectedCallback();
		let e = Jt(j.panelConfig);
		e.tab === "system" && (this._tab = "system", this._sysTab = e.sysTab, this._preferredEntryId = e.entryId);
	}
	willUpdate(e) {
		e.has("hass") && this.hass && this._tab === "system" && this._sysTab === "config" && !this._cfg.entries && !this._cfg.loading && this._loadConfig(this._preferredEntryId), e.has("hass") && this.hass && !this._status && !this._busy && this._load();
	}
	_openSystem(e = "config") {
		this._tab = "system", this._sysTab = e, e === "config" && this.hass && !this._cfg.entries && !this._cfg.loading && this._loadConfig(), e === "about" && this._about.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
	}
	async _loadConfig(e) {
		if (this.hass) {
			this._cfg = {
				...this._cfg,
				loading: !0,
				error: "",
				savedMsg: ""
			};
			try {
				let t = await fn(this.hass, j.domain, e);
				this._cfg = {
					...this._cfg,
					...t
				};
			} catch (e) {
				this._cfg = {
					...this._cfg,
					loading: !1,
					error: e instanceof Error ? e.message : String(e)
				};
			}
		}
	}
	async _saveConfig(e) {
		let t = this._cfg.flow?.flow_id;
		if (this.hass && t) {
			this._cfg = {
				...this._cfg,
				saving: !0,
				error: "",
				savedMsg: ""
			};
			try {
				let n = await pn(this.hass, t, e ?? this._cfg.values);
				if (n.type === "form" || n.type === "menu") {
					let e = [...this._cfg.stepHistory ?? [], n.step_id || n.type];
					this._cfg = {
						...this._cfg,
						saving: !1,
						flow: n,
						stepHistory: e,
						values: n.type === "form" ? dn(n) : this._cfg.values
					};
				} else this._cfg = {
					...this._cfg,
					saving: !1,
					flow: n,
					savedMsg: "Options saved."
				};
			} catch (e) {
				this._cfg = {
					...this._cfg,
					saving: !1,
					error: e instanceof Error ? e.message : String(e)
				};
			}
		}
	}
	async _reloadEntry(e) {
		if (this.hass) {
			this._cfg = {
				...this._cfg,
				reloadingEntry: !0,
				error: ""
			};
			try {
				await mn(this.hass, e), await this._loadConfig(e);
			} catch (e) {
				this._cfg = {
					...this._cfg,
					error: e instanceof Error ? e.message : String(e)
				};
			} finally {
				this._cfg = {
					...this._cfg,
					reloadingEntry: !1
				};
			}
		}
	}
	async _loadIssues() {
		this._about = {
			...this._about,
			issuesLoading: !0,
			issuesError: ""
		};
		try {
			let e = await on(j.githubRepo);
			this._about = {
				...this._about,
				issues: e,
				issuesLoading: !1
			};
		} catch (e) {
			this._about = {
				...this._about,
				issuesLoading: !1,
				issuesError: e instanceof Error ? e.message : String(e)
			};
		}
	}
	async _api(e, t = "GET", n) {
		if (!this.hass) throw Error("Home Assistant connection unavailable");
		return this.hass.callApi(t, e.replace(/^\/api\//, ""), n);
	}
	async _load() {
		this._busy = !0, this._err = "";
		try {
			let e = await this._api("/api/google_home/hub/status");
			this._status = e, e.email && !this._email && (this._email = e.email);
		} catch (e) {
			this._err = `Status error: ${e instanceof Error ? e.message : String(e)}`;
		} finally {
			this._busy = !1;
		}
	}
	async _verifyToken() {
		this._busy = !0, this._err = "", this._msg = "Verifying Google Master Token...";
		try {
			let e = await this._api("/api/google_home/hub/verify", "POST", {
				email: this._email,
				master_token: this._token || void 0,
				oauth_token: this._oauthToken || void 0
			});
			this._msg = e.message || (e.valid ? "Token verified and saved." : "Token invalid."), this._token = "", this._oauthToken = "", await this._load();
		} catch (e) {
			this._err = `Verification failed: ${e instanceof Error ? e.message : String(e)}`;
		} finally {
			this._busy = !1;
		}
	}
	async _deployFindMy() {
		this._busy = !0, this._err = "", this._msg = "Deploying GoogleFindMy-HA secrets.json & reloading integration...";
		try {
			let e = await this._api("/api/google_home/hub/findmy", "POST", {
				shared_key: this._sharedKey,
				owner_key: this._ownerKey
			});
			if (e.deployed) {
				let t = e.reload?.reloaded ?? 0;
				this._msg = `Deployed secrets.json to ${e.path ?? "HA"} (reloaded ${t} googlefindmy entry/entries).`, this._interactiveUrl = "";
			} else this._err = `Missing: ${(e.validation?.missing || []).join(", ")}`;
			await this._load();
		} catch (e) {
			this._err = `Deploy failed: ${e instanceof Error ? e.message : String(e)}`;
		} finally {
			this._busy = !1;
		}
	}
	async _shareOAuthCredentials() {
		this._busy = !0, this._err = "", this._msg = "Sharing Google Cloud OAuth2 credentials across HA integrations...";
		try {
			let e = await this._api("/api/google_home/hub/one-click-setup", "POST", {
				client_id: this._oauthClientId,
				client_secret: this._oauthClientSecret
			}), t = Object.entries(e.oauth_shared || {}).filter(([, e]) => e).map(([e]) => e);
			this._msg = t.length ? `Shared OAuth2 Client Credentials to: ${t.join(", ")}` : "No OAuth2 domains updated (check Client ID & Secret).", this._oauthClientSecret = "";
		} catch (e) {
			this._err = `OAuth2 share error: ${e instanceof Error ? e.message : String(e)}`;
		} finally {
			this._busy = !1;
		}
	}
	async _oneClickFindMySetup() {
		this._busy = !0, this._err = "", this._msg = "Running 1-click Google Device Tracker setup...";
		try {
			let e = await this._api("/api/google_home/hub/one-click-setup", "POST", {
				email: this._email,
				master_token: this._token || void 0,
				oauth_token: this._oauthToken || void 0,
				shared_key: this._sharedKey || void 0,
				owner_key: this._ownerKey || void 0
			});
			e.success && e.deployed ? (this._msg = `Device Tracker ready! Deployed & reloaded ${e.reload?.reloaded ?? 0} googlefindmy entry/entries.`, this._interactiveUrl = "") : e.interactive_required ? (this._interactiveUrl = e.embedded_setup_url || "https://accounts.google.com/EmbeddedSetup", this._msg = "Google requires E2EE shared_key / 2FA confirmation. Open EmbeddedSetup below, then paste the 64-char key.") : this._err = `Setup incomplete. Missing: ${(e.validation?.missing ?? []).join(", ")}`, await this._load();
		} catch (e) {
			this._err = `One-click setup error: ${e instanceof Error ? e.message : String(e)}`;
		} finally {
			this._busy = !1;
		}
	}
	async _migrateAddon() {
		this._busy = !0, this._err = "", this._msg = "Migrating legacy Google Auth Hub add-on...";
		try {
			let e = await this._api("/api/google_home/hub/migrate", "POST", {});
			this._msg = e.imported ? `Migrated from ${e.slug}${e.stopped ? " and stopped add-on." : "."}` : "No add-on data imported.", await this._load();
		} catch (e) {
			this._err = `Migration failed: ${e instanceof Error ? e.message : String(e)}`;
		} finally {
			this._busy = !1;
		}
	}
	_renderOverview() {
		let e = this._status;
		if (!e) return nn(2, 110);
		if (!e.configured) return J({
			title: "Google Home Integration Not Configured",
			subtitle: "Add the Google Home integration in Home Assistant Settings to enable Auth Hub."
		});
		let t = e.legacy_addon;
		return w`
      <div class="ha-tab-enter">
        ${tn({
			eyebrow: "Google Auth Hub",
			value: e.has_master_token ? "Token Active" : "Setup Required",
			subtitle: e.email || "No Google account email configured",
			badge: q(e.findmy?.ready ? "FindMy Ready" : "FindMy Incomplete", e.findmy?.ready ? "pos" : "warn")
		})}

        ${t?.found ? w`
              <div class="legacy-banner">
                <div>
                  <strong>Legacy Google Auth Hub Add-on Detected (${t.slug})</strong>
                  <div style="font-size:0.84rem;color:var(--muted);margin-top:2px">
                    Import tokens & FindMy keys and stop the deprecated add-on.
                  </div>
                </div>
                <button class="ha-ui-btn primary" ?disabled=${this._busy} @click=${() => this._migrateAddon()}>
                  Migrate & Stop Add-on
                </button>
              </div>
            ` : E}

        <div class="ha-glass-card">
          <h3 style="margin:0 0 6px;font-size:1rem">Google Master Token (aas_et/...)</h3>
          <label class="field-label" for="gh-email">Google Email</label>
          <input
            id="gh-email"
            .value=${this._email}
            placeholder="user@gmail.com"
            @input=${(e) => this._email = e.target.value}
          />
          <label class="field-label" for="gh-token">Master Token</label>
          <input
            id="gh-token"
            type="password"
            .value=${this._token}
            placeholder=${e.has_master_token ? "Configured (enter new to replace)" : "aas_et/..."}
            @input=${(e) => this._token = e.target.value}
          />
          <label class="field-label" for="gh-oauth-token">Or OAuth Token (oauth_token cookie from EmbeddedSetup)</label>
          <input
            id="gh-oauth-token"
            type="password"
            .value=${this._oauthToken}
            placeholder="oauth2_4/... (exchanged automatically to aas_et/...)"
            @input=${(e) => this._oauthToken = e.target.value}
          />
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
            <button class="ha-ui-btn primary" ?disabled=${this._busy} @click=${() => this._verifyToken()}>
              Verify / Exchange &amp; Save Token
            </button>
            <a class="ha-ui-btn" href="https://accounts.google.com/EmbeddedSetup" target="_blank" rel="noopener noreferrer">
              Open EmbeddedSetup
            </a>
          </div>
        </div>
      </div>
    `;
	}
	_renderFindMy() {
		let e = this._status;
		if (!e) return nn(2, 110);
		let t = e.findmy || {
			ready: !1,
			checks: {}
		}, n = t.checks || {};
		return w`
      <div class="ha-tab-enter">
        <div class="ha-glass-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <h3 style="margin:0;font-size:1rem">GoogleFindMy-HA v1.9+ Export</h3>
            ${q(t.ready ? "Bundle Ready" : "Action Needed", t.ready ? "pos" : "warn")}
          </div>
          <div class="checks-grid">
            ${q(`Email: ${n.email ? "OK" : "Missing"}`, n.email ? "pos" : "warn")}
            ${q(`Master Token: ${n.aas_token ? "OK" : "Missing"}`, n.aas_token ? "pos" : "warn")}
            ${q(`ADM Token: ${n.adm_token ? "OK" : "Missing"}`, n.adm_token ? "pos" : "warn")}
            ${q(`Shared Key: ${n.shared_key ? "OK" : "Missing"}`, n.shared_key ? "pos" : "warn")}
          </div>
          <label class="field-label" for="fm-shared">Find My E2EE Shared Key (64-char hex)</label>
          <input
            id="fm-shared"
            type="password"
            .value=${this._sharedKey}
            placeholder="64-character hex string"
            @input=${(e) => this._sharedKey = e.target.value}
          />
          <label class="field-label" for="fm-owner">Optional Owner Key</label>
          <input
            id="fm-owner"
            type="password"
            .value=${this._ownerKey}
            placeholder="Optional owner key"
            @input=${(e) => this._ownerKey = e.target.value}
          />
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
            <button class="ha-ui-btn primary" ?disabled=${this._busy} @click=${() => this._oneClickFindMySetup()}>
              1-Click Setup &amp; Reload Device Tracker
            </button>
            <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => this._deployFindMy()}>
              Deploy secrets.json
            </button>
          </div>
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--divider-color,#333)">
            <div style="font-size:0.9rem;font-weight:600;margin-bottom:6px">
              Shared Google Cloud OAuth2 (Calendar, Assistant SDK, Drive, Photos, YouTube)
            </div>
            <label class="field-label" for="oauth-cid">OAuth2 Client ID</label>
            <input
              id="oauth-cid"
              type="text"
              .value=${this._oauthClientId}
              placeholder="xxx.apps.googleusercontent.com"
              @input=${(e) => this._oauthClientId = e.target.value}
            />
            <label class="field-label" for="oauth-csec">OAuth2 Client Secret</label>
            <input
              id="oauth-csec"
              type="password"
              .value=${this._oauthClientSecret}
              placeholder="GOCSPX-..."
              @input=${(e) => this._oauthClientSecret = e.target.value}
            />
            <div style="margin-top:10px">
              <button class="ha-ui-btn" ?disabled=${this._busy} @click=${() => this._shareOAuthCredentials()}>
                Share OAuth2 Application Credentials
              </button>
            </div>
          </div>
          ${this._interactiveUrl ? w`<div style="margin-top:12px;padding:10px;border-radius:8px;border:1px solid var(--divider-color,#444)">
                <div style="font-size:0.85rem;margin-bottom:6px">
                  Interactive Google confirmation required for E2EE shared_key:
                </div>
                <a class="ha-ui-btn" href=${this._interactiveUrl} target="_blank" rel="noopener noreferrer">
                  Open Google EmbeddedSetup
                </a>
              </div>` : ""}
        </div>
      </div>
    `;
	}
	render() {
		let e = [{
			id: "overview",
			label: "Auth Hub",
			icon: Se`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>`
		}, {
			id: "findmy",
			label: "FindMy",
			icon: Se`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`
		}], t = Se`<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 9v11h6v-6h6v6h6V9l-9-7z"/></svg>`, n = w`
      <button class="ha-icon-btn" ?disabled=${this._busy} title="Refresh" aria-label="Refresh" @click=${() => this._load()}>
        <svg class=${this._busy ? "ha-spin" : ""} width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
        </svg>
      </button>
    `;
		return w`
      ${Kt({
			host: this,
			title: "Google Auth Hub",
			icon: t,
			actions: n,
			showBack: this._tab !== "overview",
			onBack: () => this._tab = "overview"
		})}
      <div class="ha-content">
        ${this._tab === "overview" ? this._renderOverview() : this._tab === "findmy" ? this._renderFindMy() : w`
                <div class="ha-subtabs">
                  <button class="ha-subtab ${this._sysTab === "config" ? "active" : ""}" @click=${() => this._openSystem("config")}>
                    Integration Config
                  </button>
                  <button class="ha-subtab ${this._sysTab === "about" ? "active" : ""}" @click=${() => this._openSystem("about")}>
                    About & README
                  </button>
                </div>
                ${this._sysTab === "config" ? yn(j.domain, this._cfg, (e, t) => this._cfg = {
			...this._cfg,
			values: {
				...this._cfg.values,
				[e]: t
			}
		}, () => void this._saveConfig(), (e) => void this._loadConfig(e)) : sn(j, this._about, (e) => {
			this._about = {
				...this._about,
				...e
			}, e.subTab === "issues" && !this._about.issues && !this._about.issuesLoading && this._loadIssues();
		}, () => void this._loadIssues())}
              `}
      </div>
      ${qt(e, this._tab === "system" ? "overview" : this._tab, (e) => this._tab = e, "Google Auth Hub sections", {
			active: this._tab === "system",
			label: "Config & About",
			onClick: () => this._openSystem(this._sysTab)
		})}
      ${this._err || this._msg ? w`
            <div class="ha-toast ${this._err ? "err" : "ok"}" role="status">
              <span>${this._err || this._msg}</span>
              <button class="ha-ui-btn" style="padding:3px 8px;font-size:0.75rem" @click=${() => {
			this._err = "", this._msg = "";
		}}>✕</button>
            </div>
          ` : E}
    `;
	}
}, $ = (Rn.styles = [
	Vt,
	Ht,
	en,
	an,
	un,
	o`
      .field-label {
        display: block;
        font-size: 0.76rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--muted);
        margin: 10px 0 5px;
      }
      input {
        width: 100%;
        padding: 9px 12px;
        border-radius: 10px;
        border: 1px solid var(--ha-ui-glass-border);
        background: var(--surface-2);
        color: var(--primary-text-color);
        font: inherit;
        font-size: 0.86rem;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      }
      .checks-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: 10px 0 14px;
      }
      .legacy-banner {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 14px 16px;
        margin-bottom: 14px;
        border-radius: 14px;
        background: rgba(245, 158, 11, 0.14);
        border: 1px solid rgba(245, 158, 11, 0.35);
      }
    `
], Rn);
Q([ze({ attribute: !1 })], $.prototype, "hass", void 0), Q([A()], $.prototype, "_tab", void 0), Q([A()], $.prototype, "_sysTab", void 0), Q([A()], $.prototype, "_about", void 0), Q([A()], $.prototype, "_cfg", void 0), Q([A()], $.prototype, "_status", void 0), Q([A()], $.prototype, "_busy", void 0), Q([A()], $.prototype, "_msg", void 0), Q([A()], $.prototype, "_err", void 0), Q([A()], $.prototype, "_email", void 0), Q([A()], $.prototype, "_token", void 0), Q([A()], $.prototype, "_oauthToken", void 0), Q([A()], $.prototype, "_sharedKey", void 0), Q([A()], $.prototype, "_ownerKey", void 0), Q([A()], $.prototype, "_interactiveUrl", void 0), Q([A()], $.prototype, "_oauthClientId", void 0), Q([A()], $.prototype, "_oauthClientSecret", void 0), Q([A()], $.prototype, "_preferredEntryId", void 0), $ = Q([Ie("googlehome-panel")], $);
export { $ as GoogleHomeAuthHubPanel };
