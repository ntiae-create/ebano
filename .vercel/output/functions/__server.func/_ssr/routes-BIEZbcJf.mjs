import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as require_jsx_runtime, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as setStoredName, E as saveTable, _ as getStoredName, b as makeCode, g as getPeerId, h as emptyTable, l as Input, n as Button, v as listTables } from "./input-P6Zh4GTZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BIEZbcJf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Landing() {
	const nav = useNavigate();
	const [name, setName] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	const [recent, setRecent] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		setName(getStoredName());
		setRecent(listTables());
	}, []);
	function goCreate() {
		const n = name.trim() || "Jogador";
		setStoredName(n);
		const c = makeCode();
		const table = emptyTable(c, getPeerId());
		saveTable(table);
		nav({
			to: "/mesa/$code",
			params: { code: c }
		});
	}
	function goJoin() {
		const c = code.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
		if (!c) return;
		setStoredName(name.trim() || "Jogador");
		nav({
			to: "/mesa/$code",
			params: { code: c }
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative min-h-dvh overflow-hidden bg-bg text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-none absolute inset-0 opacity-40",
			"aria-hidden": true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grain, {})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex min-h-dvh max-w-5xl flex-col justify-between px-5 py-8 sm:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] uppercase tracking-[0.22em] text-faint",
						children: "Mesa de RPG"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] text-faint",
						children: "10 lugares · tempo real"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-xl py-12",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] uppercase tracking-[0.22em] text-muted",
							children: "Abra a mesa"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 font-display text-5xl font-medium leading-[1.05] tracking-[-0.03em] text-fg sm:text-7xl",
							children: "Ébano"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-5 max-w-md text-base leading-relaxed text-muted",
							children: "Dez assentos. Um mestre. Um continente de academia, portais com guardiões, masmorras com semente e chefes até o nível 700."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-10 max-w-sm space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-faint",
										children: "Seu nome na mesa"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: name,
										onChange: (e) => setName(e.target.value),
										placeholder: "Como vão te chamar",
										maxLength: 24
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "w-full",
									size: "lg",
									onClick: goCreate,
									children: "Abrir mesa nova"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: code,
										onChange: (e) => setCode(e.target.value),
										placeholder: "Código da mesa",
										className: "uppercase",
										maxLength: 16,
										onKeyDown: (e) => e.key === "Enter" && goJoin()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "secondary",
										onClick: goJoin,
										children: "Entrar"
									})]
								})
							]
						}),
						recent.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 text-[11px] uppercase tracking-[0.16em] text-faint",
								children: "Mesas neste aparelho"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1",
								children: recent.slice(0, 4).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "text-sm text-muted hover:text-fg",
									onClick: () => nav({
										to: "/mesa/$code",
										params: { code: t.code }
									}),
									children: [
										t.code,
										" · ",
										t.filled,
										"/10 fichas"
									]
								}) }, t.code))
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "flex flex-wrap gap-x-8 gap-y-2 text-[11px] text-faint",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "30 classes · 20 raças" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "8 afinidades · 8 brasões" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "22 continentes" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Nível 120 / chefes 700" })
					]
				})
			]
		})]
	});
}
function Grain() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "size-full",
		xmlns: "http://www.w3.org/2000/svg",
		preserveAspectRatio: "none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("filter", {
			id: "g",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("feTurbulence", {
				type: "fractalNoise",
				baseFrequency: "0.85",
				numOctaves: "2",
				stitchTiles: "stitch"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("feColorMatrix", { values: "0 0 0 0 0.9  0 0 0 0 0.9  0 0 0 0 0.85  0 0 0 0.06 0" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			width: "100%",
			height: "100%",
			filter: "url(#g)"
		})]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landing, {});
}
//#endregion
export { Home as component };
