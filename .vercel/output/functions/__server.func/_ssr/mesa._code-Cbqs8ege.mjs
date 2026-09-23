import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { _ as Link, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as Route } from "./router-B9RT9-C1.mjs";
import { C as randInt, E as saveTable, O as shuffle, S as pick, T as rngFrom, _ as getStoredName, a as CONTINENT_BY_ID, c as ITEM_BY_ID, d as STARTER_BY_ROLE, f as START_CONTINENT, g as getPeerId, h as emptyTable, i as CONTINENTS, l as Input, m as cn, n as Button, o as HUNGER_DRAIN_PER_SEC, p as THIRST_DRAIN_PER_SEC, r as CLASS_EVO_LEVELS, s as ITEMS, t as BOSS_TEMPLATES, u as RACE_EVO_LEVELS, w as randomMobName, x as mulberry32, y as loadTable } from "./input-P6Zh4GTZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mesa._code-Cbqs8ege.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function generateDungeon(seed, continentId) {
	const rng = rngFrom(seed, 20973);
	const rooms = [];
	const n = randInt(rng, 8, 13);
	for (let i = 0; i < 80 && rooms.length < n; i++) {
		const w = randInt(rng, 3, 6);
		const h = randInt(rng, 3, 5);
		const box = {
			x: randInt(rng, 1, 22 - w),
			y: randInt(rng, 1, 16 - h),
			w,
			h
		};
		if (rooms.some((r) => overlap(r, box))) continue;
		rooms.push({
			id: rooms.length,
			...box,
			kind: "empty",
			cleared: false,
			links: []
		});
	}
	if (rooms.length < 5) rooms.push({
		id: rooms.length,
		x: 2,
		y: 2,
		w: 4,
		h: 4,
		kind: "start",
		cleared: true,
		links: []
	});
	rooms.sort((a, b) => a.x + a.y - (b.x + b.y));
	rooms.forEach((r, i) => {
		r.id = i;
	});
	rooms[0].kind = "start";
	rooms[0].cleared = true;
	rooms[rooms.length - 1].kind = "boss";
	const middle = rooms.slice(1, -1);
	const kinds = [
		"combat",
		"combat",
		"treasure",
		"npc",
		"shrine",
		"empty",
		"combat"
	];
	for (const r of middle) r.kind = pick(rng, kinds);
	const order = rooms.map((_, i) => i);
	for (let i = 0; i < order.length - 1; i++) {
		const a = rooms[i];
		let best = i + 1;
		let bestD = 999;
		for (let j = i + 1; j < rooms.length; j++) {
			const b = rooms[j];
			const d = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
			if (d < bestD) {
				bestD = d;
				best = j;
			}
		}
		link(a, rooms[best]);
	}
	const extra = randInt(rng, 1, 3);
	const shuffled = shuffle(rng, rooms.slice());
	for (let i = 0; i < extra && i < shuffled.length - 1; i++) link(shuffled[i], shuffled[i + 1]);
	return {
		seed,
		continentId,
		rooms,
		current: 0,
		visited: [0]
	};
}
function overlap(a, b) {
	return a.x < b.x + b.w + 1 && a.x + a.w + 1 > b.x && a.y < b.y + b.h + 1 && a.y + a.h + 1 > b.y;
}
function link(a, b) {
	if (a.id === b.id) return;
	if (!a.links.includes(b.id)) a.links.push(b.id);
	if (!b.links.includes(a.id)) b.links.push(a.id);
}
function fogBits(size = 48) {
	return new Uint8Array(Math.ceil(size * size / 8));
}
function encodeFog(bits) {
	let bin = "";
	for (let i = 0; i < bits.length; i++) bin += String.fromCharCode(bits[i]);
	return btoa(bin);
}
function decodeFog(s, size = 48) {
	const bits = fogBits(size);
	if (!s) return bits;
	try {
		const bin = atob(s);
		for (let i = 0; i < Math.min(bin.length, bits.length); i++) bits[i] = bin.charCodeAt(i);
	} catch {}
	return bits;
}
function fogGet(bits, x, y, size = 48) {
	if (x < 0 || y < 0 || x >= size || y >= size) return false;
	const i = y * size + x;
	return (bits[i >> 3] & 1 << (i & 7)) !== 0;
}
function fogSet(bits, x, y, size = 48) {
	if (x < 0 || y < 0 || x >= size || y >= size) return;
	const i = y * size + x;
	bits[i >> 3] |= 1 << (i & 7);
}
function revealAround(bits, cx, cy, r = 3, size = 48) {
	const x0 = Math.floor(cx);
	const y0 = Math.floor(cy);
	for (let y = y0 - r; y <= y0 + r; y++) for (let x = x0 - r; x <= x0 + r; x++) {
		const dx = x - cx;
		const dy = y - cy;
		if (dx * dx + dy * dy <= r * r + .5) fogSet(bits, x, y, size);
	}
}
function tileAt(continentId, biome, x, y) {
	const n = rngFrom(`${continentId}:${x}:${y}`, 17)();
	if (biome === "campus") {
		if (x > 18 && x < 30 && y > 16 && y < 32) return "campus";
		if (n < .12) return "rock";
		if (n < .22) return "forest";
		return "grass";
	}
	if (biome === "water") return n < .18 ? "sand" : "water";
	if (biome === "snow") return n < .12 ? "rock" : n < .2 ? "forest" : "snow";
	if (biome === "sand") return n < .08 ? "rock" : n < .14 ? "water" : "sand";
	if (biome === "ash") return n < .15 ? "rock" : n < .22 ? "void" : "ash";
	if (biome === "void") return n < .1 ? "rock" : n < .18 ? "ash" : "void";
	if (biome === "rock") return n < .15 ? "snow" : n < .28 ? "forest" : "rock";
	if (biome === "forest") return n < .08 ? "water" : n < .18 ? "grass" : "forest";
	if (n < .08) return "water";
	if (n < .14) return "forest";
	if (n < .18) return "rock";
	return "grass";
}
function walkable(tile) {
	return tile !== "water";
}
var FAST_POLL_MS = 400;
var IDLE_POLL_MS = 2e3;
var PING_INTERVAL_MS = 2e3;
var STALL_MS = 1e4;
var MAX_RECOVERY_ATTEMPTS = 3;
var SIGNAL_RETRY_DELAYS_MS = [250, 750];
function defaultIceServers() {
	return [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }];
}
var P2PRoom = class {
	opts;
	peers = /* @__PURE__ */ new Map();
	/** Per-remote-peer signal delivery chains (order-preserving). */
	signalQueues = /* @__PURE__ */ new Map();
	cursor = 0;
	pollTimer = null;
	pingTimer = null;
	closed = false;
	everPolled = false;
	lastPeersFingerprint = "";
	constructor(opts) {
		this.opts = opts;
	}
	/**
	* The first poll IS the join: it registers this peer and returns the
	* roster. A failed first poll (cold DB, offline tab) must not strand the
	* room: the loop and timers start regardless and the next poll retries.
	*/
	async join() {
		try {
			await this.pollOnce();
		} catch {}
		if (this.closed) return;
		this.schedulePoll(this.anyPairConnecting() ? FAST_POLL_MS : IDLE_POLL_MS);
		this.pingTimer = setInterval(() => {
			this.pingAll();
			this.watchdog();
		}, PING_INTERVAL_MS);
	}
	close() {
		this.closed = true;
		if (this.pollTimer) clearTimeout(this.pollTimer);
		if (this.pingTimer) clearInterval(this.pingTimer);
		for (const slot of this.peers.values()) slot.pc.close();
		this.peers.clear();
		fetch("/api/rtc", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				op: "leave",
				room: this.opts.room,
				peer: this.opts.selfId
			}),
			keepalive: true
		}).catch(() => {});
	}
	/** Send on the unreliable game-state channel (drops stale packets). */
	broadcast(data) {
		const wire = JSON.stringify({
			t: "d",
			d: data
		});
		for (const slot of this.peers.values()) if (slot.state?.readyState === "open") slot.state.send(wire);
	}
	/** Send reliably (ordered) to one peer, or to all when peerId is omitted. */
	send(data, peerId) {
		const wire = JSON.stringify({
			t: "d",
			d: data
		});
		const targets = peerId ? [this.peers.get(peerId)] : [...this.peers.values()];
		for (const slot of targets) if (slot?.reliable?.readyState === "open") slot.reliable.send(wire);
	}
	peerList() {
		return [...this.peers.values()].map((s) => ({ ...s.info }));
	}
	schedulePoll(delay) {
		if (this.closed) return;
		if (this.pollTimer) clearTimeout(this.pollTimer);
		this.pollTimer = setTimeout(() => void this.poll(), delay);
	}
	anyPairConnecting() {
		for (const s of this.peers.values()) {
			if (s.terminal) continue;
			if (s.info.connectionState !== "connected") return true;
		}
		return false;
	}
	async pollOnce() {
		const params = new URLSearchParams({
			room: this.opts.room,
			peer: this.opts.selfId,
			name: this.opts.name ?? "",
			since: String(this.cursor)
		});
		const res = await fetch(`/api/rtc?${params}`);
		if (this.closed) return;
		if (!res.ok) throw new Error(`signaling poll failed: ${res.status}`);
		const body = await res.json();
		if (this.closed) return;
		if (!this.everPolled) {
			this.everPolled = true;
			this.opts.onConnected?.();
		}
		this.reconcileRoster(body.peers);
		const roster = new Set(body.peers.map((p) => p.id));
		for (const sig of body.signals) {
			this.cursor = Math.max(this.cursor, sig.id);
			await this.onSignal(sig.from, sig.kind, sig.payload, roster);
			if (this.closed) return;
		}
	}
	async poll() {
		if (this.closed) return;
		try {
			await this.pollOnce();
		} catch {}
		this.schedulePoll(this.anyPairConnecting() ? FAST_POLL_MS : IDLE_POLL_MS);
	}
	reconcileRoster(peers) {
		const alive = new Set(peers.map((p) => p.id));
		for (const p of peers) {
			if (p.id === this.opts.selfId) continue;
			const existing = this.peers.get(p.id);
			if (existing) existing.info.name = p.name;
			else this.connectTo(p.id, p.name, this.opts.selfId > p.id);
		}
		for (const [id, slot] of this.peers) if (!alive.has(id)) {
			slot.pc.close();
			this.peers.delete(id);
		}
		this.emitPeers();
	}
	connectTo(peerId, name, initiator) {
		if (this.closed) return null;
		const pc = new RTCPeerConnection({ iceServers: this.opts.iceServers ?? defaultIceServers() });
		const slot = {
			pc,
			makingOffer: false,
			ignoreOffer: false,
			pendingCandidates: [],
			lastProgressAt: Date.now(),
			recoveryAttempts: 0,
			info: {
				id: peerId,
				name,
				connectionState: pc.connectionState,
				candidateType: null,
				rttMs: null
			}
		};
		this.peers.set(peerId, slot);
		pc.onicecandidate = (e) => {
			if (e.candidate) this.sendSignal(peerId, "ice", e.candidate.toJSON());
		};
		pc.onconnectionstatechange = () => {
			slot.info.connectionState = pc.connectionState;
			if (pc.connectionState === "connecting" || pc.connectionState === "connected") slot.lastProgressAt = Date.now();
			if (pc.connectionState === "connected") {
				slot.recoveryAttempts = 0;
				slot.terminal = false;
				this.readCandidateType(slot);
			}
			this.emitPeers();
			if (pc.connectionState === "failed") pc.restartIce();
			if (pc.connectionState === "failed" || pc.connectionState === "disconnected") this.schedulePoll(FAST_POLL_MS);
		};
		pc.onnegotiationneeded = async () => {
			try {
				slot.makingOffer = true;
				await pc.setLocalDescription();
				await this.sendSignal(peerId, "offer", pc.localDescription.toJSON());
			} catch {} finally {
				slot.makingOffer = false;
			}
		};
		pc.ondatachannel = (e) => this.attachChannel(slot, e.channel);
		if (initiator) {
			this.attachChannel(slot, pc.createDataChannel("state", {
				ordered: false,
				maxRetransmits: 0
			}));
			this.attachChannel(slot, pc.createDataChannel("reliable", { ordered: true }));
		}
		return slot;
	}
	attachChannel(slot, channel) {
		if (channel.label === "state") slot.state = channel;
		else slot.reliable = channel;
		channel.onopen = () => {
			slot.lastProgressAt = Date.now();
		};
		channel.onmessage = (e) => {
			let msg;
			try {
				msg = JSON.parse(e.data);
			} catch {
				return;
			}
			if (msg.t === "ping") {
				if (slot.state?.readyState === "open") slot.state.send(JSON.stringify({ t: "pong" }));
			} else if (msg.t === "pong") {
				if (slot.pingSentAt) {
					slot.info.rttMs = Math.round(performance.now() - slot.pingSentAt);
					slot.pingSentAt = void 0;
					this.emitPeers();
				}
			} else this.opts.onMessage?.(slot.info.id, msg.d, channel.label === "state" ? "state" : "reliable");
		};
	}
	/** Apply buffered ICE candidates once a remote description is in place. */
	async flushPendingCandidates(slot) {
		while (slot.pendingCandidates.length > 0) {
			const candidate = slot.pendingCandidates.shift();
			try {
				await slot.pc.addIceCandidate(candidate);
			} catch (err) {
				if (!slot.ignoreOffer) console.warn("[p2p] addIceCandidate failed:", err);
			}
			if (this.closed) return;
		}
	}
	async onSignal(from, kind, payload, roster) {
		if (this.closed) return;
		let slot = this.peers.get(from);
		if (!slot) {
			if (!roster.has(from)) return;
			const created = this.connectTo(from, "", false);
			if (!created) return;
			slot = created;
		}
		const polite = this.opts.selfId < from;
		try {
			if (kind === "offer" || kind === "answer") {
				const description = payload;
				const collision = kind === "offer" && (slot.makingOffer || slot.pc.signalingState !== "stable");
				slot.ignoreOffer = !polite && collision;
				if (slot.ignoreOffer) return;
				try {
					await slot.pc.setRemoteDescription(description);
				} catch (err) {
					if (kind !== "offer" || slot.recreatedForOffer) throw err;
					const attempts = slot.recoveryAttempts;
					const name = slot.info.name;
					slot.pc.close();
					this.peers.delete(from);
					const fresh = this.connectTo(from, name, false);
					if (!fresh) return;
					fresh.recoveryAttempts = attempts;
					fresh.recreatedForOffer = true;
					slot = fresh;
					await slot.pc.setRemoteDescription(description);
				}
				if (this.closed) return;
				await this.flushPendingCandidates(slot);
				if (this.closed) return;
				if (kind === "offer") {
					await slot.pc.setLocalDescription();
					if (this.closed) return;
					await this.sendSignal(from, "answer", slot.pc.localDescription.toJSON());
				}
			} else if (kind === "ice") {
				const candidate = payload;
				if (!slot.pc.remoteDescription) {
					slot.pendingCandidates.push(candidate);
					return;
				}
				try {
					await slot.pc.addIceCandidate(candidate);
				} catch (err) {
					if (!slot.ignoreOffer) console.warn("[p2p] addIceCandidate failed:", err);
				}
			}
		} catch {}
	}
	/**
	* Signals are serialized per remote peer (a candidate must never overtake
	* its SDP into the DB) and retried on failure with short backoff.
	*/
	sendSignal(to, kind, payload) {
		const next = (this.signalQueues.get(to) ?? Promise.resolve()).then(() => this.postSignal(to, kind, payload));
		this.signalQueues.set(to, next.catch(() => {}));
		return next;
	}
	async postSignal(to, kind, payload) {
		for (let attempt = 0;; attempt++) {
			if (this.closed) return;
			try {
				const res = await fetch("/api/rtc", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({
						op: "signal",
						room: this.opts.room,
						from: this.opts.selfId,
						to,
						kind,
						payload
					})
				});
				if (res.ok) return;
				throw new Error(`signal POST failed: ${res.status}`);
			} catch (err) {
				if (attempt >= SIGNAL_RETRY_DELAYS_MS.length) {
					console.warn(`[p2p] signal ${kind} to ${to} failed after retries`, err);
					return;
				}
				await new Promise((r) => setTimeout(r, SIGNAL_RETRY_DELAYS_MS[attempt]));
			}
		}
	}
	pingAll() {
		const wire = JSON.stringify({ t: "ping" });
		for (const slot of this.peers.values()) {
			if (slot.state?.readyState !== "open") continue;
			const stale = slot.pingSentAt !== void 0 && performance.now() - slot.pingSentAt > 2 * PING_INTERVAL_MS;
			if (slot.pingSentAt === void 0 || stale) {
				slot.pingSentAt = performance.now();
				slot.state.send(wire);
			}
		}
	}
	/**
	* Stuck-pair recovery, piggybacked on the ping interval. A pair that has
	* made no progress for STALL_MS gets rebuilt by the dialer with a FRESH
	* RTCPeerConnection (new DTLS identity — fixes the suspend/resume
	* fingerprint wedge). After MAX_RECOVERY_ATTEMPTS the pair is terminal:
	* visible to the app as its last connectionState, ignored by fast-poll.
	*/
	watchdog() {
		if (this.closed) return;
		const now = Date.now();
		for (const [peerId, slot] of this.peers) {
			const live = slot.pc.connectionState;
			if (live !== slot.info.connectionState) {
				slot.info.connectionState = live;
				if (live === "connecting" || live === "connected") slot.lastProgressAt = now;
				this.emitPeers();
			}
			if (slot.terminal || live === "connected") continue;
			if (now - slot.lastProgressAt <= STALL_MS) continue;
			if (slot.recoveryAttempts >= MAX_RECOVERY_ATTEMPTS) {
				slot.terminal = true;
				this.emitPeers();
				continue;
			}
			slot.recoveryAttempts += 1;
			slot.lastProgressAt = now;
			if (this.opts.selfId > peerId) {
				const { name } = slot.info;
				const attempts = slot.recoveryAttempts;
				slot.pc.close();
				this.peers.delete(peerId);
				const fresh = this.connectTo(peerId, name, true);
				if (fresh) fresh.recoveryAttempts = attempts;
				this.schedulePoll(FAST_POLL_MS);
			}
		}
	}
	async readCandidateType(slot) {
		try {
			const stats = await slot.pc.getStats();
			let selected;
			stats.forEach((s) => {
				if (s.type === "candidate-pair" && s.nominated) selected = s;
			});
			const localId = selected?.localCandidateId;
			if (localId) {
				const local = stats.get(localId);
				slot.info.candidateType = local?.candidateType ?? null;
				this.emitPeers();
			}
		} catch {}
	}
	emitPeers() {
		const list = this.peerList();
		const fingerprint = JSON.stringify(list.map((p) => [
			p.id,
			p.name,
			p.connectionState,
			p.candidateType,
			p.rttMs
		]));
		if (fingerprint === this.lastPeersFingerprint) return;
		this.lastPeersFingerprint = fingerprint;
		this.opts.onPeersChanged?.(list);
	}
};
/**
* React binding for P2PRoom. Identity and room id are captured once on mount
* (useState initializers) so re-renders never tear down the mesh.
*/
function defaultRoom() {
	if (typeof window === "undefined") return "room-ssr";
	return `room-${window.location.hostname.split(".")[0]}`.slice(0, 64);
}
function useP2PRoom(options = {}) {
	const [selfId] = (0, import_react.useState)(() => options.selfId ?? `p-${Math.random().toString(36).slice(2, 10)}`);
	const [room] = (0, import_react.useState)(() => options.room ?? defaultRoom());
	const [name] = (0, import_react.useState)(() => options.name ?? selfId);
	const [peers, setPeers] = (0, import_react.useState)([]);
	const [joined, setJoined] = (0, import_react.useState)(false);
	const roomRef = (0, import_react.useRef)(null);
	const listeners = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		const p2p = new P2PRoom({
			room,
			selfId,
			name,
			onPeersChanged: setPeers,
			onMessage: (from, data, channel) => {
				for (const fn of listeners.current) fn(from, data, channel);
			},
			onConnected: () => setJoined(true)
		});
		roomRef.current = p2p;
		p2p.join();
		return () => {
			roomRef.current = null;
			p2p.close();
		};
	}, [
		room,
		selfId,
		name
	]);
	return {
		selfId,
		room,
		peers,
		joined,
		broadcast: (0, import_react.useCallback)((data) => roomRef.current?.broadcast(data), []),
		send: (0, import_react.useCallback)((data, peerId) => roomRef.current?.send(data, peerId), []),
		onMessage: (0, import_react.useCallback)((fn) => {
			listeners.current.add(fn);
			return () => {
				listeners.current.delete(fn);
			};
		}, [])
	};
}
var z$1 = () => ({
	str: 0,
	dex: 0,
	con: 0,
	int: 0,
	wis: 0,
	cha: 0
});
var a$1 = (p) => ({
	...z$1(),
	...p
});
function sk(id, name, kind, power, cost, desc, stackGain = 1) {
	return {
		id,
		name,
		kind,
		power,
		cost,
		desc,
		stackGain
	};
}
function cls(id, name, role, lore, bonuses, stack, evolutions, skills) {
	return {
		id,
		name,
		role,
		lore,
		bonuses,
		stack,
		evolutions,
		skills
	};
}
var CLASSES = [
	cls("guerreiro", "Guerreiro", "tank", "Linha de frente. O escudo é um argumento.", a$1({
		str: 3,
		con: 3,
		dex: 1
	}), {
		name: "Ímpeto",
		desc: "Cada stack +4% de dano físico.",
		max: 12,
		per: .04
	}, ["Campeão", "Senhor da Guerra"], [
		sk("guerreiro-1", "Golpe Arcante", "phys", 1.25, 8, "Corte pesado que gera Ímpeto."),
		sk("guerreiro-2", "Muralha", "buff", .4, 12, "Eleva a defesa e gera 2 stacks."),
		sk("guerreiro-3", "Investida", "phys", 1.55, 16, "Avanço que ignora parte da guarda.")
	]),
	cls("mago", "Mago", "dps", "Estuda o mundo até ele obedecer.", a$1({
		int: 4,
		wis: 2,
		con: -1
	}), {
		name: "Arcana",
		desc: "Cada stack +5% de dano mágico.",
		max: 10,
		per: .05
	}, ["Arquimago", "Sábio do Véu"], [
		sk("mago-1", "Dardo Arcano", "mag", 1.3, 10, "Projétil preciso. Gera Arcana."),
		sk("mago-2", "Nova", "mag", 1.1, 18, "Explosão em área. Gera 2 stacks."),
		sk("mago-3", "Prisão de Giz", "buff", .35, 14, "Reduz o próximo dano recebido.")
	]),
	cls("ladino", "Ladino", "dps", "Entra sem ser convidado e sai com o que importa.", a$1({
		dex: 4,
		cha: 2,
		con: -1
	}), {
		name: "Sombra",
		desc: "Cada stack +3% de crítico.",
		max: 12,
		per: .03
	}, ["Mestre das Sombras", "Lâmina Sem Dono"], [
		sk("ladino-1", "Punhalada", "phys", 1.2, 8, "Golpe baixo. Gera Sombra."),
		sk("ladino-2", "Fumaça", "buff", .3, 10, "Esquiva elevada por um turno."),
		sk("ladino-3", "Golpe no Rim", "phys", 1.7, 16, "Crítico forçado se houver 4+ stacks.")
	]),
	cls("clerigo", "Clérigo", "support", "A fé como ofício. Cura, e cobra depois.", a$1({
		wis: 4,
		con: 2,
		cha: 1
	}), {
		name: "Graça",
		desc: "Cada stack +4% de cura.",
		max: 10,
		per: .04
	}, ["Sumo Sacerdote", "Voz do Altar"], [
		sk("clerigo-1", "Toque", "heal", 1.1, 10, "Cura um aliado. Gera Graça."),
		sk("clerigo-2", "Julgamento", "mag", 1.15, 12, "Luz que fere o que recusa o altar."),
		sk("clerigo-3", "Círculo", "heal", .85, 18, "Cura o grupo. Gera 2 stacks.")
	]),
	cls("patrulheiro", "Patrulheiro", "dps", "O mapa é um animal. Ele sabe o cheiro.", a$1({
		dex: 3,
		wis: 2,
		str: 1
	}), {
		name: "Marca",
		desc: "Cada stack +3% de dano à distância.",
		max: 10,
		per: .03
	}, ["Guardião da Trilha", "Caçador Primordial"], [
		sk("patrulheiro-1", "Flecha Certa", "phys", 1.22, 8, "Tiro limpo. Gera Marca."),
		sk("patrulheiro-2", "Armadilha", "buff", .4, 12, "O próximo golpe inimigo falha parcialmente."),
		sk("patrulheiro-3", "Salva", "phys", 1.5, 16, "Três flechas, uma intenção.")
	]),
	cls("paladino", "Paladino", "tank", "Juramento visível. A arma é um voto.", a$1({
		str: 2,
		con: 2,
		cha: 2,
		wis: 1
	}), {
		name: "Voto",
		desc: "Cada stack +3% de defesa e cura.",
		max: 10,
		per: .03
	}, ["Justicar", "Santo de Guerra"], [
		sk("paladino-1", "Golpe Devoto", "phys", 1.18, 10, "Lâmina e prece no mesmo tempo."),
		sk("paladino-2", "Égide", "buff", .45, 14, "Protege o grupo por um turno."),
		sk("paladino-3", "Consagração", "mag", 1.35, 18, "Luz dura no chão da mesa.")
	]),
	cls("barbaro", "Bárbaro", "dps", "A raiva é técnica. O resto é volume.", a$1({
		str: 4,
		con: 3,
		int: -2
	}), {
		name: "Fúria",
		desc: "Cada stack +5% de dano, -1% de defesa.",
		max: 10,
		per: .05
	}, ["Berserker", "Avatar da Ira"], [
		sk("barbaro-1", "Pancada", "phys", 1.4, 6, "Sem sutileza. Gera Fúria."),
		sk("barbaro-2", "Grito", "buff", .3, 8, "Ganha 3 stacks de uma vez."),
		sk("barbaro-3", "Dilacerar", "phys", 1.8, 16, "Consome metade das stacks em dano extra.")
	]),
	cls("feiticeiro", "Feiticeiro", "dps", "O poder não foi estudado. Nasceu junto.", a$1({
		cha: 4,
		int: 2,
		con: -1
	}), {
		name: "Surto",
		desc: "Cada stack +4% de poder de afinidade.",
		max: 8,
		per: .04
	}, ["Arquifeiticeiro", "Sangue da Magia"], [
		sk("feiticeiro-1", "Rajada", "mag", 1.28, 10, "Magia crua. Gera Surto."),
		sk("feiticeiro-2", "Dobra", "buff", .35, 12, "O próximo feitiço crítico é garantido se 4+ stacks."),
		sk("feiticeiro-3", "Tempestade Íntima", "mag", 1.65, 20, "A afinidade fala alto.")
	]),
	cls("bruxo", "Bruxo", "dps", "Um contrato, uma voz no ombro, um preço adiado.", a$1({
		cha: 3,
		int: 3,
		wis: -1
	}), {
		name: "Pacto",
		desc: "Cada stack +3% de dano e +1% de roubo de vida.",
		max: 10,
		per: .03
	}, ["Arquibruxo", "Voz do Patrono"], [
		sk("bruxo-1", "Rajada Mística", "mag", 1.24, 6, "O patrono empresta a mão."),
		sk("bruxo-2", "Maldição", "buff", .4, 12, "O alvo sofre mais no próximo golpe."),
		sk("bruxo-3", "Portão Menor", "mag", 1.6, 18, "Algo atravessa. Gera 2 stacks.")
	]),
	cls("monge", "Monge", "dps", "O corpo como instrumento afinado.", a$1({
		dex: 3,
		wis: 3,
		con: 1
	}), {
		name: "Chi",
		desc: "Cada stack +3% de dano e +2% de esquiva.",
		max: 10,
		per: .03
	}, ["Mestre do Chi", "Punho do Vazio"], [
		sk("monge-1", "Palmada", "phys", 1.15, 6, "Sequência curta. Gera Chi."),
		sk("monge-2", "Postura", "buff", .35, 8, "Devolve parte do próximo golpe."),
		sk("monge-3", "Rajada de Punhos", "phys", 1.55, 14, "Vários toques, um só fôlego.")
	]),
	cls("bardo", "Bardo", "support", "A mesa muda de tom quando ele afina.", a$1({
		cha: 4,
		dex: 2,
		wis: 1
	}), {
		name: "Refrão",
		desc: "Cada stack +3% de bônus de grupo.",
		max: 8,
		per: .03
	}, ["Maestro", "Voz do Mundo"], [
		sk("bardo-1", "Nota Certeira", "mag", 1.05, 8, "Som que fere. Gera Refrão."),
		sk("bardo-2", "Balada", "heal", .9, 12, "Cura em cadência."),
		sk("bardo-3", "Crescendo", "buff", .5, 16, "O grupo golpeia mais forte no próximo turno.")
	]),
	cls("druida", "Druida", "support", "Fala com o que cresce, inclusive com o que não deveria.", a$1({
		wis: 4,
		con: 2,
		dex: 1
	}), {
		name: "Ciclo",
		desc: "Cada stack +3% de cura e dano natural.",
		max: 10,
		per: .03
	}, ["Arquidruida", "Coração Selvagem"], [
		sk("druida-1", "Espinho", "mag", 1.12, 9, "A raiz obedece."),
		sk("druida-2", "Seiva", "heal", 1.05, 12, "Fecha ferida com verde."),
		sk("druida-3", "Forma Brava", "buff", .45, 16, "O corpo lembra de um animal maior.")
	]),
	cls("negro", "Cavaleiro Negro", "tank", "Juramento invertido. O aço bebe.", a$1({
		str: 3,
		con: 2,
		int: 2,
		cha: -1
	}), {
		name: "Sangue",
		desc: "Cada stack +3% de roubo de vida.",
		max: 10,
		per: .03
	}, ["Senhor Sombrio", "Cavaleiro do Eclipse"], [
		sk("negro-1", "Lâmina Sede", "phys", 1.22, 10, "Corta e bebe. Gera Sangue."),
		sk("negro-2", "Véu", "buff", .4, 12, "Metade do próximo dano vira mana."),
		sk("negro-3", "Eclipse Curto", "mag", 1.5, 18, "Trevas concentradas no gume.")
	]),
	cls("alquimista", "Alquimista", "control", "Tudo é reagente. Inclusive a mesa.", a$1({
		int: 4,
		dex: 2,
		con: 1
	}), {
		name: "Catalisador",
		desc: "Cada stack +4% de efeito de item e veneno.",
		max: 8,
		per: .04
	}, ["Magnum Opus", "Senhor das Retortas"], [
		sk("alquimista-1", "Frasco Ácido", "mag", 1.18, 10, "Vidro, fumaça, arrependimento."),
		sk("alquimista-2", "Tônico", "heal", .95, 10, "Cura instável, mas cura."),
		sk("alquimista-3", "Reação em Cadeia", "mag", 1.55, 18, "Consome stacks em explosão.")
	]),
	cls("invocador", "Invocador", "control", "Não luta sozinho. Nunca.", a$1({
		int: 3,
		wis: 3,
		cha: 1
	}), {
		name: "Vínculo",
		desc: "Cada stack +4% de dano das invocações (eco no golpe).",
		max: 8,
		per: .04
	}, ["Arquiconvocador", "Senhor do Círculo"], [
		sk("invocador-1", "Chamado Menor", "mag", 1.1, 10, "Uma presença ataca com você."),
		sk("invocador-2", "Laço", "buff", .4, 12, "Transfere parte do dano a um eco."),
		sk("invocador-3", "Círculo Pleno", "mag", 1.6, 20, "O círculo fecha. Dói.")
	]),
	cls("assassino", "Assassino", "dps", "Um ofício, não um humor. A lâmina cobra hora marcada.", a$1({
		dex: 4,
		str: 2,
		cha: -1
	}), {
		name: "Contrato",
		desc: "Cada stack +4% de crítico.",
		max: 10,
		per: .04
	}, ["Ceifador", "Mão Invisível"], [
		sk("assassino-1", "Corte Curto", "phys", 1.3, 8, "Entra e sai. Gera Contrato."),
		sk("assassino-2", "Cegar", "buff", .35, 10, "O alvo erra mais no próximo turno."),
		sk("assassino-3", "Execução", "phys", 1.9, 18, "Se o alvo está abaixo de 30%, o poder dobra.")
	]),
	cls("arcano", "Arqueiro Arcano", "dps", "A flecha já sai encantada. O arco só concorda.", a$1({
		dex: 3,
		int: 3,
		wis: 1
	}), {
		name: "Tensão",
		desc: "Cada stack +3.5% de dano de flecha mágica.",
		max: 10,
		per: .035
	}, ["Mestre da Trilha Arcana", "Arco do Véu"], [
		sk("arcano-1", "Flecha Rúnica", "mag", 1.26, 10, "Pena e tinta no mesmo voo."),
		sk("arcano-2", "Chuva Fina", "mag", 1.05, 14, "Área pequena, precisão alta."),
		sk("arcano-3", "Seta-Estrela", "mag", 1.7, 18, "Uma só. Chega longe.")
	]),
	cls("guardiao", "Guardião", "tank", "Alguém precisa ficar. Ele ficou.", a$1({
		con: 4,
		str: 2,
		wis: 1
	}), {
		name: "Baluarte",
		desc: "Cada stack +4% de vida máxima efetiva.",
		max: 10,
		per: .04
	}, ["Protetor Eterno", "Muralha Viva"], [
		sk("guardiao-1", "Escudada", "phys", 1.1, 8, "O escudo também ofende."),
		sk("guardiao-2", "Provocar", "buff", .3, 8, "O inimigo olha para você. Gera 2 stacks."),
		sk("guardiao-3", "Muro", "buff", .55, 16, "Absorve o próximo golpe do grupo.")
	]),
	cls("necromante", "Necromante", "control", "A morte é uma ferramenta. Ele lê o manual.", a$1({
		int: 4,
		wis: 2,
		con: 1,
		cha: -2
	}), {
		name: "Ossário",
		desc: "Cada stack +4% de dano sombrio.",
		max: 10,
		per: .04
	}, ["Senhor das Tumbas", "Arquilich"], [
		sk("necromante-1", "Dardo Pálido", "mag", 1.2, 10, "Frio de cova."),
		sk("necromante-2", "Ceifar", "heal", .7, 12, "Dano vira cura própria."),
		sk("necromante-3", "Levantar", "mag", 1.55, 18, "Uma mão extra sai da mesa.")
	]),
	cls("samurai", "Samurai", "dps", "Um corte, uma conta. Nada entre os dois.", a$1({
		str: 3,
		dex: 3,
		wis: 1
	}), {
		name: "Foco",
		desc: "Cada stack +4% de precisão e crítico.",
		max: 8,
		per: .04
	}, ["Mestre da Lâmina", "Espada do Silêncio"], [
		sk("samurai-1", "Iai", "phys", 1.35, 10, "Saca, corta, guarda."),
		sk("samurai-2", "Postura do Vento", "buff", .4, 8, "O próximo golpe é certeiro."),
		sk("samurai-3", "Corte Duplo", "phys", 1.7, 16, "Dois tempos, uma linha.")
	]),
	cls("pierrot", "Pierrot", "control", "A máscara não esconde — escolhe quem você vê. O palco é a mesa, o gag é letal.", a$1({
		cha: 3,
		dex: 2,
		int: 2,
		con: -1
	}), {
		name: "Máscara",
		desc: "Cada stack +6% de dano de caos e +3% de efeito aleatório.",
		max: 9,
		per: .06
	}, ["Pierrot Carmesim", "Arqu Pierrot da Lua Oca"], [
		sk("pierrot-1", "Lâmina de Sorriso", "mag", 1.22, 10, "Um corte que ri. Gera Máscara."),
		sk("pierrot-2", "Espelho Quebrado", "buff", .45, 12, "Devolve uma fração do próximo dano, distorcida."),
		sk("pierrot-3", "Reverência Final", "mag", 1.75, 20, "O palco fecha. Caos puro, consome até 4 stacks.")
	]),
	cls("bufao", "Bufão", "control", "A corte ri para não chorar. Ele cobra o ingresso em precisão perdida.", a$1({
		cha: 4,
		dex: 2,
		int: 1
	}), {
		name: "Gargalhada",
		desc: "Cada stack -3% de acerto inimigo e +2% de crítico próprio.",
		max: 10,
		per: .03
	}, ["Bufão Real", "Arquibufo do Fim"], [
		sk("bufao-1", "Chiste Mortal", "mag", 1.15, 8, "A piada tem gume. Gera Gargalhada."),
		sk("bufao-2", "Banha de Palco", "buff", .4, 10, "O grupo escorrega para fora do golpe."),
		sk("bufao-3", "Cortejo Caótico", "mag", 1.6, 18, "Três insultos, três feridas. Gera 2 stacks.")
	]),
	cls("espadachim", "Espadachim", "dps", "Escola, postura, linha. A beleza é um efeito colateral.", a$1({
		dex: 4,
		str: 2,
		cha: 1
	}), {
		name: "Compasso",
		desc: "Cada stack +3% de dano e +2% de esquiva.",
		max: 10,
		per: .03
	}, ["Mestre Duelista", "Lâmina da Corte"], [
		sk("espadachim-1", "Estocada", "phys", 1.28, 8, "Ponta primeiro."),
		sk("espadachim-2", "Riposte", "buff", .4, 10, "O próximo erro inimigo custa caro."),
		sk("espadachim-3", "Florada", "phys", 1.6, 16, "Três linhas no mesmo compasso.")
	]),
	cls("xama", "Xamã", "support", "Fala com o que não tem boca. Às vezes a resposta vem em trovão.", a$1({
		wis: 4,
		cha: 2,
		con: 1
	}), {
		name: "Espírito",
		desc: "Cada stack +3.5% de dano elemental e cura.",
		max: 10,
		per: .035
	}, ["Vidente", "Ponte dos Mundos"], [
		sk("xama-1", "Raio Curto", "mag", 1.2, 10, "O céu concorda."),
		sk("xama-2", "Canto", "heal", 1, 12, "O grupo respira melhor."),
		sk("xama-3", "Totem", "buff", .5, 16, "Um marco no chão. O próximo turno rende mais.")
	]),
	cls("cacador", "Caçador", "dps", "A presa já estava morta. Faltava o horário.", a$1({
		dex: 3,
		wis: 2,
		str: 2
	}), {
		name: "Rastro",
		desc: "Cada stack +4% de dano contra o alvo marcado.",
		max: 8,
		per: .04
	}, ["Mestre da Caça", "Predador de Lendas"], [
		sk("cacador-1", "Tiro Marcado", "phys", 1.24, 8, "A primeira bala é um nome."),
		sk("cacador-2", "Laço", "buff", .35, 10, "O alvo atrasa o próximo ato."),
		sk("cacador-3", "Disparo Final", "phys", 1.72, 16, "Se o rastro está cheio, o dano sobe.")
	]),
	cls("runomante", "Runomante", "control", "Escreve no ar até o ar desistir.", a$1({
		int: 4,
		wis: 3
	}), {
		name: "Glifo",
		desc: "Cada stack +4% de poder rúnico.",
		max: 8,
		per: .04
	}, ["Mestre das Runas", "Escriba do Mundo"], [
		sk("runomante-1", "Runa de Corte", "mag", 1.22, 10, "Uma letra, uma ferida."),
		sk("runomante-2", "Runa de Guarda", "buff", .42, 12, "Um traço que segura o golpe."),
		sk("runomante-3", "Palavra Completa", "mag", 1.68, 20, "A frase termina. O alvo também quase.")
	]),
	cls("duelista", "Duelista", "dps", "Um contra um, mesmo no meio da multidão.", a$1({
		dex: 3,
		cha: 3,
		str: 1
	}), {
		name: "Honra",
		desc: "Cada stack +4% de dano no alvo isolado.",
		max: 8,
		per: .04
	}, ["Campeão da Arena", "Primeira Lâmina"], [
		sk("duelista-1", "Desafio", "phys", 1.26, 8, "Marca o alvo. Gera Honra."),
		sk("duelista-2", "Finta", "buff", .38, 8, "O próximo golpe inimigo passa ao lado."),
		sk("duelista-3", "Ponto", "phys", 1.8, 16, "Um toque. A plateia entende.")
	]),
	cls("oraculo", "Oráculo", "support", "Vê o turno antes de ele ser jogado. Às vezes mente sobre o que viu.", a$1({
		wis: 4,
		int: 2,
		cha: 2,
		con: -1
	}), {
		name: "Presságio",
		desc: "Cada stack +3% de crítico do grupo e cura.",
		max: 8,
		per: .03
	}, ["Vidente Maior", "Olho do Destino"], [
		sk("oraculo-1", "Relance", "mag", 1.08, 10, "A visão fere quem não deveria estar ali."),
		sk("oraculo-2", "Alívio", "heal", 1.05, 12, "O futuro imediato dói menos."),
		sk("oraculo-3", "Trama", "buff", .5, 16, "O próximo ato do grupo é mais nítido.")
	]),
	cls("templario", "Templário", "tank", "Ordem, selo, muralha. A fé aqui usa botas.", a$1({
		con: 3,
		str: 2,
		wis: 2,
		cha: 1
	}), {
		name: "Selo",
		desc: "Cada stack +3.5% de defesa sagrada.",
		max: 10,
		per: .035
	}, ["Grão-Templário", "Muralha da Ordem"], [
		sk("templario-1", "Maça Devota", "phys", 1.2, 10, "O selo desce junto."),
		sk("templario-2", "Baluarte Santo", "buff", .48, 14, "O grupo ganha casca."),
		sk("templario-3", "Expurgo", "mag", 1.45, 18, "Luz pesada, sem poesia.")
	]),
	cls("dancarino", "Dançarino de Lâminas", "dps", "O corpo desenha a rota da faca. Quem pisca, perde o compasso.", a$1({
		dex: 4,
		cha: 2,
		str: 1
	}), {
		name: "Compasso Vivo",
		desc: "Cada stack +3% de dano e +2% de esquiva.",
		max: 12,
		per: .03
	}, ["Primeira Dança", "Tempestade de Lâminas"], [
		sk("dancarino-1", "Giro", "phys", 1.18, 8, "A faca acompanha o pé."),
		sk("dancarino-2", "Véu de Passos", "buff", .36, 8, "Esquiva alta por um turno."),
		sk("dancarino-3", "Finale", "phys", 1.7, 16, "Todos os passos de uma vez.")
	])
];
var CLASS_BY_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
var AFFINITIES = [
	{
		id: "fogo",
		name: "Fogo",
		desc: "Queima contínua. Amplifica dano mágico ofensivo.",
		verb: "incendeia"
	},
	{
		id: "gelo",
		name: "Gelo",
		desc: "Retém. Reduz a iniciativa do alvo após o golpe.",
		verb: "congela"
	},
	{
		id: "raio",
		name: "Raio",
		desc: "Cruza a guarda. Chance extra de crítico.",
		verb: "eletrocuta"
	},
	{
		id: "terra",
		name: "Terra",
		desc: "Pesa. Converte parte do dano em solidez.",
		verb: "esmaga"
	},
	{
		id: "vento",
		name: "Vento",
		desc: "Desvia. Aumenta esquiva após atacar.",
		verb: "cortavento"
	},
	{
		id: "luz",
		name: "Luz",
		desc: "Revela e restaura. Cura com mais eficiência.",
		verb: "irradia"
	},
	{
		id: "trevas",
		name: "Trevas",
		desc: "Drena. Rouba uma fração da vida causada.",
		verb: "consome"
	},
	{
		id: "caos",
		name: "Caos",
		desc: "Não repete o mesmo verbo duas vezes.",
		verb: "distorce"
	}
];
var AFFINITY_BY_ID = Object.fromEntries(AFFINITIES.map((a) => [a.id, a]));
var z = (n) => ({
	str: n,
	dex: n,
	con: n,
	int: n,
	wis: n,
	cha: n
});
var a = (p) => ({
	...z(0),
	...p
});
var RACES = [
	{
		id: "humano",
		name: "Humano",
		lore: "Adaptáveis e obstinados. Aprendem mais rápido que qualquer outro povo.",
		bonuses: a({
			str: 1,
			dex: 1,
			con: 1,
			int: 1,
			wis: 1,
			cha: 1
		}),
		hp: 8,
		mp: 4,
		hungerMult: 1,
		thirstMult: 1,
		passive: {
			name: "Versátil",
			desc: "Cada stack concede +1.2% de XP. Ganha 1 ao subir de nível.",
			max: 10
		},
		evolutions: ["Humano Soberano", "Arquihumano"]
	},
	{
		id: "elfo",
		name: "Elfo",
		lore: "Longevos da copa das árvores. Os olhos leem o vento antes da flecha.",
		bonuses: a({
			dex: 3,
			int: 2,
			wis: 1,
			con: -1
		}),
		hp: 4,
		mp: 8,
		hungerMult: .9,
		thirstMult: 1,
		passive: {
			name: "Visão da Lua",
			desc: "Cada stack +1.5% de crítico. Ganha ao explorar névoa nova.",
			max: 12
		},
		evolutions: ["Alto Elfo", "Elfo Estelar"]
	},
	{
		id: "anao",
		name: "Anão",
		lore: "Filhos da pedra. O que o martelo não quebra, o orgulho segura.",
		bonuses: a({
			con: 3,
			str: 2,
			wis: 1,
			dex: -1
		}),
		hp: 14,
		mp: 2,
		hungerMult: 1.1,
		thirstMult: .85,
		passive: {
			name: "Pele de Pedra",
			desc: "Cada stack +2% de defesa. Ganha ao receber golpe.",
			max: 10
		},
		evolutions: ["Senhor das Forjas", "Anão Primordial"]
	},
	{
		id: "orc",
		name: "Orc",
		lore: "Sangue quente e juramento curto. A fúria é o primeiro idioma.",
		bonuses: a({
			str: 4,
			con: 2,
			int: -1,
			cha: -1
		}),
		hp: 12,
		mp: 2,
		hungerMult: 1.15,
		thirstMult: 1.1,
		passive: {
			name: "Fúria",
			desc: "Cada stack +3% de ataque físico. Ganha ao causar dano.",
			max: 12
		},
		evolutions: ["Senhor da Guerra", "Khan de Ferro"]
	},
	{
		id: "tiefling",
		name: "Tiefling",
		lore: "Chifres, cinza e um contrato que ninguém lembra de ter assinado.",
		bonuses: a({
			cha: 3,
			int: 2,
			dex: 1,
			wis: -1
		}),
		hp: 6,
		mp: 8,
		hungerMult: 1,
		thirstMult: 1,
		passive: {
			name: "Sangue Infernal",
			desc: "Cada stack +2% de dano mágico. Ganha ao gastar mana.",
			max: 10
		},
		evolutions: ["Arquidemônio", "Herdeiro do Poço"]
	},
	{
		id: "aasimar",
		name: "Aasimar",
		lore: "Um resto de coro celeste preso em osso mortal.",
		bonuses: a({
			wis: 3,
			cha: 2,
			con: 1,
			dex: -1
		}),
		hp: 8,
		mp: 8,
		hungerMult: .9,
		thirstMult: .9,
		passive: {
			name: "Graça",
			desc: "Cada stack +2% de cura feita e recebida. Ganha ao curar.",
			max: 10
		},
		evolutions: ["Serafim", "Voz do Firmamento"]
	},
	{
		id: "draconato",
		name: "Draconato",
		lore: "Escamas que lembram um trono que o mundo já esqueceu.",
		bonuses: a({
			str: 3,
			con: 2,
			cha: 1,
			dex: -1
		}),
		hp: 12,
		mp: 4,
		hungerMult: 1.05,
		thirstMult: 1,
		passive: {
			name: "Escamas",
			desc: "Cada stack +1.5% resistência a afinidade. Ganha em combate.",
			max: 12
		},
		evolutions: ["Dragão Ancestral", "Wyrm Soberano"]
	},
	{
		id: "homunculo",
		name: "Homúnculo",
		lore: "Carne de laboratório, vontade própria. A fórmula nunca fechou.",
		bonuses: a({
			int: 3,
			con: 2,
			str: 1,
			cha: -2
		}),
		hp: 10,
		mp: 6,
		hungerMult: .7,
		thirstMult: .7,
		passive: {
			name: "Alquimia Viva",
			desc: "Cada stack +2% de poder de relíquia. Ganha ao usar item.",
			max: 8
		},
		evolutions: ["Golem Primordial", "Opus Magnum"]
	},
	{
		id: "kitsune",
		name: "Kitsune",
		lore: "Caudas que mentem melhor que bocas. A floresta ri com eles.",
		bonuses: a({
			dex: 3,
			cha: 3,
			int: 1,
			con: -2
		}),
		hp: 4,
		mp: 8,
		hungerMult: .95,
		thirstMult: 1,
		passive: {
			name: "Ilusão",
			desc: "Cada stack +2% de esquiva. Ganha ao evitar dano.",
			max: 9
		},
		evolutions: ["Nove Caudas", "Kitsune do Véu"]
	},
	{
		id: "vampiro",
		name: "Vampiro",
		lore: "A sede é um relógio. O resto é etiqueta.",
		bonuses: a({
			cha: 3,
			dex: 2,
			int: 1,
			con: -1
		}),
		hp: 8,
		mp: 6,
		hungerMult: .8,
		thirstMult: 1.6,
		passive: {
			name: "Sede",
			desc: "Cada stack +2% de roubo de vida. Ganha ao ferir.",
			max: 10
		},
		evolutions: ["Ancestral da Noite", "Senhor de Conclave"]
	},
	{
		id: "licantropo",
		name: "Licantropo",
		lore: "A pele não decide quem manda. O uivo, sim.",
		bonuses: a({
			str: 3,
			dex: 2,
			con: 2,
			int: -2
		}),
		hp: 12,
		mp: 2,
		hungerMult: 1.25,
		thirstMult: 1.1,
		passive: {
			name: "Lua Cheia",
			desc: "Cada stack +2.5% de dano físico. Ganha ao receber crítico.",
			max: 10
		},
		evolutions: ["Alfa Primordial", "Uivo Eterno"]
	},
	{
		id: "fae",
		name: "Fae",
		lore: "Promessas são lâminas. Eles colecionam as duas.",
		bonuses: a({
			cha: 4,
			dex: 2,
			con: -2
		}),
		hp: 2,
		mp: 12,
		hungerMult: .85,
		thirstMult: .85,
		passive: {
			name: "Encanto",
			desc: "Cada stack +2% de controle. Ganha ao usar habilidade.",
			max: 8
		},
		evolutions: ["Arquifada", "Senhor do Claro"]
	},
	{
		id: "goblin",
		name: "Goblin",
		lore: "Pequenos, rápidos, e sempre um passo à frente do contrato.",
		bonuses: a({
			dex: 4,
			int: 1,
			cha: 1,
			str: -2,
			con: -1
		}),
		hp: 2,
		mp: 4,
		hungerMult: 1.2,
		thirstMult: 1,
		passive: {
			name: "Trapaça",
			desc: "Cada stack +3% de tesouro encontrado. Ganha ao abrir baú.",
			max: 10
		},
		evolutions: ["Rei Goblin", "Arquitrambiqueiro"]
	},
	{
		id: "gigante",
		name: "Gigante",
		lore: "Ossos de serra, paciência de geleira.",
		bonuses: a({
			str: 4,
			con: 4,
			dex: -2,
			int: -1
		}),
		hp: 20,
		mp: 0,
		hungerMult: 1.3,
		thirstMult: 1.2,
		passive: {
			name: "Colosso",
			desc: "Cada stack +3% de vida máxima. Ganha ao subir de nível.",
			max: 8
		},
		evolutions: ["Titã", "Pilar do Mundo"]
	},
	{
		id: "sereiano",
		name: "Sereiano",
		lore: "Maré no pulso. O que respira água também julga a terra.",
		bonuses: a({
			wis: 3,
			dex: 2,
			cha: 1,
			str: -1
		}),
		hp: 6,
		mp: 10,
		hungerMult: 1,
		thirstMult: .5,
		passive: {
			name: "Marés",
			desc: "Cada stack +2% de mana máxima. Ganha ao restaurar sede.",
			max: 10
		},
		evolutions: ["Leviatã", "Coroa das Profundezas"]
	},
	{
		id: "automato",
		name: "Autômato",
		lore: "Engrenagens no lugar do medo. O núcleo não pede pão.",
		bonuses: a({
			con: 3,
			int: 3,
			str: 1,
			cha: -2,
			wis: -1
		}),
		hp: 14,
		mp: 6,
		hungerMult: .35,
		thirstMult: .35,
		passive: {
			name: "Núcleo",
			desc: "Cada stack reduz 4% do dreno de fome e sede.",
			max: 8
		},
		evolutions: ["Deus-Máquina", "Arquétipo Primeiro"]
	},
	{
		id: "umbral",
		name: "Umbral",
		lore: "Gente feita de intervalo. Onde a luz falha, eles passam.",
		bonuses: a({
			dex: 3,
			int: 2,
			wis: 1,
			con: -2
		}),
		hp: 4,
		mp: 8,
		hungerMult: .9,
		thirstMult: 1,
		passive: {
			name: "Passo Umbral",
			desc: "Cada stack +2% de penetração. Ganha ao revelar mapa.",
			max: 10
		},
		evolutions: ["Avatar do Vazio", "Eclipse Andante"]
	},
	{
		id: "fenix",
		name: "Fênix-sangue",
		lore: "Cinza na veia. Morrer é só uma forma de recomeçar o verbo.",
		bonuses: a({
			wis: 2,
			cha: 2,
			con: 2,
			dex: -1
		}),
		hp: 8,
		mp: 8,
		hungerMult: 1,
		thirstMult: 1,
		passive: {
			name: "Renascimento",
			desc: "Cada stack +4% de vida ao cair abaixo de 25%.",
			max: 5
		},
		evolutions: ["Imortal Flamejante", "Sol que Volta"]
	},
	{
		id: "oni",
		name: "Oni",
		lore: "Máscara, chifre e uma dívida pintada de vermelho.",
		bonuses: a({
			str: 3,
			cha: 2,
			con: 1,
			wis: -1
		}),
		hp: 12,
		mp: 4,
		hungerMult: 1.1,
		thirstMult: 1,
		passive: {
			name: "Máscara da Ira",
			desc: "Cada stack +2% de dano quando ferido.",
			max: 10
		},
		evolutions: ["Oni-Rei", "Senhor das Máscaras"]
	},
	{
		id: "quimera",
		name: "Quimera",
		lore: "Três sangues em um contrato. A forma ainda está negociando.",
		bonuses: a({
			str: 2,
			dex: 2,
			con: 2,
			int: -1,
			wis: -1,
			cha: 1
		}),
		hp: 10,
		mp: 6,
		hungerMult: 1.1,
		thirstMult: 1.1,
		passive: {
			name: "Mutação",
			desc: "Cada stack +1% em todos os atributos. Ganha a cada 10 níveis.",
			max: 12
		},
		evolutions: ["Quimera Suprema", "Coroa Tríplice"]
	}
];
var RACE_BY_ID = Object.fromEntries(RACES.map((r) => [r.id, r]));
var CRESTS = [
	{
		id: "leao",
		name: "Brasão do Leão",
		ability: "Rugido",
		desc: "Concede presença de batalha. +ataque e primeira stack de classe ao entrar em combate.",
		bonus: {
			str: 2,
			atk: 6,
			cha: 1
		}
	},
	{
		id: "serpente",
		name: "Brasão da Serpente",
		ability: "Peçonha",
		desc: "O golpe deixa um fio de veneno. Dano extra ao longo do turno inimigo.",
		bonus: {
			dex: 2,
			int: 1
		}
	},
	{
		id: "aguia",
		name: "Brasão da Águia",
		ability: "Olho-de-cima",
		desc: "Lê o tempo do golpe. +crítico e iniciativa.",
		bonus: {
			dex: 3,
			crit: 8
		}
	},
	{
		id: "lobo",
		name: "Brasão do Lobo",
		ability: "Matilha",
		desc: "+4% de dano por aliado vivo na mesa, até 5.",
		bonus: {
			str: 1,
			dex: 1,
			con: 1
		}
	},
	{
		id: "dragao",
		name: "Brasão do Dragão",
		ability: "Sopro Herdado",
		desc: "Amplifica a afinidade escolhida em 18%.",
		bonus: {
			atk: 4,
			str: 1,
			int: 1
		}
	},
	{
		id: "casco",
		name: "Brasão do Casco",
		ability: "Carapaça",
		desc: "A primeira ferida de cada combate é reduzida à metade.",
		bonus: {
			con: 3,
			def: 10
		}
	},
	{
		id: "fenix",
		name: "Brasão da Fênix",
		ability: "Cinza Quente",
		desc: "Uma vez por combate, ao cair, reergue com 20% da vida.",
		bonus: {
			wis: 2,
			cha: 1,
			con: 1
		}
	},
	{
		id: "corvo",
		name: "Brasão do Corvo",
		ability: "Agouro",
		desc: "Revela tesouros e portais num raio maior. +crítico sombrio.",
		bonus: {
			int: 2,
			wis: 2,
			crit: 5
		}
	}
];
var CREST_BY_ID = Object.fromEntries(CRESTS.map((c) => [c.id, c]));
var ATTR_LABEL = {
	str: "FOR",
	dex: "DES",
	con: "CON",
	int: "INT",
	wis: "SAB",
	cha: "CAR"
};
function emptyAttr() {
	return {
		str: 8,
		dex: 8,
		con: 8,
		int: 8,
		wis: 8,
		cha: 8
	};
}
function addAttr(a, b) {
	return {
		str: a.str + (b.str ?? 0),
		dex: a.dex + (b.dex ?? 0),
		con: a.con + (b.con ?? 0),
		int: a.int + (b.int ?? 0),
		wis: a.wis + (b.wis ?? 0),
		cha: a.cha + (b.cha ?? 0)
	};
}
function xpToNext(level) {
	if (level >= 120) return Infinity;
	return Math.floor(70 * level * Math.pow(1.065, level - 1));
}
function raceStage(level) {
	if (level >= RACE_EVO_LEVELS[1]) return 2;
	if (level >= RACE_EVO_LEVELS[0]) return 1;
	return 0;
}
function classStage(level) {
	if (level >= CLASS_EVO_LEVELS[1]) return 2;
	if (level >= CLASS_EVO_LEVELS[0]) return 1;
	return 0;
}
function raceNameOf(ch) {
	const r = RACE_BY_ID[ch.raceId];
	if (!r) return ch.raceId;
	if (ch.raceStage === 0) return r.name;
	return r.evolutions[ch.raceStage - 1] ?? r.name;
}
function classNameOf(ch) {
	const c = CLASS_BY_ID[ch.classId];
	if (!c) return ch.classId;
	if (ch.classStage === 0) return c.name;
	return c.evolutions[ch.classStage - 1] ?? c.name;
}
function itemOf(inst) {
	if (!inst) return null;
	return ITEM_BY_ID[inst.defId] ?? null;
}
function derived(ch) {
	const race = RACE_BY_ID[ch.raceId];
	const cls = CLASS_BY_ID[ch.classId];
	const crest = CREST_BY_ID[ch.crestId];
	const w = itemOf(ch.equipped.weapon);
	const ar = itemOf(ch.equipped.armor);
	const b = itemOf(ch.equipped.boots);
	const rel = itemOf(ch.equipped.relic);
	const pen = (ch.hunger < 15 ? .8 : ch.hunger < 35 ? .92 : 1) * (ch.thirst < 15 ? .8 : ch.thirst < 35 ? .92 : 1);
	const evo = 1 + ch.raceStage * .06 + ch.classStage * .08;
	return {
		atk: (ch.attr.str * 2 + ch.attr.dex * .45 + (w?.atk ?? 0) + (crest?.bonus.atk ?? 0)) * evo * pen,
		mag: (ch.attr.int * 2 + ch.attr.wis * .5 + ch.attr.cha * .25 + (rel?.mag ?? 0) + (w?.mag ?? 0)) * evo * pen,
		def: (ch.attr.con * 1.6 + (ar?.def ?? 0) + (b?.def ?? 0) + (crest?.bonus.def ?? 0)) * evo * pen,
		crit: Math.min(48, ch.attr.dex * .35 + (crest?.bonus.crit ?? 0) + ch.classStacks * .4),
		hpMax: Math.floor(42 + ch.attr.con * 8 + ch.level * 6 + (race?.hp ?? 0) + (ar?.hp ?? 0) + ch.raceStage * 20 + ch.classStage * 16),
		mpMax: Math.floor(18 + ch.attr.int * 5 + ch.attr.wis * 3 + ch.level * 3 + (race?.mp ?? 0) + ch.classStage * 10),
		stackPer: cls?.stack.per ?? 0,
		pen,
		evo,
		race,
		cls,
		crest,
		w,
		ar,
		b,
		rel
	};
}
function skillPower(def, rank) {
	return def.power * (1 + (rank - 1) * .12);
}
function rollDamage(opts) {
	if (opts.kind === "heal") return {
		amount: Math.max(1, Math.round(opts.power * opts.mag * (1 + opts.stackBonus) * (.92 + opts.rng() * .16))),
		crit: false,
		variance: 1
	};
	if (opts.kind === "buff") return {
		amount: 0,
		crit: false,
		variance: 1
	};
	const stat = opts.kind === "phys" ? opts.atk : opts.mag;
	const raw = opts.power * stat * (1 + opts.stackBonus) * (1 + opts.affinityBonus) * (1 + opts.crestBonus);
	const mitigated = Math.max(1, raw - opts.def * .35);
	const variance = .9 + opts.rng() * .2;
	const crit = opts.rng() * 100 < opts.crit;
	return {
		amount: Math.max(1, Math.round(mitigated * variance * (crit ? 1.65 : 1))),
		crit,
		variance
	};
}
function uid(prefix = "i") {
	return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
function newItem(defId) {
	return {
		uid: uid("it"),
		defId
	};
}
function pushLog(state, text) {
	const entry = {
		id: uid("lg"),
		text,
		at: state.simTime
	};
	return {
		...state,
		log: [...state.log.slice(-80), entry]
	};
}
function mapSlot(state, slotId, fn) {
	return {
		...state,
		slots: state.slots.map((s) => s.id === slotId && s.character ? {
			...s,
			character: fn(s.character)
		} : s)
	};
}
function gainXp(ch, amount) {
	let next = {
		...ch,
		xp: ch.xp + Math.round(amount * (1 + ch.raceStacks * .012))
	};
	let guard = 0;
	while (next.level < 120 && next.xp >= xpToNext(next.level) && guard++ < 40) {
		next.xp -= xpToNext(next.level);
		next.level += 1;
		next.unspent += 5;
		next.raceStage = raceStage(next.level);
		next.classStage = classStage(next.level);
		const rank = 1 + Math.floor((next.level - 1) / 10);
		next.skillRanks = [
			rank,
			rank,
			rank
		];
		if (next.level % 10 === 0 && next.raceId === "quimera") next.raceStacks = Math.min(12, next.raceStacks + 1);
		if (RACE_BY_ID[next.raceId]?.passive.name === "Versátil" || next.raceId === "humano") next.raceStacks = Math.min(10, next.raceStacks + 1);
		if (next.raceId === "gigante") next.raceStacks = Math.min(8, next.raceStacks + 1);
		const der = derived(next);
		next.hpMax = der.hpMax;
		next.mpMax = der.mpMax;
		next.hp = der.hpMax;
		next.mp = Math.min(der.mpMax, next.mp + Math.floor(der.mpMax * .2));
	}
	return next;
}
function syncDerived(ch) {
	const der = derived(ch);
	return {
		...ch,
		hpMax: der.hpMax,
		mpMax: der.mpMax,
		hp: Math.min(ch.hp, der.hpMax),
		mp: Math.min(ch.mp, der.mpMax),
		raceStage: raceStage(ch.level),
		classStage: classStage(ch.level)
	};
}
function combatantFromChar(slotId, ch) {
	const der = derived(ch);
	const skills = (CLASS_BY_ID[ch.classId]?.skills ?? []).map((s, i) => ({
		...s,
		power: skillPower(s, ch.skillRanks[i] ?? 1)
	}));
	return {
		id: `slot:${slotId}`,
		name: ch.name,
		side: "party",
		slotId,
		hp: ch.hp,
		hpMax: ch.hpMax,
		mp: ch.mp,
		mpMax: ch.mpMax,
		level: ch.level,
		isBoss: false,
		atk: der.atk,
		mag: der.mag,
		def: der.def,
		skills,
		classStacks: ch.classStacks,
		affinityId: ch.affinityId,
		crestId: ch.crestId,
		raceId: ch.raceId,
		classId: ch.classId
	};
}
function makeMob(id, name, level, isBoss, affinityId = "terra") {
	const hp = Math.floor((isBoss ? 70 : 28) * level + (isBoss ? 180 : 20));
	const atk = (isBoss ? 3.4 : 2.1) * level + 8;
	const mag = atk * .85;
	const def = (isBoss ? 2.1 : 1.1) * level + 4;
	const skills = [
		{
			id: `${id}-a`,
			name: "Golpe",
			kind: "phys",
			power: 1.1,
			cost: 0,
			desc: "Ataque simples."
		},
		{
			id: `${id}-b`,
			name: isBoss ? "Devastar" : "Investida",
			kind: "phys",
			power: isBoss ? 1.55 : 1.25,
			cost: 0,
			desc: "Golpe pesado."
		},
		{
			id: `${id}-c`,
			name: isBoss ? "Sopro" : "Marca",
			kind: "mag",
			power: isBoss ? 1.4 : 1.05,
			cost: 0,
			desc: "Afinidade."
		}
	];
	return {
		id,
		name,
		side: "enemy",
		hp,
		hpMax: hp,
		mp: 40 + level,
		mpMax: 40 + level,
		level: Math.min(700, Math.max(1, level)),
		isBoss,
		atk,
		mag,
		def,
		skills,
		classStacks: 0,
		affinityId
	};
}
function applyTick(state, dt) {
	const scaled = dt * state.timeScale;
	if (scaled <= 0) return {
		...state,
		simTime: state.simTime + dt
	};
	let next = {
		...state,
		simTime: state.simTime + scaled
	};
	next = {
		...next,
		slots: next.slots.map((s) => {
			if (!s.character) return s;
			const race = RACE_BY_ID[s.character.raceId];
			const auto = s.character.raceId === "automato" ? 1 - s.character.raceStacks * .04 : 1;
			const hunger = Math.max(0, s.character.hunger - HUNGER_DRAIN_PER_SEC * scaled * (race?.hungerMult ?? 1) * auto);
			const thirst = Math.max(0, s.character.thirst - THIRST_DRAIN_PER_SEC * scaled * (race?.thirstMult ?? 1) * auto);
			let hp = s.character.hp;
			if (hunger <= 0 || thirst <= 0) hp = Math.max(1, hp - s.character.hpMax * .004 * scaled);
			return {
				...s,
				character: syncDerived({
					...s.character,
					hunger,
					thirst,
					hp
				})
			};
		})
	};
	if (Math.floor(state.simTime / 180) !== Math.floor(next.simTime / 180) && next.bosses.filter((b) => b.alive).length < 3) {
		const tpl = BOSS_TEMPLATES[Math.floor(mulberry32(Math.floor(next.simTime))() * BOSS_TEMPLATES.length)];
		const cont = Object.keys(CONTINENT_BY_ID);
		const continentId = cont[Math.floor(mulberry32(Math.floor(next.simTime) + 9)() * cont.length)];
		const level = Math.min(700, tpl.minLevel + Math.floor(next.simTime / 90));
		const hp = Math.floor(tpl.hpPer * level + 200);
		next = pushLog({
			...next,
			bosses: [...next.bosses, {
				id: uid("boss"),
				templateId: tpl.id,
				name: tpl.name,
				level,
				hp,
				hpMax: hp,
				continentId,
				x: 12 + Math.floor(next.simTime) % 24,
				y: 10 + Math.floor(next.simTime / 3) % 24,
				alive: true
			}]
		}, `${tpl.name} surgiu em ${CONTINENT_BY_ID[continentId]?.name ?? continentId} (nível ${level}).`);
	}
	return next;
}
function applyCombatAct(state, actorId, skillIndex, targetId) {
	if (!state.combat) return state;
	const combat = {
		...state.combat,
		combatants: state.combat.combatants.map((c) => ({ ...c })),
		log: state.combat.log.slice()
	};
	const actor = combat.combatants.find((c) => c.id === actorId);
	const target = combat.combatants.find((c) => c.id === targetId);
	if (!actor || actor.hp <= 0) return advanceTurn({
		...state,
		combat
	});
	const skill = actor.skills[skillIndex] ?? actor.skills[0];
	if (!skill) return advanceTurn({
		...state,
		combat
	});
	const seed = Math.floor(state.simTime * 1e3 + skillIndex * 17 + actor.hp);
	const rng = mulberry32(seed);
	const cls = actor.classId ? CLASS_BY_ID[actor.classId] : void 0;
	const aff = actor.affinityId ? AFFINITY_BY_ID[actor.affinityId] : void 0;
	let affinityBonus = aff ? .12 : 0;
	if (actor.crestId === "dragao") affinityBonus += .18;
	if (aff?.id === "caos") affinityBonus += .08 * (1 + actor.classStacks * .03);
	const stackBonus = (cls?.stack.per ?? .02) * actor.classStacks;
	let crestBonus = 0;
	if (actor.crestId === "leao") crestBonus += .06;
	if (actor.crestId === "lobo") {
		const allies = combat.combatants.filter((c) => c.side === actor.side && c.hp > 0).length;
		crestBonus += Math.min(5, allies) * .04;
	}
	const intended = target ?? actor;
	const healTarget = skill.kind === "heal" ? combat.combatants.find((c) => c.id === targetId && c.side === actor.side) ?? actor : intended;
	const roll = rollDamage({
		power: skill.power,
		atk: actor.atk,
		mag: actor.mag,
		kind: skill.kind,
		def: healTarget.def,
		crit: Math.min(40, actor.level * .15 + (actor.crestId === "aguia" ? 8 : 0)),
		stackBonus,
		affinityBonus,
		crestBonus,
		rng
	});
	actor.classStacks = Math.min(cls?.stack.max ?? 10, actor.classStacks + (skill.stackGain ?? 1));
	actor.mp = Math.max(0, actor.mp - skill.cost);
	if (skill.kind === "heal") {
		healTarget.hp = Math.min(healTarget.hpMax, healTarget.hp + roll.amount);
		combat.log.push(`${actor.name} usa ${skill.name} e restaura ${roll.amount} de vida em ${healTarget.name}.`);
	} else if (skill.kind === "buff") {
		actor.def += Math.round(4 + actor.level * .2);
		combat.log.push(`${actor.name} usa ${skill.name}. A guarda sobe.`);
	} else {
		let dmg = roll.amount;
		if (actor.crestId === "serpente") dmg += Math.round(actor.level * .15);
		healTarget.hp = Math.max(0, healTarget.hp - dmg);
		const tag = roll.crit ? " crítico" : "";
		combat.log.push(`${actor.name} usa ${skill.name} em ${healTarget.name}: ${dmg}${tag} de dano${aff ? ` (${aff.verb})` : ""}.`);
		if (actor.raceId === "vampiro" || actor.crestId === "serpente" || aff?.id === "trevas") {
			const steal = Math.round(dmg * (.04 + actor.classStacks * .01));
			actor.hp = Math.min(actor.hpMax, actor.hp + steal);
		}
	}
	combat.log = combat.log.slice(-24);
	const next = syncCombatToSlots({
		...state,
		combat
	});
	const enemiesDead = combat.combatants.filter((c) => c.side === "enemy").every((c) => c.hp <= 0);
	const partyDead = combat.combatants.filter((c) => c.side === "party").every((c) => c.hp <= 0);
	if (enemiesDead) return finishCombat(next, "win");
	if (partyDead) return finishCombat(next, "wipe");
	return advanceTurn(next);
}
function syncCombatToSlots(state) {
	if (!state.combat) return state;
	const slots = state.slots.map((s) => {
		const c = state.combat.combatants.find((x) => x.slotId === s.id);
		if (!c || !s.character) return s;
		return {
			...s,
			character: {
				...s.character,
				hp: c.hp,
				mp: c.mp,
				classStacks: c.classStacks
			}
		};
	});
	const bosses = state.bosses.map((b) => {
		const c = state.combat.combatants.find((x) => x.id === `boss:${b.id}`);
		if (!c) return b;
		return {
			...b,
			hp: c.hp,
			alive: c.hp > 0
		};
	});
	return {
		...state,
		slots,
		bosses
	};
}
function advanceTurn(state) {
	if (!state.combat) return state;
	const alive = state.combat.order.filter((id) => (state.combat.combatants.find((c) => c.id === id)?.hp ?? 0) > 0);
	if (alive.length === 0) return state;
	const cur = state.combat.order[state.combat.turn];
	const nextId = alive[(alive.indexOf(cur ?? "") + 1) % alive.length] ?? alive[0];
	const turn = state.combat.order.indexOf(nextId);
	return {
		...state,
		combat: {
			...state.combat,
			turn: turn < 0 ? 0 : turn
		}
	};
}
function finishCombat(state, result) {
	let next = syncCombatToSlots(state);
	if (result === "win" && state.combat) {
		const xp = state.combat.combatants.filter((c) => c.side === "enemy").reduce((s, c) => s + c.level * (c.isBoss ? 28 : 9), 0);
		next = {
			...next,
			slots: next.slots.map((s) => {
				if (!s.character) return s;
				if (!state.combat.combatants.some((c) => c.slotId === s.id)) return s;
				let ch = gainXp(s.character, xp);
				if (result === "win") ch = {
					...ch,
					hunger: Math.max(0, ch.hunger - 4),
					thirst: Math.max(0, ch.thirst - 6)
				};
				return {
					...s,
					character: syncDerived(ch)
				};
			})
		};
		if (next.dungeon) next = {
			...next,
			dungeon: {
				...next.dungeon,
				rooms: next.dungeon.rooms.map((r) => r.id === next.dungeon.current ? {
					...r,
					cleared: true
				} : r)
			}
		};
	}
	const msg = result === "win" ? "Combate encerrado. Vitória." : result === "wipe" ? "O grupo caiu." : "Fuga.";
	next = pushLog({
		...next,
		combat: null
	}, msg);
	return next;
}
function useItem(state, slotId, uidItem) {
	return mapSlot(state, slotId, (ch) => {
		const inst = ch.inventory.find((i) => i.uid === uidItem);
		if (!inst) return ch;
		const def = ITEM_BY_ID[inst.defId];
		if (!def || def.kind === "equip" || def.kind === "treasure") return ch;
		const hp = Math.min(ch.hpMax, ch.hp + (def.hp ?? 0));
		const hunger = Math.min(100, ch.hunger + (def.hunger ?? 0));
		const thirst = Math.min(100, ch.thirst + (def.thirst ?? 0));
		const mp = def.id === "elixir" ? Math.min(ch.mpMax, ch.mp + 30) : ch.mp;
		let raceStacks = ch.raceStacks;
		if (ch.raceId === "homunculo") raceStacks = Math.min(8, raceStacks + 1);
		if (ch.raceId === "sereiano" && (def.thirst ?? 0) > 0) raceStacks = Math.min(10, raceStacks + 1);
		return {
			...ch,
			hp,
			hunger,
			thirst,
			mp,
			raceStacks,
			inventory: ch.inventory.filter((i) => i.uid !== uidItem)
		};
	});
}
function applyEvent(state, ev) {
	switch (ev.t) {
		case "replace": return ev.state;
		case "claim-slot": {
			const taken = state.slots.find((s) => s.id === ev.slotId);
			if (!taken || taken.occupantPeerId) return state;
			return {
				...state,
				slots: state.slots.map((s) => s.id === ev.slotId ? {
					...s,
					occupantPeerId: ev.peerId,
					occupantName: ev.name
				} : s)
			};
		}
		case "leave-slot": return {
			...state,
			slots: state.slots.map((s) => s.id === ev.slotId ? {
				...s,
				occupantPeerId: null,
				occupantName: "",
				character: null
			} : s)
		};
		case "set-master": return pushLog({
			...state,
			masterPeerId: ev.peerId
		}, "O mestre da mesa mudou.");
		case "create-char": return {
			...state,
			slots: state.slots.map((s) => s.id === ev.slotId ? {
				...s,
				character: syncDerived(ev.character)
			} : s),
			log: [...state.log, {
				id: uid("lg"),
				text: `${ev.character.name} sentou-se à mesa.`,
				at: state.simTime
			}]
		};
		case "patch-char": return mapSlot(state, ev.slotId, (ch) => syncDerived({
			...ch,
			...ev.patch,
			attr: ev.patch.attr ?? ch.attr
		}));
		case "move": return mapSlot(state, ev.slotId, (ch) => {
			const bits = decodeFog(ch.fog[ch.continentId]);
			revealAround(bits, ev.x, ev.y, 3);
			let raceStacks = ch.raceStacks;
			const before = ch.fog[ch.continentId] ?? "";
			const after = encodeFog(bits);
			if (after !== before && (ch.raceId === "elfo" || ch.raceId === "umbral")) raceStacks = Math.min(12, raceStacks + 1);
			return {
				...ch,
				x: ev.x,
				y: ev.y,
				facing: ev.facing,
				fog: {
					...ch.fog,
					[ch.continentId]: after
				},
				raceStacks
			};
		});
		case "enter-continent": return mapSlot(state, ev.slotId, (ch) => {
			const bits = decodeFog(ch.fog[ev.continentId]);
			revealAround(bits, ev.x, ev.y, 4);
			return {
				...ch,
				continentId: ev.continentId,
				x: ev.x,
				y: ev.y,
				fog: {
					...ch.fog,
					[ev.continentId]: encodeFog(bits)
				}
			};
		});
		case "reveal": return mapSlot(state, ev.slotId, (ch) => ({
			...ch,
			fog: {
				...ch.fog,
				[ev.continentId]: ev.bits
			}
		}));
		case "start-combat": return pushLog({
			...state,
			combat: ev.combat
		}, "Combate iniciado.");
		case "combat-act": return applyCombatAct(state, ev.actorId, ev.skillIndex, ev.targetId);
		case "end-combat": return finishCombat(state, ev.result);
		case "patch-combatant":
			if (!state.combat) return state;
			return {
				...state,
				combat: {
					...state.combat,
					combatants: state.combat.combatants.map((c) => c.id === ev.id ? {
						...c,
						...ev.patch
					} : c)
				}
			};
		case "enter-dungeon": return pushLog({
			...state,
			dungeon: ev.dungeon
		}, `Masmorra aberta. Semente ${ev.dungeon.seed}.`);
		case "dungeon-room": {
			if (!state.dungeon) return state;
			if (!state.dungeon.rooms.find((r) => r.id === ev.roomId)) return state;
			const visited = state.dungeon.visited.includes(ev.roomId) ? state.dungeon.visited : [...state.dungeon.visited, ev.roomId];
			return {
				...state,
				dungeon: {
					...state.dungeon,
					current: ev.roomId,
					visited
				}
			};
		}
		case "leave-dungeon": return {
			...state,
			dungeon: null
		};
		case "tick": return applyTick(state, ev.dt);
		case "spawn-boss": return pushLog({
			...state,
			bosses: [...state.bosses, ev.boss]
		}, `${ev.boss.name} (nv. ${ev.boss.level}) foi colocado na mesa.`);
		case "patch-boss": return {
			...state,
			bosses: state.bosses.map((b) => b.id === ev.id ? {
				...b,
				...ev.patch
			} : b)
		};
		case "open-treasure": {
			const tr = state.treasures.find((t) => t.id === ev.id);
			if (!tr || tr.opened) return state;
			let next = {
				...state,
				treasures: state.treasures.map((t) => t.id === ev.id ? {
					...t,
					opened: true
				} : t)
			};
			next = mapSlot(next, ev.slotId, (ch) => {
				const inv = [...ch.inventory, ...tr.loot.map(newItem)].slice(0, 24);
				const raceStacks = ch.raceId === "goblin" ? Math.min(10, ch.raceStacks + 1) : ch.raceStacks;
				return {
					...ch,
					inventory: inv,
					raceStacks
				};
			});
			return pushLog(next, `Tesouro aberto. ${tr.loot.length} itens.`);
		}
		case "unlock-portal": return {
			...state,
			portals: state.portals.map((p) => p.from === ev.from && p.to === ev.to ? {
				...p,
				unlocked: true,
				guardianAlive: false
			} : p)
		};
		case "found-guild": {
			const g = {
				id: uid("g"),
				name: ev.name,
				founderSlot: ev.slotId,
				members: [ev.slotId]
			};
			return mapSlot({
				...state,
				guilds: [...state.guilds, g]
			}, ev.slotId, (ch) => ({
				...ch,
				guildId: g.id
			}));
		}
		case "join-guild": return {
			...state,
			guilds: state.guilds.map((g) => g.id === ev.guildId && !g.members.includes(ev.slotId) ? {
				...g,
				members: [...g.members, ev.slotId]
			} : g),
			slots: state.slots.map((s) => s.id === ev.slotId && s.character ? {
				...s,
				character: {
					...s.character,
					guildId: ev.guildId
				}
			} : s)
		};
		case "use-item": return useItem(state, ev.slotId, ev.uid);
		case "equip": return mapSlot(state, ev.slotId, (ch) => {
			const inst = ch.inventory.find((i) => i.uid === ev.uid);
			const def = inst ? ITEM_BY_ID[inst.defId] : null;
			if (!inst || !def?.slot) return ch;
			const prev = ch.equipped[def.slot];
			const inventory = ch.inventory.filter((i) => i.uid !== ev.uid);
			if (prev) inventory.push(prev);
			return syncDerived({
				...ch,
				inventory,
				equipped: {
					...ch.equipped,
					[def.slot]: inst
				}
			});
		});
		case "unequip": return mapSlot(state, ev.slotId, (ch) => {
			const prev = ch.equipped[ev.slot];
			if (!prev) return ch;
			return syncDerived({
				...ch,
				equipped: {
					...ch.equipped,
					[ev.slot]: null
				},
				inventory: [...ch.inventory, prev]
			});
		});
		case "give-item": return mapSlot(state, ev.slotId, (ch) => ({
			...ch,
			inventory: [...ch.inventory, newItem(ev.defId)].slice(0, 24)
		}));
		case "grant-xp": return mapSlot(state, ev.slotId, (ch) => syncDerived(gainXp(ch, ev.amount)));
		case "set-time": return {
			...state,
			timeScale: ev.scale
		};
		case "chat": return {
			...state,
			chat: [...state.chat.slice(-60), {
				id: uid("c"),
				name: ev.name,
				text: ev.text,
				at: Date.now()
			}]
		};
		case "log": return pushLog(state, ev.text);
		default: return state;
	}
}
function Meter({ value, max = 100, tone = "accent", className }) {
	const pct = Math.max(0, Math.min(100, value / Math.max(1, max) * 100));
	const fill = {
		hp: "bg-hp",
		mp: "bg-mp",
		hunger: "bg-hunger",
		thirst: "bg-thirst",
		xp: "bg-xp",
		accent: "bg-accent"
	}[tone];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("h-1.5 w-full overflow-hidden rounded-full bg-inset", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("h-full rounded-full transition-[width] duration-200", fill),
			style: { width: `${pct}%` }
		})
	});
}
var AFFINITY_MARK = {
	fogo: "F",
	gelo: "G",
	raio: "R",
	terra: "T",
	vento: "V",
	luz: "L",
	trevas: "U",
	caos: "C"
};
function CharacterCard({ character, phase, slotLabel, occupiedBy, selected, onClick, compact }) {
	const ch = character;
	const race = ch ? RACE_BY_ID[ch.raceId] : null;
	const cls = ch ? CLASS_BY_ID[ch.classId] : null;
	const aff = ch ? AFFINITY_BY_ID[ch.affinityId] : null;
	const crest = ch ? CREST_BY_ID[ch.crestId] : null;
	const der = ch ? derived(ch) : null;
	const xpNeed = ch ? xpToNext(ch.level) : 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: cn("group relative flex w-full flex-col overflow-hidden rounded-xl bg-surface text-left shadow-[var(--shadow-border)] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]", selected ? "shadow-[var(--shadow-border-hover)] ring-1 ring-accent/40" : "hover:shadow-[var(--shadow-border-hover)]", compact ? "p-2" : "p-3"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
					ch,
					phase
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-[15px] font-medium leading-tight tracking-tight text-fg",
								children: ch?.name || (phase === "before" ? "Lugar vazio" : "Sem nome")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 truncate text-[11px] text-muted",
								children: ch && race && cls ? `${raceNameOf(ch)} · ${classNameOf(ch)}` : occupiedBy ? occupiedBy : slotLabel ?? "Aguardando"
							})]
						}), ch ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums text-[11px] text-faint",
							children: ["Nv. ", ch.level]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] uppercase tracking-[0.14em] text-faint",
							children: phase === "during" ? "Ficha" : "Livre"
						})]
					}), ch && der && !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
							value: ch.hp,
							max: der.hpMax,
							tone: "hp"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
							value: ch.mp,
							max: der.mpMax,
							tone: "mp"
						})]
					})]
				})]
			}),
			ch && !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid grid-cols-3 gap-1.5 text-[10px] text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						k: "Fome",
						v: Math.round(ch.hunger),
						tone: "hunger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						k: "Sede",
						v: Math.round(ch.thirst),
						tone: "thirst"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						k: "XP",
						v: `${Math.round(ch.xp / (xpNeed === Infinity ? 1 : xpNeed) * 100)}%`
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap items-center gap-1.5",
				children: [
					aff && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-inset px-2 py-0.5 text-[10px] text-muted",
						children: [
							AFFINITY_MARK[aff.id] ?? "·",
							" ",
							aff.name
						]
					}),
					crest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-inset px-2 py-0.5 text-[10px] text-muted",
						children: crest.name.replace("Brasão d", "B. d")
					}),
					cls && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-inset px-2 py-0.5 text-[10px] text-muted",
						children: [
							cls.stack.name,
							" ",
							ch.classStacks,
							"/",
							cls.stack.max
						]
					})
				]
			})] }),
			phase === "during" && ch && der && !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 grid grid-cols-6 gap-1 border-t border-border pt-2 text-center",
				children: Object.entries(ch.attr).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[9px] uppercase tracking-wider text-faint",
					children: k
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-display text-sm tabular-nums text-fg",
					children: v
				})] }, k))
			})
		]
	});
}
function Stat({ k, v, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-sm bg-inset px-1.5 py-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-[9px] uppercase tracking-wider text-faint",
			children: k
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: cn("tabular-nums text-fg", tone === "hunger" && "text-hunger", tone === "thirst" && "text-thirst"),
			children: v
		})]
	});
}
function Portrait({ ch, phase }) {
	const hue = ch ? hashHue(ch.raceId + ch.classId) : 40;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "relative size-16 shrink-0 overflow-hidden rounded-md bg-inset shadow-[var(--shadow-border)]",
		children: ch?.portrait ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: ch.portrait,
			alt: "",
			className: "size-full object-cover outline outline-1 -outline-offset-1 outline-fg/10"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex size-full items-end justify-center",
			style: { background: `linear-gradient(180deg, color-mix(in oklab, var(--color-raised) 80%, hsl(${hue} 8% 30%)) 0%, var(--color-inset) 100%)` },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Silhouette, {
				race: ch?.raceId,
				phase
			})
		})
	});
}
function Silhouette({ race, phase }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 24 24",
		className: "h-14 w-14 text-faint/80",
		"aria-hidden": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "currentColor",
			d: race === "gigante" ? "M12 21c4 0 6-2 6-6s-2-8-6-9.5C8 7 6 11 6 15s2 6 6 6z" : race === "goblin" || race === "fae" ? "M12 21c3 0 5-3 5-7S14 6 12 6 7 10 7 14s2 7 5 7z" : "M12 21c3.5 0 5.5-2.5 5.5-7.5S14 4.5 12 4.5 6.5 8.5 6.5 13.5 8.5 21 12 21z"
		}), phase === "before" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "12",
			cy: "10",
			r: "1.2",
			fill: "currentColor",
			opacity: "0.4"
		})]
	});
}
function hashHue(s) {
	let h = 0;
	for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) | 0;
	return Math.abs(h) % 360;
}
function blankDraft() {
	return {
		name: "",
		portrait: null,
		raceId: "humano",
		classId: "guerreiro",
		affinityId: "fogo",
		crestId: "leao",
		spent: {
			str: 0,
			dex: 0,
			con: 0,
			int: 0,
			wis: 0,
			cha: 0
		}
	};
}
function draftUnspent(d) {
	return 8 - Object.values(d.spent).reduce((s, n) => s + n, 0);
}
function previewCharacter(d) {
	const race = RACE_BY_ID[d.raceId];
	const cls = CLASS_BY_ID[d.classId];
	let attr = emptyAttr();
	if (race) attr = addAttr(attr, race.bonuses);
	if (cls) attr = addAttr(attr, cls.bonuses);
	attr = addAttr(attr, d.spent);
	const starter = STARTER_BY_ROLE[cls?.role ?? "dps"] ?? STARTER_BY_ROLE.dps;
	const fog = decodeFog(void 0);
	revealAround(fog, 24, 30, 4);
	const ch = {
		name: d.name.trim() || "Sem nome",
		portrait: d.portrait,
		raceId: d.raceId,
		classId: d.classId,
		affinityId: d.affinityId,
		crestId: d.crestId,
		raceStage: 0,
		classStage: 0,
		level: 1,
		xp: 0,
		attr,
		unspent: draftUnspent(d),
		hp: 1,
		hpMax: 1,
		mp: 1,
		mpMax: 1,
		hunger: 100,
		thirst: 100,
		classStacks: 0,
		raceStacks: 0,
		equipped: {
			weapon: newItem(starter.weapon),
			armor: newItem(starter.armor),
			boots: newItem(starter.boots),
			relic: newItem(starter.relic)
		},
		inventory: [
			newItem("pao"),
			newItem("agua"),
			newItem("kit-cura")
		],
		continentId: START_CONTINENT,
		x: 24,
		y: 30,
		facing: 0,
		fog: { [START_CONTINENT]: encodeFog(fog) },
		guildId: null,
		skillRanks: [
			1,
			1,
			1
		]
	};
	const der = derived(ch);
	ch.hpMax = der.hpMax;
	ch.mpMax = der.mpMax;
	ch.hp = der.hpMax;
	ch.mp = der.mpMax;
	return ch;
}
async function resizePortrait(file) {
	const url = URL.createObjectURL(file);
	try {
		const img = await new Promise((resolve, reject) => {
			const el = new Image();
			el.onload = () => resolve(el);
			el.onerror = () => reject(/* @__PURE__ */ new Error("imagem inválida"));
			el.src = url;
		});
		const size = 192;
		const canvas = document.createElement("canvas");
		canvas.width = size;
		canvas.height = size;
		const ctx = canvas.getContext("2d");
		if (!ctx) return "";
		const scale = Math.max(size / img.width, size / img.height);
		const w = img.width * scale;
		const h = img.height * scale;
		ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
		return canvas.toDataURL("image/jpeg", .78);
	} finally {
		URL.revokeObjectURL(url);
	}
}
function CharacterCreator({ onConfirm, onCancel }) {
	const [draft, setDraft] = (0, import_react.useState)(blankDraft);
	const preview = (0, import_react.useMemo)(() => previewCharacter(draft), [draft]);
	const unspent = draftUnspent(draft);
	function patch(p) {
		setDraft((d) => ({
			...d,
			...p
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lg:sticky lg:top-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-[11px] uppercase tracking-[0.18em] text-faint",
					children: "Ficha ao vivo"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CharacterCard, {
					character: preview,
					phase: "during"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xs leading-relaxed text-muted",
					children: "A carta responde à raça, classe, afinidade e brasão enquanto você escolhe. Depois da mesa, o mestre ainda pode reescrever tudo."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Nome",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: draft.name,
						onChange: (e) => patch({ name: e.target.value }),
						placeholder: "Nome do personagem",
						maxLength: 28
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 flex h-11 cursor-pointer items-center justify-center rounded-sm bg-raised text-sm text-muted shadow-[var(--shadow-border)] hover:text-fg",
					children: ["Retrato do dispositivo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: "image/*",
						className: "sr-only",
						onChange: async (e) => {
							const file = e.target.files?.[0];
							if (!file) return;
							patch({ portrait: await resizePortrait(file) });
						}
					})]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picker, {
					title: "Raça",
					items: RACES.map((r) => ({
						id: r.id,
						name: r.name,
						sub: r.passive.name,
						body: r.lore
					})),
					value: draft.raceId,
					onChange: (raceId) => patch({ raceId })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picker, {
					title: "Classe",
					items: CLASSES.map((c) => ({
						id: c.id,
						name: c.name,
						sub: c.stack.name,
						body: c.lore
					})),
					value: draft.classId,
					onChange: (classId) => patch({ classId })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picker, {
					title: "Afinidade",
					items: AFFINITIES.map((a) => ({
						id: a.id,
						name: a.name,
						sub: a.verb,
						body: a.desc
					})),
					value: draft.affinityId,
					onChange: (affinityId) => patch({ affinityId })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Picker, {
					title: "Brasão",
					items: CRESTS.map((c) => ({
						id: c.id,
						name: c.name,
						sub: c.ability,
						body: c.desc
					})),
					value: draft.crestId,
					onChange: (crestId) => patch({ crestId })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 flex items-end justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-lg text-fg",
						children: "Atributos"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tabular-nums text-xs text-muted",
						children: [unspent, " pontos"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-2 sm:grid-cols-3",
					children: Object.keys(draft.spent).map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between rounded-md bg-raised px-3 py-2 shadow-[var(--shadow-border)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs uppercase tracking-wider text-muted",
							children: ATTR_LABEL[key]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "size-9 rounded-sm text-lg text-muted hover:bg-inset hover:text-fg",
									onClick: () => patch({ spent: {
										...draft.spent,
										[key]: Math.max(0, draft.spent[key] - 1)
									} }),
									children: "−"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-4 text-center font-display tabular-nums",
									children: preview.attr[key]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "size-9 rounded-sm text-lg text-muted hover:bg-inset hover:text-fg",
									disabled: unspent <= 0,
									onClick: () => patch({ spent: {
										...draft.spent,
										[key]: draft.spent[key] + 1
									} }),
									children: "+"
								})
							]
						})]
					}, key))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 pb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => onConfirm(previewCharacter({
							...draft,
							name: draft.name.trim() || "Sem nome"
						})),
						children: "Sentar à mesa"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: onCancel,
						children: "Voltar"
					})]
				})
			]
		})]
	});
}
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-faint",
			children: label
		}), children]
	});
}
function Picker({ title, items, value, onChange }) {
	const current = items.find((i) => i.id === value);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "mb-2 font-display text-lg text-fg",
			children: title
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-2 max-h-48 overflow-y-auto rounded-lg bg-raised p-1.5 shadow-[var(--shadow-border)]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-1 sm:grid-cols-3",
				children: items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onChange(it.id),
					className: it.id === value ? "rounded-sm bg-accent px-2 py-2 text-left text-accent-fg" : "rounded-sm px-2 py-2 text-left text-sm text-muted hover:bg-inset hover:text-fg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[13px] font-medium leading-tight",
						children: it.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: it.id === value ? "text-[10px] opacity-70" : "text-[10px] text-faint",
						children: it.sub
					})]
				}, it.id))
			})
		}),
		current && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs leading-relaxed text-muted",
			children: current.body
		})
	] });
}
function CombatView({ combat, myActorId, isMaster, dispatch }) {
	const current = combat.order[combat.turn] ?? null;
	const actor = combat.combatants.find((c) => c.id === current);
	const mine = current === myActorId;
	const enemies = combat.combatants.filter((c) => c.side === "enemy");
	const party = combat.combatants.filter((c) => c.side === "party");
	function act(skillIndex, targetId) {
		if (!current) return;
		dispatch({
			t: "combat-act",
			actorId: current,
			skillIndex,
			targetId
		});
	}
	const defaultTarget = enemies.find((e) => e.hp > 0)?.id ?? enemies[0]?.id ?? current ?? "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full flex-col bg-inset p-3 text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-2 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg",
					children: "Combate"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[11px] uppercase tracking-wider text-faint",
					children: ["Turno · ", actor?.name ?? "—"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid flex-1 grid-cols-2 gap-2 overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Column, {
					title: "Grupo",
					units: party,
					current
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Column, {
					title: "Oposição",
					units: enemies,
					current
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 max-h-20 overflow-y-auto text-[11px] leading-relaxed text-muted",
				children: combat.log.slice(-6).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: l }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap gap-2",
				children: [(mine || isMaster) && actor && actor.hp > 0 && actor.skills.map((sk, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: i === 0 ? "default" : "secondary",
					onClick: () => act(i, defaultTarget),
					children: sk.name
				}, sk.id)), isMaster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: () => dispatch({
						t: "end-combat",
						result: "flee"
					}),
					children: "Encerrar"
				})]
			})
		]
	});
}
function Column({ title, units, current }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "overflow-y-auto rounded-md bg-surface p-2 shadow-[var(--shadow-border)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-2 text-[10px] uppercase tracking-[0.16em] text-faint",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: units.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: u.id === current ? "opacity-100" : "opacity-80",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						u.name,
						u.isBoss ? " · chefe" : "",
						u.classId ? ` · ${CLASS_BY_ID[u.classId]?.stack.name ?? ""}` : ""
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tabular-nums text-faint",
						children: ["nv.", u.level]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
					value: u.hp,
					max: u.hpMax,
					tone: "hp",
					className: "mt-1"
				})]
			}, u.id))
		})]
	});
}
var SLOTS = [
	"weapon",
	"armor",
	"boots",
	"relic"
];
var SLOT_LABEL = {
	weapon: "Arma",
	armor: "Armadura",
	boots: "Botas",
	relic: "Relíquia"
};
function Hud({ character, slotId, dispatch, onOpenSheet }) {
	const der = derived(character);
	const cls = CLASS_BY_ID[character.classId];
	const xpNeed = xpToNext(character.level);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2 rounded-xl bg-surface/95 p-3 shadow-[var(--shadow-border)] backdrop-blur-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenSheet,
					className: "text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-sm",
						children: character.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-muted",
						children: [
							"Nv. ",
							character.level,
							" · ",
							cls?.stack.name,
							" ",
							character.classStacks,
							"/",
							cls?.stack.max
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-[40%] flex-1 space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
							value: character.hp,
							max: der.hpMax,
							tone: "hp"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
							value: character.mp,
							max: der.mpMax,
							tone: "mp"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
							value: character.xp,
							max: xpNeed === Infinity ? character.xp || 1 : xpNeed,
							tone: "xp"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					label: "Fome",
					value: character.hunger,
					tone: "hunger"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					label: "Sede",
					value: character.thirst,
					tone: "thirst"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1",
				children: cls?.skills.map((sk, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "rounded-full bg-inset px-2 py-1 text-[10px] text-muted",
					children: [
						sk.name,
						" · r",
						character.skillRanks[i]
					]
				}, sk.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-4 gap-1",
				children: SLOTS.map((slot) => {
					const it = itemOf(character.equipped[slot]);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "truncate rounded-sm bg-inset px-1 py-2 text-[10px] text-muted",
						onClick: () => dispatch({
							t: "unequip",
							slotId,
							slot
						}),
						children: it?.name ?? SLOT_LABEL[slot]
					}, slot);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex max-h-16 flex-wrap gap-1 overflow-y-auto",
				children: character.inventory.map((it) => {
					const def = ITEM_BY_ID[it.defId];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						className: "h-8 px-2 text-[10px]",
						onClick: () => {
							if (def?.slot) dispatch({
								t: "equip",
								slotId,
								uid: it.uid
							});
							else dispatch({
								t: "use-item",
								slotId,
								uid: it.uid
							});
						},
						children: def?.name ?? it.defId
					}, it.uid);
				})
			})
		]
	});
}
function Mini({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-0.5 flex justify-between text-[10px] uppercase tracking-wider text-faint",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "tabular-nums",
			children: Math.round(value)
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
		value,
		tone
	})] });
}
var TILE = {
	water: "#1a2428",
	sand: "#3a3428",
	grass: "#243028",
	forest: "#1c2820",
	rock: "#2a2a28",
	snow: "#3c3c3a",
	ash: "#2a2220",
	campus: "#2c2a24",
	void: "#16141c"
};
function MapView({ table, me, mode, onWalk, onSelectContinent, onPortal, onTreasure, onNpc, onDungeon, onBoss, keysRef }) {
	const canvasRef = (0, import_react.useRef)(null);
	const meRef = (0, import_react.useRef)(me);
	meRef.current = me;
	const tableRef = (0, import_react.useRef)(table);
	tableRef.current = table;
	const walkRef = (0, import_react.useRef)(onWalk);
	walkRef.current = onWalk;
	const modeRef = (0, import_react.useRef)(mode);
	modeRef.current = mode;
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		let raf = 0;
		let last = performance.now();
		let vx = 0;
		let vy = 0;
		const loop = (now) => {
			const dt = Math.min(.1, (now - last) / 1e3);
			last = now;
			const w = canvas.clientWidth;
			const h = canvas.clientHeight;
			const dpr = Math.min(2, window.devicePixelRatio || 1);
			if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
				canvas.width = Math.floor(w * dpr);
				canvas.height = Math.floor(h * dpr);
			}
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.fillStyle = "#10100e";
			ctx.fillRect(0, 0, w, h);
			const ch = meRef.current;
			const st = tableRef.current;
			const md = modeRef.current;
			if (md === "world") drawWorld(ctx, w, h, ch, st);
			else if (md === "dungeon" && st.dungeon) drawDungeon(ctx, w, h, st.dungeon);
			else if (ch) {
				let ax = 0;
				let ay = 0;
				const keys = keysRef.current;
				if (keys.has("KeyA") || keys.has("ArrowLeft")) ax -= 1;
				if (keys.has("KeyD") || keys.has("ArrowRight")) ax += 1;
				if (keys.has("KeyW") || keys.has("ArrowUp")) ay -= 1;
				if (keys.has("KeyS") || keys.has("ArrowDown")) ay += 1;
				const len = Math.hypot(ax, ay) || 1;
				const speed = 6.4;
				vx = ax / len * speed;
				vy = ay / len * speed;
				if (ax || ay) {
					let nx = ch.x + vx * dt;
					let ny = ch.y + vy * dt;
					nx = Math.max(.4, Math.min(47.6, nx));
					ny = Math.max(.4, Math.min(47.6, ny));
					const biome = CONTINENT_BY_ID[ch.continentId]?.biome ?? "grass";
					if (!walkable(tileAt(ch.continentId, biome, Math.floor(nx), Math.floor(ch.y)))) nx = ch.x;
					if (!walkable(tileAt(ch.continentId, biome, Math.floor(ch.x), Math.floor(ny)))) ny = ch.y;
					const facing = Math.atan2(-vx, -vy);
					walkRef.current(nx, ny, facing);
				}
				drawContinent(ctx, w, h, ch, st, vx, vy);
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		const probe = {
			getYaw: () => meRef.current?.facing ?? 0,
			getSpeed: () => Math.hypot(vx, vy),
			setKeys: (codes) => {
				keysRef.current = new Set(codes);
			}
		};
		window.__controlsTest = probe;
		return () => {
			cancelAnimationFrame(raf);
			if (window.__controlsTest === probe) delete window.__controlsTest;
		};
	}, [keysRef]);
	function onClick(e) {
		const canvas = canvasRef.current;
		if (!canvas || !me) return;
		const rect = canvas.getBoundingClientRect();
		const x = e.clientX - rect.left;
		const y = e.clientY - rect.top;
		const w = rect.width;
		const h = rect.height;
		if (mode === "world") {
			for (const c of CONTINENTS) {
				const cx = c.wx * w;
				const cy = c.wy * h;
				const rx = c.rx * w * 1.2;
				const ry = c.ry * h * 1.4;
				if ((x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 < 1) {
					onSelectContinent(c.id);
					return;
				}
			}
			return;
		}
		const tile = Math.min(w, h) / 48;
		const ox = (w - tile * 48) / 2;
		const oy = (h - tile * 48) / 2;
		const tx = (x - ox) / tile;
		const ty = (y - oy) / tile;
		const near = (px, py, r = 1.4) => Math.hypot(tx - px, ty - py) < r;
		for (const p of table.portals.filter((p) => p.from === me.continentId)) if (near(p.x, p.y)) {
			onPortal(p.from, p.to);
			return;
		}
		for (const t of table.treasures.filter((t) => t.continentId === me.continentId && !t.opened)) if (near(t.x, t.y)) {
			onTreasure(t.id);
			return;
		}
		for (const n of table.npcs.filter((n) => n.continentId === me.continentId)) if (near(n.x, n.y)) {
			onNpc(n.id);
			return;
		}
		for (const b of table.bosses.filter((b) => b.alive && b.continentId === me.continentId)) if (near(b.x, b.y, 1.8)) {
			onBoss(b.id);
			return;
		}
		if (near(10, 10) || CONTINENT_BY_ID[me.continentId]?.academy && near(24, 14)) onDungeon();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref: canvasRef,
		onClick,
		className: "block h-full w-full touch-none bg-inset",
		style: { touchAction: "none" }
	});
}
function drawWorld(ctx, w, h, ch, table) {
	ctx.fillStyle = "#12151a";
	ctx.fillRect(0, 0, w, h);
	for (let i = 0; i < 18; i++) {
		ctx.fillStyle = "rgba(236,234,228,0.03)";
		ctx.beginPath();
		ctx.arc(i * 97 % w, i * 53 % h, 40 + i % 5 * 12, 0, Math.PI * 2);
		ctx.fill();
	}
	for (const c of CONTINENTS) {
		const cx = c.wx * w;
		const cy = c.wy * h;
		const rx = c.rx * w;
		const ry = c.ry * h;
		ctx.beginPath();
		ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
		ctx.fillStyle = TILE[c.biome] ?? TILE.grass;
		ctx.fill();
		ctx.strokeStyle = "rgba(236,234,228,0.16)";
		ctx.lineWidth = 1;
		ctx.stroke();
		if (c.academy) {
			ctx.strokeStyle = "rgba(197,200,194,0.5)";
			ctx.stroke();
		}
		ctx.fillStyle = "rgba(236,234,228,0.78)";
		ctx.font = "500 11px Figtree, sans-serif";
		ctx.textAlign = "center";
		ctx.fillText(c.name, cx, cy + 4);
	}
	if (ch) {
		const c = CONTINENT_BY_ID[ch.continentId];
		if (c) {
			ctx.fillStyle = "#eceae4";
			ctx.beginPath();
			ctx.arc(c.wx * w, c.wy * h - 16, 3.5, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	for (const b of table.bosses.filter((b) => b.alive)) {
		const c = CONTINENT_BY_ID[b.continentId];
		if (!c) continue;
		ctx.fillStyle = "#b4554a";
		ctx.beginPath();
		ctx.arc(c.wx * w + 12, c.wy * h - 10, 3, 0, Math.PI * 2);
		ctx.fill();
	}
}
function drawContinent(ctx, w, h, ch, table, vx, vy) {
	const tile = Math.min(w, h) / 48;
	const ox = (w - tile * 48) / 2;
	const oy = (h - tile * 48) / 2;
	const biome = CONTINENT_BY_ID[ch.continentId]?.biome ?? "grass";
	const fog = decodeFog(ch.fog[ch.continentId]);
	for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
		const seen = fogGet(fog, x, y);
		const t = tileAt(ch.continentId, biome, x, y);
		ctx.fillStyle = seen ? TILE[t] ?? TILE.grass : "#0c0c0b";
		ctx.fillRect(ox + x * tile, oy + y * tile, tile + .5, tile + .5);
		if (seen) {
			if (!(Math.hypot(x - ch.x, y - ch.y) < 5.5)) {
				ctx.fillStyle = "rgba(12,12,11,0.35)";
				ctx.fillRect(ox + x * tile, oy + y * tile, tile + .5, tile + .5);
			}
		}
	}
	const mark = (x, y, color, r = .35) => {
		if (!fogGet(fog, Math.floor(x), Math.floor(y))) return;
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.arc(ox + x * tile, oy + y * tile, r * tile, 0, Math.PI * 2);
		ctx.fill();
	};
	for (const p of table.portals.filter((p) => p.from === ch.continentId)) mark(p.x + .5, p.y + .5, p.unlocked ? "#c5c8c2" : "#6b6962", .4);
	for (const t of table.treasures.filter((t) => t.continentId === ch.continentId && !t.opened)) mark(t.x + .5, t.y + .5, "#b08956", .28);
	for (const n of table.npcs.filter((n) => n.continentId === ch.continentId)) mark(n.x + .5, n.y + .5, "#eceae4", .3);
	for (const b of table.bosses.filter((b) => b.alive && b.continentId === ch.continentId)) mark(b.x + .5, b.y + .5, "#b4554a", .45);
	mark(10.5, 10.5, "#9a9890", .32);
	for (const s of table.slots) {
		if (!s.character || s.character.continentId !== ch.continentId) continue;
		const isMe = s.character === ch || s.character.x === ch.x && s.character.name === ch.name;
		ctx.fillStyle = isMe ? "#eceae4" : "#9a9890";
		ctx.beginPath();
		ctx.arc(ox + s.character.x * tile, oy + s.character.y * tile, isMe ? .38 * tile : .28 * tile, 0, Math.PI * 2);
		ctx.fill();
		if (isMe && (vx || vy)) {
			ctx.strokeStyle = "rgba(236,234,228,0.5)";
			ctx.beginPath();
			ctx.moveTo(ox + ch.x * tile, oy + ch.y * tile);
			ctx.lineTo(ox + (ch.x - Math.sin(ch.facing) * .9) * tile, oy + (ch.y - Math.cos(ch.facing) * .9) * tile);
			ctx.stroke();
		}
	}
}
function drawDungeon(ctx, w, h, dungeon) {
	const scale = Math.min(w / 26, h / 20);
	const ox = (w - 24 * scale) / 2;
	const oy = (h - 18 * scale) / 2;
	ctx.fillStyle = "#0c0c0b";
	ctx.fillRect(0, 0, w, h);
	for (const r of dungeon.rooms) {
		const visited = dungeon.visited.includes(r.id);
		ctx.fillStyle = visited ? "#1c1c19" : "#121210";
		ctx.fillRect(ox + r.x * scale, oy + r.y * scale, r.w * scale, r.h * scale);
		ctx.strokeStyle = r.id === dungeon.current ? "#c5c8c2" : "rgba(236,234,228,0.12)";
		ctx.strokeRect(ox + r.x * scale, oy + r.y * scale, r.w * scale, r.h * scale);
		if (visited) {
			ctx.fillStyle = "#9a9890";
			ctx.font = "10px Figtree, sans-serif";
			ctx.textAlign = "center";
			ctx.fillText(r.kind, ox + (r.x + r.w / 2) * scale, oy + (r.y + r.h / 2) * scale);
		}
		for (const lid of r.links) {
			const o = dungeon.rooms.find((x) => x.id === lid);
			if (!o || lid < r.id) continue;
			ctx.strokeStyle = "rgba(236,234,228,0.2)";
			ctx.beginPath();
			ctx.moveTo(ox + (r.x + r.w / 2) * scale, oy + (r.y + r.h / 2) * scale);
			ctx.lineTo(ox + (o.x + o.w / 2) * scale, oy + (o.y + o.h / 2) * scale);
			ctx.stroke();
		}
	}
}
function MasterPanel({ table, dispatch, onClose }) {
	const [tab, setTab] = (0, import_react.useState)("jogadores");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "flex h-full flex-col bg-surface text-fg shadow-[var(--shadow-border)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg",
					children: "Mestre"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-xs text-muted hover:text-fg",
					onClick: onClose,
					children: "Fechar"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1 px-3",
				children: [
					"jogadores",
					"chefes",
					"mundo"
				].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(t),
					className: tab === t ? "rounded-full bg-accent px-3 py-1 text-[11px] text-accent-fg" : "rounded-full px-3 py-1 text-[11px] text-muted hover:text-fg",
					children: t
				}, t))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-3",
				children: [
					tab === "jogadores" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Players, {
						table,
						dispatch
					}),
					tab === "chefes" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bosses, {
						table,
						dispatch
					}),
					tab === "mundo" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(World, {
						table,
						dispatch
					})
				]
			})
		]
	});
}
function Players({ table, dispatch }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-3",
		children: table.slots.map((s) => {
			const ch = s.character;
			if (!ch) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-xs text-faint",
				children: [
					"Lugar ",
					s.id + 1,
					" · vazio"
				]
			}, s.id);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-md bg-raised p-3 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: ch.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums text-[11px] text-faint",
							children: ["nv.", ch.level]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Vida",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: ch.hpMax,
							value: Math.round(ch.hp),
							className: "w-full",
							onChange: (e) => dispatch({
								t: "patch-char",
								slotId: s.id,
								patch: { hp: Number(e.target.value) }
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Nível",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 1,
							max: 120,
							value: ch.level,
							className: "w-full",
							onChange: (e) => dispatch({
								t: "patch-char",
								slotId: s.id,
								patch: { level: Number(e.target.value) }
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Fome",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: 100,
							value: Math.round(ch.hunger),
							className: "w-full",
							onChange: (e) => dispatch({
								t: "patch-char",
								slotId: s.id,
								patch: { hunger: Number(e.target.value) }
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Sede",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: 100,
							value: Math.round(ch.thirst),
							className: "w-full",
							onChange: (e) => dispatch({
								t: "patch-char",
								slotId: s.id,
								patch: { thirst: Number(e.target.value) }
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "secondary",
								onClick: () => dispatch({
									t: "grant-xp",
									slotId: s.id,
									amount: 400
								}),
								children: "+XP"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "secondary",
								onClick: () => dispatch({
									t: "give-item",
									slotId: s.id,
									defId: "carne"
								}),
								children: "Comida"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "h-9 rounded-sm bg-inset px-2 text-xs text-fg",
								defaultValue: "",
								onChange: (e) => {
									if (e.target.value) dispatch({
										t: "give-item",
										slotId: s.id,
										defId: e.target.value
									});
									e.target.value = "";
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Item…"
								}), ITEMS.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: i.id,
									children: i.name
								}, i.id))]
							})
						]
					})
				]
			}, s.id);
		})
	});
}
function Bosses({ table, dispatch }) {
	const [level, setLevel] = (0, import_react.useState)(80);
	const [tpl, setTpl] = (0, import_react.useState)(BOSS_TEMPLATES[0].id);
	const [cont, setCont] = (0, import_react.useState)("valdara");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-md bg-raised p-3 shadow-[var(--shadow-border)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-xs text-muted",
					children: "Invocar chefe"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "mb-2 h-10 w-full rounded-sm bg-inset px-2 text-sm",
					value: tpl,
					onChange: (e) => setTpl(e.target.value),
					children: BOSS_TEMPLATES.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: b.id,
						children: b.name
					}, b.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "mb-2 h-10 w-full rounded-sm bg-inset px-2 text-sm",
					value: cont,
					onChange: (e) => setCont(e.target.value),
					children: CONTINENTS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: c.id,
						children: c.name
					}, c.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: `Nível ${level}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "range",
						min: 1,
						max: 700,
						value: level,
						className: "w-full",
						onChange: (e) => setLevel(Number(e.target.value))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-2 w-full",
					onClick: () => {
						const t = BOSS_TEMPLATES.find((b) => b.id === tpl);
						const hp = Math.floor(t.hpPer * level + 200);
						dispatch({
							t: "spawn-boss",
							boss: {
								id: uid("boss"),
								templateId: t.id,
								name: t.name,
								level,
								hp,
								hpMax: hp,
								continentId: cont,
								x: 20,
								y: 20,
								alive: true
							}
						});
					},
					children: "Colocar na mesa"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: table.bosses.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-md bg-raised p-3 text-sm shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							b.name,
							" · ",
							CONTINENT_BY_ID[b.continentId]?.name
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums text-faint",
							children: ["nv.", b.level]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Vida",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: b.hpMax,
							value: b.hp,
							className: "w-full",
							onChange: (e) => dispatch({
								t: "patch-boss",
								id: b.id,
								patch: {
									hp: Number(e.target.value),
									alive: Number(e.target.value) > 0
								}
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Nível",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 1,
							max: 700,
							value: b.level,
							className: "w-full",
							onChange: (e) => dispatch({
								t: "patch-boss",
								id: b.id,
								patch: { level: Number(e.target.value) }
							})
						})
					}),
					table.combat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						className: "mt-1",
						onClick: () => {
							const c = table.combat?.combatants.find((x) => x.id === `boss:${b.id}`);
							if (c) dispatch({
								t: "patch-combatant",
								id: c.id,
								patch: {
									hp: b.hp,
									level: b.level
								}
							});
						},
						children: "Aplicar no combate"
					})
				]
			}, b.id))
		})]
	});
}
function World({ table, dispatch }) {
	const [guild, setGuild] = (0, import_react.useState)("Lâmina Pálida");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-md bg-raised p-3 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-xs text-muted",
					children: "Tempo da mesa"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-2",
					children: [
						0,
						1,
						4,
						12
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: table.timeScale === s ? "default" : "secondary",
						onClick: () => dispatch({
							t: "set-time",
							scale: s
						}),
						children: s === 0 ? "Pausa" : `${s}×`
					}, s))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-md bg-raised p-3 shadow-[var(--shadow-border)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-xs text-muted",
					children: "Portais"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-1",
					children: table.portals.slice(0, 12).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [
								CONTINENT_BY_ID[p.from]?.name,
								" → ",
								CONTINENT_BY_ID[p.to]?.name
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-accent",
							onClick: () => dispatch({
								t: "unlock-portal",
								from: p.from,
								to: p.to
							}),
							children: p.unlocked ? "aberto" : "abrir"
						})]
					}, `${p.from}-${p.to}`))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-md bg-raised p-3 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 text-xs text-muted",
						children: "Fundar guilda (Academia de Lúmen)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: guild,
							onChange: (e) => setGuild(e.target.value)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							onClick: () => {
								const slot = table.slots.find((s) => s.character);
								if (slot) dispatch({
									t: "found-guild",
									name: guild,
									slotId: slot.id
								});
							},
							children: "Selo"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-1 text-xs text-muted",
						children: table.guilds.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							g.name,
							" · ",
							g.members.length,
							" membros"
						] }, g.id))
					})
				]
			})
		]
	});
}
function Row({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "mt-2 block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-[10px] uppercase tracking-wider text-faint",
			children: label
		}), children]
	});
}
function MesaApp({ code }) {
	const peerId = (0, import_react.useMemo)(() => getPeerId(), []);
	const playerName = (0, import_react.useMemo)(() => getStoredName() || "Jogador", []);
	const p2p = useP2PRoom({
		room: code,
		name: playerName,
		selfId: peerId
	});
	const [table, setTable] = (0, import_react.useState)(() => loadTable(code) ?? emptyTable(code, peerId));
	const tableRef = (0, import_react.useRef)(table);
	tableRef.current = table;
	const [slotId, setSlotId] = (0, import_react.useState)(() => table.slots.find((s) => s.occupantPeerId === peerId)?.id ?? null);
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [sheetOpen, setSheetOpen] = (0, import_react.useState)(false);
	const [masterOpen, setMasterOpen] = (0, import_react.useState)(false);
	const [mapMode, setMapMode] = (0, import_react.useState)("continent");
	const [toast, setToast] = (0, import_react.useState)(null);
	const keysRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const lastMove = (0, import_react.useRef)(0);
	const pendingPortal = (0, import_react.useRef)(null);
	const isMaster = table.masterPeerId === peerId || p2p.peers.length === 0;
	const applyLocal = (0, import_react.useCallback)((event) => {
		setTable((prev) => applyEvent(prev, event));
	}, []);
	const dispatch = (0, import_react.useCallback)((event) => {
		if (isMaster) {
			applyLocal(event);
			p2p.send({
				kind: "event",
				event
			});
		} else p2p.send({
			kind: "intent",
			event
		});
	}, [
		applyLocal,
		isMaster,
		p2p
	]);
	(0, import_react.useEffect)(() => {
		return p2p.onMessage((from, data) => {
			const msg = data;
			if (!msg || typeof msg !== "object" || !("kind" in msg)) return;
			if (msg.kind === "snapshot") {
				setTable(msg.state);
				return;
			}
			if (msg.kind === "hello") {
				const st = tableRef.current;
				const ids = [peerId, ...p2p.peers.map((p) => p.id).filter((id) => id !== from)];
				ids.sort();
				if (ids[0] === peerId) p2p.send({
					kind: "snapshot",
					state: st
				}, from);
				return;
			}
			if (msg.kind === "event") {
				applyLocal(msg.event);
				return;
			}
			if (msg.kind === "intent" && isMaster) {
				applyLocal(msg.event);
				p2p.send({
					kind: "event",
					event: msg.event
				});
			}
		});
	}, [
		p2p,
		peerId,
		applyLocal,
		isMaster
	]);
	(0, import_react.useEffect)(() => {
		if (!p2p.joined) return;
		p2p.send({ kind: "hello" });
	}, [p2p.joined, p2p.send]);
	(0, import_react.useEffect)(() => {
		saveTable(table);
	}, [table]);
	(0, import_react.useEffect)(() => {
		let raf = 0;
		let last = performance.now();
		let acc = 0;
		const loop = (now) => {
			const dt = Math.min(.1, (now - last) / 1e3);
			last = now;
			acc += dt;
			if (isMaster && acc >= .35) {
				applyLocal({
					t: "tick",
					dt: acc
				});
				acc = 0;
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [isMaster, applyLocal]);
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			if (e.repeat) return;
			if (["INPUT", "TEXTAREA"].includes(e.target?.tagName)) return;
			keysRef.current.add(e.code);
		};
		const up = (e) => keysRef.current.delete(e.code);
		const clear = () => keysRef.current.clear();
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", clear);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", clear);
		};
	}, []);
	const me = (slotId != null ? table.slots[slotId] : void 0)?.character ?? null;
	(0, import_react.useEffect)(() => {
		if (!isMaster || !table.combat) return;
		const currentId = table.combat.order[table.combat.turn];
		const actor = table.combat.combatants.find((c) => c.id === currentId);
		if (!actor || actor.side !== "enemy" || actor.hp <= 0) return;
		const t = window.setTimeout(() => {
			const target = table.combat?.combatants.find((c) => c.side === "party" && c.hp > 0);
			if (target && currentId) dispatch({
				t: "combat-act",
				actorId: currentId,
				skillIndex: 1,
				targetId: target.id
			});
		}, 700);
		return () => clearTimeout(t);
	}, [
		table.combat,
		isMaster,
		dispatch
	]);
	function claim(id) {
		dispatch({
			t: "claim-slot",
			peerId,
			name: playerName,
			slotId: id
		});
		setSlotId(id);
		if (!table.slots[id]?.character) setCreating(true);
	}
	function startCombat(combat) {
		dispatch({
			t: "start-combat",
			combat
		});
	}
	function fightMobs(names, level, boss) {
		if (!me || slotId == null) return;
		const party = table.slots.filter((s) => s.character && s.character.continentId === me.continentId).map((s) => combatantFromChar(s.id, s.character));
		const enemies = names.map((n, i) => makeMob(`mob:${uid()}`, n, level, false));
		if (boss) enemies.push(makeMob(`boss:${boss.id}`, boss.name, boss.level, true));
		const combatants = [...party, ...enemies];
		const order = combatants.map((c) => c.id);
		startCombat({
			id: uid("cb"),
			turn: 0,
			order,
			combatants,
			log: [`Encontro em ${CONTINENT_BY_ID[me.continentId]?.name}.`],
			continentId: me.continentId
		});
	}
	function onWalk(x, y, facing) {
		if (slotId == null) return;
		const now = performance.now();
		if (now - lastMove.current < 80) {
			setTable((prev) => applyEvent(prev, {
				t: "move",
				slotId,
				x,
				y,
				facing
			}));
			return;
		}
		lastMove.current = now;
		dispatch({
			t: "move",
			slotId,
			x,
			y,
			facing
		});
	}
	const filled = table.slots.filter((s) => s.character).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-dvh flex-col bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between gap-3 px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "font-display text-lg tracking-tight",
						children: "Ébano"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hidden text-[11px] uppercase tracking-[0.16em] text-faint sm:inline",
						children: ["mesa ", code]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-[11px] text-muted",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums",
							children: [filled, "/10"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [p2p.peers.filter((p) => p.connectionState === "connected").length, " ao vivo"] }),
						isMaster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "secondary",
							onClick: () => setMasterOpen(true),
							children: "Mestre"
						}),
						me && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: () => setMapMode((m) => m === "world" ? "continent" : "world"),
							children: mapMode === "world" ? "Continente" : "Mapamúndi"
						})
					]
				})]
			}),
			creating && slotId != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto w-full max-w-5xl flex-1 px-4 pb-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CharacterCreator, {
					onCancel: () => setCreating(false),
					onConfirm: (ch) => {
						dispatch({
							t: "create-char",
							slotId,
							character: ch
						});
						setCreating(false);
						setMapMode("continent");
					}
				})
			}) : !me ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotPicker, {
				table,
				peerId,
				isMaster,
				onClaim: claim,
				onMaster: (id) => dispatch({
					t: "set-master",
					peerId: id
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid flex-1 grid-cols-1 gap-3 px-3 pb-3 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)_minmax(0,220px)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotColumn, {
						slots: table.slots.slice(0, 5),
						selected: slotId,
						onPick: claim
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "relative flex min-h-[52vh] flex-col overflow-hidden rounded-2xl bg-inset p-2 shadow-[var(--shadow-border)] lg:min-h-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-1 flex items-center justify-between px-2 text-[10px] uppercase tracking-[0.16em] text-faint",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: mapMode === "world" ? "Mapamúndi · 22 continentes" : mapMode === "dungeon" ? `Masmorra · ${table.dungeon?.seed ?? ""}` : CONTINENT_BY_ID[me.continentId]?.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "WASD · tocar no mapa" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative min-h-0 flex-1 overflow-hidden rounded-xl",
								children: [
									table.combat ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CombatView, {
										combat: table.combat,
										myActorId: slotId != null ? `slot:${slotId}` : null,
										isMaster,
										dispatch
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapView, {
										table,
										me,
										mode: table.dungeon ? "dungeon" : mapMode,
										keysRef,
										onWalk,
										onSelectContinent: (id) => {
											if (table.portals.find((x) => x.from === me.continentId && x.to === id && x.unlocked) || isMaster) {
												dispatch({
													t: "enter-continent",
													slotId,
													continentId: id,
													x: 24,
													y: 30
												});
												setMapMode("continent");
											} else setToast("Portal trancado. Derrote o guardião ou peça ao mestre.");
										},
										onPortal: (from, to) => {
											const p = table.portals.find((x) => x.from === from && x.to === to);
											if (!p) return;
											if (p.unlocked) {
												dispatch({
													t: "enter-continent",
													slotId,
													continentId: to,
													x: 24,
													y: 30
												});
												setMapMode("continent");
												return;
											}
											pendingPortal.current = {
												from,
												to
											};
											fightMobs([], p.guardianLevel, {
												id: `guard-${from}-${to}`,
												name: p.guardianName,
												level: p.guardianLevel
											});
										},
										onTreasure: (id) => dispatch({
											t: "open-treasure",
											id,
											slotId
										}),
										onNpc: (id) => {
											const n = table.npcs.find((x) => x.id === id);
											if (n) setToast(`${n.name}, ${n.title}: ${n.line}`);
										},
										onDungeon: () => {
											if (table.dungeon) {
												dispatch({ t: "leave-dungeon" });
												return;
											}
											const seed = `${code}-${me.continentId}-${Math.floor(table.simTime)}`;
											dispatch({
												t: "enter-dungeon",
												dungeon: generateDungeon(seed, me.continentId)
											});
										},
										onBoss: (id) => {
											const b = table.bosses.find((x) => x.id === id);
											if (b) fightMobs([], b.level, {
												id: b.id,
												name: b.name,
												level: b.level
											});
										}
									}),
									table.dungeon && !table.combat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DungeonDock, {
										table,
										onRoom: (roomId) => {
											dispatch({
												t: "dungeon-room",
												roomId
											});
											const room = table.dungeon?.rooms.find((r) => r.id === roomId);
											if (!room || room.cleared) return;
											if (room.kind === "combat" || room.kind === "boss") {
												const lvl = Math.max(1, (me.level ?? 1) + (room.kind === "boss" ? 8 : 2));
												const n = room.kind === "boss" ? 1 : 2;
												const names = Array.from({ length: n }, (_, i) => randomMobName(`${table.dungeon.seed}-${roomId}-${i}`));
												const tpl = BOSS_TEMPLATES[roomId % BOSS_TEMPLATES.length];
												fightMobs(names, lvl, room.kind === "boss" ? {
													id: `d-${roomId}`,
													name: tpl.name,
													level: lvl + 12
												} : void 0);
											}
											if (room.kind === "treasure") dispatch({
												t: "give-item",
												slotId,
												defId: "gema"
											});
											if (room.kind === "shrine") dispatch({
												t: "patch-char",
												slotId,
												patch: {
													hunger: 100,
													thirst: 100,
													hp: me.hpMax
												}
											});
											if (room.kind === "npc") setToast("Um residente da masmorra: “A semente muda o corredor, nunca o fim.”");
										},
										onLeave: () => dispatch({ t: "leave-dungeon" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TouchPad, { keysRef })
								]
							}),
							toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mt-2 rounded-md bg-raised px-3 py-2 text-left text-xs text-muted",
								onClick: () => setToast(null),
								children: toast
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hud, {
									character: me,
									slotId,
									dispatch,
									onOpenSheet: () => setSheetOpen(true)
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotColumn, {
						slots: table.slots.slice(5),
						selected: slotId,
						onPick: claim
					})
				]
			}),
			sheetOpen && me && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-30 flex items-end justify-center bg-bg/70 p-4 sm:items-center",
				onClick: () => setSheetOpen(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CharacterCard, {
							character: me,
							phase: "after"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-muted",
							children: CONTINENT_BY_ID[me.continentId]?.lore
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "mt-3 w-full",
							variant: "secondary",
							onClick: () => setSheetOpen(false),
							children: "Fechar ficha"
						})
					]
				})
			}),
			masterOpen && isMaster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-y-0 right-0 z-40 w-full max-w-md",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MasterPanel, {
					table,
					dispatch,
					onClose: () => setMasterOpen(false)
				})
			}),
			table.combat && pendingPortal.current && table.combat.combatants.every((c) => c.side === "enemy" ? c.hp <= 0 : true) === false ? null : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CombatPortalHook, {
				table,
				pending: pendingPortal,
				dispatch
			})
		]
	});
}
function CombatPortalHook({ table, pending, dispatch }) {
	(0, import_react.useEffect)(() => {
		if (table.combat || !pending.current) return;
		const last = table.log[table.log.length - 1]?.text ?? "";
		if (last.includes("Vitória")) {
			const p = pending.current;
			dispatch({
				t: "unlock-portal",
				from: p.from,
				to: p.to
			});
			pending.current = null;
		} else if (last.includes("caiu") || last.includes("Fuga")) pending.current = null;
	}, [
		table.combat,
		table.log,
		dispatch,
		pending
	]);
	return null;
}
function SlotPicker({ table, peerId, isMaster, onClaim, onMaster }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-5xl flex-1 px-4 pb-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex items-end justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] uppercase tracking-[0.18em] text-faint",
					children: "Escolha um lugar"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 font-display text-3xl",
					children: "Dez assentos"
				})] }), isMaster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted",
					children: "Você é o mestre desta mesa."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-5",
				children: table.slots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CharacterCard, {
					character: s.character,
					phase: s.character ? "after" : "before",
					slotLabel: `Lugar ${s.id + 1}`,
					occupiedBy: s.occupantName || void 0,
					selected: s.occupantPeerId === peerId,
					onClick: () => {
						if (!s.occupantPeerId || s.occupantPeerId === peerId) onClaim(s.id);
					}
				}, s.id))
			}),
			isMaster && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-[11px] uppercase tracking-[0.16em] text-faint",
					children: "Passar o mestre"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: table.slots.filter((s) => s.occupantPeerId).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => onMaster(s.occupantPeerId),
						children: s.occupantName || s.character?.name || `Lugar ${s.id + 1}`
					}, s.id))
				})]
			})
		]
	});
}
function SlotColumn({ slots, selected, onPick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "hidden flex-col gap-2 lg:flex",
		children: slots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CharacterCard, {
			character: s.character,
			phase: s.character ? "after" : "before",
			slotLabel: `Lugar ${s.id + 1}`,
			occupiedBy: s.occupantName || void 0,
			selected: selected === s.id,
			compact: true,
			onClick: () => onPick(s.id)
		}, s.id))
	});
}
function DungeonDock({ table, onRoom, onLeave }) {
	const d = table.dungeon;
	if (!d) return null;
	const room = d.rooms[d.current];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute bottom-3 left-3 right-3 flex flex-wrap gap-1 rounded-md bg-surface/90 p-2 text-[11px]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "px-2 py-1 text-muted",
				children: [
					"Sala ",
					d.current,
					" · ",
					room?.kind
				]
			}),
			room?.links.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "secondary",
				onClick: () => onRoom(id),
				children: ["Ir ", id]
			}, id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "ghost",
				onClick: onLeave,
				children: "Sair"
			})
		]
	});
}
function TouchPad({ keysRef }) {
	function hold(code, on) {
		if (on) keysRef.current.add(code);
		else keysRef.current.delete(code);
	}
	const cell = (label, code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "size-11 rounded-sm bg-surface/80 text-xs text-fg shadow-[var(--shadow-border)]",
		onPointerDown: (e) => {
			e.preventDefault();
			hold(code, true);
		},
		onPointerUp: () => hold(code, false),
		onPointerCancel: () => hold(code, false),
		onPointerLeave: () => hold(code, false),
		children: label
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-auto absolute bottom-3 left-3 grid grid-cols-3 gap-1 lg:hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}),
			cell("N", "KeyW"),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}),
			cell("O", "KeyA"),
			cell("S", "KeyS"),
			cell("L", "KeyD")
		]
	});
}
function MesaPage() {
	const { code } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MesaApp, { code }, code);
}
//#endregion
export { MesaPage as component };
