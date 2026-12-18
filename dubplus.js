/*!
     /#######            /##                
    | ##__  ##          | ##          /##   
    | ##  \ ## /##   /##| #######    | ##   
    | ##  | ##| ##  | ##| ##__  ## /########
    | ##  | ##| ##  | ##| ##  \ ##|__  ##__/
    | ##  | ##| ##  | ##| ##  | ##   | ##   
    | #######/|  ######/| #######/   |__/   
    |_______/  \______/ |_______/           
                                            
                                            
    https://github.com/DubPlus/DubPlus

    v5.2.4

    MIT License 

    Copyright (c) 2026 DubPlus

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
*/
(function() {
	// node_modules/svelte/src/internal/shared/utils.js
	var is_array = Array.isArray;
	var index_of = Array.prototype.indexOf;
	var includes = Array.prototype.includes;
	var array_from = Array.from;
	var define_property = Object.defineProperty;
	var get_descriptor = Object.getOwnPropertyDescriptor;
	var get_descriptors = Object.getOwnPropertyDescriptors;
	var object_prototype = Object.prototype;
	var array_prototype = Array.prototype;
	var get_prototype_of = Object.getPrototypeOf;
	var is_extensible = Object.isExtensible;
	var noop = () => {};
	/** @param {Array<() => void>} arr */
	function run_all(arr) {
		for (var i = 0; i < arr.length; i++) arr[i]();
	}
	/**
	* TODO replace with Promise.withResolvers once supported widely enough
	* @template [T=void]
	*/
	function deferred() {
		/** @type {(value: T) => void} */
		var resolve;
		/** @type {(reason: any) => void} */
		var reject;
		return {
			promise: new Promise((res, rej) => {
				resolve = res;
				reject = rej;
			}),
			resolve,
			reject
		};
	}
	var CLEAN = 1024;
	var DIRTY = 2048;
	var MAYBE_DIRTY = 4096;
	var INERT = 8192;
	var DESTROYED = 16384;
	/** Set once a reaction has run for the first time */
	var REACTION_RAN = 32768;
	/** Effect is in the process of getting destroyed. Can be observed in child teardown functions */
	var DESTROYING = 1 << 25;
	/**
	* 'Transparent' effects do not create a transition boundary.
	* This is on a block effect 99% of the time but may also be on a branch effect if its parent block effect was pruned
	*/
	var EFFECT_TRANSPARENT = 65536;
	var EFFECT_PRESERVED = 1 << 19;
	var EFFECT_OFFSCREEN = 1 << 25;
	var REACTION_IS_UPDATING = 1 << 21;
	var ASYNC = 1 << 22;
	var ERROR_VALUE = 1 << 23;
	/** A run of the reaction asked for an abort signal (see `getAbortSignal`) */
	var HAS_ABORT_CONTROLLER = 1 << 27;
	/** The global state of the derived is a value that was assigned to it, rather than a run of it */
	var ASSIGNED = 1 << 26;
	var STATE_SYMBOL = Symbol("$state");
	/** Marks component export objects, so that `proxy(...)` leaves them untouched */
	var COMPONENT_SYMBOL = Symbol("component");
	var LEGACY_PROPS = Symbol("legacy props");
	var ATTRIBUTES_CACHE = Symbol("attributes");
	var CLASS_CACHE = Symbol("class");
	var STYLE_CACHE = Symbol("style");
	var TEXT_CACHE = Symbol("text");
	var FORM_RESET_HANDLER = Symbol("form reset");
	/** allow users to ignore aborted signal errors if `reason.name === 'StaleReactionError` */
	var STALE_REACTION = new class StaleReactionError extends Error {
		name = "StaleReactionError";
		message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
	}();
	var IS_XHTML = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml");
	var CUSTOM_RENDERER_NODE_TYPE_MAP = {
		fragment: 11,
		element: 1,
		text: 3,
		comment: 8
	};
	// node_modules/svelte/src/constants.js
	var HYDRATION_ERROR = {};
	var UNINITIALIZED = Symbol("uninitialized");
	/**
	* Reading a derived belonging to a now-destroyed effect may result in stale values
	*/
	function derived_inert() {
		console.warn(`https://svelte.dev/e/derived_inert`);
	}
	/**
	* Hydration failed because the initial UI does not match what was rendered on the server. The error occurred near %location%
	* @param {string | undefined | null} [location]
	*/
	function hydration_mismatch(location) {
		console.warn(`https://svelte.dev/e/hydration_mismatch`);
	}
	/**
	* A `<svelte:boundary>` `reset` function only resets the boundary the first time it is called
	*/
	function svelte_boundary_reset_noop() {
		console.warn(`https://svelte.dev/e/svelte_boundary_reset_noop`);
	}
	// node_modules/svelte/src/internal/client/dom/hydration.js
	/** @import { TemplateNode } from '#client' */
	/**
	* Use this variable to guard everything related to hydration code so it can be treeshaken out
	* if the user doesn't use the `hydrate` method and these code paths are therefore not needed.
	*/
	var hydrating = false;
	/** @param {boolean} value */
	function set_hydrating(value) {
		hydrating = value;
	}
	/**
	* The node that is currently being hydrated. This starts out as the first node inside the opening
	* <!--[--> comment, and updates each time a component calls `$.child(...)` or `$.sibling(...)`.
	* When entering a block (e.g. `{#if ...}`), `hydrate_node` is the block opening comment; by the
	* time we leave the block it is the closing comment, which serves as the block's anchor.
	* @type {TemplateNode}
	*/
	var hydrate_node;
	/** @param {TemplateNode | null} node */
	function set_hydrate_node(node) {
		if (node === null) {
			hydration_mismatch();
			throw HYDRATION_ERROR;
		}
		return hydrate_node = node;
	}
	function hydrate_next() {
		return set_hydrate_node(/* @__PURE__ */ get_next_sibling(hydrate_node));
	}
	/** @param {TemplateNode} node */
	function reset$1(node) {
		if (!hydrating) return;
		if (/* @__PURE__ */ get_next_sibling(hydrate_node) !== null) {
			hydration_mismatch();
			throw HYDRATION_ERROR;
		}
		hydrate_node = node;
	}
	function next(count = 1) {
		if (hydrating) {
			var i = count;
			var node = hydrate_node;
			while (i--) node = /* @__PURE__ */ get_next_sibling(node);
			hydrate_node = node;
		}
	}
	/**
	* Skips or removes (depending on {@link remove}) all nodes starting at `hydrate_node` up until the next hydration end comment
	* @param {boolean} remove
	*/
	function skip_nodes(remove = true) {
		var depth = 0;
		var node = hydrate_node;
		while (true) {
			if (node_type(node) === 8) {
				var data = get_node_value(node) ?? "";
				if (data === "]") {
					if (depth === 0) return node;
					depth -= 1;
				} else if (data === "[" || data === "[!" || data.startsWith("[?") || data[0] === "[" && !isNaN(Number(data.slice(1)))) depth += 1;
			}
			var next = /* @__PURE__ */ get_next_sibling(node);
			if (remove) remove_node(node);
			node = next;
		}
	}
	/**
	*
	* @param {TemplateNode} node
	*/
	function read_hydration_instruction(node) {
		if (!node || node_type(node) !== 8) {
			hydration_mismatch();
			throw HYDRATION_ERROR;
		}
		return get_node_value(node) ?? "";
	}
	// node_modules/svelte/src/internal/client/reactivity/equality.js
	/** @import { Equals } from '#client' */
	/** @type {Equals} */
	function equals(value) {
		return value === this.v;
	}
	/**
	* @param {unknown} a
	* @param {unknown} b
	* @returns {boolean}
	*/
	function safe_not_equal(a, b) {
		return a != a ? b == b : a !== b || a !== null && typeof a === "object" || typeof a === "function";
	}
	/** @type {Equals} */
	function safe_equals(value) {
		return !safe_not_equal(value, this.v);
	}
	// node_modules/svelte/src/internal/shared/errors.js
	/**
	* `%name%(...)` can only be used during component initialisation
	* @param {string} name
	* @returns {never}
	*/
	function lifecycle_outside_component(name) {
		throw new Error(`https://svelte.dev/e/lifecycle_outside_component`);
	}
	// node_modules/svelte/src/internal/client/errors.js
	/**
	* `%operation%` is not supported when rendering with a custom renderer
	* @param {string} operation
	* @returns {never}
	*/
	function custom_renderer_unsupported_operation(operation) {
		throw new Error(`https://svelte.dev/e/custom_renderer_unsupported_operation`);
	}
	/**
	* Keyed each block has duplicate key `%value%` at indexes %a% and %b%
	* @param {string} a
	* @param {string} b
	* @param {string | undefined | null} [value]
	* @returns {never}
	*/
	function each_key_duplicate(a, b, value) {
		throw new Error(`https://svelte.dev/e/each_key_duplicate`);
	}
	/**
	* `%rune%` cannot be used inside an effect cleanup function
	* @param {string} rune
	* @returns {never}
	*/
	function effect_in_teardown(rune) {
		throw new Error(`https://svelte.dev/e/effect_in_teardown`);
	}
	/**
	* Effect cannot be created inside a `$derived` value that was not itself created inside an effect
	* @returns {never}
	*/
	function effect_in_unowned_derived() {
		throw new Error(`https://svelte.dev/e/effect_in_unowned_derived`);
	}
	/**
	* `%rune%` can only be used inside an effect (e.g. during component initialisation)
	* @param {string} rune
	* @returns {never}
	*/
	function effect_orphan(rune) {
		throw new Error(`https://svelte.dev/e/effect_orphan`);
	}
	/**
	* Maximum update depth exceeded. This typically indicates that an effect reads and writes the same piece of state
	* @returns {never}
	*/
	function effect_update_depth_exceeded() {
		throw new Error(`https://svelte.dev/e/effect_update_depth_exceeded`);
	}
	/**
	* Svelte's DOM operations have not been initialized. This can happen if a bundler incorrectly removes side-effect-only imports. Check the `sideEffects` setting in your package.json
	* @returns {never}
	*/
	function invalid_bundler_config() {
		throw new Error(`https://svelte.dev/e/invalid_bundler_config`);
	}
	/**
	* Cannot do `bind:%key%={undefined}` when `%key%` has a fallback value
	* @param {string} key
	* @returns {never}
	*/
	function props_invalid_value(key) {
		throw new Error(`https://svelte.dev/e/props_invalid_value`);
	}
	/**
	* Property descriptors defined on `$state` objects must contain `value` and always be `enumerable`, `configurable` and `writable`.
	* @returns {never}
	*/
	function state_descriptors_fixed() {
		throw new Error(`https://svelte.dev/e/state_descriptors_fixed`);
	}
	/**
	* Cannot set prototype of `$state` object
	* @returns {never}
	*/
	function state_prototype_fixed() {
		throw new Error(`https://svelte.dev/e/state_prototype_fixed`);
	}
	/**
	* Updating state inside `$derived(...)`, `$inspect(...)` or a template expression is forbidden. If the value should not be reactive, declare it without `$state`
	* @returns {never}
	*/
	function state_unsafe_mutation() {
		throw new Error(`https://svelte.dev/e/state_unsafe_mutation`);
	}
	/**
	* A `<svelte:boundary>` `reset` function cannot be called while an error is still being handled
	* @returns {never}
	*/
	function svelte_boundary_reset_onerror() {
		throw new Error(`https://svelte.dev/e/svelte_boundary_reset_onerror`);
	}
	// node_modules/svelte/src/internal/client/dom/task.js
	/** @type {Array<() => void>} */
	var micro_tasks = [];
	function run_micro_tasks() {
		var tasks = micro_tasks;
		micro_tasks = [];
		run_all(tasks);
	}
	/**
	* @param {() => void} fn
	*/
	function queue_micro_task(fn) {
		if (micro_tasks.length === 0 && !is_flushing_sync) {
			var tasks = micro_tasks;
			queueMicrotask(() => {
				if (tasks === micro_tasks) run_micro_tasks();
			});
		}
		micro_tasks.push(fn);
	}
	/**
	* Synchronously run any queued tasks.
	*/
	function flush_tasks() {
		while (micro_tasks.length > 0) run_micro_tasks();
	}
	// node_modules/svelte/src/internal/client/reactivity/status.js
	/** @import { Derived, Signal } from '#client' */
	var STATUS_MASK = ~(DIRTY | MAYBE_DIRTY | CLEAN);
	/**
	* @param {Signal} signal
	* @param {number} status
	*/
	function set_signal_status(signal, status) {
		signal.f = signal.f & STATUS_MASK | status;
	}
	/**
	* Set a derived's status to CLEAN or MAYBE_DIRTY based on its connection state.
	* @param {Derived} derived
	*/
	function update_derived_status(derived) {
		if ((derived.f & 512) !== 0 || derived.edges === null) set_signal_status(derived, CLEAN);
		else set_signal_status(derived, MAYBE_DIRTY);
	}
	// node_modules/svelte/src/internal/client/context.js
	/** @import { ComponentContext, DevStackEntry, Effect } from '#client' */
	/** @type {ComponentContext | null} */
	var component_context = null;
	/** @param {ComponentContext | null} context */
	function set_component_context(context) {
		component_context = context;
	}
	/**
	* @param {Record<string, unknown>} props
	* @param {any} runes
	* @param {Function} [fn]
	* @returns {void}
	*/
	function push(props, runes = false, fn) {
		component_context = {
			p: component_context,
			i: false,
			c: null,
			e: null,
			s: props,
			x: null,
			r: active_effect,
			l: null
		};
	}
	/**
	* @template {Record<string, any>} T
	* @param {T} [component]
	* @returns {T}
	*/
	function pop(component) {
		var context = component_context;
		var effects = context.e;
		if (effects !== null) {
			context.e = null;
			for (var fn of effects) create_user_effect(fn);
		}
		if (component !== void 0) context.x = component;
		context.i = true;
		component_context = context.p;
		return mark_as_component(component);
	}
	/**
	* Add a symbol to the object (or create one if undefined) to mark it as a component so it isn't proxified.
	* @param {any} component
	*/
	function mark_as_component(component = {}) {
		define_property(component, COMPONENT_SYMBOL, { value: true });
		return component;
	}
	/** @returns {boolean} */
	function is_runes() {
		return true;
	}
	// node_modules/svelte/src/internal/client/custom-renderer/state.js
	/** @import { Renderer } from './types.js'; */
	/**
	* @type {Renderer<any> | null}
	*/
	var current_renderer = null;
	// node_modules/svelte/src/internal/client/reactivity/async.js
	/** @import { Effect, Source, Value } from '#client' */
	/** @import { Batch } from './batch.js' */
	/**
	* @param {Blocker[]} blockers
	* @param {Array<() => any>} sync
	* @param {Array<() => Promise<any>>} async
	* @param {(values: Value[]) => any} fn
	*/
	function flatten(blockers, sync, async, fn) {
		fn(sync.map(is_runes() ? derived : derived_safe_equal));
	}
	/**
	* The batch that `batch` was merged into, if any (transitively), else `batch` itself
	* @param {Batch} batch
	*/
	function merge_target(batch) {
		while (batch.merged !== null) batch = batch.merged;
		return batch;
	}
	/**
	* @template V
	* @param {() => V} fn
	* @returns {Derived<V>}
	*/
	/*#__NO_SIDE_EFFECTS__*/
	function derived(fn) {
		var flags = 2 | DIRTY;
		if (active_effect !== null) active_effect.f |= EFFECT_PRESERVED;
		return {
			ctx: component_context,
			deps: null,
			dv: null,
			edges: null,
			effects: null,
			equals,
			f: flags,
			fn,
			reactions: null,
			rv: 0,
			v: UNINITIALIZED,
			wv: 0,
			parent: active_effect,
			ac: null
		};
	}
	var OBSOLETE = Symbol("obsolete");
	/**
	* @template V
	* @param {() => V} fn
	* @returns {Derived<V>}
	*/
	/*#__NO_SIDE_EFFECTS__*/
	function user_derived(fn) {
		const d = /* @__PURE__ */ derived(fn);
		push_reaction_value(d);
		return d;
	}
	/**
	* @template V
	* @param {() => V} fn
	* @returns {Derived<V>}
	*/
	/*#__NO_SIDE_EFFECTS__*/
	function derived_safe_equal(fn) {
		const signal = /* @__PURE__ */ derived(fn);
		signal.equals = safe_equals;
		return signal;
	}
	/**
	* @param {Derived} derived
	* @returns {void}
	*/
	function destroy_derived_effects(derived) {
		var effects = derived.effects;
		if (effects !== null) {
			derived.effects = null;
			for (var i = 0; i < effects.length; i += 1) destroy_effect(effects[i]);
		}
	}
	/**
	* @template T
	* @param {Derived} derived
	* @returns {T}
	*/
	function execute_derived(derived) {
		var prev_active_effect = active_effect;
		var parent = derived.parent;
		if (!is_destroying_effect && parent !== null && derived.v !== UNINITIALIZED && (parent.f & 24576) !== 0) {
			derived_inert();
			update_derived_status(derived);
			return derived.v;
		}
		set_active_effect(parent);
		try {
			destroy_derived_effects(derived);
			return update_reaction(derived);
		} finally {
			set_active_effect(prev_active_effect);
		}
	}
	/**
	* Update the global state of a derived, adopting the active batch's run if its view has
	* become the real world (e.g. because a fork was committed), or re-evaluating it otherwise.
	* `signal` can be a source, too, which is cheaper than checking first (this is called for every dependency that
	* is checked): only reactions ever get a dirty status, so `is_dirty` returns `false` for a source right away
	* @param {Value} signal
	* @returns {void}
	*/
	function update_derived(signal) {
		var derived = signal;
		if (!is_dirty(derived)) return;
		var records = view_batch?.records;
		var record = records?.get(derived);
		if (record !== void 0 && is_current(record.deps, record.dv)) {
			/** @type {Map<Reaction, BatchRecord>} */ records.delete(derived);
			promote_record(derived, record);
		} else execute_derived(derived);
	}
	/**
	* The value of `derived` as the view of the world of the active batch sees it, with its version: an
	* assigned value that holds, or a run of it whose versions are what the view holds — a record in the
	* batch, or the derived itself (i.e. its global state) — or else a new run. Results are cached for the
	* lifetime of the view (see `view_cache`), unless the derived is disconnected, in which case nothing
	* would remove them from the cache when they become stale — they are only reused within one derived read,
	* until the next explicit write (see `get_view_check`).
	* @param {Derived} derived
	* @returns {Derived | DerivedRecord | BatchValue}
	*/
	function get_view(derived) {
		var cache = view_cache;
		var entry = cache.get(derived);
		if (entry !== void 0) return entry;
		if (derived_checks !== null && (derived.f & 512) === 0) {
			entry = get_view_check(derived);
			if (entry !== void 0) return entry;
		}
		var checks_version = derived_checks_version;
		var batch = view_batch;
		var written = batch_values.get(derived);
		var held = written ?? derived;
		var assigned = written === void 0 ? (derived.f & ASSIGNED) !== 0 : written.assigned;
		var record = batch.get_record(derived);
		if (assigned && !changed_since((record ?? derived).deps, held.wv)) entry = held;
		else if (record !== void 0 && is_current(record.deps, record.dv)) entry = record;
		else if (written === void 0 && !assigned && derived.dv !== null && is_current(derived.deps, derived.dv)) entry = derived;
		else {
			execute_derived(derived);
			entry = batch.records?.get(derived) ?? derived;
		}
		if ((derived.f & 512) !== 0) cache.set(derived, entry);
		else if (derived_checks !== null) set_view_check(derived, entry, checks_version);
		return entry;
	}
	/**
	* @param {Derived} derived
	*/
	function freeze_derived_effects(derived) {
		if (derived.effects === null) return;
		for (const e of derived.effects) if (e.teardown || (e.f & 0x8000000) !== 0) {
			e.teardown?.();
			abort_all(e);
			if (e.fn !== null) e.teardown = noop;
			remove_reactions(e);
			destroy_effect_children(e);
		}
	}
	/**
	* @param {Derived} derived
	*/
	function unfreeze_derived_effects(derived) {
		if (derived.effects === null) return;
		for (const e of derived.effects) if (e.teardown && e.fn !== null) update_effect(e);
	}
	// node_modules/svelte/src/internal/client/reactivity/batch.js
	/** @import { Fork } from 'svelte' */
	/** @import { BatchRecord, BatchValue, Derived, DerivedRecord, Effect, Reaction, Source, Value } from '#client' */
	/** @import { Boundary } from '../dom/blocks/boundary.js' */
	/** @type {Batch | null} */
	var first_batch = null;
	/** @type {Batch | null} */
	var last_batch = null;
	/** @type {Batch | null} */
	var current_batch = null;
	/**
	* The batch currently being processed (see `#process`)
	* @type {Batch | null}
	*/
	var processing_batch = null;
	/**
	* @typedef {Object} TeardownContext
	* @property {Map<Value, BatchValue>} reverted_values What teardowns see instead of the values sources hold: the values
	* from before the writes that caused the teardowns (the `previous` of the batch being processed, see `flush`). For
	* block effects that re-run right away because of a user effect's writes, also the writes of the effects that ran
	* before it in the same commit, which apply (see `flush_queued_effects`)
	* @property {Map<Derived, BatchValue>} derived_cache The values of deriveds in this view (see `runtime.js#teardown_view`),
	* until it changes
	* @property {TeardownContext | null} parent The context to restore after a nested flush or eager block
	*/
	/**
	* Effect teardowns revert the writes that caused them (see `runtime.js#teardown_view`).
	* (A teardown outside of a flush reverts nothing, but gets a context to cache its deriveds in, for as long as it
	* runs — see `execute_effect_teardown`)
	* @type {TeardownContext | null}
	*/
	var teardown_context = null;
	/** @param {TeardownContext | null} context */
	function set_teardown_context(context) {
		teardown_context = context;
	}
	/** @param {Map<Value, BatchValue>} [values] */
	function push_teardown_context(values) {
		var context = teardown_context = {
			reverted_values: new Map(teardown_context?.reverted_values),
			derived_cache: /* @__PURE__ */ new Map(),
			parent: teardown_context
		};
		for (const [source, value] of values ?? []) context.reverted_values.set(source, value);
		return context;
	}
	/**
	* A write in a teardown remains visible after returning to an enclosing teardown view,
	* and the deriveds that teardowns evaluated may depend on it
	* @param {Value} source
	*/
	function teardown_write(source) {
		for (var context = teardown_context; context !== null; context = context.parent) {
			context.reverted_values.delete(source);
			context.derived_cache.clear();
		}
	}
	/**
	* When time travelling (i.e. working in one batch, while other batches
	* still have ongoing work), we ignore the real values of affected
	* signals in favour of their values within the batch — along with their
	* versions: the batch's writes, and the values from before the writes of
	* other batches, which its view of the world undoes (see `activate`).
	* `null` means that the real world (i.e. the latest values) applies.
	* Doesn't contain computed deriveds, these are in {@link view_cache}.
	* @type {Map<Value, BatchValue> | null}
	*/
	var batch_values = null;
	/**
	* The values of deriveds in the active view of the world, for as long as it is active (see `get_view`):
	* a record of a run (in which case `e` tells whether its value is an error), the derived itself if its
	* global state applies, or the write to it that holds (an assignment). Exists whenever `batch_values` does
	* @type {Map<Derived, Derived | DerivedRecord | BatchValue> | null}
	*/
	var view_cache = null;
	/**
	* The batch whose view of the world is active (see `activate`). Block and async
	* effects that run while it is processed, and deriveds evaluated with values
	* that are not the latest, are recorded in this batch
	* @type {Batch | null}
	*/
	var view_batch = null;
	/** @type {Effect | null} */
	var last_scheduled_effect = null;
	/**
	* Batches whose view of the world changed because another batch committed, and that
	* therefore need to be processed again once the current flush is done (see `#commit`)
	* @type {Set<Batch>}
	*/
	var rebases = /* @__PURE__ */ new Set();
	var is_flushing_sync = false;
	/**
	* During traversal, this is an array. Newly created effects are (if not immediately
	* executed) pushed to this array, rather than going through the scheduling
	* rigamarole that would cause another turn of the flush loop.
	* @type {Effect[] | null}
	*/
	var collected_effects = null;
	/**
	* An array of effects that are marked during traversal as a result of a `set`
	* (not `internal_set`) call. These will be added to the next batch and
	* trigger another `batch.process()`
	* @type {Effect[] | null}
	* @deprecated when we get rid of legacy mode and stores, we can get rid of this
	*/
	var legacy_updates = null;
	var flush_count = 0;
	/**
	* A set of signals we have already seen while traversing in `batch.mark`.
	* Not always set to balance the common case of sources only having a couple
	* of (transitive) dependencies (where always creating a Set would be bad for perf)
	* with the edge case of extremely deep or wide dependency arrays with cycles.
	* @type {Set<any> | null}
	*/
	var seen = null;
	/** Number of transitive dependencies, see {@link seen} for more info */
	var count_deps = 0;
	var uid = 1;
	/** @type {number | null} */
	var last_processed = null;
	/**
	* Monotonically increasing stamp for each `#resolve`/`#traverse` pass. Stored in `effect.wv`
	* on `BRANCH_EFFECT` and `ROOT_EFFECT` nodes instead of mutating `CLEAN`, so skipped, detached,
	* inert, or erroring branches can never leak stale markers to subsequent passes.
	*/
	var traversal_version = 0;
	/**
	* Stacks of active `#traverse` passes (`active_version_stack` is strictly increasing),
	* so a nested `ROOT_EFFECT` detached mid-traversal — including during a re-entrant
	* `flushSync` — is enqueued onto every enclosing pass that still has pending work in it.
	*
	* TODO once non-async mode is removed and `flushSync` is a no-op during traversal,
	* re-entrant `#traverse` can't happen: replace both stacks and the loop in
	* `enqueue_detached_root` with a single `active_roots` variable and
	* `if (active_roots !== null && effect.wv === traversal_version) active_roots.push(effect)`.
	* @type {Effect[][]}
	*/
	var active_roots_stack = [];
	/** @type {number[]} */
	var active_version_stack = [];
	/**
	* If `effect` is a nested `ROOT_EFFECT` that was marked for one or more active traversal
	* passes, append it to each matching pass's root list so it still gets traversed after
	* being detached from its parent.
	* @param {Effect} effect
	*/
	function enqueue_detached_root(effect) {
		for (let i = active_version_stack.length - 1; i >= 0; i--) if (effect.wv >= active_version_stack[i]) active_roots_stack[i].push(effect);
	}
	var Batch = class Batch {
		id = uid++;
		/** True as soon as `#process` was called */
		started = false;
		linked = true;
		/** @type {Batch | null} */
		prev = null;
		/** @type {Batch | null} */
		next = null;
		/** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
		async_deriveds = /* @__PURE__ */ new Map();
		/**
		* The current values (and their versions) of any sources that are updated in this batch,
		* including deriveds that were overridden via assignment — until it commits them (see `#commit`).
		* Its keys are those of `this.previous`, plus the sources this batch gave their first value. `e` says whether
		* the value is an error
		* @type {Map<Value, BatchValue>}
		*/
		current = /* @__PURE__ */ new Map();
		/**
		* The values (and their versions) of any sources that are updated in this batch _before_ those updates took place.
		* For a derived, `assigned` says whether its value before was assigned, too (otherwise it was computed).
		* A source that this batch gave its first value (e.g. an async expression that resolved for the first time) has
		* no entry: there's no value from before it, so other views can't undo the write, and teardowns don't revert it.
		* @type {Map<Value, BatchValue>}
		*/
		previous = /* @__PURE__ */ new Map();
		/**
		* Results of reactions that belong to this batch rather than to the real world:
		* deriveds evaluated in this batch's view of the world with values that are not the
		* latest ones, and block/async effects that ran while this batch was processed.
		* Effect records become global state when the batch commits (see `promote_record`)
		* @type {Map<Reaction, BatchRecord> | null}
		*/
		records = null;
		/**
		* Earlier batches whose changes are part of this batch's view of the world, because
		* they intersect with it (this batch will be merged into them, see `#merge`)
		* @type {Batch[]}
		*/
		folded = [];
		/**
		* When the batch is committed (and the DOM is updated), we need to remove old branches
		* and append new ones by calling the functions added inside (if/each/key/etc) blocks.
		* Each callback maps to the writes that apply in the teardowns it causes, if it was added
		* while block effects re-ran eagerly (see `eager_block_writes`)
		* @type {Map<(batch: Batch) => void, Map<Value, BatchValue> | null> | null}
		*/
		#commit_callbacks = null;
		/**
		* If a fork is discarded, we need to destroy any effects that are no longer needed
		* (see `#commit_callbacks`)
		* @type {Map<(batch: Batch) => void, Map<Value, BatchValue> | null> | null}
		*/
		#discard_callbacks = null;
		/**
		* Async effects that are currently in flight
		* @type {Map<Effect, number>}
		*/
		#pending = /* @__PURE__ */ new Map();
		/**
		* Effects whose async work settled, waiting to be removed from `#pending`
		* when this batch starts processing (so another batch flushing first doesn't
		* treat this batch's boundary work as rendered before it flushes)
		* @type {Effect[]}
		*/
		#decremented = [];
		/**
		* A deferred that resolves when the batch is committed, used with `settled()`
		* TODO replace with Promise.withResolvers once supported widely enough
		* @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
		*/
		#deferred = null;
		/**
		* Effects to (re-)validate when this batch is processed next, and their status (DIRTY or MAYBE_DIRTY):
		* those that were scheduled while it wasn't being processed (see {@link schedule}), and those whose run
		* was deferred because it has pending work (see `#defer_effects`)
		* @type {Map<Effect, number>}
		*/
		#unprocessed = /* @__PURE__ */ new Map();
		/**
		* Effects that were scheduled in this batch but not yet 'resolved' into the
		* root effects that need to be flushed. Resolving — the upwards traversal that
		* stamps ancestor branches/roots with the pass's `traversal_version` (see `#resolve`) —
		* is deferred until the batch is processed.
		* May contain duplicates — deduplication happens during resolving
		* @type {Effect[]}
		*/
		#scheduled = [];
		/**
		* Branches that still exist, but will be destroyed when this batch
		* is committed — we skip over these during `#process`
		* @type {Set<Effect>}
		*/
		#skipped_branches = /* @__PURE__ */ new Set();
		/**
		* Branches that this batch selected (see `unskip_effect`). A branch that is offscreen until
		* it is committed (see `EFFECT_OFFSCREEN`) only exists in the views of the batches that selected it
		* @type {Set<Effect>}
		*/
		#unskipped_branches = /* @__PURE__ */ new Set();
		is_fork = false;
		/**
		* The batch that this one was merged into, if any (see `#merge`). Its async work that is still in flight
		* continues as part of that one
		* @type {Batch | null}
		*/
		merged = null;
		/**
		* Batches whose runs this batch aborted. Merge into them before waiting for pending work.
		* Requests belong to this batch because a synchronous derived can abort outside traversal,
		* before an unrelated batch is processed (e.g. a fork being committed).
		* @type {Set<Batch>}
		*/
		merge_requests = /* @__PURE__ */ new Set();
		#committed = false;
		#decrement_queued = false;
		constructor() {
			if (last_batch === null) first_batch = last_batch = this;
			else {
				last_batch.next = this;
				this.prev = last_batch;
			}
			last_batch = this;
		}
		#is_deferred() {
			return false;
		}
		/**
		* Whether `effect` is a branch that this batch skips, or that only exists offscreen for other batches
		* @param {Effect} effect
		*/
		#skips(effect) {
			return this.#skipped_branches.has(effect) || (effect.f & 33554432) !== 0 && !this.#unskipped_branches.has(effect);
		}
		/**
		* Whether `effect` is inside a branch that this batch skips, i.e. doesn't exist in its view of the world
		* @param {Effect} effect
		*/
		is_skipped(effect) {
			for (var e = effect; e !== null; e = e.parent) if (this.#skips(e)) return true;
			return false;
		}
		/**
		* Whether async work in `effect` holds up this batch — or, with `root`, the boundary whose content `root` is.
		* It doesn't if the effect is inside a branch that this batch skips (the branch is going to be destroyed),
		* or inside a boundary that is pending (which shows its pending snippet in the meantime).
		* Unlike a skipped branch, the content of a pending boundary does exist in the view of the batch: its
		* effects are still re-validated (see `#revalidate`), they just don't keep the batch from committing
		* @param {Effect} effect
		* @param {Effect | null} [root]
		*/
		is_blocked_by(effect, root = null) {
			return false;
		}
		/**
		* Whether `root` (a boundary's `#main_effect`) exists and has no blocking pending async work in this batch's view
		* @param {Effect} root
		*/
		is_boundary_ready(root) {
			return true;
		}
		/**
		* @param {Effect} effect
		*/
		skip_effect(effect) {
			this.#skipped_branches.add(effect);
			this.#unskipped_branches.delete(effect);
		}
		/**
		* @param {Effect} effect
		*/
		unskip_effect(effect) {
			if (this.#skipped_branches.delete(effect) || !this.#unskipped_branches.has(effect) && ((effect.f & 33554432) !== 0 || this.folded.some((batch) => batch.#skipped_branches.has(effect)))) this.revalidate_branch(effect);
			this.#unskipped_branches.add(effect);
		}
		/**
		* Sync mode only (remove once non-async mode is removed)
		*/
		get has_skipped_branches() {
			return this.#skipped_branches.size > 0;
		}
		/**
		* Like `unskip_effect`, for a branch that was just created offscreen while this batch is processed.
		* Its effects ran in this batch's view of the world when they were created, so there's nothing to re-validate
		* TODO can we skip revalidation in `unskip_effect` in more cases, by detecting whether things changed
		* inside a branch while it was skipped?
		* @param {Effect} effect
		*/
		unskip_new_effect(effect) {
			this.#unskipped_branches.add(effect);
		}
		/**
		* @param {Effect} effect
		*/
		revalidate_branch(effect) {
			for (var e = effect.first; e !== null; e = e.next) {
				var flags = e.f;
				if ((flags & 24576) === 0 && !this.#skips(e)) {
					if ((flags & 131168) === 0 && e.fn !== null) this.schedule(e, MAYBE_DIRTY);
					this.revalidate_branch(e);
				}
			}
		}
		/**
		* Convert the effects that were scheduled in this batch into the root effects
		* that need to be traversed, stamping the path to each effect with `version`
		* (in `wv` on ancestor branches/roots) so that the traversal can find them.
		* Because stamps are scoped to a single traversal pass, skipped, detached,
		* inert, or erroring branches can never leak markers to later passes.
		* @param {number} version
		* @returns {Effect[]}
		*/
		#resolve(version) {
			/** @type {Effect[]} */
			var roots = [];
			for (const effect of this.#scheduled) {
				if ((effect.f & 24576) !== 0 || (effect.f & 6144) === 0) continue;
				var e = effect;
				var covered = false;
				while (e.parent !== null) {
					e = e.parent;
					if ((e.f & 96) !== 0) {
						if (e.wv === version) {
							covered = true;
							break;
						}
						e.wv = version;
					}
				}
				if (!covered) roots.push(e);
			}
			this.#scheduled = [];
			return roots;
		}
		#process() {
			/** @type {Batch | null} */
			var batch = this;
			while (batch !== null) batch = batch.#process_step();
		}
		/**
		* Processes this batch and returns the batch that needs to be processed next, if any
		* @returns {Batch | null}
		*/
		#process_step() {
			current_batch = processing_batch = this;
			if (this.#decremented.length > 0) {
				for (const effect of this.#decremented) {
					var count = this.#pending.get(effect) ?? 0;
					if (count <= 1) this.#pending.delete(effect);
					else this.#pending.set(effect, count - 1);
				}
				this.#decremented.length = 0;
			}
			teardown_context?.derived_cache.clear();
			this.started = true;
			last_processed = this.id;
			if (this.#unprocessed.size > 0) {
				for (const [e, status] of this.#unprocessed) this.#add(e, status);
				this.#unprocessed.clear();
			}
			this.activate();
			/** @type {Effect[]} */
			var effects = collected_effects = [];
			/** @type {Effect[]} */
			var render_effects = [];
			/**
			* @type {Effect[]}
			* @deprecated when we get rid of legacy mode and stores, we can get rid of this
			*/
			var updates = legacy_updates = [];
			var first_version = traversal_version + 1;
			while (this.#scheduled.length > 0) {
				if (flush_count++ > 1e3) {
					this.#unlink();
					infinite_loop_guard();
				}
				var version = ++traversal_version;
				var roots = this.#resolve(version);
				active_roots_stack.push(roots);
				active_version_stack.push(version);
				try {
					for (let i = 0; i < roots.length; i++) {
						var root = roots[i];
						if ((root.f & 16384) !== 0) continue;
						this.#traverse(root, effects, render_effects, version);
					}
				} catch (e) {
					const is_deferred = this.#is_deferred();
					if (is_deferred) {
						this.#defer_effects(render_effects);
						this.#defer_effects(effects);
						this.#defer_effects(this.#scheduled);
						this.#defer_effects(updates);
					} else {
						for (const effect of this.#scheduled) set_signal_status(effect, CLEAN);
						for (const effect of updates) set_signal_status(effect, CLEAN);
					}
					this.#scheduled = [];
					for (const root of roots) reset_branch(root, 0);
					if (!is_deferred) this.discard();
					throw e;
				} finally {
					active_roots_stack.pop();
					active_version_stack.pop();
				}
				if (this.#scheduled.length > 0) {
					for (const effect of render_effects) this.#scheduled.push(effect);
					for (const effect of effects) this.#scheduled.push(effect);
					render_effects.length = 0;
					effects.length = 0;
				}
			}
			current_batch = null;
			if (updates.length > 0) {
				var batch = Batch.ensure();
				for (const e of updates) if ((e.f & 1024) === 0) batch.schedule(e, MAYBE_DIRTY);
			}
			collected_effects = null;
			legacy_updates = null;
			if (this.merge_requests.size > 0) {
				const sorted = Array.from(this.merge_requests, merge_target).filter((batch) => batch !== this && batch.linked && !batch.is_fork).sort((a, b) => a.id - b.id);
				this.merge_requests.clear();
				if (sorted.length > 0) {
					this.#defer_effects(render_effects);
					this.#defer_effects(effects);
					/** @type {Batch} */
					var target = this;
					var i = sorted.length;
					while (i--) {
						var earlier = sorted[i];
						if (earlier === target) continue;
						earlier.#merge(target);
						target = earlier;
					}
					return target;
				}
			}
			if (this.#is_deferred()) {
				this.#defer_effects(render_effects);
				this.#defer_effects(effects);
				for (const e of this.#skipped_branches) reset_branch(e, first_version);
				if (updates.length > 0) return current_batch;
				return null;
			}
			const earlier_batch = this.#find_earlier_batch();
			if (earlier_batch) {
				this.#defer_effects(render_effects);
				this.#defer_effects(effects);
				earlier_batch.#merge(this);
				return earlier_batch;
			}
			this.#release_records(true);
			this.#run_callbacks(this.#commit_callbacks);
			var was_flushing_effects = is_flushing_effects;
			var previous_captured_writes = captured_writes;
			try {
				is_flushing_effects = true;
				flush_queued_effects(effects, flush_queued_effects(render_effects));
			} finally {
				is_flushing_effects = was_flushing_effects;
				captured_writes = previous_captured_writes;
			}
			this.#deferred?.resolve();
			var next_batch = current_batch;
			if (this.#pending.size === 0 && (this.#scheduled.length === 0 || next_batch !== null)) this.#unlink();
			if (next_batch !== null) {
				if (teardown_context !== null) {
					for (const [source, snapshot] of teardown_context.reverted_values) if (next_batch.previous.get(source)?.wv !== snapshot.wv) teardown_context.reverted_values.delete(source);
				}
			}
			return next_batch;
		}
		/**
		* Schedule the reactions that (transitively) depend on `sources` for re-validation in this batch.
		* They are marked MAYBE_DIRTY, which means that they are only re-run if the exact versions
		* of their dependencies differ from the ones they last saw (in this batch's view of the world)
		* @param {Iterable<Source>} sources
		*/
		#revalidate(sources) {}
		/**
		* Traverse the effect tree, executing effects or stashing
		* them for later execution as appropriate
		* @param {Effect} root
		* @param {Effect[]} effects
		* @param {Effect[]} render_effects
		* @param {number} version
		*/
		#traverse(root, effects, render_effects, version) {
			root.wv = version - 1;
			var effect = root.first;
			while (effect !== null) {
				var flags = effect.f;
				var is_branch = (flags & 96) !== 0;
				if (!(is_branch && effect.wv < version || (flags & 139264) !== 0 || this.#skips(effect)) && effect.fn !== null) {
					if (is_branch) {
						if ((flags & 64) !== 0) effect.wv = version - 1;
					} else if ((flags & 4) !== 0) effects.push(effect);
					else if (is_dirty(effect)) update_effect(effect);
					var child = effect.first;
					if (child !== null) {
						effect = child;
						continue;
					}
				}
				while (effect !== null) {
					var next = effect.next;
					if (next !== null) {
						effect = next;
						break;
					}
					effect = effect.parent;
				}
			}
		}
		#find_earlier_batch() {
			for (var batch = this.prev; batch !== null; batch = batch.prev) if (!batch.is_fork && this.#intersects(batch)) return batch;
			return null;
		}
		/** @param {Batch} batch */
		#intersects(batch) {
			for (const source of this.current.keys()) if (batch.current.has(source)) return true;
			return false;
		}
		/**
		* Take over the writes of a later batch that depends on this one, because it finished first
		* or aborted one of this batch's runs.
		* Values it produced (async results, deriveds) remain valid; block effects select their
		* branches again for this batch, if needed (their selections are keyed by batch)
		* @param {Batch} batch
		*/
		#merge(batch) {
			for (const target of batch.merge_requests) this.merge_requests.add(target);
			batch.merge_requests.clear();
			for (const [source, entry] of batch.current) {
				if (!this.previous.has(source)) {
					const previous = batch.previous.get(source);
					if (previous) this.previous.set(source, previous);
				}
				this.current.set(source, entry);
			}
			for (const [effect, deferred] of batch.async_deriveds) {
				const d = this.async_deriveds.get(effect);
				if (d && d !== deferred) deferred.promise.then(d.resolve, d.reject);
				this.async_deriveds.set(effect, deferred);
			}
			for (const [reaction, record] of batch.records ?? []) if ((reaction.f & 16) === 0) {
				var replaced = this.records?.get(reaction);
				(this.records ??= /* @__PURE__ */ new Map()).set(reaction, record);
				batch.records?.delete(reaction);
				abort_record(reaction, replaced);
			}
			batch.async_deriveds.clear();
			if (batch.#pending.size > 0) {
				for (const [effect, count] of batch.#pending) this.#pending.set(effect, (this.#pending.get(effect) ?? 0) + count);
				batch.#pending.clear();
			}
			if (batch.#decremented.length > 0) {
				for (const effect of batch.#decremented) this.#decremented.push(effect);
				batch.#decremented.length = 0;
			}
			if (batch.#unprocessed.size > 0) {
				for (const [effect, status] of batch.#unprocessed) this.#add_dirty_effect(effect, status);
				batch.#unprocessed.clear();
			}
			const discard = () => batch.discard();
			this.oncommit(discard);
			this.ondiscard(discard);
			batch.merged = this;
			batch.#unlink();
		}
		/**
		* Note that `effect` needs to be (re-)validated, without downgrading a DIRTY effect to MAYBE_DIRTY
		* @param {Effect} effect
		* @param {number} status DIRTY or MAYBE_DIRTY
		*/
		#add_dirty_effect(effect, status) {
			if (status === 2048 || this.#unprocessed.get(effect) !== 2048) this.#unprocessed.set(effect, status);
		}
		/**
		* @param {Effect[]} effects
		*/
		#defer_effects(effects) {
			for (var i = 0; i < effects.length; i += 1) {
				var effect = effects[i];
				var status = effect.f & (DIRTY | MAYBE_DIRTY);
				if (status !== 0) {
					this.#add_dirty_effect(effect, effect.dv === null ? MAYBE_DIRTY : status);
					set_signal_status(effect, CLEAN);
				}
			}
		}
		/**
		* Associate a change to a given source with the current
		* batch, noting its previous and current values (and versions).
		* The source itself is only updated if this is its latest value, i.e. unless this
		* is a fork (whose writes only exist in its own view of the world) or a later batch
		* already wrote to it (e.g. because an async expression resolved in an earlier batch).
		* @param {Value} source
		* @param {any} value
		* @param {boolean} same whether the value equals the real one (it can, if this batch sees another one, see
		* `internal_set`) — in which case the source isn't updated, and the value gets the same version
		* @param {boolean} [error] whether the value is an error (thrown when read, see `runtime.js#get`)
		* @param {Effect[] | null} [updated_during_traversal]
		*/
		capture(source, value, same, error = false, updated_during_traversal = null) {
			var previous = this.previous.get(source);
			var later = later_writer(this, source);
			if (previous === void 0) {
				previous = later?.previous.get(source);
				if (previous === void 0 && (source.v !== UNINITIALIZED || (source.f & 4194306) === 0)) previous = {
					v: source.v,
					wv: source.wv,
					e: (source.f & ERROR_VALUE) !== 0,
					assigned: (source.f & ASSIGNED) !== 0
				};
				if (previous !== void 0) this.previous.set(source, previous);
			}
			if (is_destroying_effect) teardown_write(source);
			else if (previous !== void 0) {
				teardown_context?.reverted_values.set(source, previous);
				teardown_context?.derived_cache.clear();
			}
			/** @type {BatchValue} */
			var entry = {
				v: value,
				wv: same ? source.wv : increment_write_version(),
				e: error,
				assigned: (source.f & 2) !== 0,
				async: (source.f & ASYNC) !== 0
			};
			this.current.set(source, entry);
			if (is_flushing_effects) (captured_writes ??= /* @__PURE__ */ new Set()).add(source);
			batch_values?.set(source, entry);
			if (same) invalidate_derived_checks();
			view_cache?.delete(source);
			if (!this.is_fork && later !== null) later.previous.set(source, entry);
			if (!this.is_fork && !same && later === null) apply(source, entry);
			if (!same) {
				seen = null;
				count_deps = 0;
				this.mark(source, DIRTY, updated_during_traversal);
				seen = null;
				if (eager_effects_used && eager_effects.size > 0 && eager_effects_deferred === 0) flush_eager_effects();
			}
		}
		deactivate() {
			current_batch = processing_batch = batch_values = view_cache = view_batch = null;
		}
		flush() {
			var context = push_teardown_context(this.previous);
			try {
				this.#process();
				if (rebases.size > 0) for (const batch of rebases) {
					rebases.delete(batch);
					if (batch.linked && !batch.#decrement_queued) batch.#process();
				}
			} finally {
				flush_count = 0;
				last_scheduled_effect = null;
				collected_effects = null;
				legacy_updates = null;
				teardown_context = context.parent;
				this.deactivate();
			}
		}
		discard() {
			this.#run_callbacks(this.#discard_callbacks);
			for (const deferred of this.async_deriveds.values()) deferred.reject(OBSOLETE);
			this.#unlink();
			this.#deferred?.resolve();
		}
		#commit() {}
		/**
		* Make this batch's writes the real world, part of every other batch's view (see `#commit`).
		* If it has pending work it stays linked, coming first from now on (see `#move_to_front`)
		*/
		commit_writes() {}
		/**
		* @param {Effect} effect
		*/
		increment(effect) {}
		/**
		* @param {Effect} effect
		*/
		decrement(effect) {}
		/** @param {(batch: Batch) => void} fn */
		oncommit(fn) {
			(this.#commit_callbacks ??= /* @__PURE__ */ new Map()).set(fn, eager_block_writes?.size ? eager_block_writes : null);
		}
		/** @param {(batch: Batch) => void} fn */
		ondiscard(fn) {
			(this.#discard_callbacks ??= /* @__PURE__ */ new Map()).set(fn, eager_block_writes?.size ? eager_block_writes : null);
		}
		/**
		* Runs the commit/discard callbacks.
		* A callback that was added while block effects re-ran eagerly detaches the branches that such a run
		* deselected (see `flush_queued_effects`). The teardowns it causes see the writes that applied in the
		* run's view, like they would have during the run: of the values that the current teardown context
		* reverts, the writes of the effects that ran before the one whose writes caused the run are restored.
		* Callbacks run untracked, because a batch can commit while an effect runs (e.g. one that calls `flushSync`)
		* @param {Map<(batch: Batch) => void, Map<Value, BatchValue> | null> | null} callbacks
		*/
		#run_callbacks(callbacks) {
			if (callbacks === null || callbacks.size === 0) return;
			untrack(() => {
				for (const [fn, writes] of callbacks) {
					if (writes === null) {
						fn(this);
						continue;
					}
					var context = push_teardown_context();
					for (const [source, write] of writes) if (context.reverted_values.has(source)) context.reverted_values.set(source, write);
					try {
						fn(this);
					} finally {
						teardown_context = context.parent;
					}
				}
			});
			callbacks.clear();
		}
		settled() {
			return (this.#deferred ??= deferred()).promise;
		}
		static ensure() {
			if (current_batch === null) {
				const batch = current_batch = new Batch();
				if (processing_batch === null && !is_flushing_sync) queue_micro_task(() => {
					if (!batch.started) batch.flush();
				});
			}
			return current_batch;
		}
		/**
		* Make this the current batch, and its view of the world the active one
		*/
		activate() {
			current_batch = this;
			view_batch = this;
			if (last_processed !== this.id) last_processed = null;
			batch_values = view_cache = null;
		}
		/**
		* The record of `reaction` in this batch's view of the world, i.e. that of this batch
		* or of the (earlier) batches whose changes it includes, if any
		* @param {Reaction} reaction
		* @returns {BatchRecord | undefined}
		*/
		get_record(reaction) {
			var record = this.records?.get(reaction);
			var i = this.folded.length;
			while (record === void 0 && i--) record = this.folded[i].records?.get(reaction);
			return record;
		}
		/**
		* @param {Value} signal
		* @param {number} status should be DIRTY or MAYBE_DIRTY
		* @param {Effect[] | null} [updated_during_traversal]
		* @returns {void}
		*/
		mark(signal, status, updated_during_traversal = null) {
			var reactions = signal.reactions;
			if (reactions === null) return;
			var runes = is_runes();
			var length = reactions.length;
			count_deps += length;
			if (count_deps > 1e5 && seen === null) seen = /* @__PURE__ */ new Set();
			if (seen !== null) {
				if (seen.has(signal)) return;
				seen.add(signal);
			}
			for (var i = 0; i < length; i++) {
				var reaction = reactions[i];
				var flags = reaction.f;
				if (!runes && reaction === active_effect) continue;
				var not_dirty = (flags & DIRTY) === 0;
				if (eager_effects_used && (flags & 131072) !== 0) {
					if (!this.is_fork) {
						if (not_dirty) set_signal_status(reaction, status);
						eager_effects.add(reaction);
					}
				} else if ((flags & 2) !== 0) {
					if (not_dirty) set_signal_status(reaction, status);
					var derived = reaction;
					view_cache?.delete(derived);
					this.mark(derived, MAYBE_DIRTY, updated_during_traversal);
				} else if (not_dirty) {
					var effect = reaction;
					if ((flags & 16) !== 0 && eager_block_effects !== null) {
						set_signal_status(effect, status);
						eager_block_effects.add(effect);
					}
					if (updated_during_traversal !== null) {
						set_signal_status(effect, status);
						updated_during_traversal.push(effect);
					} else this.schedule(effect, status);
				}
			}
		}
		/**
		* Schedule `effect` to be (re-)validated when this batch is processed.
		* @param {Effect} effect
		* @param {number} status DIRTY or MAYBE_DIRTY
		*/
		schedule(effect, status) {
			last_scheduled_effect = effect;
			if (processing_batch === this || !this.started && !this.is_fork && effect === active_reaction) {
				this.#add(effect, status);
				return;
			}
			if (!this.started && !this.is_fork && this.prev === null && this.next === null && view_batch === null) {
				this.#add(effect, status);
				return;
			}
			if ((effect.f & 2097152) === 0) status = MAYBE_DIRTY;
			this.#add_dirty_effect(effect, status);
		}
		/**
		* @param {Effect} effect
		* @param {number} status
		*/
		#add(effect, status) {
			if ((effect.f & 2048) === 0) set_signal_status(effect, status);
			this.#scheduled.push(effect);
		}
		/** @param {boolean} commit whether the effects' runs become global state */
		#release_records(commit = false) {
			var records = this.records;
			if (records === null) return;
			this.records = null;
			for (const [reaction, record] of records) {
				if ((reaction.f & 16386) === 0) {
					var replaced = (reaction.f & 4194304) !== 0 && is_outdated(record) && !is_outdated(reaction);
					if (commit && !replaced) {
						promote_record(reaction, record);
						if ((reaction.f & 4194304) !== 0) {
							for (let b = first_batch; b !== null; b = b.next) if (b !== this && !b.records?.has(reaction)) b.async_deriveds.get(reaction)?.reject(OBSOLETE);
						}
					}
					prune_edges(reaction);
				}
				abort_record(reaction, record);
			}
		}
		/**
		* A batch that committed while work inside a pending boundary was in flight stays linked, so that the results
		* arrive in it. Its writes are the real world now, part of every other batch's view, so it comes first from now
		* on: This ensures logic about who sees what values in intersects/merge/etc work correctly.
		*/
		#move_to_front() {}
		#unlink() {
			if (!this.linked) return;
			var prev = this.prev;
			var next = this.next;
			if (prev === null) first_batch = next;
			else prev.next = next;
			if (next === null) last_batch = prev;
			else next.prev = prev;
			this.linked = false;
			this.#release_records();
		}
	};
	/**
	* Synchronously flush any pending updates.
	* Returns void if no callback is provided, otherwise returns the result of calling the callback.
	* During guarded runtime phases, the callback runs without draining pending work.
	* @template [T=void]
	* @param {(() => T) | undefined} [fn]
	* @returns {T}
	*/
	function flushSync(fn) {
		return flush_sync(fn);
	}
	/**
	* @template [T=void]
	* @param {(() => T) | undefined} [fn]
	* @returns {T}
	*/
	function flush_sync(fn) {
		var was_flushing_sync = is_flushing_sync;
		var previous_view_batch = view_batch !== current_batch ? view_batch : null;
		is_flushing_sync = true;
		try {
			var result;
			if (fn) {
				flush_sync();
				result = fn();
			}
			while (true) {
				flush_tasks();
				if (current_batch === null) return result;
				current_batch.flush();
			}
		} finally {
			is_flushing_sync = was_flushing_sync;
			view_batch = previous_view_batch;
		}
	}
	function infinite_loop_guard() {
		try {
			effect_update_depth_exceeded();
		} catch (error) {
			invoke_error_boundary(error, last_scheduled_effect);
		}
	}
	var is_flushing_effects = false;
	/**
	* Sources captured since the last effect in `flush_queued_effects` finished, including
	* writes by its eager block reruns. Nested flushes use their own collector.
	* @type {Set<Value> | null}
	*/
	var captured_writes = null;
	/** @type {Set<Effect> | null} */
	var eager_block_effects = null;
	/**
	* While block effects re-run eagerly (see `flush_queued_effects`), the writes of the effects that ran before the one
	* whose writes caused the re-runs, which apply in their view (possibly none). `null` otherwise. The branches that
	* these runs select/unskip are only appended (and those they skip detached) when the batch with the writes commits
	* (see `should_defer_append`), and the teardowns that this causes see these writes, too (see `#run_callbacks`)
	* @type {Map<Value, BatchValue> | null}
	*/
	var eager_block_writes = null;
	/**
	* An effect (as opposed to a render effect, which keeps the offscreen content up to date) inside a boundary
	* that is still pending doesn't run when the batch commits. The boundary keeps it until it is revealed,
	* and hands it to the batch that reveals it (see `Boundary#reveal`)
	* TODO I feel like there's probably a less roundabout way to achieve this
	* @param {Effect} effect
	* @returns {boolean} whether the effect was deferred
	*/
	function defer_if_pending(effect) {
		if ((effect.f & 32772) !== 4) return false;
		for (var boundary = effect.b; boundary !== null; boundary = boundary.parent) if (boundary.is_pending) {
			boundary.defer_effect(effect);
			return true;
		}
		return false;
	}
	/**
	* `earlier_writes` includes writes from the pre-effect phase. Eager block teardowns
	* revert the running effect's writes, but not these earlier writes.
	* @param {Array<Effect>} effects
	* @param {Map<Value, BatchValue> | null} [earlier_writes]
	* @returns {Map<Value, BatchValue> | null}
	*/
	function flush_queued_effects(effects, earlier_writes = null) {
		var length = effects.length;
		if (length === 0) return earlier_writes;
		var i = 0;
		while (i < length) {
			var effect = effects[i++];
			if ((effect.f & 24576) === 0 && !current_batch?.is_skipped(effect) && !defer_if_pending(effect) && is_dirty(effect)) {
				eager_block_effects = /* @__PURE__ */ new Set();
				var version = write_version;
				update_effect(effect);
				if (effect.edges === null && effect.first === null && effect.nodes === null && effect.teardown === null && effect.ac === null) unlink_effect(effect);
				if (eager_block_effects?.size > 0) {
					var previous_teardown_context = teardown_context;
					if (earlier_writes !== null) push_teardown_context(earlier_writes);
					var previous_eager_block_writes = eager_block_writes;
					eager_block_writes = new Map(earlier_writes);
					try {
						for (const e of eager_block_effects) {
							if ((e.f & 24576) !== 0 || current_batch?.is_skipped(e)) continue;
							/** @type {Effect[]} */
							const ordered_effects = [e];
							let ancestor = e.parent;
							while (ancestor !== null) {
								if (eager_block_effects.has(ancestor)) {
									eager_block_effects.delete(ancestor);
									ordered_effects.push(ancestor);
								}
								ancestor = ancestor.parent;
							}
							for (let j = ordered_effects.length - 1; j >= 0; j--) {
								const e = ordered_effects[j];
								if ((e.f & 24576) !== 0 || current_batch?.is_skipped(e)) continue;
								update_effect(e);
							}
						}
					} finally {
						eager_block_writes = previous_eager_block_writes;
						eager_block_effects?.clear();
						teardown_context = previous_teardown_context;
					}
				}
				if (write_version !== version && current_batch !== null && captured_writes !== null) for (const value of captured_writes) {
					var write = current_batch.current.get(value);
					if (write !== void 0 && write.wv > version) (earlier_writes ??= /* @__PURE__ */ new Map()).set(value, write);
				}
			}
			captured_writes?.clear();
		}
		eager_block_effects = null;
		return earlier_writes;
	}
	/**
	* The next batch after `batch` that wrote `source`, if any. Its write comes after one of `batch` in order, so
	* that one isn't the real-world value. Forks are skipped: their writes only exist in their own view of the world
	* @param {Batch} batch
	* @param {Value} source
	*/
	function later_writer(batch, source) {
		var later = batch.next;
		while (later !== null && (later.is_fork || !later.current.has(source))) later = later.next;
		return later;
	}
	/**
	* Make a write the real-world value of `source`. A write to a derived is an assignment, whose
	* value holds until one of the derived's dependencies is written after it (see `changed_since`)
	* @param {Value} source
	* @param {BatchValue} entry
	*/
	function apply(source, entry) {
		invalidate_derived_checks();
		source.v = entry.v;
		source.wv = entry.wv;
		source.f = entry.e ? source.f | ERROR_VALUE : source.f & ~ERROR_VALUE;
		if ((source.f & 2) !== 0) {
			source.f |= ASSIGNED;
			update_derived_status(source);
		}
	}
	/**
	* Whether we are currently evaluating a `$state.eager(...)` expression
	*/
	var is_eager = false;
	/**
	* Run `fn` with the real world (i.e. the latest values) as the active view, regardless of which batch is active
	* @template T
	* @param {() => T} fn
	*/
	function in_real_world(fn) {
		var previous_batch_values = batch_values;
		var previous_view_cache = view_cache;
		var previous_view_batch = view_batch;
		batch_values = view_cache = view_batch = null;
		try {
			return fn();
		} finally {
			batch_values = previous_batch_values;
			view_cache = previous_view_cache;
			view_batch = previous_view_batch;
		}
	}
	/**
	* Mark all the effects inside a skipped branch CLEAN, so that they can be correctly
	* rescheduled later (if the branch survives, its effects are re-validated, see `unskip_effect`)
	* @param {Effect} effect
	* @param {number} min_version skip branches whose traversal stamp is below this (`0` to reset unconditionally)
	*/
	function reset_branch(effect, min_version) {
		if (min_version !== 0 && (effect.f & 32) !== 0 && effect.wv < min_version) return;
		set_signal_status(effect, CLEAN);
		var e = effect.first;
		while (e !== null) {
			reset_branch(e, min_version);
			e = e.next;
		}
	}
	// node_modules/svelte/src/internal/client/reactivity/sources.js
	/** @import { Derived, Effect, Source, Value } from '#client' */
	/** @type {Set<Effect>} */
	var eager_effects = /* @__PURE__ */ new Set();
	var eager_effects_deferred = 0;
	/**
	* @template V
	* @param {V} v
	* @param {Error | null} [stack]
	* @returns {Source<V>}
	*/
	function source(v, stack) {
		return {
			f: 0,
			v,
			reactions: null,
			equals,
			rv: 0,
			wv: 0
		};
	}
	/**
	* @template V
	* @param {V} v
	* @param {Error | null} [stack]
	*/
	/*#__NO_SIDE_EFFECTS__*/
	function state(v, stack) {
		const s = source(v, stack);
		push_reaction_value(s);
		return s;
	}
	/**
	* @template V
	* @param {V} initial_value
	* @param {boolean} [immutable]
	* @returns {Source<V>}
	*/
	/*#__NO_SIDE_EFFECTS__*/
	function mutable_source(initial_value, immutable = false, trackable = true) {
		const s = source(initial_value);
		if (!immutable) s.equals = safe_equals;
		return s;
	}
	/**
	* Throws if `source` cannot be written to in the current reaction. Called by `set`, and by
	* objects like `SvelteMap` that must check before changing data of their own — those then
	* write the rest of their sources with `unchecked_set`, so that they either change
	* entirely or not at all
	* @param {Value} source
	*/
	function check_mutation(source) {
		if (active_reaction !== null && (!untracking || (active_reaction.f & 131072) !== 0) && is_runes() && (active_reaction.f & 4325394) !== 0 && (current_sources === null || !current_sources.has(source))) state_unsafe_mutation();
	}
	/**
	* @template V
	* @param {Value<V>} source
	* @param {V} value
	* @param {boolean} [should_proxy]
	* @returns {V}
	*/
	function set(source, value, should_proxy = false) {
		check_mutation(source);
		return unchecked_set(source, value, should_proxy);
	}
	/**
	* Like `set`, but without `check_mutation`. Only use this after checking a source that
	* belongs to the same object (such as its version)
	* TOOD 6.0 many calls to `unchecked_set` could be `internal_set`, once we
	* get rid of `legacy_updates`
	* @template V
	* @param {Value<V>} source
	* @param {V} value
	* @param {boolean} [should_proxy]
	* @returns {V}
	*/
	function unchecked_set(source, value, should_proxy = false) {
		return internal_set(source, should_proxy ? proxy(value) : value, legacy_updates);
	}
	/**
	* Equivalent to `set(source, value)` for a number/bigint (used by `update`, `update_pre` and `increment`).
	* It exists so those functions don't reference `set` → `unchecked_set` → `proxy`, which would
	* otherwise keep all of `proxy.js` in bundles that only increment/decrement state.
	* Skipping `tag_proxy` is fine: it is a no-op for primitives
	* @template {number | bigint} V
	* @param {Value<V>} source
	* @param {V} value
	* @returns {V}
	*/
	function set_number(source, value) {
		check_mutation(source);
		return internal_set(source, value, legacy_updates);
	}
	/**
	* @template V
	* @param {Value<V>} source
	* @param {V} value
	* @param {Effect[] | null} [updated_during_traversal]
	* @returns {V}
	*/
	function internal_set(source, value, updated_during_traversal = null) {
		var same = source.equals(value) && (source.f & 8388608) === 0;
		var entry = batch_values?.get(source);
		if (!same || entry !== void 0 && (entry.e || !source.equals.call(entry, value))) {
			var batch = Batch.ensure();
			if ((source.f & 67110914) === 2050) execute_derived(source);
			batch.capture(source, value, same, false, updated_during_traversal);
			if (is_runes() && active_effect !== null && (active_effect.f & 1024) !== 0 && (active_effect.f & 96) === 0) {
				if (untracked_writes === null) set_untracked_writes([source]);
				else untracked_writes.push(source);
			}
		} else if (is_destroying_effect) teardown_write(source);
		return value;
	}
	function flush_eager_effects() {
		in_real_world(run_eager_effects);
	}
	function run_eager_effects() {
		for (const effect of eager_effects) {
			if ((effect.f & 1024) !== 0) set_signal_status(effect, MAYBE_DIRTY);
			let dirty;
			try {
				dirty = is_dirty(effect);
			} catch {
				dirty = true;
			}
			if (dirty) update_effect(effect);
		}
		eager_effects.clear();
	}
	/**
	* Silently (without using `get`) increment a source
	* @param {Source<number>} source
	*/
	function increment(source) {
		set_number(source, source.v + 1);
	}
	/**
	* Like `increment`, but without `check_mutation` — see `unchecked_set`
	* @param {Source<number>} source
	*/
	function unchecked_increment(source) {
		unchecked_set(source, source.v + 1);
	}
	/**
	* The value of a source in the active batch (which inside a fork differs from `source.v`)
	* @template T
	* @param {Source<T>} source
	* @returns {T}
	*/
	function batch_value(source) {
		return (batch_values?.get(source) ?? source).v;
	}
	/**
	* What `get(source)` returns, without tracking it: a teardown sees the value from before the flush
	* @template T
	* @param {Source<T>} source
	* @returns {T}
	*/
	function observed_value(source) {
		return ((is_destroying_effect && !is_eager && source.wv <= teardown_version ? teardown_context?.reverted_values.get(source) : void 0) ?? batch_values?.get(source) ?? source).v;
	}
	/**
	* @template T
	* @param {T} value
	* @returns {T}
	*/
	function proxy(value) {
		if (typeof value !== "object" || value === null || STATE_SYMBOL in value || COMPONENT_SYMBOL in value) return value;
		const prototype = get_prototype_of(value);
		if (prototype !== object_prototype && prototype !== array_prototype) return value;
		/** @type {Map<any, Source<any>>} */
		var sources = /* @__PURE__ */ new Map();
		var is_proxied_array = is_array(value);
		var version = /* @__PURE__ */ state(0);
		var stack = null;
		var parent_version = update_version;
		/**
		* Executes the proxy in the context of the reaction it was originally created in, if any
		* @template T
		* @param {() => T} fn
		*/
		var with_parent = (fn) => {
			if (update_version === parent_version) return fn();
			var reaction = active_reaction;
			var version = update_version;
			set_active_reaction(null);
			set_update_version(parent_version);
			var result = fn();
			set_active_reaction(reaction);
			set_update_version(version);
			return result;
		};
		if (is_proxied_array) sources.set("length", /* @__PURE__ */ state(
			/** @type {any[]} */
			value.length,
			stack
		));
		/**
		* Preserve an untouched property's value before mutating it, even if it cannot be proxied.
		* @param {string | symbol} prop
		* @param {PropertyDescriptor | undefined} descriptor
		*/
		var initial_source = (prop, descriptor) => with_parent(() => {
			var value = descriptor?.writable ? descriptor.value : UNINITIALIZED;
			var s = /* @__PURE__ */ state(value, stack);
			try {
				s.v = proxy(value);
			} catch {}
			return s;
		});
		return new Proxy(value, {
			defineProperty(_, prop, descriptor) {
				if (!("value" in descriptor) || descriptor.configurable === false || descriptor.enumerable === false || descriptor.writable === false) state_descriptors_fixed();
				check_mutation(version);
				var s = sources.get(prop);
				if (s === void 0) with_parent(() => {
					var s = /* @__PURE__ */ state(descriptor.value, stack);
					sources.set(prop, s);
					return s;
				});
				else unchecked_set(s, descriptor.value, true);
				return true;
			},
			deleteProperty(target, prop) {
				check_mutation(version);
				var s = sources.get(prop);
				if (s === void 0 && prop in target) {
					s = initial_source(prop, get_descriptor(target, prop));
					sources.set(prop, s);
				}
				if (s !== void 0) {
					unchecked_set(s, UNINITIALIZED);
					unchecked_increment(version);
				}
				return true;
			},
			get(target, prop, receiver) {
				if (prop === STATE_SYMBOL) return value;
				var s = sources.get(prop);
				var exists = prop in target;
				if (s === void 0 && (!exists || get_descriptor(target, prop)?.writable)) {
					s = with_parent(() => {
						return /* @__PURE__ */ state(proxy(exists ? target[prop] : UNINITIALIZED), stack);
					});
					sources.set(prop, s);
				}
				if (s !== void 0) {
					var v = get(s);
					return v === UNINITIALIZED ? void 0 : v;
				}
				return Reflect.get(target, prop, receiver);
			},
			getOwnPropertyDescriptor(target, prop) {
				this.has?.(target, prop);
				var descriptor = Reflect.getOwnPropertyDescriptor(target, prop);
				var s = sources.get(prop);
				if (s !== void 0) {
					var value = get(s);
					if (value === UNINITIALIZED) return;
					if (descriptor && "value" in descriptor) descriptor.value = value;
					else return {
						enumerable: true,
						configurable: true,
						value,
						writable: true
					};
				}
				return descriptor;
			},
			has(target, prop) {
				if (prop === STATE_SYMBOL) return true;
				var s = sources.get(prop);
				var has = s === void 0 && Reflect.has(target, prop);
				if (s !== void 0 || (active_effect !== null || active_reaction !== null) && (!has || get_descriptor(target, prop)?.writable)) {
					if (s === void 0) {
						s = with_parent(() => {
							return /* @__PURE__ */ state(has ? proxy(target[prop]) : UNINITIALIZED, stack);
						});
						sources.set(prop, s);
					}
					return get(s) !== UNINITIALIZED;
				}
				return has;
			},
			set(target, prop, value, receiver) {
				check_mutation(version);
				var s = sources.get(prop);
				var has = prop in target;
				if (is_proxied_array && prop === "length") for (var i = value; i < batch_value(s); i += 1) {
					var other_s = sources.get(i + "");
					if (other_s === void 0 && i in target) {
						other_s = initial_source(i + "", get_descriptor(target, i));
						sources.set(i + "", other_s);
					}
					if (other_s !== void 0) unchecked_set(other_s, UNINITIALIZED);
				}
				var descriptor = get_descriptor(target, prop);
				if (s === void 0) {
					if (!has || descriptor?.writable) {
						s = initial_source(prop, descriptor);
						unchecked_set(s, proxy(value));
						sources.set(prop, s);
					}
				} else {
					has = batch_value(s) !== UNINITIALIZED;
					var p = with_parent(() => proxy(value));
					unchecked_set(s, p);
				}
				if (descriptor?.set) descriptor.set.call(receiver, value);
				if (!has) {
					if (is_proxied_array && typeof prop === "string") {
						var ls = sources.get("length");
						var n = Number(prop);
						if (Number.isInteger(n) && n >= batch_value(ls)) unchecked_set(ls, n + 1);
					}
					unchecked_increment(version);
				}
				return true;
			},
			ownKeys(target) {
				get(version);
				var own_keys = Reflect.ownKeys(target).filter((key) => {
					var source = sources.get(key);
					return source === void 0 || observed_value(source) !== UNINITIALIZED;
				});
				for (var [key, source] of sources) if (observed_value(source) !== UNINITIALIZED && !(key in target)) own_keys.push(key);
				return own_keys;
			},
			setPrototypeOf() {
				state_prototype_fixed();
			}
		});
	}
	// node_modules/svelte/src/internal/client/dom/operations.js
	/** @import { Effect, TemplateNode } from '#client' */
	/** @import { Renderer } from '../custom-renderer/types.js' */
	/** @type {Window} */
	var $window;
	/** @type {() => Node | null} */
	var first_child_getter = invalid_bundler_config;
	/** @type {() => Node | null} */
	var next_sibling_getter = invalid_bundler_config;
	/**
	* Initialize these lazily to avoid issues when using the runtime in a server context
	* where these globals are not available while avoiding a separate server entry point
	*/
	function init_operations() {
		if ($window !== void 0) return;
		$window = window;
		var element_prototype = Element.prototype;
		var node_prototype = Node.prototype;
		var text_prototype = Text.prototype;
		first_child_getter = get_descriptor(node_prototype, "firstChild").get;
		next_sibling_getter = get_descriptor(node_prototype, "nextSibling").get;
		if (is_extensible(element_prototype)) {
			/** @type {any} */ element_prototype[CLASS_CACHE] = void 0;
			/** @type {any} */ element_prototype[ATTRIBUTES_CACHE] = null;
			/** @type {any} */ element_prototype[STYLE_CACHE] = void 0;
			element_prototype.__e = void 0;
		}
		if (is_extensible(text_prototype))
 /** @type {any} */ text_prototype[TEXT_CACHE] = void 0;
	}
	/**
	* Creates a text node with the given content. To mark a position, use `create_anchor` instead,
	* and to create an empty text node while hydrating, use `create_hydration_text`
	* @param {string} value
	* @returns {Text}
	*/
	function create_text(value) {
		if (current_renderer) return current_renderer.createText(value);
		return document.createTextNode(value);
	}
	/**
	* Creates the text node of an `{expression}` that was empty during SSR, so there was no text
	* node to hydrate. Only use this while hydrating: elsewhere, an empty text node is an anchor,
	* which should be created with `create_anchor`
	* @returns {Text}
	*/
	function create_hydration_text() {
		if (current_renderer) return current_renderer.createText("");
		return document.createTextNode("");
	}
	/**
	* Creates a node that only marks a position. In the DOM this is an empty text node; with a
	* custom renderer it's an empty comment, so that renderers can treat every comment as
	* plumbing and every text node as content
	* @returns {Text}
	*/
	function create_anchor() {
		if (current_renderer) return current_renderer.createComment("");
		return document.createTextNode("");
	}
	/**
	* @template {Node} N
	* @param {N} node
	*/
	/*@__NO_SIDE_EFFECTS__*/
	function get_first_child(node) {
		if (current_renderer) return current_renderer.getFirstChild(node);
		return first_child_getter.call(node);
	}
	/**
	* @template {Node} N
	* @param {N} node
	*/
	/*@__NO_SIDE_EFFECTS__*/
	function get_next_sibling(node) {
		if (current_renderer) return current_renderer.getNextSibling(node);
		return next_sibling_getter.call(node);
	}
	/**
	* Don't mark this as side-effect-free, hydration needs to walk all nodes
	* @template {Node} N
	* @param {N} node
	* @param {boolean} is_text
	* @returns {TemplateNode | null}
	*/
	function child(node, is_text) {
		if (!hydrating) return /* @__PURE__ */ get_first_child(node);
		var child = /* @__PURE__ */ get_first_child(hydrate_node);
		if (child === null) child = append_child(hydrate_node, create_hydration_text());
		else if (is_text && node_type(child) !== 3) {
			var text = create_hydration_text();
			insert_before(child, text);
			set_hydrate_node(text);
			return text;
		}
		if (is_text) merge_text_nodes(child);
		set_hydrate_node(child);
		return child;
	}
	/**
	* Don't mark this as side-effect-free, hydration needs to walk all nodes
	* @param {TemplateNode} node
	* @param {boolean} [is_text]
	* @returns {TemplateNode | null}
	*/
	function first_child(node, is_text = false) {
		if (!hydrating) {
			var first = /* @__PURE__ */ get_first_child(node);
			if (is_comment(first) && get_node_value(first) === "") return /* @__PURE__ */ get_next_sibling(first);
			return first;
		}
		if (is_text) {
			if (node_type(hydrate_node) !== 3) {
				var text = create_hydration_text();
				if (hydrate_node) insert_before(hydrate_node, text);
				set_hydrate_node(text);
				return text;
			}
			merge_text_nodes(hydrate_node);
		}
		return hydrate_node;
	}
	/**
	* `child`, for the very common case of an element with exactly one child. Resetting the
	* hydration cursor is part of the same step, so the compiler doesn't have to emit a
	* separate `reset` call for every `<p>{text}</p>` in an app.
	* Don't mark this as side-effect-free, hydration needs to walk all nodes
	* @param {TemplateNode} node
	* @param {boolean} [is_text]
	* @returns {TemplateNode | null}
	*/
	function only_child(node, is_text = false) {
		if (!hydrating) return /* @__PURE__ */ get_first_child(node);
		var first = child(node, is_text);
		reset$1(node);
		return first;
	}
	/**
	* Don't mark this as side-effect-free, hydration needs to walk all nodes
	* @param {TemplateNode} node
	* @param {number} count
	* @param {boolean} is_text
	* @returns {TemplateNode | null}
	*/
	function sibling(node, count = 1, is_text = false) {
		let next_sibling = hydrating ? hydrate_node : node;
		var last_sibling;
		while (count--) {
			last_sibling = next_sibling;
			next_sibling = /* @__PURE__ */ get_next_sibling(next_sibling);
		}
		if (!hydrating) return next_sibling;
		if (is_text) {
			if (node_type(next_sibling) !== 3) {
				var text = create_hydration_text();
				if (next_sibling === null) {
					if (last_sibling) insert_after(last_sibling, text);
				} else insert_before(next_sibling, text);
				set_hydrate_node(text);
				return text;
			}
			merge_text_nodes(next_sibling);
		}
		set_hydrate_node(next_sibling);
		return next_sibling;
	}
	/**
	* @template {Node} N
	* @param {N} node
	* @returns {void}
	*/
	function clear_text_content(node) {
		if (current_renderer) {
			var child = current_renderer.getFirstChild(node);
			while (child !== null) {
				var next = current_renderer.getNextSibling(child);
				current_renderer.remove(child);
				child = next;
			}
			return;
		}
		node.textContent = "";
	}
	/**
	* Returns `true` if we're updating the current block, for example `condition` in
	* an `{#if condition}` block just changed. In this case, the branch should be
	* appended (or removed) at the same time as other updates within the
	* current `<svelte:boundary>`
	*/
	function should_defer_append() {
		if (eager_block_writes === null) return false;
		return (active_effect.f & REACTION_RAN) !== 0;
	}
	/**
	* Branching here is intentional and load-bearing for perf. `createElement(tag)`
	* hits a fast path in Blink that `createElementNS(NAMESPACE_HTML, tag)` doesn't,
	* and passing an explicit `undefined` as the trailing options arg measurably
	* slows both APIs. Funnelling every case through a single `createElementNS(ns,
	* tag, options)` call would be smaller but slower on the HTML path.
	*
	* @template {keyof HTMLElementTagNameMap | string} T
	* @param {T} tag
	* @param {string} [namespace]
	* @param {string} [is]
	* @returns {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element}
	*/
	function create_element(tag, namespace, is) {
		if (current_renderer) return current_renderer.createElement(tag);
		if (namespace == null || namespace === "http://www.w3.org/1999/xhtml") return is ? document.createElement(tag, { is }) : document.createElement(tag);
		return is ? document.createElementNS(namespace, tag, { is }) : document.createElementNS(namespace, tag);
	}
	function create_fragment() {
		if (current_renderer) return current_renderer.createFragment();
		return document.createDocumentFragment();
	}
	/**
	* @param {string} data
	* @returns
	*/
	function create_comment(data = "") {
		if (current_renderer) return current_renderer.createComment(data);
		return document.createComment(data);
	}
	/**
	* @param {Element} element
	* @param {string} key
	* @param {string} value
	* @returns
	*/
	function set_attribute$1(element, key, value = "") {
		if (current_renderer) {
			current_renderer.setAttribute(element, key, value);
			return;
		}
		if (key.startsWith("xlink:")) {
			element.setAttributeNS("http://www.w3.org/1999/xlink", key, value);
			return;
		}
		return element.setAttribute(key, value);
	}
	/**
	* Browsers split text nodes larger than 65536 bytes when parsing.
	* For hydration to succeed, we need to stitch them back together
	* @param {Text} text
	*/
	function merge_text_nodes(text) {
		if (current_renderer) return;
		if (text.nodeValue.length < 65536) return;
		let next = text.nextSibling;
		while (next !== null && node_type(next) === 3) {
			next.remove();
			/** @type {string} */ text.nodeValue += next.nodeValue;
			next = text.nextSibling;
		}
	}
	/**
	* @param {TemplateNode | null} node
	* @returns {node is Comment}
	*/
	function is_comment(node) {
		if (current_renderer) return !!node && node_type(node) === 8;
		return node instanceof Comment;
	}
	/**
	* @param {Node | null | undefined} node
	*/
	function node_type(node) {
		if (node == null) return void 0;
		if (current_renderer) return CUSTOM_RENDERER_NODE_TYPE_MAP[current_renderer.getNodeType(node)];
		return node.nodeType;
	}
	/**
	* @param {Node} node
	* @returns {string}
	*/
	function node_name(node) {
		if (current_renderer) return "";
		return node.nodeName;
	}
	/**
	* @param {Node} node
	* @returns {TemplateNode | null}
	*/
	function get_last_child(node) {
		if (current_renderer) return current_renderer.getLastChild(node);
		return node.lastChild;
	}
	/**
	* @param {Node} node
	* @returns {TemplateNode | null}
	*/
	function get_parent_node(node) {
		if (current_renderer) return current_renderer.getParent(node);
		return node.parentNode;
	}
	/**
	* @param {Node} parent
	* @param {Node} child
	* @returns {Node}
	*/
	function append_child(parent, child) {
		if (current_renderer) {
			current_renderer.insert(parent, child, null);
			return child;
		}
		return parent.appendChild(child);
	}
	/**
	* Insert `new_node` before `ref_node` (equivalent to `ref_node.before(new_node)`)
	* @param {ChildNode} ref_node
	* @param {Node} new_node
	*/
	function insert_before(ref_node, new_node) {
		if (current_renderer) {
			var parent = current_renderer.getParent(ref_node);
			current_renderer.insert(parent, new_node, ref_node);
			return;
		}
		ref_node.before(new_node);
	}
	/**
	* Insert `new_node` after `ref_node` (equivalent to `ref_node.after(new_node)`)
	* @param {ChildNode} ref_node
	* @param {Node} new_node
	*/
	function insert_after(ref_node, new_node) {
		if (current_renderer) {
			var parent = current_renderer.getParent(ref_node);
			var next = current_renderer.getNextSibling(ref_node);
			current_renderer.insert(parent, new_node, next);
			return;
		}
		ref_node.after(new_node);
	}
	/**
	* @param {ChildNode} node
	*/
	function remove_node(node) {
		if (current_renderer) {
			current_renderer.remove(node);
			return;
		}
		node.remove();
	}
	/**
	* @param {Node} parent
	* @param {ChildNode} child
	* @returns {ChildNode}
	*/
	function remove_child(parent, child) {
		if (current_renderer) {
			current_renderer.remove(child);
			return child;
		}
		return parent.removeChild(child);
	}
	/**
	* @param {Node} node
	* @param {string} value
	*/
	function set_node_value(node, value) {
		if (current_renderer) {
			current_renderer.setText(node, value);
			return;
		}
		node.nodeValue = value;
	}
	/**
	* @param {Node} node
	* @returns {string | null}
	*/
	function get_node_value(node) {
		if (current_renderer) return current_renderer.getText(node);
		return node.nodeValue;
	}
	/**
	* @param {Element} element
	* @param {string} name
	* @returns {string | null}
	*/
	function get_attribute(element, name) {
		if (current_renderer) return current_renderer.getAttribute(element, name);
		return element.getAttribute(name);
	}
	/**
	* @param {Element} element
	* @param {string} name
	*/
	function remove_attribute(element, name) {
		if (current_renderer) {
			current_renderer.removeAttribute(element, name);
			return;
		}
		element.removeAttribute(name);
	}
	/**
	* @param {Element} element
	* @param {string} value
	*/
	function set_inner_html(element, value) {
		if (current_renderer) custom_renderer_unsupported_operation("innerHTML");
		element.innerHTML = value;
	}
	/**
	* @param {Node} node
	* @param {boolean} deep
	* @returns {Node}
	*/
	function import_node(node, deep) {
		if (current_renderer) custom_renderer_unsupported_operation("importNode");
		return document.importNode(node, deep);
	}
	/**
	* @param {EventTarget} target
	* @param {string} type
	* @param {EventListenerOrEventListenerObject} handler
	* @param {boolean | AddEventListenerOptions} [options]
	*/
	function add_event_listener(target, type, handler, options) {
		if (current_renderer) {
			current_renderer.addEventListener(target, type, handler, options);
			return;
		}
		target.addEventListener(type, handler, options);
	}
	/**
	* @param {EventTarget} target
	* @param {string} type
	* @param {EventListenerOrEventListenerObject} handler
	* @param {boolean | EventListenerOptions} [options]
	*/
	function remove_event_listener(target, type, handler, options) {
		if (current_renderer) {
			current_renderer.removeEventListener(target, type, handler, options);
			return;
		}
		target.removeEventListener(type, handler, options);
	}
	/**
	* @param {HTMLElement} element
	* @param {string} property
	* @param {string} value
	* @param {string} [priority]
	*/
	function style_set_property(element, property, value, priority) {
		element.style.setProperty(property, value, priority);
	}
	/**
	* @param {HTMLElement} element
	* @param {string} property
	*/
	function style_remove_property(element, property) {
		element.style.removeProperty(property);
	}
	/**
	* @param {HTMLElement} element
	* @param {string} value
	*/
	function set_css_text(element, value) {
		if (current_renderer) {
			current_renderer.setAttribute(element, "style", value);
			return;
		}
		element.style.cssText = value;
	}
	/**
	* @param {Element} element
	* @param {string} name
	* @param {boolean} force
	*/
	function class_list_toggle(element, name, force) {
		element.classList.toggle(name, force);
	}
	// node_modules/svelte/src/internal/client/error-handling.js
	/** @import { Effect } from '#client' */
	/** @import { Boundary } from './dom/blocks/boundary.js' */
	/**
	* @param {unknown} error
	*/
	function handle_error(error) {
		var effect = active_effect;
		if (effect === null) return error;
		if ((effect.f & 32768) === 0 && (effect.f & 4) === 0) throw error;
		invoke_error_boundary(error, effect);
	}
	/**
	* @param {unknown} error
	* @param {Effect | null} effect
	*/
	function invoke_error_boundary(error, effect) {
		if (error === HYDRATION_ERROR) throw error;
		if (effect !== null && (effect.f & 16384) !== 0) return;
		while (effect !== null) {
			if ((effect.f & 128) !== 0 && (effect.f & 33570816) === 0) {
				if ((effect.f & 32768) === 0) throw error;
				try {
					/** @type {Boundary} */ effect.b.error(error);
					return;
				} catch (e) {
					error = e;
				}
			}
			effect = effect.parent;
		}
		throw error;
	}
	// node_modules/svelte/src/internal/client/reactivity/effects.js
	/** @import { ComponentContext, ComponentContextLegacy, Derived, Effect, TemplateNode, TransitionManager } from '#client' */
	/** @import { Blocker } from './async.js' */
	/**
	* @param {'$effect' | '$effect.pre' | '$inspect'} rune
	*/
	function validate_effect(rune) {
		if (active_effect === null) {
			if (active_reaction === null) effect_orphan(rune);
			effect_in_unowned_derived();
		}
		if (is_destroying_effect) effect_in_teardown(rune);
	}
	/**
	* @param {Effect} effect
	* @param {Effect} parent_effect
	*/
	function push_effect(effect, parent_effect) {
		var parent_last = parent_effect.last;
		if (parent_last === null) parent_effect.last = parent_effect.first = effect;
		else {
			parent_last.next = effect;
			effect.prev = parent_last;
			parent_effect.last = effect;
		}
	}
	/**
	* @param {number} type
	* @param {null | (() => void | (() => void))} fn
	* @returns {Effect}
	*/
	function create_effect(type, fn) {
		var parent = active_effect;
		if (parent !== null && (parent.f & 8192) !== 0) type |= INERT;
		/** @type {Effect} */
		var effect = {
			ctx: component_context,
			deps: null,
			dv: null,
			edges: null,
			nodes: null,
			f: type | DIRTY | 512,
			first: null,
			fn,
			last: null,
			next: null,
			parent,
			b: parent && parent.b,
			prev: null,
			teardown: null,
			wv: 0,
			ac: null,
			r: current_renderer
		};
		/** @type {Effect | null} */
		var e = effect;
		if ((type & 4) !== 0) {
			if (collected_effects !== null) collected_effects.push(effect);
			else Batch.ensure().schedule(effect, DIRTY);
		} else if (fn !== null) {
			try {
				update_effect(effect);
			} catch (e) {
				destroy_effect(effect);
				throw e;
			}
			if (e.edges === null && e.teardown === null && e.nodes === null && e.first === e.last && (e.f & 524288) === 0) {
				e = e.first;
				if ((type & 16) !== 0 && (type & 65536) !== 0 && e !== null) e.f |= EFFECT_TRANSPARENT;
			}
		}
		if (e !== null) {
			e.parent = parent;
			if (parent !== null) push_effect(e, parent);
			if (active_reaction !== null && (active_reaction.f & 2) !== 0 && (type & 64) === 0) {
				var derived = active_reaction;
				(derived.effects ??= []).push(e);
			}
		}
		return effect;
	}
	/**
	* Internal representation of `$effect.tracking()`
	* @returns {boolean}
	*/
	function effect_tracking() {
		return active_reaction !== null && !untracking;
	}
	/**
	* @param {() => void} fn
	*/
	function teardown(fn) {
		const effect = create_effect(8, null);
		set_signal_status(effect, CLEAN);
		effect.teardown = fn;
		return effect;
	}
	/**
	* Internal representation of `$effect(...)`
	* @param {() => void | (() => void)} fn
	*/
	function user_effect(fn) {
		validate_effect("$effect");
		var flags = active_effect.f;
		if (!active_reaction && (flags & 32) !== 0 && component_context !== null && !component_context.i) {
			var context = component_context;
			(context.e ??= []).push(fn);
		} else return create_user_effect(fn);
	}
	/**
	* @param {() => void | (() => void)} fn
	*/
	function create_user_effect(fn) {
		return create_effect(4, fn);
	}
	/**
	* Whether an eager effect (`$inspect`, `$state.eager`) was ever created. Until then no reaction
	* has the `EAGER_EFFECT` flag, so code that handles eager effects can be skipped. Since this is only
	* assigned in `eager_effect`, bundlers treat it as `false` when that isn't bundled, and remove
	* the eager-effect handling it guards from apps that use neither `$state.eager` nor `$inspect`.
	* It must be the first operand of those guards so that they can be folded away
	*/
	var eager_effects_used = false;
	/**
	* An effect root whose children can transition out
	* @param {() => void} fn
	* @returns {(options?: { outro?: boolean }) => Promise<void>}
	*/
	function component_root(fn) {
		Batch.ensure();
		const effect = create_effect(64 | EFFECT_PRESERVED, fn);
		return (options = {}) => {
			return new Promise((fulfil) => {
				if (options.outro) pause_effect(effect, () => {
					destroy_effect(effect);
					fulfil(void 0);
				});
				else {
					destroy_effect(effect);
					fulfil(void 0);
				}
			});
		};
	}
	/**
	* @param {() => void | (() => void)} fn
	* @returns {Effect}
	*/
	function effect(fn) {
		return create_effect(4, fn);
	}
	/**
	* @param {() => void | (() => void)} fn
	* @returns {Effect}
	*/
	function render_effect(fn, flags = 0) {
		return create_effect(8 | flags, fn);
	}
	/**
	* @param {(...expressions: any) => void | (() => void)} fn
	* @param {Array<() => any>} sync
	* @param {Array<() => Promise<any>>} async
	* @param {Blocker[]} blockers
	*/
	function template_effect(fn, sync = [], async = [], blockers = []) {
		flatten(blockers, sync, async, (values) => {
			create_effect(8, () => {
				fn(...values.map(get));
			});
		});
	}
	/**
	* @param {() => void | (() => void)} fn
	* @param {number} flags
	*/
	function block(fn, flags = 0) {
		return create_effect(16 | flags, fn);
	}
	/**
	* @param {(() => void)} fn
	*/
	function branch(fn) {
		return create_effect(32 | EFFECT_PRESERVED, fn);
	}
	/**
	* @param {Effect} effect
	*/
	function execute_effect_teardown(effect) {
		var teardown = effect.teardown;
		if (teardown !== null) {
			effect.teardown = null;
			const previously_destroying_effect = is_destroying_effect;
			const previous_teardown_version = teardown_version;
			const previous_teardown_context = teardown_context;
			const previous_reaction = active_reaction;
			set_is_destroying_effect(true);
			set_active_reaction(null);
			try {
				teardown.call(null);
			} catch (error) {
				invoke_error_boundary(error, effect.parent);
			} finally {
				set_is_destroying_effect(previously_destroying_effect, previous_teardown_version);
				set_teardown_context(previous_teardown_context);
				set_active_reaction(previous_reaction);
			}
		}
	}
	/**
	* @param {Effect} signal
	* @param {boolean} remove_dom
	* @returns {void}
	*/
	function destroy_effect_children(signal, remove_dom = false) {
		var effect = signal.first;
		signal.first = signal.last = null;
		while (effect !== null) {
			abort_all(effect);
			var next = effect.next;
			if ((effect.f & 64) !== 0) detach_root_effect(effect);
			else destroy_effect(effect, remove_dom);
			effect = next;
		}
	}
	/**
	* @param {Effect} signal
	* @returns {void}
	*/
	function destroy_block_effect_children(signal) {
		var effect = signal.first;
		while (effect !== null) {
			var next = effect.next;
			if ((effect.f & 64) !== 0) {
				unlink_effect(effect);
				detach_root_effect(effect);
			} else if ((effect.f & 32) === 0) destroy_effect(effect);
			effect = next;
		}
	}
	/**
	* Turns a child root effect into an independent root when the effect it was
	* created in is destroyed or re-run. If the root was already marked for the
	* active traversal pass, enqueue it so this pass still traverses it.
	* @param {Effect} effect
	*/
	function detach_root_effect(effect) {
		effect.parent = effect.prev = effect.next = null;
		enqueue_detached_root(effect);
	}
	/**
	* @param {Effect} effect
	* @param {boolean} [remove_dom]
	* @returns {void}
	*/
	function destroy_effect(effect, remove_dom = true) {
		var removed = false;
		try {
			if ((remove_dom || (effect.f & 262144) !== 0) && effect.nodes !== null && effect.nodes.end !== null) {
				remove_effect_dom(effect.nodes.start, effect.nodes.end);
				removed = true;
			}
			effect.f |= DESTROYING;
			destroy_effect_children(effect, remove_dom && !removed);
			remove_reactions(effect);
			var transitions = effect.nodes && effect.nodes.t;
			if (transitions !== null) for (const transition of transitions) transition.stop();
			execute_effect_teardown(effect);
		} finally {}
		effect.f ^= DESTROYING;
		effect.f |= DESTROYED;
		var parent = effect.parent;
		if (parent !== null && parent.first !== null) unlink_effect(effect);
		effect.next = effect.prev = effect.teardown = effect.ctx = effect.deps = effect.dv = effect.edges = effect.fn = effect.nodes = effect.ac = effect.b = effect.r = null;
	}
	/**
	*
	* @param {TemplateNode | null} node
	* @param {TemplateNode} end
	*/
	function remove_effect_dom(node, end) {
		while (node !== null) {
			/** @type {TemplateNode | null} */
			var next = node === end ? null : /* @__PURE__ */ get_next_sibling(node);
			remove_node(node);
			node = next;
		}
	}
	/**
	* Detach an effect from the effect tree, freeing up memory and
	* reducing the amount of work that happens on subsequent traversals
	* @param {Effect} effect
	*/
	function unlink_effect(effect) {
		var parent = effect.parent;
		var prev = effect.prev;
		var next = effect.next;
		if (prev !== null) prev.next = next;
		if (next !== null) next.prev = prev;
		if (parent !== null) {
			if (parent.first === effect) parent.first = next;
			if (parent.last === effect) parent.last = prev;
		}
	}
	/**
	* When a block effect is removed, we don't immediately destroy it or yank it
	* out of the DOM, because it might have transitions. Instead, we 'pause' it.
	* It stays around (in memory, and in the DOM) until outro transitions have
	* completed, and if the state change is reversed then we _resume_ it.
	* A paused effect does not update, and the DOM subtree becomes inert.
	* @param {Effect} effect
	* @param {() => void} [callback]
	* @param {boolean} [destroy]
	*/
	function pause_effect(effect, callback, destroy = true) {
		/** @type {TransitionManager[]} */
		var transitions = [];
		effect.f |= 256;
		pause_children(effect, transitions, true);
		var fn = () => {
			if (destroy) destroy_effect(effect);
			if (callback) callback();
		};
		var remaining = transitions.length;
		if (remaining > 0) {
			var context = teardown_context;
			var check = () => {
				if (!--remaining) {
					var previous_context = teardown_context;
					try {
						if (context) {
							context.derived_cache.clear();
							set_teardown_context(context);
						}
						fn();
					} finally {
						if (context) set_teardown_context(previous_context);
					}
				}
			};
			for (var transition of transitions) transition.out(check);
		} else fn();
	}
	/**
	* @param {Effect} effect
	* @param {TransitionManager[]} transitions
	* @param {boolean} local
	*/
	function pause_children(effect, transitions, local) {
		if ((effect.f & 8192) !== 0) return;
		effect.f ^= INERT;
		var t = effect.nodes && effect.nodes.t;
		if (t !== null) {
			for (const transition of t) if (transition.is_global || local) transitions.push(transition);
		}
		var child = effect.first;
		while (child !== null) {
			var sibling = child.next;
			if ((child.f & 64) === 0) {
				var transparent = (child.f & 65536) !== 0 || (child.f & 32) !== 0 && (effect.f & 16) !== 0;
				pause_children(child, transitions, transparent ? local : false);
			}
			child = sibling;
		}
	}
	/**
	* The opposite of `pause_effect`. We call this if (for example)
	* `x` becomes falsy then truthy: `{#if x}...{/if}`
	* @param {Effect} effect
	*/
	function resume_effect(effect) {
		effect.f &= -257;
		resume_children(effect, true);
	}
	/**
	* @param {Effect} effect
	* @param {boolean} local
	*/
	function resume_children(effect, local) {
		if ((effect.f & 256) !== 0) return;
		if ((effect.f & 8192) === 0) return;
		effect.f ^= INERT;
		if ((effect.f & 1024) === 0 || false) Batch.ensure().schedule(effect, MAYBE_DIRTY);
		var child = effect.first;
		while (child !== null) {
			var sibling = child.next;
			var transparent = (child.f & 65536) !== 0 || (child.f & 32) !== 0;
			resume_children(child, transparent ? local : false);
			child = sibling;
		}
		var t = effect.nodes && effect.nodes.t;
		if (t !== null) {
			for (const transition of t) if (transition.is_global || local) transition.in();
		}
	}
	/**
	* @param {Effect} effect
	* @param {DocumentFragment} fragment
	*/
	function move_effect(effect, fragment) {
		if (!effect.nodes) return;
		try {
			/** @type {TemplateNode | null} */
			var node = effect.nodes.start;
			var end = effect.nodes.end;
			while (node !== null) {
				/** @type {TemplateNode | null} */
				var next = node === end ? null : /* @__PURE__ */ get_next_sibling(node);
				append_child(fragment, node);
				node = next;
			}
		} finally {}
	}
	// node_modules/svelte/src/internal/client/legacy.js
	/**
	* @type {Set<Value> | null}
	* @deprecated
	*/
	var captured_signals = null;
	// node_modules/svelte/src/internal/client/dom/elements/misc.js
	/**
	* The child of a textarea actually corresponds to the defaultValue property, so we need
	* to remove it upon hydration to avoid a bug when someone resets the form value.
	* @param {HTMLTextAreaElement} dom
	* @returns {void}
	*/
	function remove_textarea_child(dom) {
		if (hydrating && /* @__PURE__ */ get_first_child(dom) !== null) clear_text_content(dom);
	}
	var listening_to_form_reset = false;
	function add_form_reset_listener() {
		if (!listening_to_form_reset) {
			listening_to_form_reset = true;
			add_event_listener(document, "reset", (evt) => {
				Promise.resolve().then(() => {
					if (!evt.defaultPrevented) for (const e of evt.target.elements)
 /** @type {any} */ e[FORM_RESET_HANDLER]?.();
				});
			}, { capture: true });
		}
	}
	// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
	/**
	* @template T
	* @param {() => T} fn
	*/
	function without_reactive_context(fn) {
		var previous_reaction = active_reaction;
		var previous_effect = active_effect;
		set_active_reaction(null);
		set_active_effect(null);
		try {
			return fn();
		} finally {
			set_active_reaction(previous_reaction);
			set_active_effect(previous_effect);
		}
	}
	/**
	* Listen to the given event, and then instantiate a global form reset listener if not already done,
	* to notify all bindings when the form is reset
	* @param {HTMLElement} element
	* @param {string} event
	* @param {(is_reset?: true) => void} handler
	* @param {(is_reset?: true) => void} [on_reset]
	*/
	function listen_to_event_and_reset_event(element, event, handler, on_reset = handler) {
		element.addEventListener(event, () => without_reactive_context(handler));
		const prev = element[FORM_RESET_HANDLER];
		if (prev)
 /** @type {any} */ element[FORM_RESET_HANDLER] = () => {
			prev();
			on_reset(true);
		};
		else
 /** @type {any} */ element[FORM_RESET_HANDLER] = () => on_reset(true);
		add_form_reset_listener();
	}
	// node_modules/svelte/src/internal/client/runtime.js
	/** @import { BatchRecord, BatchValue, Derived, DerivedRecord, Effect, Reaction, Source, Value } from '#client' */
	var is_destroying_effect = false;
	/** The write version when the running teardown started — later writes happened in it, and aren't reverted */
	var teardown_version = 0;
	/**
	* @param {boolean} value
	* @param {number} [version]
	*/
	function set_is_destroying_effect(value, version = write_version) {
		is_destroying_effect = value;
		teardown_version = version;
	}
	/**
	* The result of the latest run of a derived in a teardown, which only the teardown sees: `update_dependencies` sets
	* it — that's where the run's dependencies, which determine its version, are known — instead of storing the run, and
	* `teardown_view` takes it right after `execute_derived`
	* @type {BatchValue}
	*/
	var teardown_run = {
		v: void 0,
		wv: 0,
		e: false,
		assigned: false
	};
	/** @type {null | Reaction} */
	var active_reaction = null;
	var untracking = false;
	/** @param {null | Reaction} reaction */
	function set_active_reaction(reaction) {
		active_reaction = reaction;
	}
	/** @type {null | Effect} */
	var active_effect = null;
	/** @param {null | Effect} effect */
	function set_active_effect(effect) {
		active_effect = effect;
	}
	/**
	* When sources are created within a reaction, reading and writing
	* them within that reaction should not cause a re-run
	* @type {null | Set<Value>}
	*/
	var current_sources = null;
	/** @param {Value} value */
	function push_reaction_value(value) {
		if (active_reaction !== null && ((active_reaction.f & 2097152) !== 0 || (active_reaction.f & 2) !== 0)) (current_sources ??= /* @__PURE__ */ new Set()).add(value);
	}
	/**
	* The dependencies of the reaction that is currently being executed. In many cases,
	* the dependencies are unchanged between runs, and so this will be `null` unless
	* and until a new dependency is accessed — we track this via `skipped_deps`
	* @type {null | Value[]}
	*/
	var new_deps = null;
	var skipped_deps = 0;
	/**
	* The versions of the disconnected deriveds that the current reaction's run read while a view of the world was
	* active, as `get_view` returned them. The view's cache doesn't hold disconnected deriveds, so it can't tell
	* afterwards which version the run saw (see `seen_version`), but the run itself knows. `-1` if it read different
	* versions of the same derived
	* @type {Map<Derived, number> | null}
	*/
	var view_read_versions = null;
	/**
	* Tracks writes that the effect it's executed in doesn't listen to yet,
	* so that the dependency can be added to the effect later on if it then reads it
	* @type {null | Value[]}
	*/
	var untracked_writes = null;
	/** @param {null | Value[]} value */
	function set_untracked_writes(value) {
		untracked_writes = value;
	}
	/**
	* @type {number} Used by sources and deriveds for handling updates: every new value — whether it is
	* the real-world (i.e. latest) one, or only exists within a batch — gets a new version. Versions
	* identify values, they are only ever compared for equality (except for `$inspect.trace`).
	* Version starts from 1 so that unowned deriveds differentiate between a created effect and a run one for tracing
	**/
	var write_version = 1;
	/** @type {number} Used to version each read of a source of derived to avoid duplicating dependencies inside a reaction */
	var read_version = 0;
	var update_version = read_version;
	/** @param {number} value */
	function set_update_version(value) {
		update_version = value;
	}
	/** Number of dependency checks in an outermost derived read, or 0 outside one. */
	var checked_deps = 0;
	/**
	* Successfully checked disconnected deriveds, valid only within that read: `null` for a check in the real world,
	* else what `get_view` resolved in the active view (which doesn't change during a read) — which the view's cache
	* can't hold, since nothing would remove it when it becomes stale. With the version it had, since it can be the
	* derived itself (its global state applies), whose run a real-world evaluation can replace
	* @type {Map<Derived, { entry: Derived | DerivedRecord | BatchValue, wv: number } | null> | null}
	*/
	var derived_checks = null;
	/** Explicit writes can invalidate checks even before the memo is allocated. */
	var derived_checks_version = 0;
	function invalidate_derived_checks() {
		if (checked_deps !== 0) {
			derived_checks?.clear();
			derived_checks_version++;
		}
	}
	/** End an outermost derived read (see `get`) */
	function end_derived_checks() {
		checked_deps = 0;
		derived_checks = null;
	}
	/**
	* What `get_view` resolved for a disconnected derived earlier in the current outermost derived read, if anything
	* @param {Derived} derived
	* @returns {Derived | DerivedRecord | BatchValue | undefined}
	*/
	function get_view_check(derived) {
		if (derived_checks === null) return;
		var check = derived_checks.get(derived);
		if (check && check.entry.wv === check.wv) return check.entry;
	}
	/**
	* Remember what `get_view` resolved for a disconnected derived, unless an explicit write happened since it
	* started (`version` is the `derived_checks_version` from then), which may have invalidated what it read
	* @param {Derived} derived
	* @param {Derived | DerivedRecord | BatchValue} entry
	* @param {number} version
	*/
	function set_view_check(derived, entry, version) {
		if (derived_checks !== null && version === derived_checks_version) derived_checks.set(derived, {
			entry,
			wv: entry.wv
		});
	}
	/** @param {boolean} [is_derived] A computed result, rather than an explicit write (including a derived assignment). */
	function increment_write_version(is_derived = false) {
		if (!is_derived) invalidate_derived_checks();
		return ++write_version;
	}
	/**
	* The version `signal` has in the active view of the world, bringing deriveds up to date
	* @param {Value} signal
	*/
	function version_of(signal) {
		if (batch_values === null) {
			update_derived(signal);
			return signal.wv;
		}
		if ((signal.f & 2) !== 0) return get_view(signal).wv;
		return (batch_values.get(signal) ?? signal).wv;
	}
	/**
	* Whether the values with the given versions are (still) what `deps` hold in the active view of the world.
	* Dependencies are checked in order and deriveds are brought up to date along the way, so that we
	* don't evaluate a derived that the reaction would no longer read (e.g. `a ? b : c` where `a` changed)
	* @param {Value[] | null} deps
	* @param {number[]} dv
	*/
	function is_current(deps, dv) {
		if (deps !== null) {
			if (checked_deps !== 0 && batch_values !== null) {
				checked_deps += dv.length;
				if (checked_deps > 1e5) derived_checks ??= /* @__PURE__ */ new Map();
			}
			for (var i = 0; i < dv.length; i++) if (version_of(deps[i]) !== dv[i]) return false;
		}
		return true;
	}
	/**
	* Whether none of `deps` has been written since the version `wv` in the active view of the world, which is
	* how a value assigned to a derived (whose version is `wv`) holds: until one of the values read by the run
	* that applies in the view (see `get_view`) is written after it. Comparing versions with those the
	* dependencies had at the time of the assignment, like `is_current` does, wouldn't work: a view might undo
	* a write the assignment saw, and a committed fork might apply one it didn't see — but both writes happened
	* before the assignment, so they don't make it outdated.
	*
	* This (and its counterpart in `teardown_view`) is where versions are compared by order across views. That only works for versions of writes
	* (including assignments), which are allocated when the write happens. A derived's version is allocated when it is
	* evaluated, which can be after the assignment even if everything it read was written before it (e.g. because it is
	* evaluated lazily, or again in another view). So a derived only counts as changed if, in addition, one of the
	* values its run in the view read was written after the assignment
	* @param {Value[] | null} deps
	* @param {number} wv
	* @param {Set<Derived | DerivedRecord | BatchValue> | null} [unchanged] runs that this walk found unchanged,
	* to avoid walking a derived that is reachable by more than one path (e.g. a diamond) once per path. Only valid
	* within one top-level call: `wv` and the view are fixed, and the walk itself doesn't write anything
	*/
	function changed_since(deps, wv, unchanged = null) {
		if (deps !== null) for (var i = 0; i < deps.length; i++) {
			var dep = deps[i];
			if ((dep.f & 2) === 0) {
				if (version_of(dep) > wv) return true;
				continue;
			}
			/** @type {Derived | DerivedRecord | BatchValue} */
			var run = dep;
			if (batch_values === null) update_derived(dep);
			else run = get_view(dep);
			if (run.wv > wv) {
				if (run === dep ? (dep.f & 67108864) !== 0 : !("dv" in run)) return true;
				if (unchanged === null) unchanged = /* @__PURE__ */ new Set();
				else if (unchanged.has(run)) continue;
				if (changed_since(
					/** @type {DerivedRecord} */
					run.deps,
					wv,
					unchanged
				)) return true;
				unchanged.add(run);
			}
		}
		return false;
	}
	/**
	* For block/async effects returns the record of the {@link view_batch} (if any), else reaction itself.
	* @param {Reaction} reaction
	* @returns {Reaction | BatchRecord}
	*/
	function run_of(reaction) {
		return (reaction.f & 4194320) !== 0 && view_batch?.get_record(reaction) || reaction;
	}
	/**
	* Determines whether a derived or effect is dirty.
	* If it is MAYBE_DIRTY (or an assigned derived) and isn't, will set the status to CLEAN.
	* Deriveds are only checked like this in the real world — within the view of a batch,
	* see {@link get_view}. Effects are checked against the run that applies (see `run_of`).
	* @param {Reaction} reaction
	* @returns {boolean}
	*/
	function is_dirty(reaction) {
		var flags = reaction.f;
		if ((flags & 6144) === 0) return false;
		if ((flags & 67108864) !== 0) {
			if (changed_since(reaction.deps, reaction.wv)) return true;
		} else if ((flags & 2048) !== 0) return true;
		else {
			var run = run_of(reaction);
			var deps = run.deps;
			var dv = run.dv;
			if (dv === null) return true;
			if (batch_values === null) {
				var checking = checked_deps !== 0;
				var checks_version = derived_checks_version;
				if (checking) {
					checked_deps += dv.length;
					if (checked_deps > 1e5) {
						derived_checks ??= /* @__PURE__ */ new Map();
						if ((flags & 512) === 0 && derived_checks.get(reaction) === null) return false;
					}
				}
				for (var i = 0, length = dv.length; i < length; i++) {
					var dependency = deps[i];
					update_derived(dependency);
					if (dependency.wv !== dv[i]) return true;
				}
				if (checking && (flags & 514) === 2 && checks_version === derived_checks_version) derived_checks?.set(reaction, null);
			} else if (!is_current(deps, dv)) return true;
		}
		if ((flags & 512) !== 0) set_signal_status(reaction, CLEAN);
		return false;
	}
	/**
	* @param {Value} value
	* @param {Effect} effect
	* @param {Set<Reaction>} [seen]
	*/
	function schedule_possible_effect_self_invalidation(value, effect, seen) {
		var reactions = value.reactions;
		if (reactions === null) return;
		if (current_sources !== null && current_sources.has(value)) return;
		var status = seen === void 0 ? DIRTY : MAYBE_DIRTY;
		for (var i = 0; i < reactions.length; i++) {
			var reaction = reactions[i];
			if ((reaction.f & 2) !== 0) {
				var derived = reaction;
				seen ??= /* @__PURE__ */ new Set();
				if (seen.has(derived)) continue;
				seen.add(derived);
				schedule_possible_effect_self_invalidation(derived, effect, seen);
			} else if (effect === reaction) Batch.ensure().schedule(effect, status);
		}
	}
	/**
	* The controller of the signal of the run in progress, if it asked for one (see `get_abort_signal`). Once the run is
	* done, it's stored with the run: on the reaction for its global run, or on the record a batch holds of it
	* @type {AbortController | null}
	*/
	var abort_controller = null;
	/**
	* Whether `getAbortSignal()` was ever called. Until then `abort_controller` is `null`, no reaction has the
	* `HAS_ABORT_CONTROLLER` flag, and every `ac` (of reactions and of batch records) is `null`/`undefined`, so
	* code that handles abort signals can be skipped. Since this is only assigned in `get_abort_signal`, bundlers
	* treat it as `false` when that isn't bundled, and remove the abort-signal handling it guards from apps that
	* don't use `getAbortSignal()`. It must be the first operand of those guards so that they can be folded away
	*/
	var abort_signals_used = false;
	/** @param {AbortController | null | undefined} controller */
	function abort_signal(controller) {
		if (abort_signals_used && controller) without_reactive_context(() => controller.abort(STALE_REACTION));
	}
	/**
	* Abort the signal of a record of `reaction` that a batch replaces or drops — unless another batch holds the
	* record, too (see `keep_global_run`), in which case it aborts once the last one lets go of it
	* @param {Reaction} reaction
	* @param {BatchRecord | undefined} record
	* @param {boolean} [rerun] whether `reaction` is about to run again (see `abort_replaced`). The active batch
	* and the batches that the new run supersedes still hold the record then, but don't count
	*/
	function abort_record(reaction, record, rerun = false) {
		if (!abort_signals_used || !record?.ac) return;
		for (var b = first_batch; b !== null; b = b.next) if (b.records?.get(reaction) === record && !(rerun && (b === view_batch || supersedes(current_batch, b)))) return;
		abort_signal(record.ac);
		record.ac = null;
	}
	/**
	* Before `reaction` runs again, abort the signals of the runs it replaces: its run in the active batch (which the
	* new run replaces either way, see `update_record`), its global run if the new run is going to replace that one,
	* and the runs of earlier batches that a run in a real batch supersedes (see `supersedes`). (Forks stay
	* independent until they're committed or discarded.) Whether a derived's run in a view replaces the global run
	* is only known once it's done (see `set_global_signal`) — unless the global run is outdated in the real world
	* anyway
	* @param {Reaction} reaction
	* @param {number} flags
	*/
	function abort_replaced(reaction, flags) {
		var batch = current_batch;
		var is_derived = (flags & 2) !== 0;
		if (is_derived && is_destroying_effect && !is_eager) return;
		var real = batch === null || !batch.is_fork;
		abort_record(reaction, view_batch?.records?.get(reaction), true);
		if (is_derived ? batch_values === null || real && is_outdated(reaction) : real) abort_signal(reaction.ac);
		for (var b = first_batch; b !== null; b = b.next) if (supersedes(batch, b)) abort_record(reaction, b.records?.get(reaction), true);
	}
	/**
	* The run that just ended is the global state of `reaction`: its signal replaces the global run's, which aborts —
	* unless other batches took that run over, along with its signal (see `keep_global_run`)
	* @param {Reaction} reaction
	*/
	function set_global_signal(reaction) {
		abort_signal(reaction.ac);
		reaction.ac = abort_controller;
	}
	/**
	* Whether a run is invalid or a dependency's real-world version has changed.
	* This does not evaluate derived dependencies, which may themselves be outdated.
	* @param {Reaction | BatchRecord} run
	*/
	function is_outdated({ deps, dv }) {
		return dv === null || dv.some((version, i) => deps[i].wv !== version);
	}
	/**
	* Whether a run in `batch` supersedes the runs of batch `other`, so that their signals abort (see `abort_replaced`):
	* a run in a real batch supersedes those of earlier batches whose writes it saw — because it ran in the real world,
	* or in a view that folds them, or undoes none of their writes (e.g. because they committed, see `Batch#activate`).
	* The runs of other earlier batches read their writes, which this run didn't see, so they still apply in their
	* views. Forks stay independent until they're committed or discarded
	* @param {Batch | null} batch
	* @param {Batch} other
	*/
	function supersedes(batch, other) {
		return batch !== null && !batch.is_fork && !other.is_fork && other.id < batch.id && (batch_values === null || other.previous.size === 0 || batch.folded.includes(other));
	}
	/**
	* Abort all signals of `reaction` (see `getAbortSignal`), e.g. because it's destroyed.
	* Returns whether a run had requested a signal, even if it was already aborted
	* @param {Reaction} reaction
	*/
	function abort_all(reaction) {
		if (!abort_signals_used || (reaction.f & 0x8000000) === 0) return false;
		reaction.f ^= HAS_ABORT_CONTROLLER;
		abort_signal(reaction.ac);
		reaction.ac = null;
		for (var b = first_batch; b !== null; b = b.next) {
			var record = b.records?.get(reaction);
			if (record?.ac) {
				abort_signal(record.ac);
				record.ac = null;
			}
		}
		return true;
	}
	/**
	* Whether or not we should unconditionally record a reaction run within a batch, as opposed
	* to updating the signal directly. True for async effects, and previously-initialized
	* block effects (as long as they run during traversal, rather than on commit)
	* @param {number} flags
	*/
	function is_recorded_effect(flags) {
		if ((flags & 4194304) === 0 && (flags & 32784) !== 32784) return false;
		return view_batch !== null && view_batch === current_batch;
	}
	/** @param {Reaction} reaction */
	function update_reaction(reaction) {
		const batch = current_batch;
		var previous_deps = new_deps;
		var previous_skipped_deps = skipped_deps;
		var previous_view_read_versions = view_read_versions;
		var previous_untracked_writes = untracked_writes;
		var previous_reaction = active_reaction;
		var previous_sources = current_sources;
		var previous_component_context = component_context;
		var previous_untracking = untracking;
		var previous_update_version = update_version;
		var flags = reaction.f;
		new_deps = null;
		skipped_deps = 0;
		view_read_versions = null;
		untracked_writes = null;
		active_reaction = (flags & 96) === 0 ? reaction : null;
		current_sources = null;
		set_component_context(reaction.ctx);
		untracking = false;
		update_version = ++read_version;
		var previous_abort_controller = abort_controller;
		abort_controller = null;
		if (abort_signals_used && (flags & 0x8000000) !== 0) abort_replaced(reaction, flags);
		try {
			reaction.f |= REACTION_IS_UPDATING;
			var result = (0, reaction.fn)();
			reaction.f |= REACTION_RAN;
			update_dependencies(reaction, flags, result, false);
			if (is_runes() && untracked_writes !== null && !untracking && (new_deps !== null || skipped_deps > 0) && (reaction.f & 6146) === 0) for (var i = 0; i < untracked_writes.length; i++) schedule_possible_effect_self_invalidation(untracked_writes[i], reaction);
			if (previous_reaction !== null && previous_reaction !== reaction) {
				read_version++;
				if (previous_reaction.deps !== null) for (let i = 0; i < previous_skipped_deps; i += 1) previous_reaction.deps[i].rv = read_version;
				if (previous_deps !== null) for (const dep of previous_deps) dep.rv = read_version;
				if (untracked_writes !== null) {
					if (previous_untracked_writes === null) previous_untracked_writes = untracked_writes;
					else previous_untracked_writes.push(...untracked_writes);
				}
			}
			return result;
		} catch (error) {
			var value = error;
			try {
				value = handle_error(error);
			} finally {
				update_dependencies(reaction, flags, value, value === error);
			}
			return value;
		} finally {
			var signal = abort_controller?.signal;
			if (abort_signals_used && batch !== null && signal !== void 0) signal.addEventListener("abort", () => {
				if (current_batch !== null) {
					const target = merge_target(batch);
					if (target !== current_batch && target.linked && !target.is_fork) current_batch.merge_requests.add(target);
				}
			});
			reaction.f ^= REACTION_IS_UPDATING;
			new_deps = previous_deps;
			skipped_deps = previous_skipped_deps;
			view_read_versions = previous_view_read_versions;
			untracked_writes = previous_untracked_writes;
			active_reaction = previous_reaction;
			current_sources = previous_sources;
			set_component_context(previous_component_context);
			untracking = previous_untracking;
			update_version = previous_update_version;
			abort_controller = previous_abort_controller;
		}
	}
	/**
	* Store the result of the current run of `reaction` where it belongs — the versions of the
	* values it read and, for a derived, its value — and update the edges of the graph.
	*
	* A run belongs to the real world — and becomes the reaction's global state — unless
	* - it is a derived that read values which aren't the latest ones (it is then stored in the batch
	*   whose view of the world it ran in, see {@link get_view})
	* - it is an effect run that belongs to a batch (see {@link update_record})
	* - it is a derived evaluated in a teardown, in which case only the teardown sees it (see `teardown_view`)
	*
	* The edges of the graph (`reaction.edges` and the `reactions` of its dependencies) are a
	* superset of the dependencies of every live record, so that changes to any of them reach
	* the reaction. Global runs prune edges that neither the new run nor any batch record needs.
	* @param {Reaction} reaction
	* @param {number} flags the flags of the reaction before the run
	* @param {any} value the value of the run (only relevant for deriveds)
	* @param {boolean} error whether the value is an error
	*/
	function update_dependencies(reaction, flags, value, error) {
		var deps = reaction.deps;
		var length = skipped_deps + (new_deps === null ? 0 : new_deps.length);
		var dv = reaction.dv;
		if ((reaction.f & 16384) !== 0) {
			abort_signal(abort_controller);
			return;
		}
		if (abort_signals_used && abort_controller !== null && (reaction.f & 0x8000000) === 0) {
			abort_signal(abort_controller);
			abort_controller = null;
		}
		if ((flags & 2) !== 0 && is_destroying_effect && !is_eager) {
			var wv = 0;
			for (var j = 0; j < length; j++) {
				var dep = j < skipped_deps ? deps[j] : /** @type {Value[]} */ new_deps[j - skipped_deps];
				wv = Math.max(wv, teardown_version_of(dep));
			}
			teardown_run = {
				v: value,
				wv,
				e: error,
				assigned: (flags & ASSIGNED) !== 0
			};
			return;
		}
		if ((flags & 2) !== 0 && batch_values === null && first_batch !== null && first_batch.next !== null) keep_global_run(reaction, flags);
		if (new_deps === null && batch_values === null && dv !== null && length === deps?.length && reaction.edges === deps && (flags & 4194320) === 0) {
			for (var i = 0; i < length; i++) dv[i] = deps[i].wv;
			if (dv.length !== length) dv.length = length;
			if ((flags & 2) !== 0) set_derived_value(reaction, value, error);
			if (abort_signals_used && (reaction.ac || abort_controller)) set_global_signal(reaction);
			return;
		}
		update_record(reaction, flags, length, value, error);
	}
	/**
	* Make `value` the (real-world) value of `derived` — it keeps its version if it is the same value
	* @param {Derived} derived
	* @param {any} value
	* @param {boolean} error
	*/
	function set_derived_value(derived, value, error) {
		var flags = derived.f & ~ASSIGNED;
		if (error || (flags & 8388608) !== 0 || !derived.equals(value)) {
			derived.v = value;
			derived.wv = increment_write_version(true);
			flags = error ? flags | ERROR_VALUE : flags & ~ERROR_VALUE;
		}
		derived.f = flags;
		update_derived_status(derived);
	}
	/**
	* The general case of `update_dependencies`, which
	* 1. decides where the run belongs: to the batch whose view of the world is active (as a record, see
	*    `Batch#records`), or to the real world (as the reaction's global state)
	* 2. records the versions of the values the run read (`dv`)
	* 3. updates the edges of the graph
	* 4. stores the run where it belongs
	* @param {Reaction} reaction
	* @param {number} flags the flags of the reaction before the run
	* @param {number} length the number of values the run read
	* @param {any} value the value of the run (only relevant for deriveds)
	* @param {boolean} error whether the value is an error
	*/
	function update_record(reaction, flags, length, value, error) {
		var should_record = is_recorded_effect(flags);
		if (batch_values !== null && (flags & 2) !== 0) {
			var written = batch_values.get(reaction);
			if (written !== void 0 && written.wv !== reaction.wv) should_record = true;
		}
		var deps = reaction.deps;
		var read = deps;
		if (new_deps !== null || skipped_deps !== deps?.length) read = skipped_deps === 0 ? new_deps : /** @type {Value[]} */ deps.slice(0, skipped_deps).concat(new_deps ?? []);
		var dv = !should_record && batch_values === null && reaction.dv !== null ? reaction.dv : [];
		for (var i = 0; i < length; i++) {
			var dep = read[i];
			dv[i] = seen_version(dep);
			if (batch_values !== null && (flags & 2) !== 0 && (dv[i] !== dep.wv || (dep.f & 1026) === 2)) should_record = true;
		}
		if (dv.length !== length) dv.length = length;
		if (!should_record && batch_values !== null && (flags & 2) !== 0) keep_global_run(reaction, flags);
		var keep = should_record || has_batch_record(reaction);
		var tracking = effect_tracking() && (reaction.f & 512) !== 0;
		var edges = reaction.edges;
		if (should_record && edges !== null) {
			if (new_deps !== null) {
				reaction.edges = edges = edges.slice();
				for (dep of new_deps) if (!includes.call(edges, dep)) {
					edges.push(dep);
					if (tracking) (dep.reactions ??= []).push(reaction);
				}
			}
		} else if (!keep && edges === deps) {
			if (edges !== null) for (i = skipped_deps; i < edges.length; i++) remove_reaction(reaction, edges[i]);
			if (tracking && new_deps !== null) for (dep of new_deps) (dep.reactions ??= []).push(reaction);
			reaction.edges = read;
		} else {
			var added = new Set(read);
			if (keep) for (var b = first_batch; b !== null; b = b.next) for (dep of b.records?.get(reaction)?.deps ?? []) added.add(dep);
			var next = keep ? Array.from(added) : read;
			for (dep of edges ?? []) if (!added.delete(dep)) remove_reaction(reaction, dep);
			if (tracking) for (dep of added) (dep.reactions ??= []).push(reaction);
			reaction.edges = next;
		}
		if (should_record) {
			var batch = view_batch;
			(batch.records ??= /* @__PURE__ */ new Map()).set(reaction, (flags & 2) !== 0 ? {
				deps: read,
				dv,
				v: value,
				e: error,
				wv: derived_version(reaction, batch, value, error),
				ac: abort_controller
			} : {
				deps: read,
				dv,
				ac: abort_controller
			});
		} else {
			reaction.deps = read;
			reaction.dv = dv;
			if (abort_signals_used && (reaction.ac || abort_controller)) set_global_signal(reaction);
			if ((flags & 2) !== 0) {
				set_derived_value(reaction, value, error);
				view_batch?.records?.delete(reaction);
			}
		}
	}
	/**
	* A run of `derived` that becomes its global state replaces the current one, which other batches may still see:
	* their views differ from the real world, and can undo the writes that made it outdated. It is kept as a record in
	* each of them that doesn't have one, so that they don't evaluate the derived again — which would give an equal value
	* a new version, and re-run what saw the current one (restarting async work, for example). That's also the case if
	* the new value is equal, and so keeps its version: the derived itself would still run again, with whatever side
	* effects it has (like asking for a new abort signal). (Like any record, it is only used where it `is_current`)
	*
	* If the derived uses an abort signal, the kept run's may have been aborted when the derived ran again. Only the batches
	* that the new run supersedes (see `supersedes`) keep it regardless — it stays aborted for them until something it read
	* changes in their view. The others (forks, later batches) evaluate the derived again.
	*
	* A fork's run supersedes nothing, though, so the run it replaces isn't aborted: a batch may still be waiting for it.
	* Every other batch keeps it then, and the record takes over its signal, which aborts once no batch holds the record
	* anymore (see `abort_record`)
	* @param {Derived} derived
	* @param {number} flags the flags of the derived before the run
	*/
	function keep_global_run(derived, flags) {
		var dv = derived.dv;
		if (dv === null || dv.length === 0 || (flags & 67108864) !== 0) return;
		/** @type {DerivedRecord | undefined} */
		var record;
		var ac = abort_signals_used ? derived.ac : null;
		var live = ac !== null && current_batch !== null && current_batch.is_fork && !ac.signal.aborted;
		for (var batch = first_batch; batch !== null; batch = batch.next) if (batch !== view_batch && !batch.records?.has(derived)) {
			if (ac === null || live || supersedes(current_batch, batch)) {
				record ??= {
					deps: derived.deps,
					dv: dv.slice(),
					v: derived.v,
					wv: derived.wv,
					e: (flags & ERROR_VALUE) !== 0
				};
				(batch.records ??= /* @__PURE__ */ new Map()).set(derived, record);
			}
		}
		if (live && record !== void 0) {
			record.ac = ac;
			derived.ac = null;
		}
	}
	/**
	* The version of `signal` that the current run saw. Recording it never evaluates anything. A derived that
	* isn't in the view's cache anymore was invalidated by a write during the run — the run then doesn't count
	* as having seen its current version, just like in the real world, where a derived that changes during the
	* run gets a new version only once it is evaluated again. A derived that was disconnected when the run read
	* it can't be cached: the run remembers the version it read instead (see `view_read_versions`)
	* @param {Value} signal
	*/
	function seen_version(signal) {
		if (batch_values === null) return signal.wv;
		if ((signal.f & 2) !== 0) {
			var cached = view_cache.get(signal);
			if (cached !== void 0) return cached.wv;
			return view_read_versions?.get(signal) ?? -1;
		}
		return (batch_values.get(signal) ?? signal).wv;
	}
	/**
	* Reuse the version of an equal value in the batch's previous run, then the global value,
	* or allocate a new one. Errors always get a new version
	* @param {Derived} derived
	* @param {Batch} batch
	* @param {any} value
	* @param {boolean} error
	*/
	function derived_version(derived, batch, value, error) {
		if (!error) {
			var previous = batch.get_record(derived);
			if (previous !== void 0 && !previous.e && derived.equals.call(previous, value)) return previous.wv;
			if ((derived.f & 8388608) === 0 && derived.equals(value)) return derived.wv;
		}
		return increment_write_version(true);
	}
	/**
	* Make the record a batch holds of `reaction` its global state, e.g. because the batch
	* committed, which makes its results the real-world ones (for a derived, that includes its value)
	* @param {Reaction} reaction
	* @param {BatchRecord} record
	*/
	function promote_record(reaction, record) {
		reaction.deps = record.deps;
		reaction.dv = (reaction.f & 2) !== 0 ? record.dv.slice() : record.dv;
		if ((reaction.f & 2) !== 0) {
			var derived = reaction;
			derived.v = record.v;
			derived.wv = record.wv;
			derived.f = (record.e ? derived.f | ERROR_VALUE : derived.f & ~ERROR_VALUE) & ~ASSIGNED;
			update_derived_status(derived);
		}
		if (abort_signals_used) abort_signal(reaction.ac);
		reaction.ac = record.ac ?? null;
		record.ac = null;
	}
	/** @param {Reaction} reaction */
	function has_batch_record(reaction) {
		for (var batch = first_batch; batch !== null; batch = batch.next) if (batch.records?.has(reaction)) return true;
		return false;
	}
	/**
	* Remove the edges of an effect that only runs no batch holds anymore needed (because the batch committed and
	* its record was promoted, or because it was dropped), once no batch holds a record of it, so that its edges are
	* what its global run read again. `update_record` only prunes edges in global runs,
	* which block and async effects hardly ever have: they run in batches.
	* (Not for deriveds: their edges also notify the reactions that read the value of a record that was dropped. They
	* are pruned by their next global run)
	* @param {Reaction} effect
	*/
	function prune_edges(effect) {
		var edges = effect.edges;
		var deps = effect.deps;
		if (edges === deps || has_batch_record(effect)) return;
		for (var dep of edges) if (deps === null || !includes.call(deps, dep)) remove_reaction(effect, dep);
		effect.edges = deps;
	}
	/**
	* Connect a reaction outside its normal dependency update, without duplicating subscriptions
	* @param {Value} signal
	* @param {Reaction} reaction
	*/
	function add_reaction(signal, reaction) {
		var reactions = signal.reactions ??= [];
		if (!includes.call(reactions, reaction)) reactions.push(reaction);
	}
	/**
	* @template V
	* @param {Reaction} signal
	* @param {Value<V>} dependency
	* @returns {void}
	*/
	function remove_reaction(signal, dependency) {
		let reactions = dependency.reactions;
		if (reactions !== null) {
			var index = index_of.call(reactions, signal);
			if (index !== -1) {
				var new_length = reactions.length - 1;
				if (new_length === 0) reactions = dependency.reactions = null;
				else {
					reactions[index] = reactions[new_length];
					reactions.pop();
				}
			}
		}
		if (reactions === null && (dependency.f & 2) !== 0 && (new_deps === null || !includes.call(new_deps, dependency))) {
			var derived = dependency;
			if ((derived.f & 512) !== 0) {
				derived.f ^= 512;
				view_cache?.delete(derived);
			}
			if (derived.v !== UNINITIALIZED) update_derived_status(derived);
			if (abort_signals_used && abort_all(derived)) {
				invalidate_derived_checks();
				set_signal_status(derived, DIRTY);
				derived.dv = null;
				for (var b = first_batch; b !== null; b = b.next) b.records?.delete(derived);
				view_cache?.delete(derived);
			}
			freeze_derived_effects(derived);
			remove_reactions(derived);
		}
	}
	/**
	* @param {Reaction} signal
	* @returns {void}
	*/
	function remove_reactions(signal) {
		var dependencies = signal.edges;
		if (dependencies === null) return;
		for (var i = 0; i < dependencies.length; i++) remove_reaction(signal, dependencies[i]);
	}
	/**
	* @param {Effect} effect
	* @returns {void}
	*/
	function update_effect(effect) {
		var flags = effect.f;
		if ((flags & 16384) !== 0) return;
		set_signal_status(effect, CLEAN);
		var previous_effect = active_effect;
		active_effect = effect;
		try {
			if ((flags & 16777232) !== 0) destroy_block_effect_children(effect);
			else destroy_effect_children(effect);
			execute_effect_teardown(effect);
			if ((effect.f & 16384) !== 0) return;
			var teardown = update_reaction(effect);
			effect.teardown = typeof teardown === "function" ? teardown : null;
			if ((flags & 96) === 0) effect.wv = write_version;
		} finally {
			active_effect = previous_effect;
		}
	}
	/**
	* Returns a promise that resolves once any pending state changes have been applied.
	* @returns {Promise<void>}
	*/
	async function tick() {
		await Promise.resolve();
		flushSync();
	}
	/**
	* @template V
	* @param {Value<V>} signal
	* @returns {V}
	*/
	function get(signal) {
		var flags = signal.f;
		var is_derived = (flags & 2) !== 0;
		var should_connect = false;
		captured_signals?.add(signal);
		/** The reaction that reads `signal` after an `await`, if any */
		var late_reader = null;
		if (active_reaction !== null && !untracking) {
			if (!(active_effect !== null && (active_effect.f & 16384) !== 0) && (current_sources === null || !current_sources.has(signal))) {
				should_connect = is_derived && (signal.f & 512) === 0 && (active_reaction.f & 512) !== 0;
				var deps = active_reaction.deps;
				if ((active_reaction.f & 2097152) !== 0) {
					if (signal.rv < read_version) {
						signal.rv = read_version;
						if (new_deps === null && deps !== null && deps[skipped_deps] === signal) skipped_deps++;
						else if (new_deps === null) new_deps = [signal];
						else new_deps.push(signal);
					}
				} else {
					late_reader = active_reaction;
					var edges = active_reaction.edges;
					if (edges === null || !includes.call(edges, signal)) active_reaction.edges = edges === null ? [signal] : [...edges, signal];
					add_reaction(signal, active_reaction);
				}
			}
		}
		if (is_destroying_effect && !is_eager) {
			var held = teardown_view(signal);
			if (held !== void 0) {
				if (held.e) throw held.v;
				return held.v;
			}
		}
		/**
		* The value (and version) as the active view of the world sees it, if it differs from the real
		* world — for a derived, this is the derived itself if its global state applies (see `get_view`)
		* @type {{ v: any, wv: number, e?: boolean } | undefined}
		*/
		var view;
		if (is_derived) {
			var derived = signal;
			var is_new = (derived.f & REACTION_RAN) === 0;
			if (should_connect) derived.f |= 512;
			if ((flags & 512) === 0 && !is_new && checked_deps === 0) {
				checked_deps = 1;
				try {
					if (batch_values === null) update_derived(derived);
					else view = get_view(derived);
				} finally {
					end_derived_checks();
				}
			} else if (batch_values === null) update_derived(derived);
			else view = get_view(derived);
			if (view !== void 0 && (derived.f & 512) === 0 && active_reaction !== null && !untracking && (active_reaction.f & 2097152) !== 0) {
				var seen = (view_read_versions ??= /* @__PURE__ */ new Map()).get(derived);
				view_read_versions.set(derived, seen === void 0 || seen === view.wv ? view.wv : -1);
			}
			if (should_connect && !is_new) {
				unfreeze_derived_effects(derived);
				reconnect(derived);
			}
		} else if (batch_values !== null) view = batch_values.get(signal);
		if (late_reader !== null) record_late_read(late_reader, signal, view === void 0 ? signal.wv : view.wv);
		if (view !== void 0 && view !== signal) {
			if (view.e) throw view.v;
			return view.v;
		}
		if ((signal.f & 8388608) !== 0) throw signal.v;
		return signal.v;
	}
	/**
	* Record that `reaction` read `signal` (with the given version) after an `await`, i.e. after
	* its run — as part of the record of that run
	* @param {Reaction} reaction
	* @param {Value} signal
	* @param {number} version
	*/
	function record_late_read(reaction, signal, version) {
		var run = run_of(reaction);
		var deps = run.deps;
		if (run.dv !== null && (deps === null || !includes.call(deps, signal))) {
			run.deps = deps === null ? [signal] : [...deps, signal];
			run.dv.push(version);
		}
	}
	/**
	* (Re)connect a disconnected derived, so that it is notified
	* of changes in `mark_reactions`
	* @param {Derived} derived
	*/
	function reconnect(derived) {
		derived.f |= 512;
		if (derived.edges === null) return;
		for (const dep of derived.edges) {
			add_reaction(dep, derived);
			if ((dep.f & 2) !== 0 && (dep.f & 512) === 0) {
				unfreeze_derived_effects(dep);
				reconnect(dep);
			}
		}
	}
	/**
	* The value of `signal` in the view of the world of the running teardown, if it differs from the active one:
	* teardowns revert the writes that caused them, apart from their own (see `TeardownContext`). Deriveds always
	* get one, since their runs in a teardown only belong to it, and it is cached until the view changes:
	* - a value written to the derived, while none of its dependencies is written after it (like in `get_view`)
	* - its global run, if its dependencies still have the versions that run read
	* - otherwise a new run (see `update_dependencies`), which keeps the version of the value it replaces if equal
	* @param {Value} signal
	* @returns {BatchValue | undefined}
	*/
	function teardown_view(signal) {
		var written = signal.wv > teardown_version ? void 0 : teardown_context?.reverted_values.get(signal);
		if ((signal.f & 2) === 0) return written;
		var derived = signal;
		var cache = (teardown_context ?? push_teardown_context()).derived_cache;
		var record = cache.get(derived);
		if (record !== void 0) return record;
		var held = written ?? batch_values?.get(derived);
		var assigned = held === void 0 ? (derived.f & ASSIGNED) !== 0 : held.assigned;
		var dv = held === void 0 && !assigned ? derived.dv : null;
		var deps = derived.deps ?? [];
		var holds = assigned || dv !== null;
		var length = dv?.length ?? deps.length;
		held ??= {
			v: derived.v,
			wv: derived.wv,
			e: (derived.f & ERROR_VALUE) !== 0,
			assigned: (derived.f & ASSIGNED) !== 0
		};
		for (var i = 0; holds && i < length; i++) {
			var version = teardown_version_of(deps[i]);
			holds = dv === null ? version <= held.wv : version === dv[i];
		}
		if (holds) record = held;
		else {
			execute_derived(derived);
			record = teardown_run;
			if (held.wv < record.wv && !held.e && !record.e && derived.equals.call(held, record.v)) record.wv = held.wv;
		}
		cache.set(derived, record);
		return record;
	}
	/**
	* The version of `signal` in the view of the world of the running teardown
	* @param {Value} signal
	*/
	function teardown_version_of(signal) {
		return (teardown_view(signal) ?? batch_values?.get(signal) ?? signal).wv;
	}
	/**
	* When used inside a [`$derived`](https://svelte.dev/docs/svelte/$derived) or [`$effect`](https://svelte.dev/docs/svelte/$effect),
	* any state read inside `fn` will not be treated as a dependency.
	*
	* ```ts
	* $effect(() => {
	*   // this will run when `data` changes, but not when `time` changes
	*   save(data, {
	*     timestamp: untrack(() => time)
	*   });
	* });
	* ```
	* @template T
	* @param {() => T} fn
	* @returns {T}
	*/
	function untrack(fn) {
		var previous_untracking = untracking;
		try {
			untracking = true;
			return fn();
		} finally {
			untracking = previous_untracking;
		}
	}
	/**
	* Possibly traverse an object and read all its properties so that they're all reactive in case this is `$state`.
	* Does only check first level of an object for performance reasons (heuristic should be good for 99% of all cases).
	* @param {any} value
	* @returns {void}
	*/
	function deep_read_state(value) {
		if (typeof value !== "object" || !value || value instanceof EventTarget) return;
		if (STATE_SYMBOL in value) deep_read(value);
		else if (!Array.isArray(value)) for (let key in value) {
			const prop = value[key];
			if (typeof prop === "object" && prop && STATE_SYMBOL in prop) deep_read(prop);
		}
	}
	/**
	* Deeply traverse an object and read all its properties
	* so that they're all reactive in case this is `$state`
	* @param {any} value
	* @param {Set<any>} visited
	* @returns {void}
	*/
	function deep_read(value, visited = /* @__PURE__ */ new Set()) {
		if (typeof value === "object" && value !== null && !(value instanceof EventTarget) && !visited.has(value)) {
			visited.add(value);
			if (value instanceof Date) value.getTime();
			for (let key in value) try {
				deep_read(value[key], visited);
			} catch (e) {}
			const proto = get_prototype_of(value);
			if (proto !== Object.prototype && proto !== Array.prototype && proto !== Map.prototype && proto !== Set.prototype && proto !== Date.prototype) {
				const descriptors = get_descriptors(proto);
				for (let key in descriptors) {
					const get = descriptors[key].get;
					if (get) try {
						get.call(value);
					} catch (e) {}
				}
			}
		}
	}
	/**
	* Subset of delegated events which should be passive by default.
	* These two are already passive via browser defaults on window, document and body.
	* But since
	* - we're delegating them
	* - they happen often
	* - they apply to mobile which is generally less performant
	* we're marking them as passive by default for other elements, too.
	*/
	var PASSIVE_EVENTS = ["touchstart", "touchmove"];
	/**
	* Returns `true` if `name` is a passive event
	* @param {string} name
	*/
	function is_passive_event(name) {
		return PASSIVE_EVENTS.includes(name);
	}
	// node_modules/svelte/src/internal/client/dom/elements/events.js
	/**
	* Used on elements, as a map of event type -> event handler,
	* and on events themselves to track which element handled an event
	*/
	var event_symbol = Symbol("events");
	var propagation_stopped_at = Symbol("propagation stopped at");
	/** @type {Set<string>} */
	var all_registered_events = /* @__PURE__ */ new Set();
	/** @type {Set<(events: Array<string>) => void>} */
	var root_event_handles = /* @__PURE__ */ new Set();
	/**
	* @param {string} event_name
	* @param {EventTarget} dom
	* @param {EventListener} [handler]
	* @param {AddEventListenerOptions} [options]
	*/
	function create_event(event_name, dom, handler, options = {}) {
		var is_custom_renderer = current_renderer != null;
		/**
		* @this {EventTarget}
		* @param  {...any} args
		*/
		function target_handler(...args) {
			if (is_custom_renderer) return without_reactive_context(() => {
				return handler?.apply(this, args);
			});
			var event = args[0];
			if (!options.capture) handle_event_propagation.call(dom, event);
			if (options.capture || event[propagation_stopped_at] !== dom) return without_reactive_context(() => {
				return handler?.call(this, event);
			});
		}
		add_event_listener(dom, event_name, target_handler, options);
		return target_handler;
	}
	/**
	* Attaches an event handler to an element and returns a function that removes the handler. Using this
	* rather than `addEventListener` will preserve the correct order relative to handlers added declaratively
	* (with attributes like `onclick`), which use event delegation for performance reasons
	*
	* @param {EventTarget} element
	* @param {string} type
	* @param {EventListener} handler
	* @param {AddEventListenerOptions} [options]
	*/
	function on(element, type, handler, options = {}) {
		var target_handler = create_event(type, element, handler, options);
		return () => {
			remove_event_listener(element, type, target_handler, options);
		};
	}
	/**
	* @param {string} event_name
	* @param {Element} dom
	* @param {EventListener} [handler]
	* @param {boolean} [capture]
	* @param {boolean} [passive]
	* @returns {void}
	*/
	function event(event_name, dom, handler, capture, passive) {
		var options = {
			capture,
			passive
		};
		var target_handler = create_event(event_name, dom, handler, options);
		if (current_renderer == null && (dom === document.body || dom === window || dom === document || dom instanceof HTMLMediaElement)) teardown(() => {
			remove_event_listener(dom, event_name, target_handler, options);
		});
	}
	/**
	* @param {string} event_name
	* @param {Element} element
	* @param {EventListener} [handler]
	* @returns {void}
	*/
	function delegated(event_name, element, handler) {
		(element[event_symbol] ??= {})[event_name] = handler;
	}
	/**
	* @param {Array<string>} events
	* @returns {void}
	*/
	function delegate(events) {
		for (var i = 0; i < events.length; i++) all_registered_events.add(events[i]);
		for (var fn of root_event_handles) fn(events);
	}
	/**
	* How many delegation roots are listening to each event type on each node
	* @type {Map<EventTarget, Map<string, number>>}
	*/
	var delegated_listeners = /* @__PURE__ */ new Map();
	/**
	* Makes `target` a root for delegated events: listens on `target` and on `document`
	* for every delegated event type, including types registered later, and dispatches
	* them to the handlers set with `delegated(...)`. Used for `mount`/`hydrate` targets,
	* and for DOM containers that DOM content is rendered into from a custom renderer.
	*
	* This always uses DOM methods directly (rather than renderer-aware operations),
	* since it may be torn down while a custom renderer is active.
	* @param {EventTarget} target
	* @returns {() => void} stops listening
	*/
	function listen_to_delegated_events(target) {
		/** @type {Set<string>} */
		var registered_events = /* @__PURE__ */ new Set();
		/** @param {Array<string>} events */
		var event_handle = (events) => {
			for (var i = 0; i < events.length; i++) {
				var event_name = events[i];
				if (registered_events.has(event_name)) continue;
				registered_events.add(event_name);
				var passive = is_passive_event(event_name);
				for (const node of [target, document]) {
					var counts = delegated_listeners.get(node);
					if (counts === void 0) {
						counts = /* @__PURE__ */ new Map();
						delegated_listeners.set(node, counts);
					}
					var count = counts.get(event_name);
					if (count === void 0) {
						node.addEventListener(event_name, handle_event_propagation, { passive });
						counts.set(event_name, 1);
					} else counts.set(event_name, count + 1);
				}
			}
		};
		event_handle(array_from(all_registered_events));
		root_event_handles.add(event_handle);
		return () => {
			for (var event_name of registered_events) for (const node of [target, document]) {
				var counts = delegated_listeners.get(node);
				var count = counts.get(event_name);
				if (--count == 0) {
					node.removeEventListener(event_name, handle_event_propagation);
					counts.delete(event_name);
					if (counts.size === 0) delegated_listeners.delete(node);
				} else counts.set(event_name, count);
			}
			root_event_handles.delete(event_handle);
		};
	}
	var last_propagated_event = null;
	var last_propagated_event_clear_scheduled = false;
	/**
	* @this {EventTarget}
	* @param {Event} event
	* @returns {void}
	*/
	function handle_event_propagation(event) {
		var handler_element = this;
		var was_stopped = event.cancelBubble;
		if (was_stopped && event[propagation_stopped_at] === handler_element) return;
		if (!was_stopped) delete event[propagation_stopped_at];
		var owner_document = handler_element.ownerDocument;
		var event_name = event.type;
		var path = event.composedPath?.() || [];
		var current_target = path[0] || event.target;
		last_propagated_event = event;
		if (!last_propagated_event_clear_scheduled) {
			last_propagated_event_clear_scheduled = true;
			setTimeout(() => {
				last_propagated_event_clear_scheduled = false;
				last_propagated_event = null;
			});
		}
		var path_idx = 0;
		var handled_at = last_propagated_event === event && event[event_symbol];
		if (handled_at) {
			var at_idx = path.indexOf(handled_at);
			if (at_idx !== -1 && (handler_element === document || handler_element === window)) {
				event[event_symbol] = handler_element;
				return;
			}
			var handler_idx = path.indexOf(handler_element);
			if (handler_idx === -1) return;
			if (at_idx <= handler_idx) path_idx = at_idx;
		}
		current_target = path[path_idx] || event.target;
		if (current_target === handler_element) return;
		define_property(event, "currentTarget", {
			configurable: true,
			get() {
				return current_target || owner_document;
			}
		});
		var previous_reaction = active_reaction;
		var previous_effect = active_effect;
		set_active_reaction(null);
		set_active_effect(null);
		try {
			/**
			* @type {unknown}
			*/
			var throw_error;
			/**
			* @type {unknown[]}
			*/
			var other_errors = [];
			while (current_target !== null) {
				if (current_target === handler_element) break;
				try {
					var delegated = current_target[event_symbol]?.[event_name];
					if (delegated != null && (!current_target.disabled || event.target === current_target)) delegated.call(current_target, event);
				} catch (error) {
					if (throw_error) other_errors.push(error);
					else throw_error = error;
				}
				if (event.cancelBubble) {
					if (!was_stopped) event[propagation_stopped_at] = handler_element;
					break;
				}
				path_idx++;
				current_target = path_idx < path.length ? path[path_idx] : null;
			}
			if (throw_error) {
				for (let error of other_errors) queueMicrotask(() => {
					throw error;
				});
				throw throw_error;
			}
		} finally {
			current_target = null;
			event[event_symbol] = handler_element;
			delete event.currentTarget;
			set_active_reaction(previous_reaction);
			set_active_effect(previous_effect);
		}
	}
	// node_modules/svelte/src/internal/client/dom/reconciler.js
	var policy = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { 
	/** @param {string} html */
createHTML: (html) => {
		return html;
	} });
	/** @param {string} html */
	function create_trusted_html(html) {
		return policy?.createHTML(html) ?? html;
	}
	/**
	* @param {string} html
	*/
	function create_fragment_from_html(html) {
		var elem = create_element("template");
		set_inner_html(elem, create_trusted_html(html.replaceAll("<!>", "<!---->")));
		return elem.content;
	}
	// node_modules/svelte/src/internal/client/dom/template.js
	/** @import { Effect, EffectNodes, TemplateNode } from '#client' */
	/** @import { TemplateStructure } from './types' */
	/**
	* @param {TemplateNode} start
	* @param {TemplateNode | null} end
	*/
	function assign_nodes(start, end) {
		var effect = active_effect;
		if (effect.nodes === null) effect.nodes = {
			start,
			end,
			a: null,
			t: null
		};
	}
	/**
	* @param {string} content
	* @param {number} flags
	* @returns {() => Node | Node[]}
	*/
	/*#__NO_SIDE_EFFECTS__*/
	function from_html(content, flags) {
		var is_fragment = (flags & 1) !== 0;
		/** @type {Node} */
		var node;
		/**
		* Whether or not the first item is a text/element node. If not, we need to
		* create an additional comment node to act as `effect.nodes.start`
		*/
		var has_start = !content.startsWith("<!>");
		return () => {
			if (hydrating) {
				assign_nodes(hydrate_node, null);
				return hydrate_node;
			}
			if (node === void 0) {
				node = create_fragment_from_html(has_start ? content : "<!>" + content);
				if (!is_fragment) node = /* @__PURE__ */ get_first_child(node);
			}
			var clone = import_node(node, true);
			if (is_fragment) assign_nodes(/* @__PURE__ */ get_first_child(clone), get_last_child(clone));
			else assign_nodes(clone, clone);
			return clone;
		};
	}
	/**
	* @param {string} content
	* @param {number} flags
	* @param {'svg' | 'math'} ns
	* @returns {() => Node | Node[]}
	*/
	/*#__NO_SIDE_EFFECTS__*/
	function from_namespace(content, flags, ns = "svg") {
		/**
		* Whether or not the first item is a text/element node. If not, we need to
		* create an additional comment node to act as `effect.nodes.start`
		*/
		var has_start = !content.startsWith("<!>");
		var is_fragment = (flags & 1) !== 0;
		var wrapped = `<${ns}>${has_start ? content : "<!>" + content}</${ns}>`;
		/** @type {Element | DocumentFragment} */
		var node;
		return () => {
			if (hydrating) {
				assign_nodes(hydrate_node, null);
				return hydrate_node;
			}
			if (!node) {
				var root = /* @__PURE__ */ get_first_child(create_fragment_from_html(wrapped));
				if (is_fragment) {
					node = create_fragment();
					while (/* @__PURE__ */ get_first_child(root)) append_child(node, /* @__PURE__ */ get_first_child(root));
				} else node = /* @__PURE__ */ get_first_child(root);
			}
			var clone = import_node(node, true);
			if (is_fragment) assign_nodes(/* @__PURE__ */ get_first_child(clone), get_last_child(clone));
			else assign_nodes(clone, clone);
			return clone;
		};
	}
	/**
	* @param {string} content
	* @param {number} flags
	*/
	/*#__NO_SIDE_EFFECTS__*/
	function from_svg(content, flags) {
		return /* @__PURE__ */ from_namespace(content, flags, "svg");
	}
	/**
	* Don't mark this as side-effect-free, hydration needs to walk all nodes
	* @param {any} value
	*/
	function text(value = "") {
		if (!hydrating) {
			var t = create_text(value + "");
			assign_nodes(t, t);
			return t;
		}
		var node = hydrate_node;
		if (node_type(node) !== 3) {
			insert_before(node, node = create_hydration_text());
			set_hydrate_node(node);
		} else merge_text_nodes(node);
		assign_nodes(node, node);
		return node;
	}
	/**
	* @returns {TemplateNode | DocumentFragment}
	*/
	function comment() {
		if (hydrating) {
			assign_nodes(hydrate_node, null);
			return hydrate_node;
		}
		var frag = create_fragment();
		var start = create_comment("");
		var anchor = create_anchor();
		append_child(frag, start);
		append_child(frag, anchor);
		assign_nodes(start, anchor);
		return frag;
	}
	/**
	* Assign the created (or in hydration mode, traversed) dom elements to the current block
	* and insert the elements into the dom (in client mode).
	* @param {Text | Comment | Element} anchor
	* @param {DocumentFragment | Element} dom
	*/
	function append(anchor, dom) {
		if (hydrating) {
			var effect = active_effect;
			if ((effect.f & 32768) === 0 || effect.nodes.end === null) effect.nodes.end = hydrate_node;
			hydrate_next();
			return;
		}
		if (anchor === null) return;
		insert_before(anchor, dom);
	}
	// node_modules/svelte/src/reactivity/create-subscriber.js
	/**
	* Returns a `subscribe` function that integrates external event-based systems with Svelte's reactivity.
	* It's particularly useful for integrating with web APIs like `MediaQuery`, `IntersectionObserver`, or `WebSocket`.
	*
	* If `subscribe` is called inside an effect (including indirectly, for example inside a getter),
	* the `start` callback will be called with an `update` function. Whenever `update` is called, the effect re-runs.
	*
	* If `start` returns a cleanup function, it will be called when the effect is destroyed.
	*
	* If `subscribe` is called in multiple effects, `start` will only be called once as long as the effects
	* are active, and the returned teardown function will only be called when all effects are destroyed.
	*
	* It's best understood with an example. Here's an implementation of [`MediaQuery`](https://svelte.dev/docs/svelte/svelte-reactivity#MediaQuery):
	*
	* ```js
	* import { createSubscriber } from 'svelte/reactivity';
	* import { on } from 'svelte/events';
	*
	* export class MediaQuery {
	* 	#query;
	* 	#subscribe;
	*
	* 	constructor(query) {
	* 		this.#query = window.matchMedia(`(${query})`);
	*
	* 		this.#subscribe = createSubscriber((update) => {
	* 			// when the `change` event occurs, re-run any effects that read `this.current`
	* 			const off = on(this.#query, 'change', update);
	*
	* 			// stop listening when all the effects are destroyed
	* 			return () => off();
	* 		});
	* 	}
	*
	* 	get current() {
	* 		// This makes the getter reactive, if read in an effect
	* 		this.#subscribe();
	*
	* 		// Return the current state of the query, whether or not we're in an effect
	* 		return this.#query.matches;
	* 	}
	* }
	* ```
	* @param {(update: () => void) => (() => void) | void} start
	* @since 5.7.0
	*/
	function createSubscriber(start) {
		let subscribers = 0;
		let version = source(0);
		/** @type {(() => void) | void} */
		let stop;
		return () => {
			if (effect_tracking()) {
				get(version);
				render_effect(() => {
					if (subscribers === 0) stop = untrack(() => start(() => increment(version)));
					subscribers += 1;
					return () => {
						queue_micro_task(() => {
							subscribers -= 1;
							if (subscribers === 0) {
								stop?.();
								stop = void 0;
								increment(version);
							}
						});
					};
				});
			}
		};
	}
	// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
	/** @import { Effect, Source, TemplateNode, } from '#client' */
	/**
	* @typedef {{
	* 	 onerror?: ((error: unknown, reset: () => void) => void) | null;
	*   failed?: ((anchor: Node, error: () => unknown, reset: () => () => void) => void) | null;
	*   pending?: ((anchor: Node) => void) | null;
	* }} BoundaryProps
	*/
	var flags = EFFECT_TRANSPARENT | EFFECT_PRESERVED;
	/**
	* Whether a `<svelte:boundary>` was ever created (i.e. `boundary` was called). Until then every boundary is a
	* root boundary created by `mount`/`hydrate` (which construct `Boundary` directly), which has neither `failed` nor
	* `onerror`, so `Boundary#error` always rethrows and the error handling of `<svelte:boundary>` can be skipped.
	* Since this is only assigned in `boundary`, bundlers treat it as `false` when that isn't bundled, and remove
	* the error handling it guards from apps without `<svelte:boundary>`. It must be the first operand of those
	* guards so that they can be folded away
	*/
	var boundaries_used = false;
	var Boundary = class {
		/** @type {Boundary | null} */
		parent;
		is_pending = false;
		/**
		* API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
		* Inherited from parent boundary, or defaults to identity.
		* @type {(error: unknown) => unknown}
		*/
		transform_error;
		/** @type {TemplateNode} */
		#anchor;
		/** @type {TemplateNode | null} */
		#hydrate_open = hydrating ? hydrate_node : null;
		/** @type {BoundaryProps} */
		#props;
		/** @type {((anchor: Node) => void)} */
		#children;
		/** @type {Effect} */
		#effect;
		/** @type {Effect | null} */
		#main_effect = null;
		/** @type {Effect | null} */
		#pending_effect = null;
		/** @type {Effect | null} */
		#failed_effect = null;
		/** @type {DocumentFragment | null} */
		#offscreen_fragment = null;
		/**
		* The number of pending async deriveds/expressions. Public so that `pending()` can
		* create the `effect_pending` source with the current count
		*/
		local_pending_count = 0;
		#pending_count_update_queued = false;
		/**
		* User effects created inside this boundary. They will run when the boundary is revealed
		* @type {Effect[]}
		*/
		#effects = [];
		/**
		* A source containing the number of pending async deriveds/expressions.
		* Only created if `$effect.pending()` is used inside the boundary,
		* otherwise updating the source results in needless `Batch.ensure()`
		* calls followed by no-op flushes. Created and cleared by `pending()` (outside the class, so
		* that `createSubscriber` is tree-shaken when `$effect.pending()` is unused)
		* @type {Source<number> | null}
		*/
		effect_pending = null;
		/**
		* Subscribes the current reaction to `effect_pending`. Created by `pending()` on first use
		* @type {(() => void) | null}
		*/
		effect_pending_subscriber = null;
		/**
		* @param {TemplateNode} node
		* @param {BoundaryProps} props
		* @param {((anchor: Node) => void)} children
		* @param {((error: unknown) => unknown) | undefined} [transform_error]
		*/
		constructor(node, props, children, transform_error) {
			this.#anchor = node;
			this.#props = props;
			this.#children = (anchor) => {
				var effect = active_effect;
				effect.b = this;
				effect.f |= 128;
				children(anchor);
			};
			this.parent = active_effect.b;
			this.transform_error = transform_error ?? this.parent?.transform_error ?? ((e) => e);
			this.#effect = block(() => {
				if (hydrating) {
					const comment_data = read_hydration_instruction(this.#hydrate_open);
					hydrate_next();
					if (comment_data.startsWith("[?")) {
						const serialized_error = JSON.parse(comment_data.slice(2));
						this.#hydrate_failed_content(serialized_error);
					} else this.#hydrate_resolved_content();
				} else this.#render();
			}, flags);
			if (hydrating) this.#anchor = hydrate_node;
		}
		#hydrate_resolved_content() {
			var was_hydrating = hydrating;
			try {
				this.#main_effect = branch(() => this.#children(this.#anchor));
			} catch (error) {
				if (was_hydrating) set_hydrating(true);
				this.error(error);
			}
		}
		/**
		* @param {unknown} error The deserialized error from the server's hydration comment
		*/
		#hydrate_failed_content(error) {
			const failed = this.#props.failed;
			const { reset, invoke_onerror } = this.#create_reset(error);
			queue_micro_task(invoke_onerror);
			if (!failed) return;
			this.#failed_effect = branch(() => {
				failed(this.#anchor, () => error, () => reset);
			});
		}
		/**
		* Creates the `reset` function for a failed boundary, along with a function
		* that invokes `onerror` with it (if provided)
		* @param {unknown} error
		* @returns {{ reset: () => void, invoke_onerror: () => void }}
		*/
		#create_reset(error) {
			var did_reset = false;
			var calling_on_error = false;
			const reset = () => {
				if (this.#is_destroyed()) return;
				if (did_reset) {
					svelte_boundary_reset_noop();
					return;
				}
				did_reset = true;
				if (calling_on_error) svelte_boundary_reset_onerror();
				if (this.#failed_effect !== null) pause_effect(this.#failed_effect, () => {
					this.#failed_effect = null;
				});
				this.#run(() => {
					this.#render();
				});
			};
			const invoke_onerror = () => {
				if (this.#is_destroyed()) return;
				try {
					calling_on_error = true;
					this.#props.onerror?.(error, reset);
					calling_on_error = false;
				} catch (err) {
					invoke_error_boundary(err, this.#effect && this.#effect.parent);
				}
			};
			return {
				reset,
				invoke_onerror
			};
		}
		#is_destroyed() {
			return (this.#effect.f & (DESTROYED | DESTROYING)) !== 0;
		}
		#hydrate_pending_content() {
			this.#props.pending;
		}
		#render() {
			try {
				this.local_pending_count = 0;
				this.#main_effect = branch(() => {
					this.#children(this.#anchor);
				});
				Batch.ensure();
			} catch (error) {
				this.error(error);
			}
		}
		/**
		* Defer an effect inside a pending boundary until the boundary resolves
		* @param {Effect} effect
		*/
		defer_effect(effect) {
			this.#effects.push(effect);
		}
		/**
		* @template T
		* @param {() => T} fn
		*/
		#run(fn) {
			var previous_effect = active_effect;
			var previous_reaction = active_reaction;
			var previous_ctx = component_context;
			set_active_effect(this.#effect);
			set_active_reaction(this.#effect);
			set_component_context(this.#effect.ctx);
			try {
				Batch.ensure();
				return fn();
			} finally {
				set_active_effect(previous_effect);
				set_active_reaction(previous_reaction);
				set_component_context(previous_ctx);
			}
		}
		/**
		* @param {Batch} batch
		*/
		is_ready(batch) {
			return batch.is_boundary_ready(this.#main_effect);
		}
		reveal() {
			this.is_pending = false;
			if (this.#pending_effect) pause_effect(this.#pending_effect, () => {
				this.#pending_effect = null;
			});
			if (this.#offscreen_fragment) try {
				insert_before(this.#anchor, this.#offscreen_fragment);
				this.#offscreen_fragment = null;
			} finally {}
		}
		/**
		* @param {Effect[]} queue
		*/
		queue_effects(queue) {
			for (const effect of this.#effects) {
				set_signal_status(effect, DIRTY);
				queue.push(effect);
			}
			this.#effects.length = 0;
		}
		/**
		* Update the source that powers `$effect.pending()` inside this boundary.
		* Do not call from inside the class
		* @param {1 | -1} d
		*/
		update_effect_pending(d) {}
		/** @param {unknown} error */
		error(error) {
			if (error === HYDRATION_ERROR) throw error;
			if (!boundaries_used || !this.#props.onerror && !this.#props.failed) throw error;
			this.#handle_error(error);
		}
		/**
		* @param {unknown} error
		*/
		#handle_error(error) {
			if (!boundaries_used) return;
			if (this.#main_effect) {
				destroy_effect(this.#main_effect);
				this.#main_effect = null;
			}
			if (this.#pending_effect) {
				destroy_effect(this.#pending_effect);
				this.#pending_effect = null;
			}
			if (this.#failed_effect) {
				destroy_effect(this.#failed_effect);
				this.#failed_effect = null;
			}
			if (hydrating) {
				set_hydrate_node(this.#hydrate_open);
				next();
				set_hydrate_node(skip_nodes());
			}
			let failed = this.#props.failed;
			/** @param {unknown} transformed_error */
			const handle_error_result = (transformed_error) => {
				if (this.#is_destroyed()) return;
				const { reset, invoke_onerror } = this.#create_reset(transformed_error);
				invoke_onerror();
				if (failed && !this.#is_destroyed()) this.#failed_effect = this.#run(() => {
					try {
						return branch(() => {
							var effect = active_effect;
							effect.b = this;
							effect.f |= 128;
							failed(this.#anchor, () => transformed_error, () => reset);
						});
					} catch (error) {
						invoke_error_boundary(error, this.#effect.parent);
						return null;
					}
				});
			};
			queue_micro_task(() => {
				if (this.#is_destroyed()) return;
				/** @type {unknown} */
				var result;
				try {
					result = this.transform_error(error);
				} catch (e) {
					invoke_error_boundary(e, this.#effect && this.#effect.parent);
					return;
				}
				if (result !== null && typeof result === "object" && typeof result.then === "function")
 /** @type {any} */ result.then(
					handle_error_result,
					/** @param {unknown} e */
					(e) => invoke_error_boundary(e, this.#effect && this.#effect.parent)
				);
				else handle_error_result(result);
			});
		}
	};
	/**
	* @param {Element} text
	* @param {string} value
	* @returns {void}
	*/
	function set_text(text, value) {
		var str = value == null ? "" : typeof value === "object" ? `${value}` : value;
		if (str !== (text[TEXT_CACHE] ??= get_node_value(text))) {
			/** @type {any} */ text[TEXT_CACHE] = str;
			set_node_value(text, `${str}`);
		}
	}
	/**
	* Mounts a component to the given target and returns the exports and potentially the props (if compiled with `accessors: true`) of the component.
	* Transitions will play during the initial render unless the `intro` option is set to `false`.
	*
	* @template {Record<string, any>} Props
	* @template {Record<string, any>} Exports
	* @template [Renderer=undefined]
	* @param {ComponentType<SvelteComponent<Props>> | Component<Props, Exports, any>} component
	* @param {MountOptions<Props, Renderer>} options
	* @returns {Exports}
	*/
	function mount(component, options) {
		return _mount(component, options);
	}
	/**
	* @template {Record<string, any>} Exports
	* @param {ComponentType<SvelteComponent<any>> | Component<any>} Component
	* @param {MountOptions<any, any> & { renderer?: Renderer }} options
	* @returns {Exports}
	*/
	function _mount(Component, options) {
		return _mount_inner(Component, options);
	}
	/**
	* @template {Record<string, any>} Exports
	* @param {ComponentType<SvelteComponent<any>> | Component<any>} Component
	* @param {MountOptions<any, any> & { renderer?: Renderer }} options
	* @returns {Exports}
	*/
	function _mount_inner(Component, { target, anchor, props = {}, events, context, intro = true, transformError, renderer }) {
		/** @type {Exports} */
		var component = void 0;
		var unmount = component_root(() => {
			var anchor_node = anchor ?? append_child(target, create_anchor());
			new Boundary(anchor_node, { pending: () => {} }, (anchor_node) => {
				push({});
				var ctx = component_context;
				if (context) ctx.c = context;
				if (events)
 /** @type {any} */ props.$$events = events;
				if (hydrating) assign_nodes(anchor_node, null);
				component = Component(anchor_node, props) || mark_as_component();
				if (hydrating) {
					/** @type {Effect & { nodes: EffectNodes }} */ active_effect.nodes.end = hydrate_node;
					if (hydrate_node === null || node_type(hydrate_node) !== 8 || get_node_value(hydrate_node) !== "]") {
						hydration_mismatch();
						throw HYDRATION_ERROR;
					}
				}
				pop();
			}, transformError);
			var stop_listening = renderer ? null : listen_to_delegated_events(target);
			return () => {
				stop_listening?.();
				if (anchor_node !== anchor) {
					var parent = get_parent_node(anchor_node);
					if (parent) remove_child(parent, anchor_node);
				}
			};
		});
		mounted_components.set(component, unmount);
		return component;
	}
	/**
	* References of the components that were mounted or hydrated.
	* Uses a `WeakMap` to avoid memory leaks.
	*/
	var mounted_components = /* @__PURE__ */ new WeakMap();
	/**
	* Unmounts a component that was previously mounted using `mount` or `hydrate`.
	*
	* Since 5.13.0, if `options.outro` is `true`, [transitions](https://svelte.dev/docs/svelte/transition) will play before the component is removed from the DOM.
	*
	* Returns a `Promise` that resolves after transitions have completed if `options.outro` is true, or immediately otherwise (prior to 5.13.0, returns `void`).
	*
	* ```js
	* import { mount, unmount } from 'svelte';
	* import App from './App.svelte';
	*
	* const app = mount(App, { target: document.body });
	*
	* // later...
	* unmount(app, { outro: true });
	* ```
	* @param {Record<string, any>} component
	* @param {{ outro?: boolean }} [options]
	* @returns {Promise<void>}
	*/
	function unmount(component, options) {
		const fn = mounted_components.get(component);
		if (fn) {
			mounted_components.delete(component);
			return fn(options);
		}
		return Promise.resolve();
	}
	// node_modules/svelte/src/internal/client/dom/blocks/branches.js
	/** @import { Effect, TemplateNode } from '#client' */
	/** @import { Renderer } from '../../custom-renderer/types.js' */
	/** @import { Batch } from '../../reactivity/batch.js' */
	/**
	* @typedef {{ effect: Effect, fragment: DocumentFragment }} Branch
	*/
	/**
	* @template Key
	*/
	var BranchManager = class {
		/** @type {TemplateNode} */
		anchor;
		/** @type {Map<Batch, Key>} */
		#batches = /* @__PURE__ */ new Map();
		/**
		* Map of keys to effects that are currently rendered in the DOM.
		* These effects are visible and actively part of the document tree.
		* Example:
		* ```
		* {#if condition}
		* 	foo
		* {:else}
		* 	bar
		* {/if}
		* ```
		* Can result in the entries `true->Effect` and `false->Effect`
		* @type {Map<Key, Effect>}
		*/
		#onscreen = /* @__PURE__ */ new Map();
		/**
		* Similar to #onscreen with respect to the keys, but contains branches that are not yet
		* in the DOM, because their insertion is deferred.
		* @type {Map<Key, Branch>}
		*/
		#offscreen = /* @__PURE__ */ new Map();
		/**
		* Keys of effects that are currently outroing
		* @type {Set<Key>}
		*/
		#outroing = /* @__PURE__ */ new Set();
		/**
		* Whether to pause (i.e. outro) on change, or destroy immediately.
		* This is necessary for `<svelte:element>`
		*/
		#transition = true;
		/**
		* The renderer that was active when this BranchManager was created.
		* Needed so that #commit can push the correct renderer when doing DOM operations
		* outside of an effect context (e.g. as a batch commit callback).
		* @type {Renderer | null}
		*/
		#renderer = null;
		/**
		* @param {TemplateNode} anchor
		* @param {boolean} transition
		*/
		constructor(anchor, transition = true) {
			this.anchor = anchor;
			this.#transition = transition;
			this.#renderer = current_renderer;
		}
		/**
		* @param {Batch} batch
		*/
		#commit = (batch) => {
			if (!this.#batches.has(batch)) return;
			try {
				var key = this.#batches.get(batch);
				var onscreen = this.#onscreen.get(key);
				if (onscreen) {
					resume_effect(onscreen);
					this.#outroing.delete(key);
				} else {
					var offscreen = this.#offscreen.get(key);
					if (offscreen) {
						resume_effect(offscreen.effect);
						this.#onscreen.set(key, offscreen.effect);
						this.#offscreen.delete(key);
						remove_node(get_last_child(offscreen.fragment));
						insert_before(this.anchor, offscreen.fragment);
						onscreen = offscreen.effect;
						onscreen.f &= ~EFFECT_OFFSCREEN;
					}
				}
				this.#discard(batch);
				for (const [k, effect] of this.#onscreen) {
					if (k === key || this.#outroing.has(k)) continue;
					const on_destroy = () => {
						if (Array.from(this.#batches.values()).includes(k)) {
							var fragment = create_fragment();
							move_effect(effect, fragment);
							append_child(fragment, create_anchor());
							this.#offscreen.set(k, {
								effect,
								fragment
							});
						} else destroy_effect(effect);
						this.#outroing.delete(k);
						this.#onscreen.delete(k);
					};
					if (this.#transition || !onscreen) {
						this.#outroing.add(k);
						pause_effect(effect, on_destroy, false);
					} else on_destroy();
				}
			} finally {}
		};
		/**
		* @param {Batch} batch
		*/
		#discard = (batch) => {
			for (const b of this.#batches.keys()) if (b === batch || !b.linked) this.#batches.delete(b);
			const keys = Array.from(this.#batches.values());
			for (const [k, branch] of this.#offscreen) if (!keys.includes(k)) {
				destroy_effect(branch.effect);
				this.#offscreen.delete(k);
			}
		};
		/**
		*
		* @param {any} key
		* @param {null | ((target: TemplateNode) => void)} fn
		*/
		ensure(key, fn) {
			var batch = current_batch;
			var defer = should_defer_append();
			if (fn && !this.#onscreen.has(key) && !this.#offscreen.has(key)) {
				if (defer) {
					var fragment = create_fragment();
					var target = create_anchor();
					append_child(fragment, target);
					var effect = branch(() => fn(target));
					effect.f |= EFFECT_OFFSCREEN;
					batch.unskip_new_effect(effect);
					this.#offscreen.set(key, {
						effect,
						fragment
					});
				} else this.#onscreen.set(key, branch(() => fn(this.anchor)));
			}
			this.#batches.set(batch, key);
			if (defer) {
				for (const [k, effect] of this.#onscreen) if (k === key) batch.unskip_effect(effect);
				else batch.skip_effect(effect);
				for (const [k, branch] of this.#offscreen) if (k === key) batch.unskip_effect(branch.effect);
				else batch.skip_effect(branch.effect);
				batch.oncommit(this.#commit);
				batch.ondiscard(this.#discard);
			} else {
				if (hydrating) this.anchor = hydrate_node;
				this.#commit(batch);
				if (batch !== null && batch.has_skipped_branches) {
					var selected = this.#onscreen.get(key);
					if (selected !== void 0) batch.unskip_effect(selected);
				}
			}
		}
	};
	// node_modules/svelte/src/internal/client/dom/blocks/if.js
	/** @import { TemplateNode } from '#client' */
	/**
	* @param {TemplateNode} node
	* @param {(branch: (fn: (anchor: Node) => void, key?: number | false) => void) => void} fn
	* @param {boolean} [elseif] True if this is an `{:else if ...}` block rather than an `{#if ...}`, as that affects which transitions are considered 'local'
	* @returns {void}
	*/
	function if_block(node, fn, elseif = false) {
		/** @type {TemplateNode | undefined} */
		var marker;
		if (hydrating) {
			marker = hydrate_node;
			hydrate_next();
		}
		var branches = new BranchManager(node);
		var flags = elseif ? EFFECT_TRANSPARENT : 0;
		/**
		* @param {number | false} key
		* @param {null | ((anchor: Node) => void)} fn
		*/
		function update_branch(key, fn) {
			if (hydrating) {
				var data = read_hydration_instruction(marker);
				if (key !== parseInt(data.substring(1))) {
					var anchor = skip_nodes();
					set_hydrate_node(anchor);
					branches.anchor = anchor;
					set_hydrating(false);
					branches.ensure(key, fn);
					set_hydrating(true);
					return;
				}
			}
			branches.ensure(key, fn);
		}
		block(() => {
			var has_branch = false;
			fn((fn, key = 0) => {
				has_branch = true;
				update_branch(key, fn);
			});
			if (!has_branch) update_branch(-1, null);
		}, flags);
	}
	// node_modules/clsx/dist/clsx.mjs
	function r(e) {
		var t, f, n = "";
		if ("string" == typeof e || "number" == typeof e) n += e;
		else if ("object" == typeof e) if (Array.isArray(e)) {
			var o = e.length;
			for (t = 0; t < o; t++) e[t] && (f = r(e[t])) && (n && (n += " "), n += f);
		} else for (f in e) e[f] && (n && (n += " "), n += f);
		return n;
	}
	function clsx$1() {
		for (var e, t, f = 0, n = "", o = arguments.length; f < o; f++) (e = arguments[f]) && (t = r(e)) && (n && (n += " "), n += t);
		return n;
	}
	// node_modules/svelte/src/internal/shared/attributes.js
	/**
	* Small wrapper around clsx to preserve Svelte's (weird) handling of falsy values.
	* TODO Svelte 6 revisit this, and likely turn all falsy values into the empty string (what clsx also does)
	* @param  {any} value
	*/
	function clsx(value) {
		if (typeof value === "object") return clsx$1(value);
		else return value ?? "";
	}
	var whitespace = [..." 	\n\r\f\xA0\v﻿"];
	/**
	* @param {any} value
	* @param {string | null} [hash]
	* @param {Record<string, boolean>} [directives]
	* @returns {string | null}
	*/
	function to_class(value, hash, directives) {
		var classname = value == null ? "" : "" + value;
		if (hash) classname = classname ? classname + " " + hash : hash;
		if (directives) {
			for (var key of Object.keys(directives)) if (directives[key]) classname = classname ? classname + " " + key : key;
			else if (classname.length) {
				var len = key.length;
				var a = 0;
				while ((a = classname.indexOf(key, a)) >= 0) {
					var b = a + len;
					if ((a === 0 || whitespace.includes(classname[a - 1])) && (b === classname.length || whitespace.includes(classname[b]))) classname = (a === 0 ? "" : classname.substring(0, a)) + classname.substring(b + 1);
					else a = b;
				}
			}
		}
		return classname === "" ? null : classname;
	}
	/**
	*
	* @param {Record<string,any>} styles
	* @param {boolean} important
	*/
	function append_styles(styles, important = false) {
		var separator = important ? " !important;" : ";";
		var css = "";
		for (var key of Object.keys(styles)) {
			var value = styles[key];
			if (value != null && value !== "") css += " " + key + ": " + value + separator;
		}
		return css;
	}
	/**
	* @param {string} name
	* @returns {string}
	*/
	function to_css_name(name) {
		if (name[0] !== "-" || name[1] !== "-") return name.toLowerCase();
		return name;
	}
	/**
	* @param {any} value
	* @param {Record<string, any> | [Record<string, any>, Record<string, any>]} [styles]
	* @returns {string | null}
	*/
	function to_style(value, styles) {
		if (styles) {
			var new_style = "";
			/** @type {Record<string,any> | undefined} */
			var normal_styles;
			/** @type {Record<string,any> | undefined} */
			var important_styles;
			if (Array.isArray(styles)) {
				normal_styles = styles[0];
				important_styles = styles[1];
			} else normal_styles = styles;
			if (value) {
				value = String(value).replaceAll(/\/\*.*?\*\//g, "").trim();
				/** @type {boolean | '"' | "'"} */
				var in_str = false;
				var in_apo = 0;
				var in_comment = false;
				var reserved_names = [];
				if (normal_styles) reserved_names.push(...Object.keys(normal_styles).map(to_css_name));
				if (important_styles) reserved_names.push(...Object.keys(important_styles).map(to_css_name));
				var start_index = 0;
				var name_index = -1;
				const len = value.length;
				for (var i = 0; i < len; i++) {
					var c = value[i];
					if (in_comment) {
						if (c === "/" && value[i - 1] === "*") in_comment = false;
					} else if (in_str) {
						if (in_str === c) in_str = false;
					} else if (c === "/" && value[i + 1] === "*") in_comment = true;
					else if (c === "\"" || c === "'") in_str = c;
					else if (c === "(") in_apo++;
					else if (c === ")") in_apo--;
					if (!in_comment && in_str === false && in_apo === 0) {
						if (c === ":" && name_index === -1) name_index = i;
						else if (c === ";" || i === len - 1) {
							if (name_index !== -1) {
								var name = to_css_name(value.substring(start_index, name_index).trim());
								if (!reserved_names.includes(name)) {
									if (c !== ";") i++;
									var property = value.substring(start_index, i).trim();
									new_style += " " + property + ";";
								}
							}
							start_index = i + 1;
							name_index = -1;
						}
					}
				}
			}
			if (normal_styles) new_style += append_styles(normal_styles);
			if (important_styles) new_style += append_styles(important_styles, true);
			new_style = new_style.trim();
			return new_style === "" ? null : new_style;
		}
		return value == null ? null : String(value);
	}
	// node_modules/svelte/src/internal/client/dom/blocks/each.js
	/** @import { EachItem, EachOutroGroup, EachState, Effect, EffectNodes, MaybeSource, TemplateNode } from '#client' */
	/** @import { Batch } from '../../reactivity/batch.js'; */
	/**
	* Pause multiple effects simultaneously, and coordinate their
	* subsequent destruction. Used in each blocks
	* @param {EachState} state
	* @param {Effect[]} to_destroy
	* @param {null | Node} controlled_anchor
	*/
	function pause_effects(state, to_destroy, controlled_anchor) {
		/** @type {Effect[]} */
		var done = [];
		var length = to_destroy.length;
		/** @type {EachOutroGroup} */
		var group;
		for (var i = 0; i < length; i++) {
			let effect = to_destroy[i];
			pause_effect(effect, () => {
				if (group) {
					group.pending.delete(effect);
					group.done.add(effect);
					if (group.pending.size === 0) {
						var groups = state.outrogroups;
						destroy_effects(state, array_from(group.done));
						groups.delete(group);
						if (groups.size === 0) state.outrogroups = null;
					}
				} else done.push(effect);
			}, false);
		}
		if (done.length === length) {
			var fast_path = controlled_anchor !== null && state.pending.size === 0;
			if (fast_path) {
				var anchor = controlled_anchor;
				var parent_node = get_parent_node(anchor);
				clear_text_content(parent_node);
				append_child(parent_node, anchor);
				state.items.clear();
			}
			destroy_effects(state, to_destroy, !fast_path);
		} else {
			group = {
				pending: new Set(to_destroy),
				done: new Set(done)
			};
			for (const effect of done) group.pending.delete(effect);
			(state.outrogroups ??= /* @__PURE__ */ new Set()).add(group);
		}
	}
	/**
	* @param {EachState} state
	* @returns {Set<Effect>}
	*/
	function selected_effects(state) {
		var selected = /* @__PURE__ */ new Set();
		for (const keys of state.pending.values()) for (const key of keys) selected.add(
			/** @type {EachItem} */
			state.items.get(key).e
		);
		return selected;
	}
	/**
	* @param {EachState} state
	* @param {Effect[]} to_destroy
	* @param {boolean} remove_dom
	*/
	function destroy_effects(state, to_destroy, remove_dom = true) {
		var preserved_effects = state.pending.size > 0 ? selected_effects(state) : void 0;
		for (var i = 0; i < to_destroy.length; i++) {
			var e = to_destroy[i];
			if (preserved_effects?.has(e)) {
				e.f |= EFFECT_OFFSCREEN;
				move_effect(e, create_fragment());
				if (e !== state.effect.last) {
					link$1(state, e.prev, e.next);
					link$1(state, state.effect.last, e);
					link$1(state, e, null);
				}
			} else destroy_effect(to_destroy[i], remove_dom);
		}
	}
	/**
	* Whether the item is outroing, i.e. `pause_effects` destroys it (or keeps it offscreen) once its outro is done
	* @param {EachState} state
	* @param {Effect} effect
	*/
	function is_outroing(state, effect) {
		if (state.outrogroups !== null) {
			for (const group of state.outrogroups) if (group.pending.has(effect) || group.done.has(effect)) return true;
		}
		return false;
	}
	/** @type {WeakMap<WeakKey, TemplateNode>} */
	var offscreen_anchors = /* @__PURE__ */ new WeakMap();
	var dom_weak_key = {};
	/**
	* Returns an anchor node suitable for offscreen rendering.
	* When a custom renderer is active, the anchor must have a parent
	* (so that `getParent()` works), so we place the text node inside
	* a fragment. The result is cached just like the non-renderer path.
	* @returns {TemplateNode}
	*/
	function get_offscreen_anchor() {
		var cached = offscreen_anchors.get(current_renderer ?? dom_weak_key);
		if (cached) return cached;
		var offscreen_anchor = create_anchor();
		if (current_renderer) append_child(create_fragment(), offscreen_anchor);
		offscreen_anchors.set(current_renderer ?? dom_weak_key, offscreen_anchor);
		return offscreen_anchor;
	}
	/**
	* @template V
	* @param {Element | Comment} node The next sibling node, or the parent node if this is a 'controlled' block
	* @param {number} flags
	* @param {() => V[]} get_collection
	* @param {(value: V, index: number) => any} get_key
	* @param {(anchor: Node, item: MaybeSource<V>, index: MaybeSource<number>) => void} render_fn
	* @param {null | ((anchor: Node) => void)} fallback_fn
	* @returns {void}
	*/
	function each(node, flags, get_collection, get_key, render_fn, fallback_fn = null) {
		var anchor = node;
		/** @type {Map<any, EachItem>} */
		var items = /* @__PURE__ */ new Map();
		if ((flags & 4) !== 0) {
			var parent_node = node;
			anchor = hydrating ? set_hydrate_node(/* @__PURE__ */ get_first_child(parent_node)) : append_child(parent_node, create_anchor());
		}
		if (hydrating) hydrate_next();
		/** @type {Effect | null} */
		var fallback = null;
		var each_array = /* @__PURE__ */ derived_safe_equal(() => {
			var collection = get_collection();
			return is_array(collection) ? collection : collection == null ? [] : array_from(collection);
		});
		/** @type {Map<Batch, Set<any>>} */
		var pending = /* @__PURE__ */ new Map();
		var first_run = true;
		/**
		* @param {Batch} batch
		*/
		function commit(batch) {
			if ((state.effect.f & 16384) !== 0) return;
			try {
				state.pending.delete(batch);
				var array = get(each_array);
				state.fallback = fallback;
				reconcile(state, array, anchor, flags, get_key);
				if (fallback !== null) {
					if (array.length === 0) {
						if ((fallback.f & 33554432) === 0) resume_effect(fallback);
						else {
							fallback.f ^= EFFECT_OFFSCREEN;
							move(fallback, null, anchor);
						}
					} else pause_effect(fallback, () => {
						fallback = null;
					});
				}
			} finally {}
			destroy_unselected();
		}
		/**
		* @param {Batch} batch
		*/
		function discard(batch) {
			state.pending.delete(batch);
			if ((state.effect.f & 16384) === 0) destroy_unselected();
		}
		/**
		* Destroys the offscreen items that no pending batch selects anymore. Offscreen items only exist
		* for the batches that select them: they were created in their view, or kept for them when a
		* commit removed them (see `destroy_effects`). A batch stops selecting an item when it's discarded,
		* or when its block runs again without it. `reconcile` doesn't destroy such an item if it was kept,
		* as kept items are paused, and it leaves paused items alone (taking them to be outroing)
		*/
		function destroy_unselected() {
			/** @type {Set<Effect> | undefined} */
			var selected;
			var effect = state.effect.last;
			while (effect !== null) {
				var prev = effect.prev;
				if ((effect.f & 32) !== 0 && effect !== fallback) {
					if ((effect.f & 33554432) === 0) break;
					selected ??= selected_effects(state);
					if (!selected.has(effect) && !is_outroing(state, effect)) destroy_effect(effect);
				}
				effect = prev;
			}
		}
		/** @type {EachState} */
		var state = {
			effect: block(() => {
				var array = get(each_array);
				var length = array.length;
				/** `true` if there was a hydration mismatch. Needs to be a `let` or else it isn't treeshaken out */
				let mismatch = false;
				if (hydrating) {
					if (read_hydration_instruction(anchor) === "[!" !== (length === 0)) {
						anchor = skip_nodes();
						set_hydrate_node(anchor);
						set_hydrating(false);
						mismatch = true;
					}
				}
				var keys = /* @__PURE__ */ new Set();
				var batch = current_batch;
				var defer = should_defer_append();
				for (var index = 0; index < length; index += 1) {
					if (hydrating && node_type(hydrate_node) === 8 && get_node_value(hydrate_node) === "]") {
						anchor = hydrate_node;
						mismatch = true;
						set_hydrating(false);
					}
					var value = array[index];
					var key = get_key(value, index);
					var item = first_run ? null : items.get(key);
					if (item) {
						if (item.v) internal_set(item.v, value);
						if (item.i) internal_set(item.i, index);
						if (defer) batch.unskip_effect(item.e);
					} else {
						item = create_item(items, first_run ? anchor : get_offscreen_anchor(), value, key, index, render_fn, flags, get_collection);
						if (!first_run) {
							item.e.f |= EFFECT_OFFSCREEN;
							if (defer) batch.unskip_new_effect(item.e);
						}
						items.set(key, item);
					}
					keys.add(key);
				}
				if (length === 0 && fallback_fn && !fallback) {
					if (first_run) fallback = branch(() => fallback_fn(anchor));
					else {
						fallback = branch(() => fallback_fn(get_offscreen_anchor()));
						fallback.f |= EFFECT_OFFSCREEN;
						if (defer) batch.unskip_new_effect(fallback);
					}
				}
				if (defer && fallback !== null) {
					if (length === 0) batch.unskip_effect(fallback);
					else batch.skip_effect(fallback);
				}
				if (length > keys.size) each_key_duplicate("", "", "");
				if (hydrating && length > 0) set_hydrate_node(skip_nodes());
				if (!first_run) {
					pending.set(batch, keys);
					if (defer) {
						for (const [key, item] of items) if (!keys.has(key)) batch.skip_effect(item.e);
						batch.oncommit(commit);
						batch.ondiscard(discard);
					} else {
						commit(batch);
						if (batch !== null && batch.has_skipped_branches) {
							for (const key of keys) {
								var selected = items.get(key);
								if (selected !== void 0) batch.unskip_effect(selected.e);
							}
							if (length === 0 && fallback !== null) batch.unskip_effect(fallback);
						}
					}
				}
				if (mismatch) set_hydrating(true);
				get(each_array);
			}),
			flags,
			items,
			pending,
			outrogroups: null,
			fallback
		};
		first_run = false;
		if (hydrating) anchor = hydrate_node;
	}
	/**
	* Skip past any non-branch effects (which could be created with `createSubscriber`, for example) to find the next branch effect
	* @param {Effect | null} effect
	* @returns {Effect | null}
	*/
	function skip_to_branch(effect) {
		while (effect !== null && (effect.f & 32) === 0) effect = effect.next;
		return effect;
	}
	/**
	* Add, remove, or reorder items output by an each block as its input changes
	* @template V
	* @param {EachState} state
	* @param {Array<V>} array
	* @param {Element | Comment | Text} anchor
	* @param {number} flags
	* @param {(value: V, index: number) => any} get_key
	* @returns {void}
	*/
	function reconcile(state, array, anchor, flags, get_key) {
		var is_animated = (flags & 8) !== 0;
		var length = array.length;
		var items = state.items;
		var current = skip_to_branch(state.effect.first);
		/** @type {undefined | Set<Effect>} */
		var seen;
		/** @type {Effect | null} */
		var prev = null;
		/** @type {undefined | Set<Effect>} */
		var to_animate;
		/** @type {Effect[]} */
		var matched = [];
		/** @type {Effect[]} */
		var stashed = [];
		/** @type {V} */
		var value;
		/** @type {any} */
		var key;
		/** @type {Effect | undefined} */
		var effect;
		/** @type {number} */
		var i;
		if (is_animated) for (i = 0; i < length; i += 1) {
			value = array[i];
			key = get_key(value, i);
			effect = items.get(key).e;
			if ((effect.f & 33554432) === 0) {
				effect.nodes?.a?.measure();
				(to_animate ??= /* @__PURE__ */ new Set()).add(effect);
			}
		}
		for (i = 0; i < length; i += 1) {
			value = array[i];
			key = get_key(value, i);
			effect = items.get(key).e;
			if (state.outrogroups !== null) for (const group of state.outrogroups) {
				group.pending.delete(effect);
				group.done.delete(effect);
			}
			if ((effect.f & 8192) !== 0) {
				resume_effect(effect);
				if (is_animated) {
					effect.nodes?.a?.unfix();
					(to_animate ??= /* @__PURE__ */ new Set()).delete(effect);
				}
			}
			if ((effect.f & 33554432) !== 0) {
				effect.f ^= EFFECT_OFFSCREEN;
				if (effect === current) move(effect, null, anchor);
				else {
					var next = prev ? prev.next : current;
					if (effect === state.effect.last) state.effect.last = effect.prev;
					if (effect.prev) effect.prev.next = effect.next;
					if (effect.next) effect.next.prev = effect.prev;
					link$1(state, prev, effect);
					link$1(state, effect, next);
					move(effect, next, anchor);
					prev = effect;
					matched = [];
					stashed = [];
					current = skip_to_branch(prev.next);
					continue;
				}
			}
			if (effect !== current) {
				if (seen !== void 0 && seen.has(effect)) {
					if (matched.length < stashed.length) {
						var start = stashed[0];
						var j;
						prev = start.prev;
						var a = matched[0];
						var b = matched[matched.length - 1];
						for (j = 0; j < matched.length; j += 1) move(matched[j], start, anchor);
						for (j = 0; j < stashed.length; j += 1) seen.delete(stashed[j]);
						link$1(state, a.prev, b.next);
						link$1(state, prev, a);
						link$1(state, b, start);
						current = start;
						prev = b;
						i -= 1;
						matched = [];
						stashed = [];
					} else {
						seen.delete(effect);
						move(effect, current, anchor);
						link$1(state, effect.prev, effect.next);
						link$1(state, effect, prev === null ? state.effect.first : prev.next);
						link$1(state, prev, effect);
						prev = effect;
					}
					continue;
				}
				matched = [];
				stashed = [];
				while (current !== null && current !== effect) {
					(seen ??= /* @__PURE__ */ new Set()).add(current);
					stashed.push(current);
					current = skip_to_branch(current.next);
				}
				if (current === null) continue;
			}
			if ((effect.f & 33554432) === 0) matched.push(effect);
			prev = effect;
			current = skip_to_branch(effect.next);
		}
		if (state.outrogroups !== null) {
			for (const group of state.outrogroups) if (group.pending.size === 0) {
				destroy_effects(state, array_from(group.done));
				state.outrogroups?.delete(group);
			}
			if (state.outrogroups.size === 0) state.outrogroups = null;
		}
		if (current !== null || seen !== void 0) {
			/** @type {Effect[]} */
			var to_destroy = [];
			if (seen !== void 0) {
				for (effect of seen) if ((effect.f & 8192) === 0) to_destroy.push(effect);
			}
			while (current !== null) {
				if ((current.f & 8192) === 0 && current !== state.fallback) to_destroy.push(current);
				current = skip_to_branch(current.next);
			}
			var destroy_length = to_destroy.length;
			if (destroy_length > 0) {
				var controlled_anchor = (flags & 4) !== 0 && length === 0 ? anchor : null;
				if (is_animated) {
					for (i = 0; i < destroy_length; i += 1) {
						var am = to_destroy[i].nodes?.a;
						am?.measure();
						am?.capture_size();
					}
					for (i = 0; i < destroy_length; i += 1) to_destroy[i].nodes?.a?.set_position();
					for (i = 0; i < destroy_length; i += 1) to_destroy[i].nodes?.a?.set_transform();
				}
				pause_effects(state, to_destroy, controlled_anchor);
			}
		}
		if (is_animated) queue_micro_task(() => {
			if (to_animate === void 0) return;
			for (effect of to_animate) effect.nodes?.a?.apply();
		});
	}
	/**
	* @template V
	* @param {Map<any, EachItem>} items
	* @param {Node} anchor
	* @param {V} value
	* @param {unknown} key
	* @param {number} index
	* @param {(anchor: Node, item: MaybeSource<V>, index: MaybeSource<number>, collection: () => V[]) => void} render_fn
	* @param {number} flags
	* @param {() => V[]} get_collection
	* @returns {EachItem}
	*/
	function create_item(items, anchor, value, key, index, render_fn, flags, get_collection) {
		var v = (flags & 1) !== 0 ? (flags & 16) === 0 ? /* @__PURE__ */ mutable_source(value, false, false) : source(value) : null;
		var i = (flags & 2) !== 0 ? source(index) : null;
		return {
			v,
			i,
			e: branch(() => {
				render_fn(anchor, v ?? value, i ?? index, get_collection);
				return () => {
					items.delete(key);
				};
			})
		};
	}
	/**
	* @param {Effect} effect
	* @param {Effect | null} next
	* @param {Text | Element | Comment} anchor
	*/
	function move(effect, next, anchor) {
		if (!effect.nodes) return;
		var node = effect.nodes.start;
		var end = effect.nodes.end;
		var dest = next && (next.f & 33554432) === 0 ? next.nodes.start : anchor;
		while (node !== null) {
			var next_node = /* @__PURE__ */ get_next_sibling(node);
			insert_before(dest, node);
			if (node === end) return;
			node = next_node;
		}
	}
	/**
	* @param {EachState} state
	* @param {Effect | null} prev
	* @param {Effect | null} next
	*/
	function link$1(state, prev, next) {
		if (prev === null) state.effect.first = next;
		else prev.next = next;
		if (next === null) state.effect.last = prev;
		else next.prev = prev;
	}
	// node_modules/svelte/src/internal/client/dom/blocks/snippet.js
	/** @import { Renderer } from '../../custom-renderer/types.js' */
	/** @import { Snippet } from 'svelte' */
	/** @import { TemplateNode } from '#client' */
	/** @import { Getters } from '#shared' */
	/**
	* @template {(node: TemplateNode, ...args: any[]) => void} SnippetFn
	* @param {TemplateNode} node
	* @param {() => SnippetFn | null | undefined} get_snippet
	* @param {(() => any)[]} args
	* @returns {void}
	*/
	function snippet(node, get_snippet, ...args) {
		var branches = new BranchManager(node);
		block(() => {
			const snippet = get_snippet() ?? null;
			branches.ensure(snippet, snippet && ((anchor) => snippet(anchor, ...args)));
		}, EFFECT_TRANSPARENT);
	}
	// node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
	/** @import { TemplateNode, Dom } from '#client' */
	/**
	* @template P
	* @template {(props: P) => void} C
	* @param {TemplateNode} node
	* @param {() => C} get_component
	* @param {(anchor: TemplateNode, component: C) => Dom | void} render_fn
	* @returns {void}
	*/
	function component(node, get_component, render_fn) {
		/** @type {TemplateNode | undefined} */
		var hydration_start_node;
		if (hydrating) {
			hydration_start_node = hydrate_node;
			hydrate_next();
		}
		var branches = new BranchManager(node);
		block(() => {
			var component = get_component() ?? null;
			if (hydrating) {
				if (read_hydration_instruction(hydration_start_node) === "[" !== (component !== null)) {
					var anchor = skip_nodes();
					set_hydrate_node(anchor);
					branches.anchor = anchor;
					set_hydrating(false);
					branches.ensure(component, component && ((target) => render_fn(target, component)));
					set_hydrating(true);
					return;
				}
			}
			branches.ensure(component, component && ((target) => render_fn(target, component)));
		}, EFFECT_TRANSPARENT);
	}
	// node_modules/svelte/src/internal/client/dom/elements/actions.js
	/** @import { ActionPayload } from '#client' */
	/**
	* @template P
	* @param {Element} dom
	* @param {(dom: Element, value?: P) => ActionPayload<P>} action
	* @param {() => P} [get_value]
	* @returns {void}
	*/
	function action(dom, action, get_value) {
		effect(() => {
			var payload = untrack(() => action(dom, get_value?.()) || {});
			if (get_value && payload?.update) {
				var inited = false;
				/** @type {P} */
				var prev = {};
				render_effect(() => {
					var value = get_value();
					deep_read_state(value);
					if (inited && safe_not_equal(prev, value)) {
						prev = value;
						/** @type {Function} */ payload.update(value);
					}
				});
				inited = true;
			}
			if (payload?.destroy) return () => payload.destroy();
		});
	}
	// node_modules/svelte/src/internal/client/dom/elements/class.js
	/**
	* @param {Element} dom
	* @param {boolean | number} is_html
	* @param {string | null} value
	* @param {string} [hash]
	* @param {Record<string, any>} [prev_classes]
	* @param {Record<string, any>} [next_classes]
	* @returns {Record<string, boolean> | undefined}
	*/
	function set_class(dom, is_html, value, hash, prev_classes, next_classes) {
		var prev = dom[CLASS_CACHE];
		if (hydrating || prev !== value || prev === void 0 || false) {
			var next_class_name = to_class(value, hash, next_classes);
			if (!hydrating || next_class_name !== get_attribute(dom, "class")) {
				if (next_class_name == null) remove_attribute(dom, "class");
				else if (is_html) dom.className = next_class_name;
				else set_attribute$1(dom, "class", next_class_name);
			}
			/** @type {any} */ dom[CLASS_CACHE] = value;
		} else if (next_classes && prev_classes !== next_classes) for (var key in next_classes) {
			var is_present = !!next_classes[key];
			if (prev_classes == null || is_present !== !!prev_classes[key]) class_list_toggle(dom, key, is_present);
		}
		return next_classes;
	}
	// node_modules/svelte/src/internal/client/dom/elements/style.js
	/**
	* @param {Element & ElementCSSInlineStyle} dom
	* @param {Record<string, any>} prev
	* @param {Record<string, any>} next
	* @param {string} [priority]
	*/
	function update_styles(dom, prev = {}, next, priority) {
		for (var key in next) {
			var value = next[key];
			if (prev[key] !== value) {
				if (next[key] == null) style_remove_property(dom, key);
				else style_set_property(dom, key, value, priority);
			}
		}
	}
	/**
	* @param {Element & ElementCSSInlineStyle} dom
	* @param {string | null} value
	* @param {Record<string, any> | [Record<string, any>, Record<string, any>]} [prev_styles]
	* @param {Record<string, any> | [Record<string, any>, Record<string, any>]} [next_styles]
	*/
	function set_style(dom, value, prev_styles, next_styles) {
		var prev = dom[STYLE_CACHE];
		if (hydrating || prev !== value || false) {
			var next_style_attr = to_style(value, next_styles);
			if (!hydrating || next_style_attr !== get_attribute(dom, "style")) {
				if (next_style_attr == null) remove_attribute(dom, "style");
				else set_css_text(dom, next_style_attr);
			}
			/** @type {any} */ dom[STYLE_CACHE] = value;
		} else if (next_styles) {
			if (Array.isArray(next_styles)) {
				update_styles(dom, prev_styles?.[0], next_styles[0]);
				update_styles(dom, prev_styles?.[1], next_styles[1], "important");
			} else update_styles(dom, prev_styles, next_styles);
		}
		return next_styles;
	}
	// node_modules/svelte/src/internal/client/dom/elements/attributes.js
	/** @import { Effect } from '#client' */
	/** @import { Blocker } from '../../reactivity/async.js' */
	var IS_CUSTOM_ELEMENT = Symbol("is custom element");
	var IS_HTML = Symbol("is html");
	var LINK_TAG = IS_XHTML ? "link" : "LINK";
	/**
	* @param {Element} element
	* @param {string} attribute
	* @param {string | null} value
	* @param {boolean} [skip_warning]
	*/
	function set_attribute(element, attribute, value, skip_warning) {
		var attributes = get_attributes(element);
		if (hydrating) {
			attributes[attribute] = get_attribute(element, attribute);
			if (attribute === "src" || attribute === "srcset" || attribute === "href" && node_name(element) === LINK_TAG) {
				if (!skip_warning);
				return;
			}
		}
		var previous = attributes[attribute];
		if (previous === (attributes[attribute] = value)) return;
		if (value == null) remove_attribute(element, attribute);
		else if (typeof value !== "string" && get_setters(element).has(attribute)) element[attribute] = value;
		else if (!(hydrating && (typeof value === "number" || typeof value === "boolean") && previous === String(value))) set_attribute$1(element, attribute, value);
	}
	/**
	*
	* @param {Element} element
	*/
	function get_attributes(element) {
		return element[ATTRIBUTES_CACHE] ??= {
			[IS_CUSTOM_ELEMENT]: node_name(element).includes("-"),
			[IS_HTML]: current_renderer == null && element.namespaceURI === "http://www.w3.org/1999/xhtml"
		};
	}
	/** @type {Map<string, Set<string>>} */
	var setters_cache = /* @__PURE__ */ new Map();
	var empty_setters = /* @__PURE__ */ new Set();
	/** @param {Element} element */
	function get_setters(element) {
		if (current_renderer) return empty_setters;
		var is = get_attribute(element, "is");
		var cache_key = is || node_name(element);
		var setters = setters_cache.get(cache_key);
		if (setters) return setters;
		setters = /* @__PURE__ */ new Set();
		if (!customElements || !(is || cache_key.includes("-")) || customElements.get(is || cache_key.toLowerCase())) setters_cache.set(cache_key, setters);
		var descriptors;
		var proto = element;
		var element_proto = Element.prototype;
		while (element_proto !== proto) {
			descriptors = get_descriptors(proto);
			for (var key in descriptors) if (descriptors[key].set && key !== "innerHTML" && key !== "textContent" && key !== "innerText") setters.add(key);
			proto = get_prototype_of(proto);
		}
		return setters;
	}
	// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
	/** @import { Batch } from '../../../reactivity/batch.js' */
	/**
	* @param {HTMLInputElement} input
	* @param {() => unknown} get
	* @param {(value: unknown) => void} set
	* @returns {void}
	*/
	function bind_value(input, get, set = get) {
		var batches = /* @__PURE__ */ new WeakSet();
		listen_to_event_and_reset_event(input, "input", async (is_reset) => {
			/** @type {any} */
			var value = is_reset ? input.defaultValue : input.value;
			value = is_numberlike_input(input) ? to_number(value) : value;
			set(value);
			if (current_batch !== null) batches.add(current_batch);
			await tick();
			if (value !== (value = get())) {
				var start = input.selectionStart;
				var end = input.selectionEnd;
				var length = input.value.length;
				input.value = value ?? "";
				if (end !== null) {
					var new_length = input.value.length;
					if (start === end && end === length && new_length > length) {
						input.selectionStart = new_length;
						input.selectionEnd = new_length;
					} else {
						input.selectionStart = start;
						input.selectionEnd = Math.min(end, new_length);
					}
				}
			}
		});
		if (hydrating && input.defaultValue !== input.value || untrack(get) == null && input.value) {
			set(is_numberlike_input(input) ? to_number(input.value) : input.value);
			if (current_batch !== null) batches.add(current_batch);
		}
		render_effect(() => {
			var value = get();
			if (input === document.activeElement) {
				if (batches.has(view_batch)) return;
			}
			if (is_numberlike_input(input) && value === to_number(input.value)) return;
			if (input.type === "date" && !value && !input.value) return;
			if (value !== input.value) input.value = value ?? "";
		});
	}
	/**
	* @param {HTMLInputElement} input
	*/
	function is_numberlike_input(input) {
		var type = input.type;
		return type === "number" || type === "range";
	}
	/**
	* @param {string} value
	*/
	function to_number(value) {
		return value === "" ? null : +value;
	}
	// node_modules/svelte/src/internal/client/reactivity/store.js
	/**
	* Whether or not the prop currently being read is a store binding, as in
	* `<Child bind:x={$y} />`. If it is, we treat the prop as mutable even in
	* runes mode, and skip `binding_property_non_reactive` validation
	*/
	var is_store_binding = false;
	/**
	* Returns a tuple that indicates whether `fn()` reads a prop that is a store binding.
	* Used to prevent `binding_property_non_reactive` validation false positives and
	* ensure that these props are treated as mutable even in runes mode
	* @template T
	* @param {() => T} fn
	* @returns {[T, boolean]}
	*/
	function capture_store_binding(fn) {
		var previous_is_store_binding = is_store_binding;
		try {
			is_store_binding = false;
			return [fn(), is_store_binding];
		} finally {
			is_store_binding = previous_is_store_binding;
		}
	}
	// node_modules/svelte/src/internal/client/reactivity/props.js
	/** @import { Derived, Effect, Source } from './types.js' */
	/**
	* This function is responsible for synchronizing a possibly bound prop with the inner component state.
	* It is used whenever the compiler sees that the component writes to the prop, or when it has a default prop_value.
	* @template V
	* @param {Record<string, unknown>} props
	* @param {string} key
	* @param {number} flags
	* @param {V | (() => V)} [fallback]
	* @returns {(() => V | ((arg: V) => V) | ((arg: V, mutation: boolean) => V))}
	*/
	function prop(props, key, flags, fallback) {
		var runes = true;
		var bindable = (flags & 8) !== 0;
		var lazy = (flags & 16) !== 0;
		var fallback_value = fallback;
		var fallback_dirty = true;
		var fallback_signal = void 0;
		var get_fallback = () => {
			if (lazy && runes) {
				fallback_signal ??= /* @__PURE__ */ derived(fallback);
				return get(fallback_signal);
			}
			if (fallback_dirty) {
				fallback_dirty = false;
				fallback_value = lazy ? untrack(fallback) : fallback;
			}
			return fallback_value;
		};
		/** @type {((v: V) => void) | undefined} */
		let setter;
		if (bindable) {
			var is_entry_props = STATE_SYMBOL in props || LEGACY_PROPS in props;
			setter = get_descriptor(props, key)?.set ?? (is_entry_props && key in props ? (v) => props[key] = v : void 0);
		}
		/** @type {V} */
		var initial_value;
		var is_store_sub = false;
		if (bindable) [initial_value, is_store_sub] = capture_store_binding(() => props[key]);
		else initial_value = props[key];
		if (initial_value === void 0 && fallback !== void 0) {
			initial_value = get_fallback();
			if (setter) {
				if (runes) props_invalid_value(key);
				setter(initial_value);
			}
		}
		/** @type {() => V} */
		var getter;
		if (runes) getter = () => {
			var value = props[key];
			if (value === void 0) return get_fallback();
			fallback_dirty = true;
			return value;
		};
		else getter = () => {
			var value = props[key];
			if (value !== void 0) fallback_value = void 0;
			return value === void 0 ? fallback_value : value;
		};
		if (runes && (flags & 4) === 0) return getter;
		if (setter) {
			var legacy_parent = props.$$legacy;
			return (function(value, mutation) {
				if (arguments.length > 0) {
					if (!runes || !mutation || legacy_parent || is_store_sub)
 /** @type {Function} */ setter(mutation ? getter() : value);
					return value;
				}
				return getter();
			});
		}
		var d = ((flags & 1) !== 0 ? derived : derived_safe_equal)(getter);
		if (bindable) get(d);
		var parent_effect = active_effect;
		return (function(value, mutation) {
			if (arguments.length > 0) {
				const new_value = mutation ? get(d) : runes && bindable ? proxy(value) : value;
				set(d, new_value);
				if (fallback_value !== void 0) fallback_value = new_value;
				return value;
			}
			if ((parent_effect.f & 16384) !== 0) return d.v;
			return get(d);
		});
	}
	if (typeof HTMLElement === "function");
	// node_modules/svelte/src/index-client.js
	/** @import { ComponentContext, ComponentContextLegacy } from '#client' */
	/** @import { EventDispatcher } from './index.js' */
	/** @import { NotFunction } from './internal/types.js' */
	/**
	* `onMount`, like [`$effect`](https://svelte.dev/docs/svelte/$effect), schedules a function to run as soon as the component has been mounted to the DOM.
	* Unlike `$effect`, the provided function only runs once.
	*
	* It must be called during the component's initialisation (but doesn't need to live _inside_ the component;
	* it can be called from an external module). If a function is returned _synchronously_ from `onMount`,
	* it will be called when the component is unmounted.
	*
	* `onMount` functions do not run during [server-side rendering](https://svelte.dev/docs/svelte/svelte-server#render).
	*
	* @template T
	* @param {() => NotFunction<T> | Promise<NotFunction<T>> | (() => any)} fn
	* @returns {void}
	*/
	function onMount(fn) {
		if (component_context === null) lifecycle_outside_component("onMount");
		user_effect(() => {
			const cleanup = untrack(fn);
			if (typeof cleanup === "function") return cleanup;
		});
	}
	/**
	* Schedules a callback to run immediately before the component is unmounted.
	*
	* Out of `onMount`, `beforeUpdate`, `afterUpdate` and `onDestroy`, this is the
	* only one that runs inside a server-side component.
	*
	* @param {() => any} fn
	* @returns {void}
	*/
	function onDestroy(fn) {
		if (component_context === null) lifecycle_outside_component("onDestroy");
		onMount(() => () => untrack(fn));
	}
	// node_modules/svelte/src/internal/init-operations.js
	init_operations();
	// node_modules/svelte/src/internal/disclose-version.js
	if (typeof window !== "undefined") ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
	// src/lib/svg/Logo.svelte
	var root$30 = /* @__PURE__ */ from_svg(`<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0" y="0" viewBox="0 0 2078.496 2083.914" enable-background="new 0 0 2078.496 2083.914" xml:space="preserve"><rect x="769.659" y="772.445" fill-rule="evenodd" clip-rule="evenodd" fill="#660078" width="539.178" height="539.178"></rect><g><rect x="1308.837" y="772.445" fill-rule="evenodd" clip-rule="evenodd" fill="#EB008B" width="537.488" height="539.178"></rect><polygon fill="#EB008B" points="2045.015,1042.035 1845.324,1311.625 1845.324,772.446 	"></polygon></g><g><rect x="232.172" y="772.445" fill-rule="evenodd" clip-rule="evenodd" fill="#EB008B" width="537.487" height="539.178"></rect><polygon fill="#EB008B" points="33.481,1042.034 233.172,772.445 233.172,1311.623 	"></polygon></g><g><rect x="769.659" y="1311.624" fill-rule="evenodd" clip-rule="evenodd" fill="#6FCBDC" width="539.178" height="537.487"></rect><polygon fill="#6FCBDC" points="1039.248,2047.802 769.659,1848.111 1308.837,1848.111 	"></polygon></g><g><rect x="769.659" y="234.958" fill-rule="evenodd" clip-rule="evenodd" fill="#6FCBDC" width="539.178" height="537.487"></rect><polygon fill="#6FCBDC" points="1039.249,35.268 1308.837,235.958 769.659,235.958 	"></polygon></g></svg>`);
	function Logo($$anchor) {
		append($$anchor, root$30());
	}
	// src/utils/logger.js
	var PREFIX = "Dub+";
	function getTimeStamp() {
		return (/* @__PURE__ */ new Date()).toLocaleTimeString();
	}
	/**
	* @param {unknown[]} args
	*/
	function logInfo(...args) {
		console.log(`[${getTimeStamp()}] INFO - ${PREFIX}:`, ...args);
	}
	/**
	* @param {unknown[]} args
	*/
	function logDebug(...args) {
		console.debug(`[${getTimeStamp()}] DEBUG - ${PREFIX}:`, ...args);
	}
	/**
	* @param {unknown[]} args
	*/
	function logWarn(...args) {
		console.warn(`[${getTimeStamp()}] WARN - ${PREFIX}:`, ...args);
	}
	/**
	* @param {unknown[]} args
	*/
	function logError(...args) {
		console.error(`[${getTimeStamp()}] ERROR - ${PREFIX}:`, ...args);
	}
	// src/utils/waitFor.js
	/**
	* Checks for the existence of the provides properties
	* @param {() => boolean} callback a function that returns true when ready
	* @param {object} [options] options to pass
	* @param {number} [options.interval] how often to ping
	* @param {number} [options.seconds] how long to keep trying before failing, default 10, null or Infinity for no timeout
	* @return {Promise<void>}
	*/
	function waitFor(callback, options = {}) {
		const opts = Object.assign({}, {
			interval: 500,
			seconds: 10
		}, options);
		return new Promise((resolve, reject) => {
			if (!Number.isFinite(opts.seconds)) {
				if (callback()) {
					resolve();
					return;
				}
				const intervalId = window.setInterval(() => {
					if (callback()) {
						window.clearInterval(intervalId);
						resolve();
					}
				}, opts.interval);
				return;
			}
			let tryCount = 0;
			const tryLimit = opts.seconds * 1e3 / opts.interval;
			const check = () => {
				tryCount++;
				if (callback()) resolve();
				else if (tryCount < tryLimit) window.setTimeout(check, opts.interval);
				else reject();
			};
			check();
		});
	}
	// src/lib/actions/teleport.svelte.js
	var teleport = (node, initialParams) => {
		let { to, position = "append" } = initialParams;
		function init() {
			if (node.id) document.getElementById(node.id)?.remove();
			else logError("teleport node must have an id", node);
			const getTeleportContainer = () => typeof to === "string" ? document.querySelector(to) : to();
			waitFor(() => !!getTeleportContainer(), { seconds: 5 }).then(() => {
				const teleportContainer = getTeleportContainer();
				if (teleportContainer) {
					if (position === "append") teleportContainer.appendChild(node);
					else teleportContainer.prepend(node);
				}
			}).catch(() => {
				logError(`teleport container not found: ${to}`);
			});
		}
		init();
		return {
			update(newParams) {
				to = newParams.to;
				position = newParams.position ?? "append";
				init();
			},
			destroy() {
				node.remove();
			}
		};
	};
	// src/lib/menu/MenuIcon.svelte
	var root$29 = /* @__PURE__ */ from_html(`<button id="dubplus-menu-icon" type="button" aria-label="Dub+ menu" class="dubplus-icon svelte-4l9n7d"><!></button>`);
	function MenuIcon($$anchor, $$props) {
		push($$props, true);
		var button = root$29();
		Logo(child(button), {});
		reset$1(button);
		action(button, ($$node, $$action_arg) => teleport?.($$node, $$action_arg), () => ({ to: "body" }));
		delegated("click", button, () => {
			document.querySelector(".dubplus-menu")?.classList.toggle("dubplus-menu-open");
		});
		append($$anchor, button);
		pop();
	}
	delegate(["click"]);
	// src/utils/settings-migrate-v2.js
	/**
	* Migration function to convert old settings to new settings
	*
	* The big difference is the renaming of the keys for each option to remove
	* the unnecessary "dubplus-" prefix, and also normalize to all use hyphens
	* v1: "dubplus-autovote"
	* v2: "autovote"
	*
	* v1: "mention_notifications"
	* v2: "mention-notifications"
	*/
	var optionsKeyMap = {
		"dubplus-autovote": "autovote",
		"dubplus-afk": "afk",
		"dubplus-emotes": "emotes",
		"dubplus-autocomplete": "autocomplete",
		custom_mentions: "custom-mentions",
		"chat-cleaner": "chat-cleaner",
		mention_notifications: "mention-notifications",
		dubplus_pm_notifications: "pm-notifications",
		dj_notification: "dj-notification",
		"dubplus-dubs-hover": "dubs-hover",
		"dubplus-downdubs": "downdubs-in-chat",
		"dubplus-updubs": "updubs-in-chat",
		"dubplus-grabschat": "grabs-in-chat",
		"dubplus-snow": "snow",
		"dubplus-rain": "rain",
		"dubplus-fullscreen": "fullscreen",
		"dubplus-split-chat": "split-chat",
		"dubplus-video-only": "hide-chat",
		"dubplus-chat-only": "hide-video",
		"dubplus-hide-avatars": "hide-avatars",
		"dubplus-hide-bg": "hide-bg",
		"dubplus-show-timestamp": "show-timestamps",
		"dubplus-spacebar-mute": "spacebar-mute",
		warn_redirect: "warn-redirect",
		"dubplus-comm-theme": "community-theme",
		"dubplus-custom-css": "custom-css",
		"dubplus-custom-bg": "custom-bg",
		"dubplus-custom-notification-sound": "custom-notification-sound"
	};
	var customKeyMap = {
		customAfkMessage: optionsKeyMap["dubplus-afk"],
		custom_mentions: optionsKeyMap["custom_mentions"],
		chat_cleaner: optionsKeyMap["chat-cleaner"],
		dj_notification: optionsKeyMap["dj_notification"],
		css: optionsKeyMap["dubplus-custom-css"],
		bg: optionsKeyMap["dubplus-custom-bg"],
		notificationSound: optionsKeyMap["dubplus-custom-notification-sound"],
		"dubplus-custom-notification-sound": optionsKeyMap["dubplus-custom-notification-sound"]
	};
	/**
	*
	* @param {import("../types/global").Settings} oldSettings
	* @returns {import("../types/global").Settings}
	*/
	function migrate(oldSettings) {
		logInfo("Old Settings", oldSettings);
		/**
		* @type {import("../types/global").Settings}
		*/
		const newOptions = {
			options: {},
			menu: { ...oldSettings.menu },
			custom: {}
		};
		for (const [oldKey, boolValue] of Object.entries(oldSettings.options)) {
			const newKey = optionsKeyMap[oldKey];
			try {
				newOptions.options[newKey] = boolValue;
			} catch (e) {
				logError(
					"Error converting options",
					/** @type {Error} */
					e.message,
					oldKey,
					newKey,
					boolValue
				);
			}
		}
		for (const [oldKey, stringValue] of Object.entries(oldSettings.custom)) {
			const newKey = customKeyMap[oldKey];
			try {
				newOptions.custom[newKey] = stringValue;
			} catch (e) {
				logError(
					"Error converting custom",
					/** @type {Error} */
					e.message,
					oldKey,
					newKey,
					stringValue
				);
			}
		}
		return newOptions;
	}
	// src/lib/stores/settings.svelte.js
	var STORAGE_KEY_OLD = "dubplusUserSettings";
	var STORAGE_KEY_NEW = "dubplusUserSettingsV2";
	var defaults = {
		options: {},
		menu: {
			general: "open",
			"user-interface": "open",
			settings: "open",
			customize: "open",
			contact: "open"
		},
		custom: {}
	};
	function loadSettings() {
		try {
			const v2Settings = JSON.parse(localStorage.getItem(STORAGE_KEY_NEW) ?? "{}");
			if (v2Settings) return v2Settings;
		} catch (e) {
			logInfo("Error loading v2 settings, trying old settings. Error:", e);
		}
		try {
			const oldSettings = JSON.parse(localStorage.getItem(STORAGE_KEY_OLD) ?? "{}");
			if (oldSettings) return migrate(oldSettings);
		} catch (e) {
			logInfo("Error loading old settings:", e);
		}
		return {};
	}
	/**
	* @type {import("../../types/global").Settings}
	*/
	var settings = proxy(Object.assign({}, defaults, loadSettings()));
	function persist() {
		try {
			localStorage.setItem(STORAGE_KEY_NEW, JSON.stringify(settings));
		} catch (e) {
			logError("Error saving user settings:", e);
		}
	}
	/**
	*
	* @param {import("../../types/global").SettingsSections} section
	* @param {string} property
	* @param {any} value
	*/
	function saveSetting(section, property, value) {
		if (section === "options") {
			settings.options[property] = value;
			persist();
			return;
		}
		if (section === "custom") {
			settings.custom[property] = value;
			persist();
			return;
		}
		if (section === "menu") {
			settings.menu[property] = value;
			persist();
			return;
		}
		throw new Error(`Invalid section: "${section}"`);
	}
	// src/lib/svg/ChevronDown.svelte
	var root$28 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down preview-icon"><path d="m6 9 6 6 6-6"></path></svg>`);
	function ChevronDown($$anchor) {
		append($$anchor, root$28());
	}
	// src/lib/svg/ChevronRight.svelte
	var root$27 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right preview-icon"><path d="m9 18 6-6-6-6"></path></svg>`);
	function ChevronRight($$anchor) {
		append($$anchor, root$27());
	}
	// src/lib/menu/MenuHeader.svelte
	var root$26 = /* @__PURE__ */ from_html(`<button type="button" class="dubplus-menu-section-header svelte-ou161d"><p class="svelte-ou161d"> </p> <!></button>`);
	function MenuHeader($$anchor, $$props) {
		push($$props, true);
		/**
		* @typedef {object} MenuHeaderProps
		* @property {string} props.settingsId
		* @property {string} props.name
		*/
		/** @type {MenuHeaderProps} */
		let expanded = /* @__PURE__ */ state(true);
		user_effect(() => {
			if (settings.menu[$$props.settingsId] === "closed") set(expanded, false);
			else set(expanded, true);
		});
		function toggle() {
			settings.menu[$$props.settingsId] = settings.menu[$$props.settingsId] === "closed" ? "open" : "closed";
			saveSetting("menu", $$props.settingsId, settings.menu[$$props.settingsId]);
		}
		var button = root$26();
		var p = child(button);
		var text = only_child(p, true);
		var node = sibling(p, 2);
		var consequent = ($$anchor) => {
			ChevronDown($$anchor, {});
		};
		var alternate = ($$anchor) => {
			ChevronRight($$anchor, {});
		};
		if_block(node, ($$render) => {
			if (get(expanded)) $$render(consequent);
			else $$render(alternate, -1);
		});
		reset$1(button);
		template_effect(() => {
			set_attribute(button, "id", `dubplus-menu-section-header-${$$props.settingsId}`);
			set_attribute(button, "aria-expanded", get(expanded));
			set_attribute(button, "aria-controls", `dubplus-menu-section-${$$props.settingsId}`);
			set_text(text, $$props.name);
		});
		delegated("click", button, toggle);
		append($$anchor, button);
		pop();
	}
	delegate(["click"]);
	// src/lib/menu/MenuSection.svelte
	var root$25 = /* @__PURE__ */ from_html(`<ul class="dubplus-menu-section svelte-1njz3ux" role="region"><!></ul>`);
	function MenuSection($$anchor, $$props) {
		var ul = root$25();
		snippet(child(ul), () => $$props.children);
		reset$1(ul);
		template_effect(() => {
			set_attribute(ul, "id", `dubplus-menu-section-${$$props.settingsId}`);
			set_attribute(ul, "aria-labelledby", `dubplus-menu-section-header-${$$props.settingsId}`);
		});
		append($$anchor, ul);
	}
	// src/lib/menu/MenuLink.svelte
	var root$24 = /* @__PURE__ */ from_html(`<li class="dubplus-menu-icon svelte-705sau"><!> <a class="dubplus-menu-label svelte-705sau" target="_blank"> </a></li>`);
	function MenuLink($$anchor, $$props) {
		var li = root$24();
		var node = child(li);
		component(node, () => $$props.icon, ($$anchor, Icon_1) => {
			Icon_1($$anchor, {});
		});
		var a = sibling(node, 2);
		var text_1 = only_child(a, true);
		reset$1(li);
		template_effect(() => {
			set_attribute(a, "href", $$props.href);
			set_text(text_1, $$props.text);
		});
		append($$anchor, li);
	}
	// src/translation.js
	/**
	* @type {Record<string, Record<string, string>>}
	*/
	var translations = { en: {
		"Modal.confirm": "OK",
		"Modal.cancel": "Cancel",
		"Modal.close": "Close",
		"Modal.defaultValue": "Default Value",
		"Modal.validation.maxlength": "Value exceeds maximum length of {{maxlength}}",
		"SlashCommand.args": "Customize by adding arguments. Example: /afk I am away",
		"SlashCommand.invalid.value": "Invalid value for slash command",
		"Error.modal.title": "Dub+ Error",
		"Error.modal.loggedout": "You're not logged in. Please login to use Dub+.",
		"Error.unknown": "Something went wrong starting Dub+. Please refresh and try again.",
		"Loading.text": "Waiting for QueUp...",
		"Eta.tooltip.notInQueue": "You're not in the queue",
		"Eta.tootltip": "ETA: {{time}}",
		"SnoozeVideo.tooltip": "Hide video for current song",
		"SnoozeVideo.tooltip.undo": "Cancel hiding video for current song",
		"Notifcation.permission.title": "Desktop Notification",
		"Notification.permission.denied": "You have dismissed, or chosen to deny, the request to allow desktop notifications. If you change your mind, you will need to reset this in your browser's site settings.",
		"Notification.permission.notSupported": "Sorry this browser does not support desktop notifications.  Please update your browser to the lastest version",
		"Menu.title": "Dub+ Options",
		"general.title": "General",
		"user-interface.title": "User Interface",
		"settings.title": "Settings",
		"customize.title": "Customize",
		"contact.title": "Contact",
		"contact.bugs": "Report bugs on Discord",
		"Switch.on": "On",
		"Switch.off": "Off",
		"MenuItem.edit": "Edit",
		"autovote.label": "Autovote",
		"autovote.description": "Toggles auto upvoting for every song",
		"afk.label": "AFK Auto-respond",
		"afk.description": "Toggle Away from Keyboard and customize AFK message.",
		"afk.modal.title": "Custom AFK Message",
		"afk.modal.content": "Enter a custom \"Away From Keyboard\" [AFK] message here. Message will be prefixed with '[AFK]'",
		"afk.modal.placeholder": "Be right back!",
		"auto-afk.label": "Auto AFK",
		"auto-afk.description": "Automatically set yourself to AFK after a certain amount of time of inactivity",
		"auto-afk.modal.title": "Auto AFK Timer",
		"auto-afk.modal.content": "Enter the amount of time, in minutes, before you are set to AFK.",
		"auto-afk.modal.validation": "Please enter a whole number greater than 0",
		"auto-afk.modal.placeholder": "30",
		"auto-afk.modal.defaultValue": "30",
		"emotes.label": "Emotes",
		"emotes.description": "Adds Twitch, Bttv, and FrankerFacez emotes in chat.",
		"autocomplete.label": "Autocomplete Emoji",
		"autocomplete.description": "Toggle autocompleting emojis and emotes. Shows a preview box in the chat",
		"autocomplete.preview.a11y": "press up and down to navigate, press enter or tab to select, press esc to close",
		"autocomplete.preview.navigate": "navigate",
		"autocomplete.preview.select": "select",
		"autocomplete.preview.close": "close",
		"custom-mentions.label": "Custom Mentions",
		"custom-mentions.description": "Toggle using custom mentions to trigger sounds in chat",
		"custom-mentions.modal.title": "Custom Mentions",
		"custom-mentions.modal.content": "Add your custom mention triggers here (separate by comma)",
		"custom-mentions.modal.placeholder": "separate, custom mentions, by, comma, :heart:",
		"chat-cleaner.label": "Chat Cleaner",
		"chat-cleaner.description": "Help keep CPU stress down by setting a limit of how many chat messages to keep in the chat box, deleting older messages.",
		"chat-cleaner.modal.title": "Chat Cleaner",
		"chat-cleaner.modal.content": "Please specify the number of most recent chat items that will remain in your chat history",
		"chat-cleaner.modal.validation": "Please enter a whole number greater than, or equal to, 1",
		"chat-cleaner.modal.placeholder": "500",
		"collapsible-images.label": "Collapsible Images",
		"collapsible-images.description": "Make images in the chat collapsible",
		"mention-notifications.label": "Notification on Mentions",
		"mention-notifications.description": "Enable desktop notifications when a user mentions you in chat",
		"pm-notifications.label": "Notification on PM",
		"pm-notifications.description": "Enable desktop notifications when a user receives a private message",
		"pm-notifications.notification.title": "You have a new PM",
		"dj-notification.label": "DJ Notification",
		"dj-notification.description": "Get a notification when you are coming up to be the DJ",
		"dj-notification.modal.title": "DJ Notification",
		"dj-notification.modal.content": `Please specify the position in queue you want to be notified at. 
        "0" means you are on now.
        "1" means you're up next.
        "2" means you're two spots away from playing.
      `,
		"dj-notification.notification.title": "DJ Alert!",
		"dj-notification.notification.content": "You will be DJing shortly! Make sure your song is set!",
		"dj-notification.modal.validation": "Please enter a whole number greater than, or equal to, 0",
		"dj-notification.modal.placeholder": "2",
		"dj-notification.modal.defaultValue": "2",
		"dubs-hover.label": "Show Dubs on Hover",
		"dubs-hover.description": "Show who dubs a song when hovering over the dubs count",
		"dubs-hover.no-votes": "No {{dubType}}s have been casted yet!",
		"dubs-hover.no-grabs": "No one has grabbed this song yet!",
		"downdubs-in-chat.label": "Downdubs in Chat (mods only)",
		"downdubs-in-chat.description": "Toggle showing downdubs in the chat box (mods only)",
		"downdubs-in-chat.chat-message": "@{{username}} has downdubbed your song {{song_name}}",
		"updubs-in-chat.label": "Updubs in Chat",
		"updubs-in-chat.description": "Toggle showing updubs in the chat box",
		"updubs-in-chat.chat-message": "@{{username}} has updubbed your song {{song_name}}",
		"snow.label": "Snow",
		"snow.description": "Make it snow!",
		"rain.label": "Rain",
		"rain.description": "Make it rain!",
		"fullscreen.label": "Fullscreen",
		"fullscreen.description": "Toggle fullscreen video mode",
		"split-chat.label": "Split Chat",
		"split-chat.description": "Toggle Split Chat UI enhancement",
		"hide-chat.label": "Hide Chat",
		"hide-chat.description": "Toggles hiding the chat box",
		"hide-video.label": "Hide Video",
		"hide-video.description": "Toggles hiding the video box",
		"hide-avatars.label": "Hide Avatars",
		"hide-avatars.description": "Toggle hiding user avatars in the chat box",
		"hide-bg.label": "Hide Background",
		"hide-bg.description": "Toggle hiding background image",
		"show-timestamps.label": "Show Timestamps",
		"show-timestamps.description": "Toggle always showing chat message timestamps",
		"flip-interface.label": "Flip Interface",
		"flip-interface.description": "Swap the video and chat positions",
		"pin-menu.label": "Pin Menu",
		"pin-menu.description": "Pin the Dub+ menu to the left or right side. Use the action button to toggle which side it is pinned to. Only works in the non-mobile view",
		"pin-menu.secondaryAction.description": "Click to toggle between pinning to the left or right side",
		"pin-room-queue.label": "Pin Room Queue",
		"pin-room-queue.description": "Pin the room queue under the video so that it stays visible at all times. Only works in the non-mobile view",
		"spacebar-mute.label": "Spacebar Mute",
		"spacebar-mute.description": "Turn on/off the ability to mute current song with the spacebar",
		"warn-redirect.label": "Warn on Navigation",
		"warn-redirect.description": "Warns you when accidentally clicking on a link that takes you out of QueUp",
		"community-theme.label": "Community Theme",
		"community-theme.description": "Toggle Community CSS theme",
		"custom-css.label": "Custom CSS",
		"custom-css.description": "Add your own custom CSS.",
		"custom-css.modal.title": "Custom CSS",
		"custom-css.modal.content": "Enter a url location for your custom css",
		"custom-css.modal.placeholder": "https://example.com/example.css",
		"custom-css.modal.validation": "Invalid URL",
		"custom-bg.label": "Custom Background",
		"custom-bg.description": "Add your own custom background.",
		"custom-bg.modal.title": "Custom Background Image",
		"custom-bg.modal.content": "Enter the full URL of an image. We recommend using a .jpg file. Leave blank to remove the current background image",
		"custom-bg.modal.placeholder": "https://example.com/big-image.jpg",
		"custom-notification-sound.label": "Custom Notification Sound",
		"custom-notification-sound.description": "Change the notification sound to a custom one.",
		"custom-notification-sound.modal.title": "Custom Notification Sound",
		"custom-notification-sound.modal.content": "Enter the full URL of a sound file. We recommend using an .mp3 file. Leave blank to go back to QueUp's default sound",
		"custom-notification-sound.modal.placeholder": "https://example.com/sweet-sound.mp3",
		"custom-notification-sound.modal.validation": "Can't play sound from this URL. Please enter a valid URL to an MP3 file.",
		"grab-response.label": "Grab Response",
		"grab-response.description": "Sends a chat message when you grab a song",
		"grab-response.modal.title": "Grab Response",
		"grab-response.modal.content": "Enter a message to send when you grab a song",
		"grab-response.modal.placeholder": "Thanks for the song!",
		"keep-awake.label": "Keep Awake",
		"keep-awake.description": "Prevent your device from going to sleep"
	} };
	// src/lib/stores/i18n.svelte.js
	var locale = proxy({ current: "en" });
	Object.keys(translations);
	function translate(loc, key, vars = {}) {
		if (!key) {
			logError("No translation key provided", {
				locale: loc,
				key,
				vars
			});
			return "";
		}
		const normalizedLocale = normalizeLocale(loc);
		let text = translations[normalizedLocale]?.[key];
		if (!text && normalizedLocale !== "en") text = translations["en"][key];
		if (!text) {
			logError(`No translation found for ${normalizedLocale}.${key}`);
			return key;
		}
		Object.keys(vars).forEach((item) => {
			const regex = new RegExp(`{{${item}}}`, "g");
			text = text.replace(regex, () => String(vars[item]));
		});
		return text;
	}
	/**
	*
	* @param {string} [key]
	* @param {Record<string, string|number|boolean>} [vars]
	* @returns
	*/
	function t(key, vars = {}) {
		return translate(locale.current, key, vars);
	}
	/**
	* @param {string} loc
	* @returns {string}
	*/
	function normalizeLocale(loc) {
		if (loc.toLowerCase().startsWith("en")) return "en";
		return loc;
	}
	// src/lib/svg/IconBug.svelte
	var root$23 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M256 0c53 0 96 43 96 96l0 3.6c0 15.7-12.7 28.4-28.4 28.4l-135.1 0c-15.7 0-28.4-12.7-28.4-28.4l0-3.6c0-53 43-96 96-96zM41.4 105.4c12.5-12.5 32.8-12.5 45.3 0l64 64c.7 .7 1.3 1.4 1.9 2.1c14.2-7.3 30.4-11.4 47.5-11.4l112 0c17.1 0 33.2 4.1 47.5 11.4c.6-.7 1.2-1.4 1.9-2.1l64-64c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3l-64 64c-.7 .7-1.4 1.3-2.1 1.9c6.2 12 10.1 25.3 11.1 39.5l64.3 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-64 0c0 24.6-5.5 47.8-15.4 68.6c2.2 1.3 4.2 2.9 6 4.8l64 64c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0l-63.1-63.1c-24.5 21.8-55.8 36.2-90.3 39.6L272 240c0-8.8-7.2-16-16-16s-16 7.2-16 16l0 239.2c-34.5-3.4-65.8-17.8-90.3-39.6L86.6 502.6c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l64-64c1.9-1.9 3.9-3.4 6-4.8C101.5 367.8 96 344.6 96 320l-64 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l64.3 0c1.1-14.1 5-27.5 11.1-39.5c-.7-.6-1.4-1.2-2.1-1.9l-64-64c-12.5-12.5-12.5-32.8 0-45.3z"></path></svg>`);
	function IconBug($$anchor) {
		append($$anchor, root$23());
	}
	// src/lib/svg/IconReddit.svelte
	var root$22 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96C0 60.7 28.7 32 64 32zM305.9 166.4c20.6 0 37.3-16.7 37.3-37.3s-16.7-37.3-37.3-37.3c-18 0-33.1 12.8-36.6 29.8c-30.2 3.2-53.8 28.8-53.8 59.9l0 .2c-32.8 1.4-62.8 10.7-86.6 25.5c-8.8-6.8-19.9-10.9-32-10.9c-28.9 0-52.3 23.4-52.3 52.3c0 21 12.3 39 30.1 47.4c1.7 60.7 67.9 109.6 149.3 109.6s147.6-48.9 149.3-109.7c17.7-8.4 29.9-26.4 29.9-47.3c0-28.9-23.4-52.3-52.3-52.3c-12 0-23 4-31.9 10.8c-24-14.9-54.3-24.2-87.5-25.4l0-.1c0-22.2 16.5-40.7 37.9-43.7l0 0c3.9 16.5 18.7 28.7 36.3 28.7zM155 248.1c14.6 0 25.8 15.4 25 34.4s-11.8 25.9-26.5 25.9s-27.5-7.7-26.6-26.7s13.5-33.5 28.1-33.5zm166.4 33.5c.9 19-12 26.7-26.6 26.7s-25.6-6.9-26.5-25.9c-.9-19 10.3-34.4 25-34.4s27.3 14.6 28.1 33.5zm-42.1 49.6c-9 21.5-30.3 36.7-55.1 36.7s-46.1-15.1-55.1-36.7c-1.1-2.6 .7-5.4 3.4-5.7c16.1-1.6 33.5-2.5 51.7-2.5s35.6 .9 51.7 2.5c2.7 .3 4.5 3.1 3.4 5.7z"></path></svg>`);
	function IconReddit($$anchor) {
		append($$anchor, root$22());
	}
	// src/lib/svg/IconFacebook.svelte
	var root$21 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M64 32C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64h98.2V334.2H109.4V256h52.8V222.3c0-87.1 39.4-127.5 125-127.5c16.2 0 44.2 3.2 55.7 6.4V172c-6-.6-16.5-1-29.6-1c-42 0-58.2 15.9-58.2 57.2V256h83.6l-14.4 78.2H255V480H384c35.3 0 64-28.7 64-64V96c0-35.3-28.7-64-64-64H64z"></path></svg>`);
	function IconFacebook($$anchor) {
		append($$anchor, root$21());
	}
	// src/lib/svg/IconTwitter.svelte
	var root$20 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M64 32C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64H384c35.3 0 64-28.7 64-64V96c0-35.3-28.7-64-64-64H64zM351.3 199.3v0c0 86.7-66 186.6-186.6 186.6c-37.2 0-71.7-10.8-100.7-29.4c5.3 .6 10.4 .8 15.8 .8c30.7 0 58.9-10.4 81.4-28c-28.8-.6-53-19.5-61.3-45.5c10.1 1.5 19.2 1.5 29.6-1.2c-30-6.1-52.5-32.5-52.5-64.4v-.8c8.7 4.9 18.9 7.9 29.6 8.3c-9-6-16.4-14.1-21.5-23.6s-7.8-20.2-7.7-31c0-12.2 3.2-23.4 8.9-33.1c32.3 39.8 80.8 65.8 135.2 68.6c-9.3-44.5 24-80.6 64-80.6c18.9 0 35.9 7.9 47.9 20.7c14.8-2.8 29-8.3 41.6-15.8c-4.9 15.2-15.2 28-28.8 36.1c13.2-1.4 26-5.1 37.8-10.2c-8.9 13.1-20.1 24.7-32.9 34c.2 2.8 .2 5.7 .2 8.5z"></path></svg>`);
	function IconTwitter($$anchor) {
		append($$anchor, root$20());
	}
	// src/lib/sections/Contact.svelte
	var root$19 = /* @__PURE__ */ from_html(`<!> <!> <!> <!>`, 1);
	var root_1$5 = /* @__PURE__ */ from_html(`<!> <!>`, 1);
	function Contact($$anchor, $$props) {
		push($$props, true);
		var fragment = root_1$5();
		var node = first_child(fragment);
		{
			let $0 = /* @__PURE__ */ user_derived(() => t("contact.title"));
			MenuHeader(node, {
				settingsId: "contact",
				get name() {
					return get($0);
				}
			});
		}
		MenuSection(sibling(node, 2), {
			settingsId: "contact",
			children: ($$anchor, $$slotProps) => {
				var fragment_1 = root$19();
				var node_2 = first_child(fragment_1);
				{
					let $0 = /* @__PURE__ */ user_derived(() => t("contact.bugs"));
					MenuLink(node_2, {
						get icon() {
							return IconBug;
						},
						href: "https://discord.gg/XUkG3Qy",
						get text() {
							return get($0);
						}
					});
				}
				var node_3 = sibling(node_2, 2);
				MenuLink(node_3, {
					get icon() {
						return IconReddit;
					},
					href: "https://www.reddit.com/r/DubPlus/",
					text: "Reddit"
				});
				var node_4 = sibling(node_3, 2);
				MenuLink(node_4, {
					get icon() {
						return IconFacebook;
					},
					href: "https://facebook.com/DubPlusScript",
					text: "Facebook"
				});
				MenuLink(sibling(node_4, 2), {
					get icon() {
						return IconTwitter;
					},
					href: "https://twitter.com/DubPlusScript",
					text: "Twitter"
				});
				append($$anchor, fragment_1);
			},
			$$slots: { default: true }
		});
		append($$anchor, fragment);
		pop();
	}
	// src/lib/menu/Switch.svelte
	var root$18 = /* @__PURE__ */ from_html(`<div role="switch" tabindex="0" class="svelte-1g2jwmf"><span class="dubplus-switch svelte-1g2jwmf"><span class="svelte-1g2jwmf"></span></span> <span class="dubplus-switch-label svelte-1g2jwmf"> </span></div>`);
	function Switch($$anchor, $$props) {
		push($$props, true);
		/**
		* @typedef {object} SwitchProps
		* @property {string} label
		* @property {string} optionId
		* @property {boolean} [disabled]
		* @property {(state: boolean) => void} onToggle
		*/
		/**
		* @type {SwitchProps} props
		*/
		function toggleOption() {
			settings.options[$$props.optionId] = !settings.options[$$props.optionId];
			$$props.onToggle(settings.options[$$props.optionId]);
		}
		/**
		* @param {KeyboardEvent} event
		*/
		function handleKeydown(event) {
			if ($$props.disabled) return;
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				toggleOption();
			}
		}
		function handleClick() {
			if ($$props.disabled) return;
			toggleOption();
		}
		var div = root$18();
		var text = only_child(sibling(child(div), 2), true);
		reset$1(div);
		template_effect(() => {
			set_attribute(div, "aria-disabled", $$props.disabled ? "true" : "false");
			set_attribute(div, "aria-checked", settings.options[$$props.optionId] ? "true" : "false");
			set_text(text, $$props.label);
		});
		delegated("click", div, handleClick);
		delegated("keydown", div, handleKeydown);
		append($$anchor, div);
		pop();
	}
	delegate(["click", "keydown"]);
	// src/lib/svg/IconPencil.svelte
	var root$17 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M410.3 231l11.3-11.3-33.9-33.9-62.1-62.1L291.7 89.8l-11.3 11.3-22.6 22.6L58.6 322.9c-10.4 10.4-18 23.3-22.2 37.4L1 480.7c-2.5 8.4-.2 17.5 6.1 23.7s15.3 8.5 23.7 6.1l120.3-35.4c14.1-4.2 27-11.8 37.4-22.2L387.7 253.7 410.3 231zM160 399.4l-9.1 22.7c-4 3.1-8.5 5.4-13.3 6.9L59.4 452l23-78.1c1.4-4.9 3.8-9.4 6.9-13.3l22.7-9.1 0 32c0 8.8 7.2 16 16 16l32 0zM362.7 18.7L348.3 33.2 325.7 55.8 314.3 67.1l33.9 33.9 62.1 62.1 33.9 33.9 11.3-11.3 22.6-22.6 14.5-14.5c25-25 25-65.5 0-90.5L453.3 18.7c-25-25-65.5-25-90.5 0zm-47.4 168l-144 144c-6.2 6.2-16.4 6.2-22.6 0s-6.2-16.4 0-22.6l144-144c6.2-6.2 16.4-6.2 22.6 0s6.2 16.4 0 22.6z"></path></svg>`);
	function IconPencil($$anchor) {
		append($$anchor, root$17());
	}
	// src/lib/api.js
	/**
	* QueUp API wrappers
	*/
	var apiBase = window.location.hostname.includes("staging") ? "https://staging-api.queup.dev" : "https://api.queup.net";
	/**
	* @param {string} userid
	*/
	function userData(userid) {
		return `${apiBase}/user/${userid}`;
	}
	/**
	*
	* @param {string} roomId
	*/
	function activeDubs(roomId) {
		return `${apiBase}/room/${roomId}/playlist/active/dubs`;
	}
	/**
	* @param {string} userid
	*/
	function userImage(userid) {
		return `${apiBase}/user/${userid}/image`;
	}
	/**
	*
	* @param {string} roomId
	* @returns
	*/
	function usersInRoom(roomId) {
		return `${apiBase}/room/${roomId}/users`;
	}
	// src/events-constants.js
	/**
	* Every QueUp event Dub+ listens to, split by which emitter it comes from.
	*/
	/**
	* QueUp's app-level lifecycle events, via `window.QueUp.on/off`.
	* @satisfies {Record<string, keyof import('./types/global').QueUpEventMap>}
	*/
	var QUEUP_EVENT = {
		/** The signed-in user's id or username changes - login, logout, or a rename */
		SESSION_CHANGED: "session:changed",
		/** A room finishes loading (including switching rooms) */
		ROOM_JOINED: "room:joined",
		/** The user left a room. */
		ROOM_LEFT: "room:left",
		/**
		* The room's active song or its DJ changes, including to/from nothing playing.
		*
		* Not fired for vote counts ticking up on the same song.
		*
		* `startTime` is how many seconds into the song playback was when the change
		* was seen, not a live position
		*
		* Prefer this over `REALTIME_EVENT.PLAYLIST_UPDATE`, which also fires for
		* queue joins and reorders.
		*/
		SONG_CHANGED: "room:song-changed",
		/**
		* The resolved DJ changes. Just the DJ half of room:song-changed, for
		* scripts that only care who's playing */
		DJ_CHANGED: "room:dj-changed"
	};
	/**
	* QueUp's realtime socket feed, via `window.QueUp.realtime.on/off`.
	*/
	var REALTIME_EVENT = {
		/** When a user in the room up/down dubs a song. */
		DUB: "realtime:room_playlist-dub",
		/** When a user in the room grabs a song. */
		GRAB: "realtime:room_playlist-queue-update-grabs",
		/** When a user leaves the room. */
		USER_LEAVE: "realtime:user-leave",
		/** When a user joins the room. */
		USER_JOIN: "realtime:user-join",
		/**
		* When the room playlist updates. Many things can trigger this.
		* - the next track plays
		* - someone joins the queue
		* - someone leaves the queue
		* - someone changes the order of the queue
		* - someone changes their song in the queue
		*/
		PLAYLIST_UPDATE: "realtime:room_playlist-update",
		/** When any chat message arrives in the chat. */
		CHAT_MESSAGE: "realtime:chat-message",
		/** When a chat message is deleted by a moderator. */
		DELETE_CHAT_MESSAGE: "realtime:delete-chat-message",
		/** When user receives a private message. */
		NEW_PM_MESSAGE: "realtime:new-message"
	};
	// src/lib/queup.ui.js
	var mobileBreakpoint = "(max-width: 768px)";
	var CHAT_INPUT_CONTAINER = "[data-queup=\"chat-input-container\"] [contenteditable]";
	/**
	* @returns {HTMLDivElement | null}
	*/
	function getChatInput() {
		return document.querySelector(CHAT_INPUT_CONTAINER);
	}
	/**
	* @returns {HTMLDivElement | null}
	*/
	function getBackgroundImage() {
		return document.querySelector("[data-queup=\"background-image\"]");
	}
	/**
	* @returns {HTMLIFrameElement | null}
	*/
	function getPlayerIframe() {
		return document.querySelector("[data-queup=\"video-player\"] iframe");
	}
	/**
	* @returns {HTMLDivElement | null}
	*/
	function getPrivateMessageButton() {
		return document.querySelector("[data-queup=\"private-messages-button\"]");
	}
	/**
	* @returns {HTMLButtonElement | null | undefined}
	*/
	function getDubUp() {
		return document.querySelector("[data-queup=\"updub-button\"]");
	}
	/**
	* @returns {HTMLButtonElement | null | undefined}
	*/
	function getDubDown() {
		return document.querySelector("[data-queup=\"downdub-button\"]");
	}
	/**
	* aka the Grab button
	* @returns {HTMLButtonElement | null | undefined}
	*/
	function getAddToPlaylist() {
		return document.querySelector("[data-queup=\"grab-button\"]");
	}
	function getPlayerButtonsContainer() {
		return document.querySelector("[data-queup=\"player-controls\"] div:has([data-queup=\"player-snooze-toggle\"])");
	}
	/**
	*
	* @returns {HTMLButtonElement | null}
	*/
	function getRoomQueueButton() {
		return document.querySelector("[data-queup=\"room-queue-button\"]");
	}
	/**
	*
	* @returns {Element | null}
	*/
	function getRoomQueueContainer() {
		return document.querySelector("[style^=\"grid-area: main\"]:has([data-queup=\"room-queue\"])");
	}
	/**
	*
	* @returns {HTMLButtonElement | null | undefined}
	*/
	function getRoomQueueCloseButton() {
		return getRoomQueueContainer()?.querySelector("button[aria-label=\"Close\"]");
	}
	// src/lib/queup.v2.js
	/**
	* Wrappers around QueUp's internal API (window.QueUp)
	*
	* Queup extension API documentation:
	* https://gitlab.com/queup/extension-sdk/-/blob/main/README.md
	*/
	/**
	* The currently logged in user, or null when logged out.
	* @returns {{ id: string; username: string } | null}
	*/
	function getUser() {
		return window.QueUp.session.getUser();
	}
	/**
	* The id of the currently logged in user.
	* @returns {string}
	*/
	function getUserId() {
		return getUser()?.id || "";
	}
	/**
	* The name of the currently logged in user.
	* @returns {string}
	*/
	function getUserName() {
		return getUser()?.username || "";
	}
	/**
	* @returns {string} the current room's id, or '' when we're not in a room
	*/
	function getRoomId() {
		return window.QueUp.room.getRoomId() || "";
	}
	/**
	* @returns {ReturnType<import('../types/global').QueUp['room']['getCurrentSong']>}
	*/
	function getCurrentSong() {
		return window.QueUp.room.getCurrentSong();
	}
	function toggleMute() {
		const player = window.QueUp.room.player;
		if (player.isMuted()) player.unmute();
		else player.mute();
	}
	/**
	* There's no vote in the official API yet, so this is still a DOM click.
	*/
	function clickVoteUp() {
		getDubUp()?.click();
	}
	/**
	*
	* @returns {{ minutes: number, seconds: number }} time left in the currently playing song
	*/
	function getRemainingTimeForCurrentSong() {
		const { durationSeconds, played } = getCurrentSong() || {};
		if (!played || !durationSeconds) return {
			minutes: 0,
			seconds: 0
		};
		const remainingSeconds = Math.max(0, durationSeconds - (Date.now() - played) / 1e3);
		return {
			minutes: Math.floor(remainingSeconds / 60),
			seconds: Math.floor(remainingSeconds % 60)
		};
	}
	/**
	* Store all attached handlers so that we can clear them later with {@link reset}
	* @type {Map<string, Set<(arg: any) => void>>}
	*/
	var event_handlers = /* @__PURE__ */ new Map();
	/**
	* QueUp's app lifecycle events, as opposed to the realtime socket feed.
	* @param {keyof import('../types/global').QueUpEventMap} eventName one of {@link QUEUP_EVENT}
	* @param {(data: any) => void} handler
	*/
	function onQueup(eventName, handler) {
		if (!event_handlers.has(eventName)) event_handlers.set(eventName, /* @__PURE__ */ new Set());
		event_handlers.get(eventName)?.add(handler);
		window.QueUp.on(eventName, handler);
	}
	/**
	* @param {keyof import('../types/global').QueUpEventMap} eventName one of {@link QUEUP_EVENT}
	* @param {(data: any) => void} handler must be the same reference passed to
	* {@link onQueup}
	*/
	function offQueup(eventName, handler) {
		event_handlers.get(eventName)?.delete(handler);
		window.QueUp.off(eventName, handler);
	}
	/**
	* QueUp's realtime socket feed.
	* @param {string} eventName one of {@link REALTIME_EVENT}
	* @param {(data: any) => void} handler
	*/
	function onRealtime(eventName, handler) {
		if (!event_handlers.has(eventName)) event_handlers.set(eventName, /* @__PURE__ */ new Set());
		event_handlers.get(eventName)?.add(handler);
		window.QueUp.realtime.on(eventName, handler);
	}
	/**
	* @param {string} eventName one of {@link REALTIME_EVENT}
	* @param {(data: any) => void} handler must be the same reference passed to
	* {@link onRealtime}
	*/
	function offRealtime(eventName, handler) {
		event_handlers.get(eventName)?.delete(handler);
		window.QueUp.realtime.off(eventName, handler);
	}
	function clearAllEventHandlers() {
		for (const [eventName, handlers] of event_handlers) for (const handler of handlers) {
			offRealtime(eventName, handler);
			offQueup(eventName, handler);
		}
		event_handlers.clear();
	}
	/**
	* @return {boolean} true if QueUp is ready to be used, false if it's still booting
	*/
	function isQueupReady() {
		return window.QueUp?.session?.isLoggedIn() && !!window.QueUp?.session?.getUser()?.id && !!window.QueUp?.room?.getRoomId();
	}
	// src/utils/modcheck.js
	/**
	* Check if a user is at least a mod or above
	* @param {string} userid
	*/
	function isMod(userid) {
		if (!window.dubplus?.roomUsers) {
			logWarn("isMod: roomUsers map is not initialized, returning false. userid: " + userid);
			return false;
		}
		const user = window.dubplus.roomUsers?.get(userid);
		if (!user) return false;
		return user.role.rights.includes("skip");
	}
	/**
	* @param {string} roomId
	*/
	async function loadUserData(roomId) {
		try {
			return (await (await fetch(usersInRoom(roomId))).json()).data;
		} catch (error) {
			logError("Failed to load user data for roomId: " + roomId, error);
		}
	}
	/**
	*
	* @param {import('../types/api-response').RoomUser[] | undefined} roomUsers
	*/
	function processUserData(roomUsers = []) {
		window.dubplus = window.dubplus || {};
		window.dubplus.roomUsers = window.dubplus.roomUsers || /* @__PURE__ */ new Map();
		roomUsers.forEach((user) => {
			const simplifiedUser = {
				userid: user.userid,
				username: user._user.username,
				role: {
					type: user.roleid?.type || "",
					label: user.roleid?.label || "",
					rights: user.roleid?.rights || []
				}
			};
			window.dubplus.roomUsers?.set(user.userid, simplifiedUser);
		});
	}
	/**
	*
	* @param {import('../types/events').UserJoinEvent} e
	*/
	function onUserJoin(e) {
		if (window.dubplus.roomUsers) window.dubplus.roomUsers.set(e.user.userInfo.userid, {
			userid: e.user.userInfo.userid,
			username: e.user.username,
			role: {
				type: e.roomUser.roleid?.type || "",
				label: e.roomUser.roleid?.label || "",
				rights: e.roomUser.roleid?.rights || []
			}
		});
		else logWarn("User joined but roomUsers map is not initialized");
	}
	/**
	*
	* @param {string} roomId
	*/
	async function setupModCheck(roomId) {
		await loadUserData(roomId).then(processUserData);
		onRealtime(REALTIME_EVENT.USER_JOIN, onUserJoin);
	}
	/**
	* do this when unmounting or changing rooms
	*/
	async function teardownModCheck() {
		offRealtime(REALTIME_EVENT.USER_JOIN, onUserJoin);
		window.dubplus.roomUsers?.clear();
	}
	// src/lib/stores/modalState.svelte.js
	var modalState = proxy({
		id: "",
		open: false,
		title: "Dub+",
		content: "",
		value: "",
		placeholder: "",
		defaultValue: "",
		maxlength: 999,
		validation: () => {
			return true;
		},
		onConfirm: () => {
			return true;
		},
		onCancel: () => {}
	});
	/**
	*
	* @param {import('../../types/global').ModalProps} nextState
	*/
	function updateModalState(nextState) {
		modalState.open = nextState.open ?? false;
		modalState.title = nextState.title || "Dub+";
		modalState.content = nextState.content || "";
		modalState.value = nextState.value || "";
		modalState.placeholder = nextState.placeholder || "";
		modalState.defaultValue = nextState.defaultValue || "";
		modalState.maxlength = nextState.maxlength || 999;
		modalState.onConfirm = nextState.onConfirm;
		modalState.onCancel = nextState.onCancel;
		modalState.validation = nextState.validation || (() => true);
	}
	// src/utils/module-setup-utils.js
	/**
	*
	* @param {import("../lib/modules/module").DubPlusModule} module
	* @returns {import('../types/global').ExternalChatCommand}
	*/
	function getCommandConfig(module) {
		const description = [t(module.description)];
		if (module.custom) description.push(t("SlashCommand.args"));
		/**
		* @type {import('../types/global').ExternalChatCommand}
		*/
		const chatCommandConfig = {
			name: module.id,
			usage: `/${module.id}`,
			description: description.join(" "),
			appName: "Dub+",
			run: (context) => {
				/**
				* Example usage:
				* /afk -> this will just toggle on/off the option
				* /afk I am away -> this will set the custom message for the afk module and turn it on.
				*   Note: You can't clear a custom message from the slash commands, that still needs to be
				*   done through the UI.
				*
				* Updating the custom settings should follow the same rules:
				* - It must pass the custom validation if one is defined.
				* - It must not exceed the maximum length defined for the custom setting.
				* - If it successfully saves the custom setting, it should turn on the option if it's not on already.
				* - If trying to turn a module on that requires a custom setting and that setting is not set, it should
				*   display the customization modal. This mimics the behavior of the UI.
				*/
				logDebug(`/${module.id} context:`, context);
				if (typeof module.onClick === "function") {
					module.onClick();
					return;
				}
				const argsValue = context.args?.trim();
				const current = settings.options[module.id];
				if (argsValue) applyCustomArgs(module, argsValue, current);
				else toggleModule(module, current);
			}
		};
		if (module.custom) chatCommandConfig.argSlots = ["text"];
		return chatCommandConfig;
	}
	/**
	* Validates a custom setting value supplied via slash command args and, if valid,
	* saves it and turns the module on (if it isn't already). Shows an alert on failure.
	* @param {import("../lib/modules/module").DubPlusModule} module
	* @param {string} argsValue
	* @param {boolean} isOn - Whether the module is currently on.
	*/
	function applyCustomArgs(module, argsValue, isOn) {
		const maxLength = Math.min(module.custom?.maxlength ?? 999, 999);
		const validationResult = module.custom?.validation ? module.custom.validation(argsValue) : true;
		const exceedsMaxLength = argsValue.length > maxLength;
		if (validationResult !== true || exceedsMaxLength) {
			const errorMessages = [t("SlashCommand.invalid.value")];
			if (typeof validationResult === "string") errorMessages.push(validationResult);
			if (exceedsMaxLength) errorMessages.push(t("Modal.validation.maxlength", { maxlength: Math.min(module.custom?.maxlength ?? 999, 999) }));
			window.alert(errorMessages.join("\n"));
			return;
		}
		saveSetting("custom", module.id, argsValue);
		if (!isOn) {
			saveSetting("options", module.id, true);
			module.turnOn?.();
		}
	}
	/**
	* Toggles a module on/off.
	* If module requires a custom setting that hasn't been set, it will open the
	* customization modal (mimicking the behavior of the UI).
	* @param {import("../lib/modules/module").DubPlusModule} module
	* @param {boolean} isOn - Whether the module is currently on.
	*/
	function toggleModule(module, isOn) {
		if (module.custom && !settings.custom[module.id]) {
			openEditModal(module.id, module.custom, () => saveSetting("options", module.id, false));
			return;
		}
		saveSetting("options", module.id, !isOn);
		if (isOn) module.turnOff?.();
		else module.turnOn?.();
	}
	/**
	* @param {import("../lib/modules/module").DubPlusModule['id']} id - The ID of the module being edited.
	* @param {import("../lib/modules/module").DubPlusModule['custom']} customize
	* @param {import("../lib/modules/module").DubPlusModule['turnOff']} turnOff - The function to turn off the module.
	*/
	function openEditModal(id, customize, turnOff) {
		updateModalState({
			title: t(customize?.title),
			content: t(customize?.content),
			placeholder: t(customize?.placeholder),
			defaultValue: customize?.defaultValue ? t(customize.defaultValue) : "",
			maxlength: customize?.maxlength,
			value: settings.custom[id] || "",
			validation: customize?.validation,
			onConfirm: (value) => {
				saveSetting("custom", id, value);
				if (value.trim() === "" && !customize?.defaultValue) {
					saveSetting("options", id, false);
					turnOff?.();
				}
				if (typeof customize?.onConfirm === "function") customize.onConfirm(value);
			},
			onCancel: () => {
				if (!customize?.defaultValue && (typeof settings.custom[id] === "undefined" || settings.custom[id] === "")) {
					saveSetting("options", id, false);
					turnOff?.();
				}
				if (typeof customize?.onCancel === "function") customize?.onCancel();
			}
		});
		modalState.open = true;
	}
	// node_modules/svelte/src/reactivity/reactive-value.js
	/**
	* @template T
	*/
	var ReactiveValue = class {
		#fn;
		#subscribe;
		/**
		*
		* @param {() => T} fn
		* @param {(update: () => void) => (() => void) | void} onsubscribe
		*/
		constructor(fn, onsubscribe) {
			this.#fn = fn;
			this.#subscribe = createSubscriber(onsubscribe);
		}
		get current() {
			this.#subscribe();
			return this.#fn();
		}
	};
	// node_modules/svelte/src/reactivity/media-query.js
	var parenthesis_regex = /\(.+\)/;
	var non_parenthesized_keywords = /* @__PURE__ */ new Set([
		"all",
		"print",
		"screen",
		"and",
		"or",
		"not",
		"only"
	]);
	/**
	* Creates a media query and provides a `current` property that reflects whether or not it matches.
	*
	* Use it carefully — during server-side rendering, there is no way to know what the correct value should be, potentially causing content to change upon hydration.
	* If you can use the media query in CSS to achieve the same effect, do that.
	*
	* ```svelte
	* <script>
	* 	import { MediaQuery } from 'svelte/reactivity';
	*
	* 	const large = new MediaQuery('min-width: 800px');
	* <\/script>
	*
	* <h1>{large.current ? 'large screen' : 'small screen'}</h1>
	* ```
	* @extends {ReactiveValue<boolean>}
	* @since 5.7.0
	*/
	var MediaQuery = class extends ReactiveValue {
		/**
		* @param {string} query A media query string
		* @param {boolean} [fallback] Fallback value for the server
		*/
		constructor(query, fallback) {
			let final_query = parenthesis_regex.test(query) || query.split(/[\s,]+/).some((keyword) => non_parenthesized_keywords.has(keyword.trim())) ? query : `(${query})`;
			const q = typeof window !== "undefined" ? window.matchMedia(final_query) : null;
			super(() => q === null ? fallback ?? false : q.matches, (update) => {
				if (q !== null) return on(q, "change", update);
			});
		}
	};
	// src/lib/stores/mobileState.svelte.js
	var mobile = new MediaQuery(mobileBreakpoint);
	// src/lib/menu/MenuSwitch.svelte
	var root$16 = /* @__PURE__ */ from_html(`<button type="button" class="svelte-1aj88xa"><!> <span class="sr-only"> </span></button>`);
	var root_1$4 = /* @__PURE__ */ from_html(`<li><div class="menu-switch-content svelte-1aj88xa"><!> <!> <!></div> <div class="dubplus-slash-command"> </div></li>`);
	function MenuSwitch($$anchor, $$props) {
		push($$props, true);
		/**
		* @typedef {object} MenuSwitchProps
		* @property {string} id
		* @property {string} label
		* @property {string} description
		* @property {boolean} [modOnly]
		* @property {boolean} [desktopOnly]
		* @property {(onLoad?: boolean) => void} [turnOn] runs when the switch is turned on
		* @property {() => void} [turnOff] runs when the switch is turned off
		* @property {() => void} [init] always runs when the component mounts, whether
		* the switch is on or off
		* @property {import('../../types/global').ModalProps} [customize]
		* @property {import('../modules/module').DubPlusModule['secondaryAction']} [secondaryAction]
		*
		*/
		/**
		* @type {MenuSwitchProps}
		*/
		let modOnly = prop($$props, "modOnly", 3, false), desktopOnly = prop($$props, "desktopOnly", 3, false);
		const SecondaryIcon = $$props.secondaryAction?.icon || IconPencil;
		function getDisabled() {
			if (desktopOnly() && mobile.current) return true;
			if (modOnly() && !isMod(getUserId())) return true;
			return false;
		}
		onMount(() => {
			if ($$props.init) $$props.init();
			if (settings.options[$$props.id]) {
				if (modOnly() ? isMod(getUserId()) : true) $$props.turnOn?.(true);
			}
		});
		onDestroy(() => {
			if (settings.options[$$props.id]) $$props.turnOff?.();
		});
		var li = root_1$4();
		let classes;
		var div = child(li);
		var node = child(div);
		{
			let $0 = /* @__PURE__ */ user_derived(getDisabled);
			let $1 = /* @__PURE__ */ user_derived(() => t($$props.label));
			Switch(node, {
				get disabled() {
					return get($0);
				},
				get label() {
					return get($1);
				},
				onToggle: (state) => {
					if ($$props.customize && state === true && !settings.custom[$$props.id]) {
						openEditModal($$props.id, $$props.customize, $$props.turnOff);
						return;
					}
					saveSetting("options", $$props.id, state);
					if (state) $$props.turnOn?.();
					else $$props.turnOff?.();
				},
				get optionId() {
					return $$props.id;
				}
			});
		}
		var node_1 = sibling(node, 2);
		var consequent = ($$anchor) => {
			var button = root$16();
			var node_2 = child(button);
			IconPencil(node_2, {});
			var text = only_child(sibling(node_2, 2), true);
			reset$1(button);
			template_effect(($0) => set_text(text, $0), [() => t("MenuItem.edit")]);
			delegated("click", button, () => openEditModal($$props.id, $$props.customize, $$props.turnOff));
			append($$anchor, button);
		};
		if_block(node_1, ($$render) => {
			if ($$props.customize) $$render(consequent);
		});
		var node_3 = sibling(node_1, 2);
		var consequent_1 = ($$anchor) => {
			var button_1 = root$16();
			var node_4 = child(button_1);
			SecondaryIcon(node_4, {});
			var text_1 = only_child(sibling(node_4, 2), true);
			reset$1(button_1);
			template_effect(($0, $1) => {
				button_1.disabled = !settings.options[$$props.id];
				set_attribute(button_1, "title", $0);
				set_text(text_1, $1);
			}, [() => t($$props.secondaryAction.description), () => t($$props.secondaryAction.description)]);
			delegated("click", button_1, function(...$$args) {
				$$props.secondaryAction.onClick?.apply(this, $$args);
			});
			append($$anchor, button_1);
		};
		if_block(node_3, ($$render) => {
			if ($$props.secondaryAction) $$render(consequent_1);
		});
		reset$1(div);
		var text_2 = only_child(sibling(div, 2));
		reset$1(li);
		template_effect(($0, $1) => {
			set_attribute(li, "id", `dubplus-${$$props.id}`);
			set_attribute(li, "title", $0);
			classes = set_class(li, 1, "svelte-1aj88xa", null, classes, { disabled: $1 });
			set_text(text_2, `/${$$props.id ?? ""}`);
		}, [() => t($$props.description), () => getDisabled()]);
		append($$anchor, li);
		pop();
	}
	delegate(["click"]);
	// src/lib/modules/autovote.js
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var autovote = {
		id: "autovote",
		label: "autovote.label",
		description: "autovote.description",
		category: "general",
		turnOn() {
			clickVoteUp();
			onQueup(QUEUP_EVENT.SONG_CHANGED, clickVoteUp);
		},
		turnOff() {
			offQueup(QUEUP_EVENT.SONG_CHANGED, clickVoteUp);
		}
	};
	// src/utils/chat-message.js
	/**
	*
	* @param {HTMLElement} el
	* @param {string} text
	* @returns {boolean} True if the operation was successful, false otherwise.
	*/
	function replaceContent(el, text) {
		el.focus();
		const range = document.createRange();
		range.selectNodeContents(el);
		const sel = window.getSelection();
		sel?.removeAllRanges();
		sel?.addRange(range);
		return text ? document.execCommand("insertText", false, text) : document.execCommand("delete");
	}
	/**
	*
	* @param {HTMLElement} el
	* @param {string} original
	* @param {number} [attempts]
	* @returns {void}
	*/
	function restoreWhenCleared(el, original, attempts = 20) {
		if (attempts <= 0) return;
		if (el.textContent === "" || el.textContent !== original) {}
		requestAnimationFrame(() => {
			if (el.textContent.trim() === "") replaceContent(el, original);
			else restoreWhenCleared(el, original, attempts - 1);
		});
	}
	/**
	* Sends whatever is currently in the chat input.
	*/
	function submitChatMessage() {
		const chatInput = getChatInput();
		if (!chatInput) {
			logError("submitChatMessage: Chat input not found, can not send message");
			return;
		}
		if (chatInput.textContent.trim() === "") {
			logInfo("submitChatMessage: Chat input is empty, not sending message");
			return;
		}
		chatInput.dispatchEvent(new KeyboardEvent("keydown", {
			key: "Enter",
			code: "Enter",
			keyCode: 13,
			which: 13,
			bubbles: true,
			cancelable: true,
			composed: true
		}));
	}
	/**
	* Inserts text into the chat input and programmatically submits it.
	* @param {string} message
	*/
	function sendChatMessage(message) {
		const chatInput = getChatInput();
		if (!chatInput) {
			logError("sendChatMessage: Chat input not found, can not send message", { message });
			return;
		}
		const messageOriginal = chatInput.textContent;
		if (!replaceContent(chatInput, message)) {
			logError("sendChatMessage: insertText failed", { message });
			return;
		}
		logDebug("sendChatMessage: sending message", { message });
		setTimeout(() => {
			submitChatMessage();
		}, 0);
		if (messageOriginal) restoreWhenCleared(chatInput, messageOriginal);
	}
	// src/utils/mention-helpers.js
	/**
	* @param {string[]} names Array of all names user could use for mentions in chat
	*/
	function getMentionRegex(names) {
		const escapedNames = names.map((name) => name.replace(/\s+/g, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).filter(Boolean).join("|");
		return new RegExp(`\\b@?(${escapedNames})\\b`, "ig");
	}
	/**
	* split, trim, and filter a comma-separated list of names
	* @param {string} [names]
	* @returns {string[]} Array of cleaned-up names
	*/
	function split(names = "") {
		return names.split(",").map((name) => name.trim()).filter(Boolean);
	}
	// src/lib/modules/afk.js
	/**
	* AFK -  Away from Keyboard
	* Toggles the afk auto response on/off
	* including adding a custom message
	*/
	var canSend = true;
	/**
	*
	* @param {import("../../types/events").ChatMessageEvent} e
	* @returns {void}
	*/
	function afk_chat_respond(e) {
		if (!canSend) return;
		const content = e.message;
		let mentionList = [];
		const user = getUserName();
		if (user) mentionList.push(user);
		if (settings.options["custom-mentions"] && settings.custom["custom-mentions"]) mentionList = mentionList.concat(split(settings.custom["custom-mentions"]));
		if (getMentionRegex(mentionList).test(content) && user.toLowerCase() !== e.user.username.toLowerCase()) {
			let chatMessage = "";
			if (settings.custom.afk) chatMessage = `[AFK] ${settings.custom.afk}`;
			else chatMessage = `[AFK] ${t("afk.modal.placeholder")}`;
			sendChatMessage(chatMessage);
			canSend = false;
			setTimeout(() => {
				canSend = true;
			}, 3e4);
		}
	}
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var afk = {
		id: "afk",
		label: "afk.label",
		description: "afk.description",
		category: "general",
		turnOn() {
			onRealtime(REALTIME_EVENT.CHAT_MESSAGE, afk_chat_respond);
		},
		turnOff() {
			offRealtime(REALTIME_EVENT.CHAT_MESSAGE, afk_chat_respond);
		},
		custom: {
			title: "afk.modal.title",
			content: "afk.modal.content",
			placeholder: "afk.modal.placeholder",
			defaultValue: "afk.modal.placeholder",
			maxlength: 255
		}
	};
	// src/utils/play-sound.js
	/** @type {AudioContext} */
	var audioCtx;
	function playSound() {
		audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
		const now = audioCtx.currentTime;
		/** @param {number} start @param {number} f0 @param {number} f1 */
		const blip = (start, f0, f1) => {
			const oscillator = audioCtx.createOscillator();
			const gain = audioCtx.createGain();
			const filter = audioCtx.createBiquadFilter();
			oscillator.type = "sine";
			oscillator.frequency.setValueAtTime(f0, start);
			oscillator.frequency.exponentialRampToValueAtTime(f1, start + .01);
			filter.type = "lowpass";
			filter.frequency.setValueAtTime(1800, start);
			filter.Q.setValueAtTime(2.5, start);
			gain.gain.setValueAtTime(0, start);
			gain.gain.linearRampToValueAtTime(1, start + .005);
			gain.gain.exponentialRampToValueAtTime(.001, start + .1);
			oscillator.connect(filter);
			filter.connect(gain);
			gain.connect(audioCtx.destination);
			oscillator.start(start);
			oscillator.stop(start + .11);
		};
		blip(now, 266, 276);
		blip(now + .14, 398.5, 413.5);
	}
	// src/lib/modules/customMentions.js
	/**
	* Custom Mentions
	*
	* When enabled, you can set custom text that triggers the mention chat sound
	* when it is mentioned in chat.
	*
	* This works with or without the "@". So if you set your custom mention to
	* be dubplus, it will trigger the sound when someone says "dubplus" or "@dubplus".
	*/
	var MODULE_ID$5 = "custom-mentions";
	/**
	* @param {import("../../types/events").ChatMessageEvent} e
	*/
	function customMentionCheck(e) {
		const enabled = settings.options[MODULE_ID$5];
		const custom = settings.custom[MODULE_ID$5];
		if (typeof custom === "string" && custom.trim() !== "" && enabled && getUserId() !== e.user.userInfo.userid) {
			const namesForRegex = split(custom);
			if (namesForRegex.length === 0) return;
			if (getMentionRegex(namesForRegex).test(e.message)) playSound();
		}
	}
	/**
	* @type {import('./module').DubPlusModule}
	*/
	var customMentions = {
		id: MODULE_ID$5,
		label: `${MODULE_ID$5}.label`,
		description: `${MODULE_ID$5}.description`,
		category: "general",
		custom: {
			title: `${MODULE_ID$5}.modal.title`,
			content: `${MODULE_ID$5}.modal.content`,
			placeholder: `${MODULE_ID$5}.modal.placeholder`,
			maxlength: 255
		},
		turnOn() {
			onRealtime(REALTIME_EVENT.CHAT_MESSAGE, customMentionCheck);
		},
		turnOff() {
			offRealtime(REALTIME_EVENT.CHAT_MESSAGE, customMentionCheck);
		}
	};
	// src/lib/modules/keepAwake.js
	var MODULE_ID$4 = "keep-awake";
	/**
	* @type {WakeLockSentinel|null}
	*/
	var wakeLock = null;
	async function requestWakeLock() {
		try {
			wakeLock = await navigator.wakeLock.request("screen");
			wakeLock.addEventListener("release", () => {
				logInfo("Wake Lock was released");
				wakeLock = null;
				if (document.visibilityState === "visible") saveSetting("options", MODULE_ID$4, false);
			}, { once: true });
			logInfo("Wake Lock is active");
		} catch (err) {
			saveSetting("options", MODULE_ID$4, false);
			if (err instanceof Error) logError(`Error requesting wake lock: ${err.name}, ${err.message}`);
			else logError(`Error requesting wake lock: Unknown error: ${err}`);
			alert("Could not enable Dub+ Keep Awake. This could happen because your machine is in battery saver mode or the tab is hidden on load. See dev console for more details.");
		}
	}
	async function handleVisibilityChange() {
		if (settings.options[MODULE_ID$4] && wakeLock === null && document.visibilityState === "visible") await requestWakeLock();
	}
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var keepAwake = {
		id: MODULE_ID$4,
		label: `${MODULE_ID$4}.label`,
		description: `${MODULE_ID$4}.description`,
		category: "general",
		turnOn() {
			requestWakeLock();
			document.addEventListener("visibilitychange", handleVisibilityChange);
		},
		turnOff() {
			wakeLock?.release();
			document.removeEventListener("visibilitychange", handleVisibilityChange);
		}
	};
	// src/lib/stores/activeTabState.svelte.js
	var activeTabState = proxy({ isActive: true });
	var onOut = /* @__PURE__ */ new Set();
	var onIn = /* @__PURE__ */ new Set();
	document.addEventListener("visibilitychange", handleChange);
	window.onpageshow = handleChange;
	window.onpagehide = handleChange;
	window.onfocus = handleChange;
	window.onblur = handleChange;
	if (document.hidden !== void 0) handleChange({ type: document.hidden ? "blur" : "focus" });
	/**
	*
	* @param {Partial<PageTransitionEvent | FocusEvent>} evt
	*/
	function handleChange(evt) {
		if (activeTabState.isActive && (["blur", "pagehide"].includes(evt.type ?? "") || document.hidden)) {
			activeTabState.isActive = false;
			onOut.forEach((fn) => fn());
		} else if (!activeTabState.isActive && (["focus", "pageshow"].includes(evt.type ?? "") || !document.hidden)) {
			activeTabState.isActive = true;
			onIn.forEach((fn) => fn());
		}
	}
	/**
	*
	* @param {() => void} inHandler
	* @param {() => void} outHandler
	*/
	function registerVisibilityChangeListeners(inHandler, outHandler) {
		if (inHandler) onIn.add(inHandler);
		if (outHandler) onOut.add(outHandler);
	}
	/**
	*
	* @param {() => void} inHandler
	* @param {() => void} outHandler
	*/
	function unRegisterVisibilityChangeListeners(inHandler, outHandler) {
		if (inHandler) onIn.delete(inHandler);
		if (outHandler) onOut.delete(outHandler);
	}
	// src/utils/notify.js
	function onDenyDismiss() {
		updateModalState({
			title: t("Notifcation.permission.title"),
			content: t("Notification.permission.denied"),
			open: true
		});
	}
	function notifyCheckPermission() {
		return new Promise((resolve, reject) => {
			if (!("Notification" in window)) {
				updateModalState({
					open: true,
					title: t("Notifcation.permission.title"),
					content: t("Notification.permission.notSupported")
				});
				reject(false);
				return;
			}
			if (Notification.permission === "granted") {
				resolve();
				return;
			}
			if (Notification.permission === "denied") {
				onDenyDismiss();
				reject();
				return;
			}
			Notification.requestPermission().then(function(result) {
				if (result === "denied" || result === "default") {
					onDenyDismiss();
					reject();
					return;
				}
				resolve();
			});
		});
	}
	/**
	*
	* @param {object} opts
	* @param {string} opts.title
	* @param {string} [opts.content]
	* @param {boolean} [opts.ignoreActiveTab]
	* @param {function|null} [opts.callback]
	* @param {number} [opts.wait]
	* @returns
	*/
	function showNotification(opts) {
		const options = {
			content: "",
			ignoreActiveTab: false,
			callback: null,
			wait: 1e4,
			...opts
		};
		if (activeTabState.isActive && !options.ignoreActiveTab) return;
		const notificationOptions = {
			body: options.content,
			icon: "https://cdn.jsdelivr.net/gh/DubPlus/DubPlus/images/dubplus.svg"
		};
		const n = new Notification(options.title, notificationOptions);
		n.onclick = function() {
			window.focus();
			if (typeof options.callback === "function") options.callback();
			n.close();
		};
		setTimeout(n.close.bind(n), options.wait);
	}
	// src/lib/modules/mentionNotifications.js
	/**
	*
	* @param {import("../../types/events").ChatMessageEvent} e
	*/
	function notifyOnMention(e) {
		const content = e.message;
		let mentionTriggers = [];
		const user = getUserName();
		if (user) mentionTriggers.push(user);
		if (settings.options["custom-mentions"] && settings.custom["custom-mentions"]) mentionTriggers = mentionTriggers.concat(split(settings.custom["custom-mentions"]));
		if (getMentionRegex(mentionTriggers).test(content) && !activeTabState.isActive && getUserId() !== e.user.userInfo.userid) showNotification({
			title: `Message from ${e.user.username}`,
			content
		});
	}
	/**
	* Mention Notifications
	* When a chat message comes in that contains a @mention to the user's username,
	* a browser notification will be triggered.
	* @type {import("./module").DubPlusModule}
	*/
	var mentionNotifications = {
		id: "mention-notifications",
		label: "mention-notifications.label",
		description: "mention-notifications.description",
		category: "general",
		turnOn() {
			notifyCheckPermission().then(() => {
				onRealtime(REALTIME_EVENT.CHAT_MESSAGE, notifyOnMention);
			}).catch(() => {
				settings.options[this.id] = false;
			});
		},
		turnOff() {
			offRealtime(REALTIME_EVENT.CHAT_MESSAGE, notifyOnMention);
		}
	};
	// src/lib/modules/pmNotifications.js
	/**
	*
	* @param {import("../../types/events").NewMessageEvent} e
	* @returns
	*/
	function pmNotify(e) {
		if (getUserId() === e.userid) return;
		showNotification({
			title: t("pm-notifications.notification.title"),
			ignoreActiveTab: true,
			callback: function() {
				getPrivateMessageButton()?.click();
			},
			wait: 1e4
		});
	}
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var pmNotifications = {
		id: "pm-notifications",
		label: "pm-notifications.label",
		description: "pm-notifications.description",
		category: "general",
		turnOn() {
			notifyCheckPermission().then(() => {
				onRealtime(REALTIME_EVENT.NEW_PM_MESSAGE, pmNotify);
			}).catch(() => {
				settings.options[this.id] = false;
			});
		},
		turnOff() {
			offRealtime(REALTIME_EVENT.NEW_PM_MESSAGE, pmNotify);
		}
	};
	// src/lib/modules/djNotification.js
	var MODULE_ID$3 = "dj-notification";
	function notify() {
		showNotification({
			title: t(`${MODULE_ID$3}.notification.title`),
			content: t(`${MODULE_ID$3}.notification.content`),
			ignoreActiveTab: true,
			wait: 1e4
		});
		playSound();
	}
	/**
	* Sends a notification when the your position in the queue
	*
	* examples:
	* if you want to be notified when you're next you would use position 1.
	* if you want to be notified when you started playing you would use position 0.
	*/
	function djNotificationCheck() {
		setTimeout(() => {
			const position = window.QueUp.room.queue.getMyPosition();
			const total = window.QueUp.room.queue.getRoomQueue().length;
			if (typeof position !== "number" || position <= 0) {
				logDebug(MODULE_ID$3, "User it not in the queue");
				return;
			}
			let parseSetting = parseInt(settings.custom[MODULE_ID$3], 10);
			if (isNaN(parseSetting)) {
				parseSetting = 2;
				logInfo(MODULE_ID$3, "Could not parse setting, defaulting to 2");
			}
			if (parseSetting === 0) {
				const currentDj = window.QueUp.room.getCurrentDJ()?.username?.toLowerCase();
				const user = getUserName().toLowerCase();
				if (currentDj && user && currentDj === user) notify();
				else if (position === total) {
					logDebug(MODULE_ID$3, "Falling back to end of the queue check", {
						currentDj,
						user
					});
					notify();
				}
				return;
			}
			if (position === parseSetting) notify();
		}, 1e3);
	}
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var djNotification = {
		id: MODULE_ID$3,
		label: `${MODULE_ID$3}.label`,
		description: `${MODULE_ID$3}.description`,
		category: "general",
		custom: {
			title: `${MODULE_ID$3}.modal.title`,
			content: `${MODULE_ID$3}.modal.content`,
			placeholder: `${MODULE_ID$3}.modal.placeholder`,
			defaultValue: `${MODULE_ID$3}.modal.defaultValue`,
			maxlength: 3,
			validation(val) {
				if (val.trim() === "") return true;
				const num = parseInt(val, 10);
				if (val.includes(".") || isNaN(num) || num < 0) return t(`${MODULE_ID$3}.modal.validation`);
				return true;
			},
			onConfirm: () => {
				if (settings.options[MODULE_ID$3]) djNotificationCheck();
			}
		},
		turnOn() {
			notifyCheckPermission().then(() => {
				djNotificationCheck();
				onQueup(QUEUP_EVENT.SONG_CHANGED, djNotificationCheck);
			});
		},
		turnOff() {
			offQueup(QUEUP_EVENT.SONG_CHANGED, djNotificationCheck);
		}
	};
	// src/lib/stores/dubsState.svelte.js
	var dubsState = proxy({
		upDubs: [],
		downDubs: [],
		grabs: []
	});
	function getDubCount(dubType) {
		if (dubType === "updub") return dubsState.upDubs;
		if (dubType === "downdub") return dubsState.downDubs;
		if (dubType === "grab") return dubsState.grabs;
		return [];
	}
	// src/utils/delegateHoverMount.js
	/**
	* @import { Component } from 'svelte';
	*/
	/**
	* @template {Record<string, any>} Props
	* @param {() => Element | null | undefined} targetFn Lazily resolves the
	* element to delegate hover to. Called on every pointer event so it stays
	* correct if the underlying DOM node is replaced or wasn't mounted yet.
	* @param {Component<Props>} component
	* @param {(target: Element) => Props} getProps
	* @param {object} [options]
	* @param {ParentNode & EventTarget} [options.root]
	* @param {number} [options.delay]
	* @returns {() => void} Teardown.
	*/
	function delegateHoverMount(targetFn, component, getProps, options = {}) {
		const { root = document.body, delay = 100 } = options;
		/** @type {Element | null} */ let active = null;
		/** @type {Record<string, any> | null} */ let instance = null;
		/** @type {HTMLDivElement | null} */ let container = null;
		/** @type {ReturnType<typeof setTimeout> | undefined} */ let timer;
		const teardown = () => {
			const inst = instance;
			const el = container;
			instance = container = active = null;
			if (inst) unmount(inst);
			el?.remove();
		};
		/** @param {Element} target */
		const show = (target) => {
			clearTimeout(timer);
			if (active === target) return;
			if (instance) teardown();
			active = target;
			container = document.createElement("div");
			document.body.appendChild(container);
			instance = mount(component, {
				target: container,
				props: getProps(target)
			});
		};
		/** @param {Event} e */
		const onOver = (e) => {
			const target = targetFn();
			if (!target) return;
			const hovered = e.target;
			if (hovered && (hovered === target || target.contains(hovered))) show(target);
		};
		/** @param {Event} e */
		const onOut = (e) => {
			if (targetFn() !== active || !active) return;
			const to = e.relatedTarget;
			if (to && (active.contains(to) || container?.contains(to))) return;
			clearTimeout(timer);
			timer = setTimeout(teardown, delay);
		};
		root.addEventListener("pointerover", onOver, true);
		root.addEventListener("pointerout", onOut, true);
		return () => {
			clearTimeout(timer);
			root.removeEventListener("pointerover", onOver, true);
			root.removeEventListener("pointerout", onOut, true);
			teardown();
		};
	}
	// src/lib/satellites/DubsInfo.svelte
	var root$15 = /* @__PURE__ */ from_html(`<li class="preview-dubinfo-item users-previews svelte-p3efhm"><div class="dubinfo-image svelte-p3efhm"><img alt="User Avatar" class="svelte-p3efhm"/></div> <button type="button" class="dubinfo-text svelte-p3efhm"> </button></li>`);
	var root_1$3 = /* @__PURE__ */ from_html(`<li><!></li>`);
	var root_2$1 = /* @__PURE__ */ from_html(`<div role="none"><ul id="dubinfo-preview"><!></ul></div>`);
	function DubsInfo($$anchor, $$props) {
		push($$props, true);
		/**
		* @typedef {object} DubsInfoProps
		* @property {import('../stores/dubsState.svelte.js').DubType} dubType
		* @property {object} position the position of the hover target
		* @property {number} position.top
		* @property {number} position.left
		* @property {number} position.right
		*/
		/**
		* @type {DubsInfoProps}
		*/
		let dubData = /* @__PURE__ */ user_derived(() => getDubCount($$props.dubType));
		/**
		* @param {string} username
		*/
		function handleClick(username) {
			const chatInput = getChatInput();
			if (!chatInput) {
				logError("Chat input not found, can not insert username", { username });
				return;
			}
			chatInput.textContent = `${chatInput.textContent || ""} @${username} `.trimStart();
			chatInput.focus();
		}
		var div = root_2$1();
		var ul = child(div);
		let classes;
		var node = child(ul);
		var consequent = ($$anchor) => {
			var fragment = comment();
			each(first_child(fragment), 17, () => get(dubData), (dub) => dub.userid, ($$anchor, dub) => {
				var li = root$15();
				var div_1 = child(li);
				var img = only_child(div_1);
				var button = sibling(div_1, 2);
				var text = only_child(button);
				reset$1(li);
				template_effect(($0) => {
					set_attribute(img, "src", $0);
					set_text(text, `@${get(dub).username ?? ""}`);
				}, [() => userImage(get(dub).userid)]);
				delegated("click", button, () => handleClick(get(dub).username));
				append($$anchor, li);
			});
			append($$anchor, fragment);
		};
		var alternate_1 = ($$anchor) => {
			var li_1 = root_1$3();
			var node_2 = child(li_1);
			var consequent_1 = ($$anchor) => {
				var text_1 = text();
				template_effect(($0) => set_text(text_1, $0), [() => t("dubs-hover.no-votes", { dubType: $$props.dubType })]);
				append($$anchor, text_1);
			};
			var alternate = ($$anchor) => {
				var text_2 = text();
				template_effect(($0) => set_text(text_2, $0), [() => t("dubs-hover.no-grabs", { dubType: $$props.dubType })]);
				append($$anchor, text_2);
			};
			if_block(node_2, ($$render) => {
				if ($$props.dubType === "updub" || $$props.dubType === "downdub") $$render(consequent_1);
				else $$render(alternate, -1);
			});
			reset$1(li_1);
			append($$anchor, li_1);
		};
		if_block(node, ($$render) => {
			if (get(dubData).length > 0) $$render(consequent);
			else $$render(alternate_1, -1);
		});
		reset$1(ul);
		reset$1(div);
		template_effect(() => {
			set_attribute(div, "id", `dubplus-${$$props.dubType}s-container`);
			set_class(div, 1, `dubplus-dubs-container dubplus-${$$props.dubType}s-container`, "svelte-p3efhm");
			set_style(div, `top: ${$$props.position.top - 150}px; right: ${$$props.position.right}px;`);
			classes = set_class(ul, 1, "dubinfo-show svelte-p3efhm", null, classes, { "dubplus-no-dubs": get(dubData).length === 0 });
		});
		append($$anchor, div);
		pop();
	}
	delegate(["click"]);
	// src/lib/modules/showDubsOnHover.js
	/**
	* Show Dubs on hover module
	* @module showDubsOnHover
	*
	* The way this works is that we listen for events from the queup API for upDubs, downDubs, and grabs.
	* When we get an event, we update our local state with the new information.
	* We also listen for when the song changes, and reset our state when that happens.
	*
	* The actual display of the dubs is handled by a Svelte component called {@link DubsInfo},
	* which is mounted when the user hovers over the upDub, downDub, or grab buttons.
	*/
	/**
	* @param {string} userid
	* @returns {Promise<string>}
	*/
	function getUserNameFromId(userid) {
		return fetch(userData(userid)).then((response) => response.json()).then((response) => {
			if (!response?.data?.username) throw new Error("Failed to get username from API for userid: " + userid);
			return response.data.username;
		});
	}
	/**
	* Pushes {userid, username} onto the given dub type's list, unless it's
	* already there. Safe to call from racing async callbacks since the
	* presence check and the push happen without an intervening await.
	* @param {import("../stores/dubsState.svelte.js").DubType} dubType
	* @param {string} userid
	* @param {string} username
	*/
	function addDubIfAbsent(dubType, userid, username) {
		const list = getDubCount(dubType);
		if (list.find((el) => el.userid === userid)) return;
		list.push({
			userid,
			username
		});
	}
	/**
	* Resolves usernames for a batch of dubs (from the initial API fetch) and
	* adds each one to state.
	* @param {import("../stores/dubsState.svelte.js").DubType} dubType
	* @param {Array<{ userid: string }>} [dubs]
	*/
	function updateDubs(dubType, dubs) {
		dubs?.forEach(({ userid }) => {
			if (getDubCount(dubType).find((el) => el.userid === userid)) return;
			getUserNameFromId(userid).then((username) => addDubIfAbsent(dubType, userid, username)).catch((error) => logError(`Failed to get username for ${dubType}s:`, error));
		});
	}
	function resetDubs() {
		dubsState.downDubs = [];
		dubsState.upDubs = [];
		dubsState.grabs = [];
		const roomId = getRoomId();
		if (roomId) {
			const dubsURL = activeDubs(roomId);
			fetch(dubsURL).then((response) => response.json()).then((response) => {
				updateDubs("updub", response.data.upDubs);
				updateDubs("grab", response.data.grabs);
				updateDubs("downdub", response.data.downDubs);
			}).catch((error) => logError("Failed to fetch dubs data from API.", error));
		}
	}
	/**
	* @param {import("../../types/events.js").DubEvent} e
	*/
	function dubWatcher(e) {
		if (e.dubtype === "updub") {
			addDubIfAbsent("updub", e.user._id, e.user.username);
			dubsState.downDubs = dubsState.downDubs.filter((el) => el.userid !== e.user._id);
		} else if (e.dubtype === "downdub") {
			addDubIfAbsent("downdub", e.user._id, e.user.username);
			dubsState.upDubs = dubsState.upDubs.filter((el) => el.userid !== e.user._id);
		}
	}
	/**
	* @param {import("../../types/events.js").GrabEvent} e
	*/
	function grabWatcher(e) {
		addDubIfAbsent("grab", e.user._id, e.user.username);
	}
	/**
	* @param {import("../stores/dubsState.svelte.js").DubType} dubType
	* @param {Element} target
	* @returns {{
	*   dubType: import("../stores/dubsState.svelte.js").DubType,
	*   position: { top: number, left: number, right: number },
	* }}
	*/
	function buildHoverProps(dubType, target) {
		const rect = target.getBoundingClientRect();
		return {
			dubType,
			position: {
				top: rect.top,
				left: rect.left,
				right: window.innerWidth - rect.right
			}
		};
	}
	/**
	* @type {ReturnType<typeof delegateHoverMount> | null}
	*/
	var updubHoverTeardown = null;
	/**
	* @type {ReturnType<typeof delegateHoverMount> | null}
	*/
	var downdubHoverTeardown = null;
	/**
	* @type {ReturnType<typeof delegateHoverMount> | null}
	*/
	var grabHoverTeardown = null;
	/**
	* @type {import("./module.js").DubPlusModule}
	*/
	var showDubsOnHover = {
		id: "dubs-hover",
		label: "dubs-hover.label",
		description: "dubs-hover.description",
		category: "general",
		turnOn() {
			resetDubs();
			onRealtime(REALTIME_EVENT.DUB, dubWatcher);
			onRealtime(REALTIME_EVENT.GRAB, grabWatcher);
			onQueup(QUEUP_EVENT.SONG_CHANGED, resetDubs);
			updubHoverTeardown = delegateHoverMount(getDubUp, DubsInfo, (target) => buildHoverProps("updub", target));
			downdubHoverTeardown = delegateHoverMount(getDubDown, DubsInfo, (target) => buildHoverProps("downdub", target));
			grabHoverTeardown = delegateHoverMount(getAddToPlaylist, DubsInfo, (target) => buildHoverProps("grab", target));
		},
		turnOff() {
			offRealtime(REALTIME_EVENT.DUB, dubWatcher);
			offRealtime(REALTIME_EVENT.GRAB, grabWatcher);
			offQueup(QUEUP_EVENT.SONG_CHANGED, resetDubs);
			if (typeof updubHoverTeardown === "function") {
				updubHoverTeardown();
				updubHoverTeardown = null;
			}
			if (typeof downdubHoverTeardown === "function") {
				downdubHoverTeardown();
				downdubHoverTeardown = null;
			}
			if (typeof grabHoverTeardown === "function") {
				grabHoverTeardown();
				grabHoverTeardown = null;
			}
		}
	};
	// src/lib/modules/snow.js
	var snow = {
		id: "snow",
		label: "snow.label",
		description: "snow.description",
		category: "general",
		turnOn() {},
		turnOff() {}
	};
	// src/lib/modules/rain.js
	/**
	* @typedef {Object} RainParticle
	* @property {number} speedX
	* @property {number} speedY
	* @property {number} X
	* @property {number} Y
	* @property {number} alpha
	* @property {string} color
	*/
	/**
	* @typedef {Object} RainDrop
	* @property {number} speedX
	* @property {number} speedY
	* @property {number} X
	* @property {number} Y
	* @property {number} radius
	* @property {number} alpha
	* @property {string} color
	*/
	var RainEffect = class {
		constructor() {
			/** @type {RainParticle[]} */
			this.particles = [];
			/** @type {RainDrop[]} */
			this.drops = [];
			this.numbase = 5;
			this.numb = 2;
			this.width = 0;
			this.height = 0;
			this.controls = {
				rain: 2,
				alpha: 1,
				color: 200,
				opacity: 1,
				saturation: 100,
				lightness: 50,
				back: 0,
				multi: false,
				speed: 1
			};
			/** @type {((callback: FrameRequestCallback) => void) | null} */
			this.requestAnimFrame = null;
			/**
			* @type {HTMLCanvasElement | null}
			*/
			this.canvas = null;
		}
		makeCanvas() {
			this.canvas = document.createElement("canvas");
			this.canvas.id = "dubPlusRainCanvas";
			this.canvas.style.position = "fixed";
			this.canvas.style.top = "0px";
			this.canvas.style.left = "0px";
			this.canvas.style.zIndex = "100";
			this.canvas.style.pointerEvents = "none";
			document.body.prepend(this.canvas);
		}
		start() {
			this.makeCanvas();
			this.startAnimation();
		}
		stop() {
			this.stopAnimation();
			this.canvas?.remove();
		}
		onWindowResize() {
			if (!this.canvas) return;
			this.width = this.canvas.width = window.innerWidth;
			this.height = this.canvas.height = window.innerHeight;
		}
		startAnimation() {
			const windowAnimFram = window.requestAnimationFrame;
			this.requestAnimFrame = windowAnimFram ? windowAnimFram.bind(window) : null;
			if (!this.canvas) return;
			const ctx = this.canvas.getContext("2d");
			if (!ctx) return;
			this.width, this.height = 0;
			this.onWindowResize();
			window.onresize = this.onWindowResize.bind(this);
			this.particles = [];
			this.drops = [];
			this.numbase = 5;
			this.numb = 2;
			let that = this;
			(function boucle() {
				that.requestAnimFrame?.(boucle);
				that.update();
				that.rendu(ctx);
			})();
		}
		/**
		*
		* @param {number} X
		* @param {number} Y
		* @param {number} [num]
		*/
		buildRainParticle(X, Y, num) {
			if (!num) num = this.numb;
			while (num--) this.particles.push({
				speedX: Math.random() * .25,
				speedY: Math.random() * 9 + 1,
				X,
				Y,
				alpha: 1,
				color: "hsla(" + this.controls.color + "," + this.controls.saturation + "%, " + this.controls.lightness + "%," + this.controls.opacity + ")"
			});
		}
		/**
		*
		* @param {number} X
		* @param {number} Y
		* @param {string} color
		* @param {number} [num]
		*/
		explosion(X, Y, color, num) {
			if (!num) num = this.numbase;
			while (num--) this.drops.push({
				speedX: Math.random() * 4 - 2,
				speedY: Math.random() * -4,
				X,
				Y,
				radius: .65 + Math.floor(Math.random() * 1.6),
				alpha: 1,
				color
			});
		}
		/**
		* @param {CanvasRenderingContext2D} ctx
		*/
		rendu(ctx) {
			if (this.controls.multi) this.controls.color = Math.random() * 360;
			ctx.save();
			ctx.clearRect(0, 0, this.width, this.height);
			const particleslocales = this.particles;
			const dropslocales = this.drops;
			const tau = Math.PI * 2;
			for (let i = 0, particlesactives; particlesactives = particleslocales[i]; i++) {
				ctx.globalAlpha = particlesactives.alpha;
				ctx.fillStyle = particlesactives.color;
				ctx.fillRect(particlesactives.X, particlesactives.Y, particlesactives.speedY / 4, particlesactives.speedY);
			}
			for (let i = 0, dropsactives; dropsactives = dropslocales[i]; i++) {
				ctx.globalAlpha = dropsactives.alpha;
				ctx.fillStyle = dropsactives.color;
				ctx.beginPath();
				ctx.arc(dropsactives.X, dropsactives.Y, dropsactives.radius, 0, tau);
				ctx.fill();
			}
			ctx.strokeStyle = "white";
			ctx.lineWidth = 2;
			ctx.restore();
		}
		update() {
			const particleslocales = this.particles;
			const dropslocales = this.drops;
			for (let i = 0, particlesactives; particlesactives = particleslocales[i]; i++) {
				particlesactives.X += particlesactives.speedX;
				particlesactives.Y += particlesactives.speedY + 5;
				if (particlesactives.Y > this.height - 15) {
					particleslocales.splice(i--, 1);
					this.explosion(particlesactives.X, particlesactives.Y, particlesactives.color);
				}
			}
			for (let i = 0, dropsactives; dropsactives = dropslocales[i]; i++) {
				dropsactives.X += dropsactives.speedX;
				dropsactives.Y += dropsactives.speedY;
				dropsactives.radius -= .075;
				if (dropsactives.alpha > 0) dropsactives.alpha -= .005;
				else dropsactives.alpha = 0;
				if (dropsactives.radius < 0) dropslocales.splice(i--, 1);
			}
			let i = this.controls.rain;
			while (i--) this.buildRainParticle(Math.floor(Math.random() * this.width), -15);
		}
		stopAnimation() {
			this.requestAnimFrame = function() {};
		}
	};
	/**
	* @type {import("./module.js").DubPlusModule & { rainEffect?: RainEffect }}
	*/
	var rain = {
		id: "rain",
		label: "rain.label",
		description: "rain.description",
		category: "general",
		turnOn() {
			this.rainEffect = new RainEffect();
			this.rainEffect.start();
		},
		turnOff() {
			this.rainEffect?.stop();
			delete this.rainEffect;
		}
	};
	// src/lib/svg/IconFullscreen.svelte
	var root$14 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M448 344v112a23.9 23.9 0 0 1 -24 24H312c-21.4 0-32.1-25.9-17-41l36.2-36.2L224 295.6 116.8 402.9 153 439c15.1 15.1 4.4 41-17 41H24a23.9 23.9 0 0 1 -24-24V344c0-21.4 25.9-32.1 41-17l36.2 36.2L184.5 256 77.2 148.7 41 185c-15.1 15.1-41 4.4-41-17V56a23.9 23.9 0 0 1 24-24h112c21.4 0 32.1 25.9 17 41l-36.2 36.2L224 216.4l107.2-107.3L295 73c-15.1-15.1-4.4-41 17-41h112a23.9 23.9 0 0 1 24 24v112c0 21.4-25.9 32.1-41 17l-36.2-36.2L263.5 256l107.3 107.3L407 327.1c15.1-15.2 41-4.5 41 16.9z"></path></svg>`);
	function IconFullscreen($$anchor) {
		append($$anchor, root$14());
	}
	// src/lib/modules/fullscreen.js
	/**
	* Fullscreen video
	* Toggle fullscreen video mode
	*/
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var fullscreen = {
		id: "fullscreen",
		label: "fullscreen.label",
		description: "fullscreen.description",
		category: "user-interface",
		altIcon: IconFullscreen,
		onClick() {
			const elem = getPlayerIframe();
			if (!elem) {
				logInfo("Fullscreen: No video element found");
				return;
			}
			if (elem.requestFullscreen) elem.requestFullscreen();
			else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
			else if (elem.mozRequestFullScreen) elem.mozRequestFullScreen();
			else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
		}
	};
	// src/lib/modules/splitchat.js
	/**
	* Split Chat
	* Toggle Split chat mode
	*/
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var splitChat = {
		id: "split-chat",
		label: "split-chat.label",
		description: "split-chat.description",
		category: "user-interface",
		turnOn() {
			document.body.classList.add("dubplus-split-chat");
		},
		turnOff() {
			document.body.classList.remove("dubplus-split-chat");
		}
	};
	// src/lib/modules/hideVideo.js
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var hideVideo = {
		id: "hide-video",
		label: "hide-video.label",
		description: "hide-video.description",
		category: "user-interface",
		turnOn() {
			document.body.classList.add("dubplus-chat-only");
		},
		turnOff() {
			document.body.classList.remove("dubplus-chat-only");
		}
	};
	// src/lib/modules/hideAvatars.js
	/**
	* Hide Avatars
	* Toggle hiding user avatars in the chat box.
	* @type {import("./module").DubPlusModule}
	*/
	var hideAvatars = {
		id: "hide-avatars",
		label: "hide-avatars.label",
		description: "hide-avatars.description",
		category: "user-interface",
		turnOn() {
			document.body.classList.add("dubplus-hide-avatars");
		},
		turnOff() {
			document.body.classList.remove("dubplus-hide-avatars");
		}
	};
	// src/lib/modules/hideBackground.js
	/**
	* Hide Background
	* toggle hiding background image
	*
	* @type {import("./module").DubPlusModule}
	*/
	var hideBackground = {
		id: "hide-bg",
		label: "hide-bg.label",
		description: "hide-bg.description",
		category: "user-interface",
		turnOn() {
			document.body.classList.add("dubplus-hide-bg");
		},
		turnOff() {
			document.body.classList.remove("dubplus-hide-bg");
		}
	};
	// src/lib/modules/spacebarMute.js
	/**
	* @param {KeyboardEvent} e
	*/
	function handleMute(e) {
		const el = e.target;
		const tag = el.tagName.toLowerCase();
		if (e.key === " " && tag !== "input" && tag !== "textarea" && tag !== "button" && tag !== "a" && el.getAttribute("contenteditable") !== "true") toggleMute();
	}
	/**
	* Spacebar Mute
	* Turn on/off the ability to mute current song with the spacebar
	*
	* @type {import("./module").DubPlusModule}
	*/
	var spacebarMute = {
		id: "spacebar-mute",
		label: "spacebar-mute.label",
		description: "spacebar-mute.description",
		category: "settings",
		turnOn() {
			document.addEventListener("keypress", handleMute);
		},
		turnOff() {
			document.removeEventListener("keypress", handleMute);
		}
	};
	// src/lib/modules/warnOnNavigation.js
	/**
	* Warn on Navigation
	* Warns you when accidentally clicking on a link that takes you out of dubtrack
	*/
	/**
	* @param {BeforeUnloadEvent} e
	*/
	function unloader(e) {
		let confirmationMessage = "You are leaving";
		e.returnValue = confirmationMessage;
		return confirmationMessage;
	}
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var warnOnNavigation = {
		id: "warn-redirect",
		label: "warn-redirect.label",
		description: "warn-redirect.description",
		category: "settings",
		turnOn() {
			window.addEventListener("beforeunload", unloader);
		},
		turnOff() {
			window.removeEventListener("beforeunload", unloader);
		}
	};
	var package_default = {
		name: "dubplus",
		version: "5.2.4",
		type: "module",
		description: "Dub+ - A simple script/extension for QueUp.net",
		main: "dubplus.js",
		engines: {
			"node": ">=24.0.0",
			"npm": ">=11.0.0"
		},
		scripts: {
			"clean": "rm -rf extension/dist && rm -rf dist",
			"build": "npm run clean && vite build && cd extension && web-ext build --filename dubplus-extension.zip --overwrite-dest --artifacts-dir ../dist",
			"ci:build": "eslint src && vite build",
			"watch": "vite build --watch",
			"firefox": "web-ext run --source-dir ./extension --start-url queup.net",
			"prepare": "husky install",
			"prettier": "prettier --write .",
			"purge-cache": "node ./tasks/purge-cache.js",
			"zip-source": "npm run clean && node ./tasks/zip.js",
			"addon-submit": "npm run zip-source && npm run ci:build && node --env-file-if-exists .env ./tasks/ff-add-on-submit.js",
			"chrome-submit": "npm run build && node --env-file-if-exists .env ./tasks/chrome-webstore-submit.js",
			"check": "svelte-check --tsconfig ./jsconfig.json",
			"bump": "node ./tasks/bump.js"
		},
		repository: {
			"type": "git",
			"url": "git+https://github.com/DubPlus/DubPlus.git"
		},
		author: "DubPlus",
		license: "MIT",
		bugs: { "url": "https://github.com/DubPlus/DubPlus/issues" },
		homepage: "https://dub.plus",
		devDependencies: {
			"@babel/preset-env": "8.1.5",
			"@sveltejs/vite-plugin-svelte": "7.3.3",
			"@types/chrome": "0.3.10",
			"@types/node": "26.6.12",
			"eslint-plugin-svelte": "3.24.1",
			"globals": "17.15.0",
			"husky": "9.1.7",
			"lint-staged": "17.7.0",
			"prettier": "3.10.3",
			"prettier-plugin-svelte": "4.2.0",
			"svelte": "5.61.0",
			"svelte-check": "4.8.0",
			"vite": "8.4.3",
			"web-ext": "10.10.0"
		},
		browserslist: ["> 1%", "last 2 versions"],
		"lint-staged": {
			"{dubplus.js,dubplus.min.js,./dubplus.css}": "node ./tasks/no-commit-build-files.js",
			"*.{js,svelte}": "eslint",
			"*.{js,svelte,css,ts,yml,yaml,md}": "prettier --list-different --write"
		},
		overrides: { "shell-quote": "1.12.0" }
	};
	// src/utils/css.js
	var CDN_ROOT = "//cdn.jsdelivr.net/gh/DubPlus";
	/**
	* @param {string} className
	* @param {string} fileName
	* @returns
	*/
	var makeLink = function(className, fileName) {
		const link = document.createElement("link");
		link.rel = "stylesheet";
		link.type = "text/css";
		link.className = className;
		link.href = fileName;
		return link;
	};
	/**
	* @param {string} cssFile    the css file location
	* @param {string} className  class name for element
	* @param {string} specificVersion indicates a specific version to load
	* @returns {Promise<void>}
	*/
	function link(cssFile, className, specificVersion = "") {
		cssFile = cssFile.replace(/^\//, "");
		return new Promise((resolve, reject) => {
			document.querySelector(`link.${className}`)?.remove();
			const cacheBuster = package_default.version;
			let cdnPath = "DubPlus";
			if (specificVersion) cdnPath += `@${specificVersion}`;
			const link = makeLink(className, `${CDN_ROOT}/${cdnPath}/${cssFile}?${cacheBuster}`);
			link.onload = () => resolve();
			link.onerror = reject;
			document.head.appendChild(link);
		});
	}
	var COMMUNITY_CSS_ID = "dubplus-community-css";
	var CUSTOM_CSS_ID = "dubplus-user-custom-css";
	/**
	* Dub+'s stylesheets, weakest first.
	*
	* QueUp ships no cascade layers (Tailwind v3 strips its own `@layer`
	* directives at build time), so we deliberately stay unlayered too - layered
	* CSS always loses to unlayered CSS, which would cost us every override. That
	* leaves document order as the tie-breaker between our own sheets, and the
	* order they arrive in is just whichever fetch finished first: the community
	* theme needs a room API call before it even knows its url, so it reliably
	* lands after the user's custom CSS and wins by accident.
	*
	* So we place them instead of appending them.
	*/
	var STYLE_PRECEDENCE = [COMMUNITY_CSS_ID, CUSTOM_CSS_ID];
	/**
	* Re-appends our stylesheets to <head> in precedence order. Appending a node
	* that's already in the document moves it, so this is a reorder, not a
	* duplicate. Sheets we don't know about are left where they are.
	*/
	function orderStyles() {
		for (const id of STYLE_PRECEDENCE) {
			const el = document.getElementById(id);
			if (el) document.head.appendChild(el);
		}
	}
	/**
	* @param  {string} cssFile
	* @param  {string} id
	* @return {Promise<void>}
	*/
	function style(cssFile, id) {
		document.querySelector(`style#${id}`)?.remove();
		return fetch(cssFile).then((res) => res.text()).then((css) => {
			const style = document.createElement("style");
			style.id = id;
			style.textContent = css;
			document.head.appendChild(style);
			orderStyles();
		});
	}
	async function loadDubPlusCSSforBookmarklet() {
		let version = "";
		"master".trim();
		version = package_default.version;
		try {
			await link("/dubplus.css", "dubplus-css", version);
			return;
		} catch (e) {
			logError(`Failed to load dubplus.css at version @${version}`, e);
		}
		try {
			await link("/dubplus.css", "dubplus-css", "latest");
		} catch (e) {
			logError("Failed to load dubplus.css", e);
		}
	}
	// src/lib/modules/communityTheme.js
	/**
	* Community Theme
	* Toggle Community CSS theme
	*
	* In order to use this feature the mods of the room need to add a link to the
	* css in the room description. The link should be formatted as follows:
	*
	* @dub+=https://example.com/style.css
	* or
	* @dubplus=https://example.com/style.css
	*
	* for backwards compatibility with dubx we're also checking
	* @dubx=https://example.com/style.css
	*/
	var LINK_ELEM_ID$1 = COMMUNITY_CSS_ID;
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var communityTheme = {
		id: "community-theme",
		label: "community-theme.label",
		description: "community-theme.description",
		category: "customize",
		turnOn() {
			fetch(`https://api.queup.net/room/${getRoomId()}`).then((response) => response.json()).then((e) => {
				const content = e.data.description;
				const themeCheck = /* @__PURE__ */ new RegExp(/(@dub(x|plus|\+)=)((https?:\/\/)?[\w-]+(\.[\w-]+)+\.?(:\d+)?(\/\S*)?)/, "i");
				let community = null;
				content.replace(
					themeCheck,
					/**
					* @param {string} match
					* @param {string} p1
					* @param {string} p2
					* @param {string} p3
					* @returns {string}
					*/
					function(match, p1, p2, p3) {
						community = p3;
						return match;
					}
				);
				if (!community) {
					logInfo("No community CSS theme found");
					return;
				}
				logInfo("loading community css theme from:", community);
				return style(community, LINK_ELEM_ID$1);
			}).catch((error) => {
				logError("Community CSS: Failed to load room info", error);
			});
		},
		turnOff() {
			document.getElementById(LINK_ELEM_ID$1)?.remove();
		}
	};
	// src/lib/modules/customCSS.js
	/**
	* Custom CSS
	* Add custom CSS
	*/
	var LINK_ELEM_ID = CUSTOM_CSS_ID;
	/**
	* Custom CSS
	* loads an external CSS file
	* @type {import("./module").DubPlusModule}
	*/
	var customCss = {
		id: "custom-css",
		label: "custom-css.label",
		description: "custom-css.description",
		category: "customize",
		custom: {
			title: "custom-css.modal.title",
			content: "custom-css.modal.content",
			placeholder: "custom-css.modal.placeholder",
			maxlength: 500,
			validation(value) {
				if (value.trim() === "") return true;
				if (!/^http.+\.css$/.test(value)) return t("custom-css.modal.validation");
				return true;
			},
			onConfirm(value) {
				if (!value) {
					document.getElementById(LINK_ELEM_ID)?.remove();
					settings.options[customCss.id] = false;
				} else if (settings.options[customCss.id] === true) style(value, LINK_ELEM_ID).catch((e) => {
					logError("Error loading custom css file:", e);
				});
			}
		},
		turnOn() {
			if (settings.custom[this.id]) style(settings.custom[this.id], LINK_ELEM_ID).catch((e) => {
				logError("Error loading custom css file:", e);
			});
		},
		turnOff() {
			document.getElementById(LINK_ELEM_ID)?.remove();
		}
	};
	// src/lib/modules/customBackground.js
	/**
	* Custom Background
	* Add your own custom background
	*/
	/**
	*
	* @param {string} url
	*/
	function addCustomBG(url) {
		const bgImageDiv = getBackgroundImage();
		if (bgImageDiv) {
			bgImageDiv.setAttribute("data-original", bgImageDiv.style.backgroundImage);
			bgImageDiv.style.backgroundImage = `url(${url})`;
		}
	}
	function removeCustomBG() {
		const bgImageDiv = getBackgroundImage();
		if (bgImageDiv && bgImageDiv.hasAttribute("data-original")) {
			const originalSrc = bgImageDiv.getAttribute("data-original") ?? "";
			if (originalSrc) bgImageDiv.style.backgroundImage = originalSrc;
			else logError("customBackground", "removeCustomBG", "No original background image found");
			bgImageDiv.removeAttribute("data-original");
		}
	}
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var customBackground = {
		id: "custom-bg",
		label: "custom-bg.label",
		description: "custom-bg.description",
		category: "customize",
		custom: {
			title: "custom-bg.modal.title",
			content: "custom-bg.modal.content",
			placeholder: "custom-bg.modal.placeholder",
			maxlength: 500,
			validation(value) {
				if (value.trim() === "") return true;
				if (!value.startsWith("http")) return t("custom-bg.modal.validation");
				return true;
			},
			onConfirm(value) {
				removeCustomBG();
				if (!value) return;
				addCustomBG(value);
			}
		},
		turnOn() {
			removeCustomBG();
			const savedCustomBG = settings.custom[this.id];
			if (savedCustomBG) addCustomBG(savedCustomBG);
		},
		turnOff() {
			removeCustomBG();
		}
	};
	// src/lib/modules/flipInterface.js
	/**
	* Flip Interface
	*
	* This module allows you to swap the position of the chat and video elements.
	*/
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var flipInterface = {
		id: "flip-interface",
		label: "flip-interface.label",
		description: "flip-interface.description",
		category: "user-interface",
		turnOn() {
			document.body.classList.add("dubplus-flip-interface");
		},
		turnOff() {
			document.body.classList.remove("dubplus-flip-interface");
		}
	};
	// src/lib/modules/auto-afk.js
	var MODULE_ID$2 = "auto-afk";
	/** @type {ReturnType<typeof setTimeout> | null} */
	var timer = null;
	function onTimerExpired() {
		if (!settings.options.afk) {
			logInfo(MODULE_ID$2, "timer expired, enabling afk");
			document.querySelector("#dubplus-afk [role=switch]")?.click();
		} else logInfo(MODULE_ID$2, "timer expired, but afk is already enabled");
	}
	function onBlur() {
		let userTime = parseInt(settings.custom["auto-afk"], 10);
		if (isNaN(userTime)) userTime = 30;
		logInfo(MODULE_ID$2, "onBlur: starting timer for ", userTime, "minutes");
		timer = setTimeout(onTimerExpired, userTime * 60 * 1e3);
	}
	function onFocus() {
		if (timer) {
			logInfo(MODULE_ID$2, "onFocus: clearing timer");
			clearTimeout(timer);
			timer = null;
		} else logInfo(MODULE_ID$2, "onFocus: no timer to clear");
	}
	/**
	* Setup a timer that will automatically put you in AFK mode when you are
	* inactive for a certain amount of time (set by user). Inactivity is
	* determined by the window focus event.
	* @type {import("./module").DubPlusModule}
	*/
	var autoAfk = {
		id: MODULE_ID$2,
		label: `${MODULE_ID$2}.label`,
		description: `${MODULE_ID$2}.description`,
		category: "general",
		turnOn() {
			registerVisibilityChangeListeners(onFocus, onBlur);
		},
		turnOff() {
			unRegisterVisibilityChangeListeners(onFocus, onBlur);
			onFocus();
		},
		custom: {
			title: `${MODULE_ID$2}.modal.title`,
			content: `${MODULE_ID$2}.modal.content`,
			placeholder: `${MODULE_ID$2}.modal.placeholder`,
			defaultValue: `${MODULE_ID$2}.modal.defaultValue`,
			maxlength: 3,
			validation(value) {
				if (value.trim() === "") return true;
				const num = parseInt(value, 10);
				if (value.includes(".") || isNaN(num) || num < 1) return t(`${MODULE_ID$2}.modal.validation`);
				return true;
			}
		}
	};
	// src/lib/modules/grabResponse.js
	/**
	*
	* @param {import("../../types/events").GrabEvent} e
	*/
	function onGrab(e) {
		if (e.user._id === getUserId()) {
			const message = settings.custom["grab-response"];
			if (message) sendChatMessage(message);
		}
	}
	/**
	* Grab Response
	*
	* Sends a chat message when you grab a song
	* @type {import("./module").DubPlusModule}
	*/
	var grabResponse = {
		id: "grab-response",
		label: "grab-response.label",
		description: "grab-response.description",
		category: "general",
		turnOn() {
			onRealtime(REALTIME_EVENT.GRAB, onGrab);
		},
		turnOff() {
			offRealtime(REALTIME_EVENT.GRAB, onGrab);
		},
		custom: {
			title: "grab-response.modal.title",
			content: "grab-response.modal.content",
			placeholder: "grab-response.modal.placeholder",
			maxlength: 255
		}
	};
	// src/lib/modules/collapsible-images.js
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var collapsibleImages = {
		id: "collapsible-images",
		label: "collapsible-images.label",
		description: "collapsible-images.description",
		category: "general",
		turnOn() {
			document.body.classList.add("dubplus-collapsible-images");
		},
		turnOff() {
			document.body.classList.remove("dubplus-collapsible-images");
		}
	};
	// src/lib/svg/IconLeftRight.svelte
	var root$13 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M504.3 273.6c4.9-4.5 7.7-10.9 7.7-17.6s-2.8-13-7.7-17.6l-112-104c-7-6.5-17.2-8.2-25.9-4.4s-14.4 12.5-14.4 22l0 56-192 0 0-56c0-9.5-5.7-18.2-14.4-22s-18.9-2.1-25.9 4.4l-112 104C2.8 243 0 249.3 0 256s2.8 13 7.7 17.6l112 104c7 6.5 17.2 8.2 25.9 4.4s14.4-12.5 14.4-22l0-56 192 0 0 56c0 9.5 5.7 18.2 14.4 22s18.9 2.1 25.9-4.4l112-104z"></path></svg>`);
	function IconLeftRight($$anchor) {
		append($$anchor, root$13());
	}
	// src/lib/modules/pin-menu.js
	var MODULE_ID$1 = "pin-menu";
	var mobileMediaQuery$1 = window.matchMedia(mobileBreakpoint);
	/**
	* Pin Menu
	*
	* This module allows you to pin the dubplus menu into
	* the UI so it is always visible. It will push over
	* the player and chat UI.
	*
	* The action button will toggle which side the menu is pinned to.
	* default is to the right side.
	*/
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var pinMenu = {
		id: MODULE_ID$1,
		label: `${MODULE_ID$1}.label`,
		description: `${MODULE_ID$1}.description`,
		category: "user-interface",
		desktopOnly: true,
		turnOn() {
			if (mobileMediaQuery$1.matches) saveSetting("options", MODULE_ID$1, false);
			else {
				const side = settings.custom[this.id] || "right";
				mobileMediaQuery$1.addEventListener("change", handleMobileBreakpoint$1);
				document.body.classList.add(`dubplus-pin-menu-${side}`);
			}
		},
		turnOff() {
			cleanup$1();
		},
		secondaryAction: {
			description: `${MODULE_ID$1}.secondaryAction.description`,
			icon: IconLeftRight,
			onClick: () => {
				const side = (settings.custom[pinMenu.id] || "right") === "left" ? "right" : "left";
				document.body.classList.toggle("dubplus-pin-menu-left", side === "left");
				document.body.classList.toggle("dubplus-pin-menu-right", side === "right");
				saveSetting("custom", pinMenu.id, side);
			}
		}
	};
	function cleanup$1() {
		document.body.classList.remove("dubplus-pin-menu-left");
		document.body.classList.remove("dubplus-pin-menu-right");
		mobileMediaQuery$1.removeEventListener("change", cleanup$1);
	}
	/**
	* @param {MediaQueryListEvent} event
	*/
	function handleMobileBreakpoint$1(event) {
		if (event.matches) {
			cleanup$1();
			saveSetting("options", MODULE_ID$1, false);
		}
	}
	// src/lib/modules/pin-room-queue.js
	var MODULE_ID = "pin-room-queue";
	var mobileMediaQuery = window.matchMedia(mobileBreakpoint);
	/**
	* Pin Room Queue
	*
	* When this is turned on it sets up 2 event listeners
	* - adds a click listener to the room queue close button
	* - adds a media query listener for mobile breakpoints
	*
	* After this is turned on, there are multiple ways this can be turned off and each
	* way has to properly clean up the event listeners
	*
	* There are 4 things that need to be cleaned up, but not all 4 need to be done for all paths.
	* 1. Room queue close button click listener
	* 2. Media query listener for mobile breakpoints
	* 3. Virtually click the close button to close and reset the room queue
	* 4. Save the setting to turn off the switch in the menu
	*
	* Users manually turns it off in the Dub+ menu
	* - 1, 2, 3
	*
	* User clicks on the room queue close button
	* - 2, 4
	*
	* User changes width to a mobile breakpoint
	* - 1,2,3,4
	*/
	/**
	* @type {import("./module").DubPlusModule}
	*/
	var pinRoomQueue = {
		id: MODULE_ID,
		label: `${MODULE_ID}.label`,
		description: `${MODULE_ID}.description`,
		category: "user-interface",
		desktopOnly: true,
		async turnOn() {
			try {
				if (mobileMediaQuery.matches) saveSetting("options", MODULE_ID, false);
				else {
					mobileMediaQuery.addEventListener("change", handleMobileBreakpoint);
					getRoomQueueButton()?.click();
					await waitFor(() => !!getRoomQueueContainer());
					const container = getRoomQueueContainer();
					document.body.classList.add("dubplus-pin-room-queue");
					container?.setAttribute("data-room-queue", "true");
					getRoomQueueCloseButton()?.addEventListener("click", userClickedCloseButton, { once: true });
				}
			} catch (error) {
				logError("pinRoomQueue", error);
			}
		},
		turnOff() {
			cleanup();
		}
	};
	function cleanup() {
		document.body.classList.remove("dubplus-pin-room-queue");
		getRoomQueueCloseButton()?.removeEventListener("click", userClickedCloseButton);
		mobileMediaQuery.removeEventListener("change", handleMobileBreakpoint);
		getRoomQueueCloseButton()?.click();
	}
	/**
	* @param {MediaQueryListEvent} event
	*/
	function handleMobileBreakpoint(event) {
		if (event.matches) {
			cleanup();
			saveSetting("options", MODULE_ID, false);
		}
	}
	function userClickedCloseButton() {
		mobileMediaQuery.removeEventListener("change", handleMobileBreakpoint);
		saveSetting("options", MODULE_ID, false);
	}
	// src/lib/modules/index.js
	/**
	* @type {import("./module").DubPlusModule[]}
	*/
	var general = [
		autovote,
		afk,
		autoAfk,
		collapsibleImages,
		customMentions,
		keepAwake,
		mentionNotifications,
		pmNotifications,
		djNotification,
		showDubsOnHover,
		grabResponse,
		snow,
		rain
	];
	/**
	* @type {import("./module").DubPlusModule[]}
	*/
	var userInterface = [
		fullscreen,
		splitChat,
		hideVideo,
		hideAvatars,
		hideBackground,
		flipInterface,
		pinMenu,
		pinRoomQueue
	];
	/**
	* @type {import("./module").DubPlusModule[]}
	*/
	var settingsModules = [spacebarMute, warnOnNavigation];
	/**
	* @type {import("./module").DubPlusModule[]}
	*/
	var customize = [
		communityTheme,
		customCss,
		customBackground
	];
	// src/lib/sections/General.svelte
	var root$12 = /* @__PURE__ */ from_html(`<!> <!>`, 1);
	function General($$anchor, $$props) {
		push($$props, true);
		general.forEach((module) => {
			const chatCommandConfig = getCommandConfig(module);
			window.QueUp.chat.registerCommand(chatCommandConfig);
		});
		var fragment = root$12();
		var node = first_child(fragment);
		{
			let $0 = /* @__PURE__ */ user_derived(() => t("general.title"));
			MenuHeader(node, {
				settingsId: "general",
				get name() {
					return get($0);
				}
			});
		}
		MenuSection(sibling(node, 2), {
			settingsId: "general",
			children: ($$anchor, $$slotProps) => {
				var fragment_1 = comment();
				each(first_child(fragment_1), 17, () => general, (module) => module.id, ($$anchor, module) => {
					MenuSwitch($$anchor, {
						get id() {
							return get(module).id;
						},
						get label() {
							return get(module).label;
						},
						get description() {
							return get(module).description;
						},
						get init() {
							return get(module).init;
						},
						get customize() {
							return get(module).custom;
						},
						get modOnly() {
							return get(module).modOnly;
						},
						get desktopOnly() {
							return get(module).desktopOnly;
						},
						get turnOn() {
							return get(module).turnOn;
						},
						get turnOff() {
							return get(module).turnOff;
						}
					});
				});
				append($$anchor, fragment_1);
			},
			$$slots: { default: true }
		});
		append($$anchor, fragment);
		pop();
	}
	// src/lib/satellites/Eta.svelte
	var root$11 = /* @__PURE__ */ from_html(`<button id="dubplus-eta" type="button" class="text-white/50 hover:text-white transition-colors eta_tooltip_t dubplus-btn-player w-8 h-8"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-ccw-clock-icon lucide-rotate-ccw-clock"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path></svg></button>`);
	function Eta($$anchor, $$props) {
		push($$props, true);
		let eta = /* @__PURE__ */ state("ETA");
		const average_song_minutes = 4;
		/**
		* @returns {string}
		*/
		function getEta() {
			const booth_position = window.QueUp.room.queue.getMyPosition();
			if (typeof booth_position !== "number" || booth_position <= 0) return t("Eta.tooltip.notInQueue");
			const { minutes, seconds } = getRemainingTimeForCurrentSong();
			const booth_time = (booth_position - 1) * average_song_minutes + minutes;
			if (booth_time >= 0) return t("Eta.tootltip", { time: `${booth_time}m ${seconds}s` });
			else return t("Eta.tooltip.notInQueue");
		}
		var button = root$11();
		action(button, ($$node, $$action_arg) => teleport?.($$node, $$action_arg), () => ({ to: getPlayerButtonsContainer }));
		template_effect(() => {
			set_attribute(button, "aria-label", get(eta));
			set_attribute(button, "data-dp-tooltip", get(eta));
		});
		event("mouseenter", button, () => {
			set(eta, getEta(), true);
		});
		append($$anchor, button);
		pop();
	}
	// src/lib/Modal.svelte
	var root$10 = /* @__PURE__ */ from_html(`<div class="default svelte-5awcn0"><span class="default-label svelte-5awcn0"> </span> <span class="default-value svelte-5awcn0"> </span></div>`);
	var root_1$2 = /* @__PURE__ */ from_html(`<textarea class="svelte-5awcn0"></textarea>`);
	var root_2 = /* @__PURE__ */ from_html(`<p class="dp-modal--error svelte-5awcn0"> </p>`);
	var root_3 = /* @__PURE__ */ from_html(`<button class="dp-modal--cancel cancel svelte-5awcn0"> </button> <button class="dp-modal--confirm confirm svelte-5awcn0"> </button>`, 1);
	var root_4 = /* @__PURE__ */ from_html(`<button class="dp-modal--cancel cancel svelte-5awcn0"> </button>`);
	var root_5 = /* @__PURE__ */ from_html(`<dialog id="dubplus-dialog" class="dp-modal svelte-5awcn0"><h1 class="svelte-5awcn0"> </h1> <div class="dp-modal--content content svelte-5awcn0"><p class="svelte-5awcn0"> </p> <!> <!> <!></div> <div class="dp-modal--buttons buttons svelte-5awcn0"><!></div></dialog>`);
	function Modal($$anchor, $$props) {
		push($$props, true);
		let errorMessage = /* @__PURE__ */ state("");
		/** @type {HTMLDialogElement} */
		let dialog;
		onMount(() => {
			dialog = document.getElementById("dubplus-dialog");
			function onClose() {
				modalState.open = false;
			}
			dialog.addEventListener("close", onClose);
			return () => {
				dialog.removeEventListener("close", onClose);
			};
		});
		user_effect(() => {
			if (modalState.open && dialog && !dialog.open) dialog.showModal();
		});
		var dialog_1 = root_5();
		var h1 = child(dialog_1);
		var text = only_child(h1, true);
		var div = sibling(h1, 2);
		var p = child(div);
		var text_1 = only_child(p, true);
		var node = sibling(p, 2);
		var consequent = ($$anchor) => {
			var div_1 = root$10();
			var span = child(div_1);
			var text_2 = only_child(span);
			var text_3 = only_child(sibling(span, 2), true);
			reset$1(div_1);
			template_effect(($0) => {
				set_text(text_2, `${$0 ?? ""}:`);
				set_text(text_3, modalState.defaultValue);
			}, [() => t("Modal.defaultValue")]);
			append($$anchor, div_1);
		};
		if_block(node, ($$render) => {
			if (modalState.defaultValue) $$render(consequent);
		});
		var node_1 = sibling(node, 2);
		var consequent_1 = ($$anchor) => {
			var textarea = root_1$2();
			remove_textarea_child(textarea);
			template_effect(($0) => {
				set_attribute(textarea, "placeholder", modalState.placeholder);
				set_attribute(textarea, "maxlength", $0);
			}, [() => Math.min(modalState.maxlength ?? 999, 999)]);
			bind_value(textarea, () => modalState.value, ($$value) => modalState.value = $$value);
			append($$anchor, textarea);
		};
		if_block(node_1, ($$render) => {
			if (modalState.placeholder || modalState.value) $$render(consequent_1);
		});
		var node_2 = sibling(node_1, 2);
		var consequent_2 = ($$anchor) => {
			var p_1 = root_2();
			var text_4 = only_child(p_1, true);
			template_effect(() => set_text(text_4, get(errorMessage)));
			append($$anchor, p_1);
		};
		if_block(node_2, ($$render) => {
			if (get(errorMessage)) $$render(consequent_2);
		});
		reset$1(div);
		var div_2 = sibling(div, 2);
		var node_3 = child(div_2);
		var consequent_3 = ($$anchor) => {
			var fragment = root_3();
			var button = first_child(fragment);
			var text_5 = only_child(button, true);
			var button_1 = sibling(button, 2);
			var text_6 = only_child(button_1, true);
			template_effect(($0, $1) => {
				set_text(text_5, $0);
				set_text(text_6, $1);
			}, [() => t("Modal.cancel"), () => t("Modal.confirm")]);
			delegated("click", button, () => {
				dialog.close();
				modalState.open = false;
				set(errorMessage, "");
				if (typeof modalState.onCancel === "function") modalState.onCancel();
			});
			delegated("click", button_1, () => {
				const isValidLength = (modalState.value?.trim() ?? "").length <= Math.min(modalState.maxlength ?? 999, 999);
				const isValidOrErrorMessage = modalState.validation?.(modalState.value ?? "") ?? true;
				if (isValidOrErrorMessage === true && isValidLength) {
					dialog.close();
					modalState.open = false;
					modalState.onConfirm?.(modalState.value ?? "");
					set(errorMessage, "");
					return;
				}
				const errorMessages = [];
				if (typeof isValidOrErrorMessage === "string") errorMessages.push(isValidOrErrorMessage);
				if (!isValidLength) errorMessages.push(t("Modal.validation.maxlength", { maxlength: Math.min(modalState.maxlength ?? 999, 999) }));
				set(errorMessage, errorMessages.join("\n"), true);
			});
			append($$anchor, fragment);
		};
		var alternate = ($$anchor) => {
			var button_2 = root_4();
			var text_7 = only_child(button_2, true);
			template_effect(($0) => set_text(text_7, $0), [() => t("Modal.close")]);
			delegated("click", button_2, () => {
				dialog.close();
				modalState.open = false;
				set(errorMessage, "");
			});
			append($$anchor, button_2);
		};
		if_block(node_3, ($$render) => {
			if (typeof modalState.onConfirm === "function") $$render(consequent_3);
			else $$render(alternate, -1);
		});
		reset$1(div_2);
		reset$1(dialog_1);
		template_effect(() => {
			set_text(text, modalState.title);
			set_text(text_1, modalState.content);
		});
		append($$anchor, dialog_1);
		pop();
	}
	delegate(["click"]);
	// src/utils/ldb.js
	/**
	* A wrapper around IndexedDB.
	* IndexedDB has a higher storage limit (50mb) compared to localstorage (5mb).
	*/
	var OBJECT_STORE_NAME = "s";
	var MAX_GET_ATTEMPTS = 50;
	var LDB = class {
		constructor() {
			/**
			* @type {IDBDatabase|null}
			*/
			this.db = null;
			/**
			* Set to true when the DB connection fails to open, so reads don't
			* poll forever waiting for a `db` that will never arrive.
			* @type {boolean}
			*/
			this.failed = false;
			const dbReq = window.indexedDB.open("d2", 1);
			const outerThis = this;
			dbReq.onsuccess = function() {
				outerThis.db = this.result;
			};
			dbReq.onerror = function(e) {
				outerThis.failed = true;
				logError("indexedDB request error:", e);
			};
			dbReq.onupgradeneeded = function() {
				outerThis.db = null;
				var t = this.result.createObjectStore(OBJECT_STORE_NAME, { keyPath: "k" });
				t.transaction.oncomplete = function() {
					outerThis.db = this.db;
				};
			};
		}
		/**
		*
		* @param {string} key
		* @param {number} [attempt] internal retry counter
		* @returns {Promise<string|null>}
		*/
		get(key, attempt = 0) {
			return new Promise((resolve) => {
				if (this.db) this.db.transaction(OBJECT_STORE_NAME).objectStore(OBJECT_STORE_NAME).get(key).onsuccess = function() {
					resolve(this.result?.v || null);
				};
				else if (this.failed || attempt >= MAX_GET_ATTEMPTS) {
					logError("indexedDB not ready. Could not get:", key);
					resolve(null);
				} else setTimeout(() => {
					this.get(key, attempt + 1).then(resolve);
				}, 100);
			});
		}
		/**
		*
		* @param {string} key
		* @param {string} value
		*/
		set(key, value) {
			if (!this.db) {
				logError("indexedDB not ready yet. Could not set:", key);
				return;
			}
			this.db.transaction(OBJECT_STORE_NAME, "readwrite").objectStore(OBJECT_STORE_NAME).put({
				k: key,
				v: value
			});
		}
	};
	new LDB();
	// src/lib/emoji/emojiState.svelte.js
	var emojiState = proxy({
		selectedIndex: 0,
		emojiList: []
	});
	function reset() {
		emojiState.selectedIndex = 0;
		emojiState.emojiList = [];
	}
	// src/lib/emoji/helpers.js
	/**
	*
	* @param {string} char
	* @returns {boolean}
	*/
	function isEdge(char) {
		return char === " " || char === "\n";
	}
	/**
	* Assuming that the selectionStart is adjacent to, or within, a partial emoji,
	* get the selection range of the partial emoji
	*
	* "This is a :cat example" -> [10, 14]
	*            ^^^^^ cursor can be anywhere in this range
	* @param {string} currentText
	* @param {number} cursorPos
	* @returns {[number, number]}
	*/
	function getSelection(currentText, cursorPos) {
		let left = cursorPos > 0 ? cursorPos : 0;
		while (left > 0 && currentText[left] !== ":") left -= 1;
		let right = cursorPos;
		while (!isEdge(currentText[right]) && right < currentText.length) right += 1;
		return [left, right];
	}
	/**
	* Get the caret offset into a contenteditable element's textContent, i.e. the
	* contenteditable equivalent of a textarea's selectionStart.
	* @param {HTMLElement} el
	* @returns {number}
	*/
	function getCaretOffset(el) {
		const selection = window.getSelection();
		if (!selection || selection.rangeCount === 0) return 0;
		const range = selection.getRangeAt(0);
		if (!el.contains(range.endContainer)) return 0;
		const preCaretRange = range.cloneRange();
		preCaretRange.selectNodeContents(el);
		preCaretRange.setEnd(range.endContainer, range.endOffset);
		return preCaretRange.toString().length;
	}
	// src/lib/modules/autocomplete.js
	/**
	*
	* @param {HTMLDivElement} inputEl
	* @param {number} index
	*/
	function insertEmote(inputEl, index) {
		const selected = emojiState.emojiList[index];
		if (!selected) return;
		const [start, end] = getSelection(inputEl.textContent, getCaretOffset(inputEl));
		inputEl.textContent = inputEl.textContent.slice(0, start) + `:${selected.text}:` + inputEl.textContent.slice(end);
		reset();
	}
	// src/lib/emoji/EmojiPreview.svelte
	var root$9 = /* @__PURE__ */ from_html(`<li><div class="ac-image svelte-pc9dza"><img class="svelte-pc9dza"/></div></li>`);
	var root_1$1 = /* @__PURE__ */ from_html(`<div id="dubplus-emoji-preview"><div class="ac-header svelte-pc9dza"><span class="sr-only"> </span> <div class="tip-container" aria-hidden="true"><span class="tip-navigate"><kbd class="icon-upvote"></kbd> &amp; <kbd class="icon-downvote"></kbd> </span> <span class="tip-complete"><kbd>TAB</kbd> or <kbd>ENTER</kbd> </span> <span class="tip-close"><kbd>ESC</kbd> </span></div></div> <ul id="autocomplete-preview" class="svelte-pc9dza"></ul> <span class="ac-text-preview svelte-pc9dza"> </span></div>`);
	function EmojiPreview($$anchor, $$props) {
		push($$props, true);
		user_effect(() => {
			if (emojiState.emojiList.length > 0 && typeof emojiState.selectedIndex === "number") {
				const selected = document.querySelector(".preview-item.selected");
				if (selected) selected.scrollIntoView({
					block: "nearest",
					inline: "nearest",
					behavior: "smooth"
				});
			}
		});
		/**
		* @param {number} index
		*/
		function handleClick(index) {
			const inputEl = getChatInput();
			if (!inputEl) return;
			insertEmote(inputEl, index);
			inputEl.focus();
		}
		var div = root_1$1();
		let classes;
		var div_1 = child(div);
		var span = child(div_1);
		var text_1 = only_child(span, true);
		var div_2 = sibling(span, 2);
		var span_1 = child(div_2);
		var text_2 = sibling(child(span_1), 3);
		reset$1(span_1);
		var span_2 = sibling(span_1, 2);
		var text_3 = sibling(child(span_2), 3);
		reset$1(span_2);
		var span_3 = sibling(span_2, 2);
		var text_4 = sibling(child(span_3));
		reset$1(span_3);
		reset$1(div_2);
		reset$1(div_1);
		var ul = sibling(div_1, 2);
		each(ul, 23, () => emojiState.emojiList, ({ src, text, platform, alt }) => src + platform, ($$anchor, $$item, i) => {
			let src = () => get($$item).src;
			let text = () => get($$item).text;
			let platform = () => get($$item).platform;
			let alt = () => get($$item).alt;
			var li = root$9();
			let classes_1;
			var img = only_child(child(li));
			reset$1(li);
			template_effect(() => {
				classes_1 = set_class(li, 1, `preview-item ${platform()}-previews`, "svelte-pc9dza", classes_1, { selected: get(i) === emojiState.selectedIndex });
				set_attribute(li, "title", text());
				set_attribute(img, "src", src());
				set_attribute(img, "alt", alt());
				set_attribute(img, "title", alt());
			});
			delegated("click", li, () => handleClick(get(i)));
			append($$anchor, li);
		});
		reset$1(ul);
		var text_5 = only_child(sibling(ul, 2), true);
		reset$1(div);
		action(div, ($$node, $$action_arg) => teleport?.($$node, $$action_arg), () => ({ to: "body" }));
		template_effect(($0, $1, $2, $3) => {
			classes = set_class(div, 1, "ac-preview-container svelte-pc9dza", null, classes, { "ac-show": emojiState.emojiList.length > 0 });
			set_text(text_1, $0);
			set_text(text_2, ` (${$1 ?? ""})`);
			set_text(text_3, ` (${$2 ?? ""})`);
			set_text(text_4, ` (${$3 ?? ""})`);
			set_text(text_5, emojiState.emojiList[emojiState.selectedIndex]?.text);
		}, [
			() => t("autocomplete.preview.a11y"),
			() => t("autocomplete.preview.navigate"),
			() => t("autocomplete.preview.select"),
			() => t("autocomplete.preview.close")
		]);
		append($$anchor, div);
		pop();
	}
	delegate(["click"]);
	// src/scripts/pure-snow.js
	/**
	* Pure Snow
	* https://github.com/hyperstown/pure-snow.js
	*
	* With some modifications to work as a Svelte component
	*
	* The snow is done with CSS animations and keyframes.
	*
	*/
	var snowflakesCount = 200;
	var baseCSS = "";
	/**
	* We always want the snow to be full screen so this will always be 100vh
	*/
	var pageHeightVh = 100;
	function getSnowConatiner() {
		return document.getElementById("snow-container");
	}
	function getSnowAttributes() {
		const snowWrapper = getSnowConatiner();
		snowflakesCount = Number(snowWrapper?.dataset?.count || snowflakesCount);
	}
	function generateSnow(snowDensity = 200) {
		snowDensity -= 1;
		const snowWrapper = getSnowConatiner();
		if (!snowWrapper) return;
		snowWrapper.replaceChildren();
		for (let i = 0; i < snowDensity; i++) {
			let board = document.createElement("div");
			board.className = "snowflake";
			snowWrapper.appendChild(board);
		}
	}
	function getOrCreateCSSElement() {
		let cssElement = document.getElementById("psjs-css");
		if (cssElement) return cssElement;
		cssElement = document.createElement("style");
		cssElement.id = "psjs-css";
		document.head.appendChild(cssElement);
		return cssElement;
	}
	function addCSS(rule = "") {
		const cssElement = getOrCreateCSSElement();
		cssElement.textContent = rule;
		document.head.appendChild(cssElement);
	}
	function randomInt(value = 100) {
		return Math.floor(Math.random() * value) + 1;
	}
	/**
	*
	* @param {number} min
	* @param {number} max
	* @returns
	*/
	function randomIntRange(min, max) {
		min = Math.ceil(min);
		max = Math.floor(max);
		return Math.floor(Math.random() * (max - min + 1)) + min;
	}
	/**
	*
	* @param {number} min
	* @param {number} max
	* @returns
	*/
	function getRandomArbitrary(min, max) {
		return Math.random() * (max - min) + min;
	}
	function generateSnowCSS(snowDensity = 200) {
		let snowflakeName = "snowflake";
		let rule = baseCSS;
		for (let i = 1; i < snowDensity; i++) {
			let randomX = Math.random() * 100;
			let randomOffset = Math.random() * 10;
			let randomXEnd = randomX + randomOffset;
			let randomXEndYoyo = randomX + randomOffset / 2;
			let randomYoyoTime = getRandomArbitrary(.3, .8);
			let randomYoyoY = randomYoyoTime * pageHeightVh;
			let randomScale = Math.random();
			let fallDuration = randomIntRange(10, pageHeightVh / 10 * 3);
			let fallDelay = randomInt(pageHeightVh / 10 * 3) * -1;
			rule += `
      .${snowflakeName}:nth-child(${i}) {
        opacity: ${Math.random()};
        transform: translate(${randomX}vw, -10px) scale(${randomScale});
        animation: fall-${i} ${fallDuration}s ${fallDelay}s linear infinite;
      }
      @keyframes fall-${i} {
        ${randomYoyoTime * 100}% {
          transform: translate(${randomXEnd}vw, ${randomYoyoY}vh) scale(${randomScale});
        }
        to {
          transform: translate(${randomXEndYoyo}vw, ${pageHeightVh}vh) scale(${randomScale});
        }
      }
    `;
		}
		addCSS(rule);
	}
	function createSnow() {
		waitFor(() => !!getSnowConatiner()).then(() => {
			getSnowAttributes();
			generateSnowCSS(snowflakesCount);
			generateSnow(snowflakesCount);
		}).catch((error) => {
			logError("Failed to create snow:", error);
		});
	}
	// src/lib/satellites/Snow.svelte
	var root$8 = /* @__PURE__ */ from_html(`<div id="snow-container" class="svelte-11q6bur"></div>`);
	function Snow($$anchor, $$props) {
		push($$props, true);
		onMount(() => {
			createSnow();
			window.addEventListener("resize", createSnow);
			return () => {
				window.removeEventListener("resize", createSnow);
			};
		});
		function teleportTo() {
			return document.querySelector("body > div:nth-child(2) > div");
		}
		var div = root$8();
		action(div, ($$node, $$action_arg) => teleport?.($$node, $$action_arg), () => ({ to: teleportTo }));
		append($$anchor, div);
		pop();
	}
	// src/lib/menu/MenuAction.svelte
	var root$7 = /* @__PURE__ */ from_html(`<li><button type="button" class="svelte-1oc77ts"><!> <span class="dubplus-menu-label svelte-1oc77ts"> </span></button> <div class="dubplus-slash-command"> </div></li>`);
	function MenuAction($$anchor, $$props) {
		push($$props, true);
		/**
		* @typedef {object} MenuActionProps
		* @property {string} id
		* @property {string} label
		* @property {string} description
		* @property {boolean} [modOnly]
		* @property {boolean} [desktopOnly]
		* @property {import('svelte').Component} icon An SVG as a .svelte component
		* @property {() => void} [onClick]
		* @property {() => void} [init]
		*/
		/**
		* @type {MenuActionProps}
		*/
		let onClick = prop($$props, "onClick", 3, () => {}), modOnly = prop($$props, "modOnly", 3, false), desktopOnly = prop($$props, "desktopOnly", 3, false);
		function getDisabled() {
			if (desktopOnly() && mobile.current) return true;
			if (modOnly() && !isMod(getUserId())) return true;
			return false;
		}
		onMount(() => {
			if ($$props.init) $$props.init();
		});
		var li = root$7();
		let classes;
		var button = child(li);
		var node = child(button);
		component(node, () => $$props.icon, ($$anchor, Icon_1) => {
			Icon_1($$anchor, {});
		});
		var text = only_child(sibling(node, 2), true);
		reset$1(button);
		var text_1 = only_child(sibling(button, 2));
		reset$1(li);
		template_effect(($0, $1, $2, $3) => {
			set_attribute(li, "id", $$props.id);
			set_attribute(li, "title", $0);
			classes = set_class(li, 1, "svelte-1oc77ts", null, classes, { disabled: $1 });
			set_attribute(button, "aria-label", $2);
			set_text(text, $3);
			set_text(text_1, `/${$$props.id ?? ""}`);
		}, [
			() => t($$props.description),
			() => getDisabled(),
			() => t($$props.description),
			() => t($$props.label)
		]);
		delegated("click", button, function(...$$args) {
			onClick()?.apply(this, $$args);
		});
		append($$anchor, li);
		pop();
	}
	delegate(["click"]);
	// src/lib/sections/UserInterface.svelte
	var root$6 = /* @__PURE__ */ from_html(`<!> <!>`, 1);
	function UserInterface($$anchor, $$props) {
		push($$props, true);
		userInterface.forEach((module) => {
			const chatCommandConfig = getCommandConfig(module);
			window.QueUp.chat.registerCommand(chatCommandConfig);
		});
		var fragment = root$6();
		var node = first_child(fragment);
		{
			let $0 = /* @__PURE__ */ user_derived(() => t("user-interface.title"));
			MenuHeader(node, {
				settingsId: "user-interface",
				get name() {
					return get($0);
				}
			});
		}
		MenuSection(sibling(node, 2), {
			settingsId: "user-interface",
			children: ($$anchor, $$slotProps) => {
				var fragment_1 = comment();
				each(first_child(fragment_1), 17, () => userInterface, (module) => module.id, ($$anchor, module) => {
					var fragment_2 = comment();
					var node_3 = first_child(fragment_2);
					var consequent = ($$anchor) => {
						MenuAction($$anchor, {
							get id() {
								return get(module).id;
							},
							get label() {
								return get(module).label;
							},
							get description() {
								return get(module).description;
							},
							get icon() {
								return get(module).altIcon;
							},
							get onClick() {
								return get(module).onClick;
							},
							get init() {
								return get(module).init;
							},
							get modOnly() {
								return get(module).modOnly;
							},
							get desktopOnly() {
								return get(module).desktopOnly;
							}
						});
					};
					var alternate = ($$anchor) => {
						MenuSwitch($$anchor, {
							get id() {
								return get(module).id;
							},
							get label() {
								return get(module).label;
							},
							get description() {
								return get(module).description;
							},
							get init() {
								return get(module).init;
							},
							get customize() {
								return get(module).custom;
							},
							get secondaryAction() {
								return get(module).secondaryAction;
							},
							get turnOn() {
								return get(module).turnOn;
							},
							get turnOff() {
								return get(module).turnOff;
							},
							get modOnly() {
								return get(module).modOnly;
							},
							get desktopOnly() {
								return get(module).desktopOnly;
							}
						});
					};
					if_block(node_3, ($$render) => {
						if (get(module).altIcon) $$render(consequent);
						else $$render(alternate, -1);
					});
					append($$anchor, fragment_2);
				});
				append($$anchor, fragment_1);
			},
			$$slots: { default: true }
		});
		append($$anchor, fragment);
		pop();
	}
	// src/lib/sections/Settings.svelte
	var root$5 = /* @__PURE__ */ from_html(`<!> <!>`, 1);
	function Settings($$anchor, $$props) {
		push($$props, true);
		settingsModules.forEach((module) => {
			if (!settings.options[module.id]) settings.options[module.id] = false;
			const chatCommandConfig = getCommandConfig(module);
			window.QueUp.chat.registerCommand(chatCommandConfig);
		});
		var fragment = root$5();
		var node = first_child(fragment);
		{
			let $0 = /* @__PURE__ */ user_derived(() => t("settings.title"));
			MenuHeader(node, {
				settingsId: "settings",
				get name() {
					return get($0);
				}
			});
		}
		MenuSection(sibling(node, 2), {
			settingsId: "settings",
			children: ($$anchor, $$slotProps) => {
				var fragment_1 = comment();
				each(first_child(fragment_1), 17, () => settingsModules, (module) => module.id, ($$anchor, module) => {
					MenuSwitch($$anchor, {
						get id() {
							return get(module).id;
						},
						get label() {
							return get(module).label;
						},
						get description() {
							return get(module).description;
						},
						get init() {
							return get(module).init;
						},
						get customize() {
							return get(module).custom;
						},
						get turnOn() {
							return get(module).turnOn;
						},
						get turnOff() {
							return get(module).turnOff;
						},
						get modOnly() {
							return get(module).modOnly;
						},
						get desktopOnly() {
							return get(module).desktopOnly;
						}
					});
				});
				append($$anchor, fragment_1);
			},
			$$slots: { default: true }
		});
		append($$anchor, fragment);
		pop();
	}
	// src/lib/sections/Customize.svelte
	var root$4 = /* @__PURE__ */ from_html(`<!> <!>`, 1);
	function Customize($$anchor, $$props) {
		push($$props, true);
		customize.forEach((module) => {
			const chatCommandConfig = getCommandConfig(module);
			window.QueUp.chat.registerCommand(chatCommandConfig);
		});
		var fragment = root$4();
		var node = first_child(fragment);
		{
			let $0 = /* @__PURE__ */ user_derived(() => t("customize.title"));
			MenuHeader(node, {
				settingsId: "customize",
				get name() {
					return get($0);
				}
			});
		}
		MenuSection(sibling(node, 2), {
			settingsId: "customize",
			children: ($$anchor, $$slotProps) => {
				var fragment_1 = comment();
				each(first_child(fragment_1), 17, () => customize, (module) => module.id, ($$anchor, module) => {
					MenuSwitch($$anchor, {
						get id() {
							return get(module).id;
						},
						get label() {
							return get(module).label;
						},
						get description() {
							return get(module).description;
						},
						get init() {
							return get(module).init;
						},
						get customize() {
							return get(module).custom;
						},
						get turnOn() {
							return get(module).turnOn;
						},
						get turnOff() {
							return get(module).turnOff;
						},
						get modOnly() {
							return get(module).modOnly;
						},
						get desktopOnly() {
							return get(module).desktopOnly;
						}
					});
				});
				append($$anchor, fragment_1);
			},
			$$slots: { default: true }
		});
		append($$anchor, fragment);
		pop();
	}
	// src/lib/svg/Monitor.svelte
	var root$3 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg>`);
	function Monitor($$anchor, $$props) {
		var svg = root$3();
		template_effect(() => set_class(svg, 0, clsx(["lucide lucide-monitor-icon lucide-monitor", $$props.class])));
		append($$anchor, svg);
	}
	// src/lib/svg/MonitorOff.svelte
	var root$2 = /* @__PURE__ */ from_svg(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v4"></path><path d="M17 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 1.184-1.826"></path><path d="m2 2 20 20"></path><path d="M8 21h8"></path><path d="M8.656 3H20a2 2 0 0 1 2 2v10a2 2 0 0 1-.293 1.042"></path></svg>`);
	function MonitorOff($$anchor, $$props) {
		var svg = root$2();
		template_effect(() => set_class(svg, 0, clsx(["lucide lucide-monitor-off-icon lucide-monitor-off", $$props.class])));
		append($$anchor, svg);
	}
	// src/lib/satellites/SnoozeVideo.svelte
	var root$1 = /* @__PURE__ */ from_html(`<div class="dubplus-snooze-video-overlay absolute top-0 left-0 w-full h-full bg-black flex items-center justify-center" id="dubplus-snooze-video-overlay"><!></div>`);
	var root_1 = /* @__PURE__ */ from_html(`<button id="dubplus-snooze-video" type="button" class="snooze-video-btn dubplus-btn-player text-white/50 hover:text-white transition-colors w-8 h-8"><!></button> <!>`, 1);
	function SnoozeVideo($$anchor, $$props) {
		push($$props, true);
		/**
		* Snooze Video
		* Hides the video for the duration of the current song.
		*
		* This module is not a menu item. It is self-contained feature
		* that will always be automatically run on load.
		*/
		let isSnoozed = /* @__PURE__ */ state(false);
		let tooltip = /* @__PURE__ */ state(proxy(t("SnoozeVideo.tooltip")));
		user_effect(() => {
			if (!get(isSnoozed)) document.getElementById("dubplus-snooze-video-overlay")?.remove();
		});
		function revert() {
			set(tooltip, t("SnoozeVideo.tooltip"), true);
			set(isSnoozed, false);
			offQueup(QUEUP_EVENT.SONG_CHANGED, revert);
		}
		/**
		* Hide the video
		*/
		function snooze() {
			if (!get(isSnoozed)) {
				set(tooltip, t("SnoozeVideo.tooltip.undo"), true);
				set(isSnoozed, true);
				onQueup(QUEUP_EVENT.SONG_CHANGED, revert);
			} else revert();
		}
		onDestroy(() => {
			offQueup(QUEUP_EVENT.SONG_CHANGED, revert);
		});
		var fragment = root_1();
		var button = first_child(fragment);
		var node = child(button);
		var consequent = ($$anchor) => {
			Monitor($$anchor, {});
		};
		var alternate = ($$anchor) => {
			MonitorOff($$anchor, {});
		};
		if_block(node, ($$render) => {
			if (get(isSnoozed)) $$render(consequent);
			else $$render(alternate, -1);
		});
		reset$1(button);
		action(button, ($$node, $$action_arg) => teleport?.($$node, $$action_arg), () => ({ to: getPlayerButtonsContainer }));
		var node_1 = sibling(button, 2);
		var consequent_1 = ($$anchor) => {
			var div = root$1();
			MonitorOff(child(div), { class: "w-5 h-5" });
			reset$1(div);
			action(div, ($$node, $$action_arg) => teleport?.($$node, $$action_arg), () => ({ to: () => getPlayerIframe()?.parentElement }));
			append($$anchor, div);
		};
		if_block(node_1, ($$render) => {
			if (get(isSnoozed)) $$render(consequent_1);
		});
		template_effect(() => {
			set_attribute(button, "aria-label", get(tooltip));
			set_attribute(button, "data-dp-tooltip", get(tooltip));
		});
		delegated("click", button, snooze);
		append($$anchor, fragment);
		pop();
	}
	delegate(["click"]);
	// src/lib/menu/Menu.svelte
	var root = /* @__PURE__ */ from_html(`<!> <!> <!> <!> <!> <aside class="dubplus-menu svelte-mumrn2"><p class="dubplus-menu-header svelte-mumrn2"> <span class="version svelte-mumrn2"> </span></p> <!> <!> <!> <!> <!></aside> <!>`, 1);
	function Menu($$anchor, $$props) {
		push($$props, true);
		onMount(() => {
			document.querySelector("html")?.classList.add("dubplus");
			window.QueUp.chat.registerCommand({
				name: "dubplus",
				usage: `/dubplus`,
				description: `Toggle the Dub+ menu`,
				appName: "Dub+",
				run: () => {
					document.querySelector(".dubplus-menu")?.classList.toggle("dubplus-menu-open");
				}
			});
			return () => document.querySelector("html")?.classList.remove("dubplus");
		});
		var fragment = root();
		var node = first_child(fragment);
		MenuIcon(node, {});
		var node_1 = sibling(node, 2);
		Eta(node_1, {});
		var node_2 = sibling(node_1, 2);
		SnoozeVideo(node_2, {});
		var node_3 = sibling(node_2, 2);
		var consequent = ($$anchor) => {
			EmojiPreview($$anchor, {});
		};
		if_block(node_3, ($$render) => {
			if (settings.options.autocomplete) $$render(consequent);
		});
		var node_4 = sibling(node_3, 2);
		var consequent_1 = ($$anchor) => {
			Snow($$anchor, {});
		};
		if_block(node_4, ($$render) => {
			if (settings.options.snow) $$render(consequent_1);
		});
		var aside = sibling(node_4, 2);
		var p = child(aside);
		var text = child(p);
		var text_1 = only_child(sibling(text));
		reset$1(p);
		var node_5 = sibling(p, 2);
		General(node_5, {});
		var node_6 = sibling(node_5, 2);
		UserInterface(node_6, {});
		var node_7 = sibling(node_6, 2);
		Settings(node_7, {});
		var node_8 = sibling(node_7, 2);
		Customize(node_8, {});
		Contact(sibling(node_8, 2), {});
		reset$1(aside);
		Modal(sibling(aside, 2), {});
		template_effect(($0) => {
			set_text(text, `${$0 ?? ""} `);
			set_text(text_1, `v${package_default.version ?? ""}`);
		}, [() => t("Menu.title")]);
		append($$anchor, fragment);
		pop();
	}
	// src/DubPlus.svelte
	function DubPlus($$anchor, $$props) {
		push($$props, true);
		window.dubplus = window.dubplus || {};
		window.dubplus.name = package_default.name;
		window.dubplus.version = package_default.version;
		window.dubplus.description = package_default.description;
		window.dubplus.license = package_default.license;
		window.dubplus.homepage = package_default.homepage;
		Menu($$anchor, {});
		pop();
	}
	// src/utils/route.js
	/** Fired on window whenever the SPA finishes navigating. */
	var ROUTE_EVENT = "dubplus:routechange";
	/**
	* @param {string} [url] defaults to the current location
	* @returns {string | null} the room slug, or null when we're not in a room
	*/
	function getRoomSlug(url = window.location.href) {
		try {
			const { pathname } = new URL(url, window.location.origin);
			return pathname.startsWith("/join/") ? pathname.split("/")[2] : null;
		} catch (err) {
			logDebug("could not parse the url", url, err);
			return null;
		}
	}
	/**
	* Republishes the Navigation API's `navigatesuccess` as our own event, so
	* subscribers don't touch the API directly. Guarded on window because a dev
	* rebuild re-runs this module against a page that's still alive.
	*
	* `navigatesuccess` rather than `navigate`: it fires after the transition
	* commits, so location is already up to date when we read it.
	*/
	function installRouteEmitter() {
		if (window.dubplus.__routeEmitterInstalled) return;
		const navigation = window.navigation;
		if (!navigation?.addEventListener) {
			logWarn("no Navigation API - route changes will not be detected");
			return;
		}
		window.dubplus.__routeEmitterInstalled = true;
		navigation.addEventListener("navigatesuccess", () => {
			window.dispatchEvent(new CustomEvent(ROUTE_EVENT));
		});
	}
	/**
	* @param {(roomSlug: string | null) => void} callback runs after every route
	* change with the new room slug, or null if the new route isn't a room.
	* @returns {() => void} call it to stop listening
	*/
	function onRouteChange(callback) {
		window.dubplus = window.dubplus || {};
		installRouteEmitter();
		const handler = () => callback(getRoomSlug());
		window.addEventListener(ROUTE_EVENT, handler);
		return () => window.removeEventListener(ROUTE_EVENT, handler);
	}
	// src/main.js
	window.dubplus = window.dubplus || {};
	var loadedAsExtension = "dubplusExtensionLoaded" in window;
	logInfo("loaded as extension:", loadedAsExtension);
	if (!loadedAsExtension) loadDubPlusCSSforBookmarklet();
	/**
	* The room we're mounted in, or the one we're in the middle of mounting into.
	* Null when neither.
	* @type {string | null}
	*/
	var currentRoom = null;
	/**
	* Bumped on every mount and unmount so a pending mount can tell it's stale.
	*/
	var mountToken = 0;
	/** @type {Record<string, any> | null} */
	var app = null;
	function unmountDubPlus() {
		mountToken = mountToken += 1;
		logDebug(`unmounting from room "${currentRoom}" mountToken=${mountToken}`);
		currentRoom = null;
		if (app) {
			unmount(app);
			app = null;
		}
		teardownModCheck();
		document.getElementById("dubplus-container")?.remove();
	}
	/**
	* @param {string} roomSlug
	*/
	async function mountDubPlus(roomSlug) {
		const token = mountToken += 1;
		logDebug(`mounting in room "${roomSlug}" mountToken=${token}`);
		currentRoom = roomSlug;
		try {
			await waitFor(() => isQueupReady() && !!getChatInput(), { seconds: 10 });
		} catch {
			logWarn(`room UI never showed up for "${roomSlug}", not mounting`);
			if (token === mountToken) currentRoom = null;
			return;
		}
		if (token !== mountToken || getRoomSlug() !== roomSlug) {
			logDebug(`skipping a stale mount for "${roomSlug}"`);
			return;
		}
		const roomId = getRoomId();
		if (roomId) setupModCheck(roomId);
		else logWarn(`Failed to resolve room ID for "${roomSlug}", mod check not set up`);
		const container = document.createElement("div");
		container.id = "dubplus-container";
		document.body.appendChild(container);
		app = mount(DubPlus, { target: container });
		logInfo(`mounted in room "${roomSlug}"`);
	}
	function syncToRoute() {
		const roomSlug = getRoomSlug();
		if (roomSlug === currentRoom) {
			logDebug(`already mounted in room "${roomSlug}"`);
			return;
		}
		if (currentRoom) {
			logInfo(`leaving room "${currentRoom}"`);
			unmountDubPlus();
		}
		if (!roomSlug) {
			logDebug("not in a room, not mounting");
			return;
		}
		mountDubPlus(roomSlug);
	}
	window.dubplus.__teardown?.();
	document.getElementById("dubplus-container")?.remove();
	var stopRouteListener = onRouteChange(syncToRoute);
	window.dubplus.__teardown = () => {
		logDebug("tearing down Dub+");
		stopRouteListener();
		unmountDubPlus();
		clearAllEventHandlers();
	};
	syncToRoute();
})();
