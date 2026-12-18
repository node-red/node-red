/**
 * Copyright JS Foundation and other contributors, http://js.foundation
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 **/

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const EventEmitter = require("events");

const root = path.resolve(__dirname, "../../../../../");

describe("editor referenced-node labels", function() {
    let RED, nodes, definitions;

    beforeEach(function() {
        nodes = new Map();
        definitions = {};
        RED = {
            events: new EventEmitter(),
            tray: { init() {} },
            actions: { add() {} },
            nodes: {
                eachNode: callback => nodes.forEach(callback),
                node: id => nodes.get(id),
                workspace() {},
                subflow() {},
                registerType(type, definition) {
                    definitions[type] = definition;
                    // The registry normally parses these declared node-reference types.
                    for (const property of Object.values(definition.defaults)) {
                        if (property.type === "*[]") {
                            property._type = { types: ["*"], array: true };
                        }
                    }
                }
            }
        };
        const context = { RED };
        vm.runInNewContext(fs.readFileSync(path.join(root,
            "packages/node_modules/@node-red/editor-client/src/js/ui/editor.js"), "utf8"), context);
        for (const file of ["24-complete", "25-catch", "25-status"]) {
            const html = fs.readFileSync(path.join(root,
                "packages/node_modules/@node-red/nodes/core/common/" + file + ".html"), "utf8");
            vm.runInNewContext(html.match(/<script type="text\/javascript">([\s\S]*?)<\/script>/)[1], context);
        }
        RED.editor.init();
    });

    function monitor(type, scope) {
        const node = {
            id: "monitor", type, scope, dirty: false,
            _def: definitions[type],
            _: (key, options) => options ? options.number : key
        };
        nodes.set(node.id, node);
        RED.events.emit("nodes:add", node);
        return node;
    }

    for (const type of ["status", "catch", "complete"]) {
        it("refreshes " + type + " after deletion and undo without changing its scope", function() {
            const first = { id: "first", dirty: true, _def: { defaults: {} } };
            const second = { id: "second", dirty: true, _def: { defaults: {} } };
            nodes.set(first.id, first);
            nodes.set(second.id, second);
            const node = monitor(type, ["first", "second"]);
            const label = () => node._def.label.call(node);
            assert.strictEqual(label(), 2);

            nodes.delete(first.id);
            RED.events.emit("nodes:remove", first);
            assert.strictEqual(node.dirty, true);
            assert.strictEqual(label(), 1);
            assert.deepStrictEqual(node.scope, ["first", "second"]);

            node.dirty = false;
            nodes.set(first.id, first);
            RED.events.emit("nodes:add", first);
            assert.strictEqual(node.dirty, true);
            assert.strictEqual(label(), 2);

            nodes.delete(first.id);
            nodes.delete(second.id);
            RED.events.emit("nodes:remove", second);
            assert.strictEqual(label(), 0);
        });

        it("preserves explicit " + type + " labels", function() {
            const node = monitor(type, ["missing"]);
            node.name = "My monitor";
            assert.strictEqual(node._def.label.call(node), "My monitor");
        });
    }

    it("does not redraw nodes that do not reference the changed node", function() {
        const node = monitor("status", ["different"]);
        RED.events.emit("nodes:remove", { id: "unrelated" });
        assert.strictEqual(node.dirty, false);
        node.scope = ["unrelated"];
        node._def = { defaults: { scope: { value: [] } } };
        RED.events.emit("nodes:change", node);
        RED.events.emit("nodes:add", { id: "unrelated", _def: { defaults: {} } });
        assert.strictEqual(node.dirty, false);
    });

    it("tracks scope edits and stops tracking removed nodes", function() {
        const node = monitor("status", ["different"]);
        node.scope = ["target"];
        RED.events.emit("nodes:change", node);
        RED.events.emit("nodes:remove", { id: "target" });
        assert.strictEqual(node.dirty, true);
        node.dirty = false;
        RED.events.emit("nodes:remove", node);
        RED.events.emit("nodes:remove", { id: "target" });
        assert.strictEqual(node.dirty, false);
    });

    it("clears tracked references when the workspace is cleared", function() {
        const node = monitor("status", ["target"]);
        RED.events.emit("workspace:clear");
        RED.events.emit("nodes:remove", { id: "target" });
        assert.strictEqual(node.dirty, false);
    });

    for (const type of ["status", "catch"]) {
        it("preserves " + type + " all-node and group scopes", function() {
            for (const scope of [null, "group"]) {
                const node = monitor(type, scope);
                const before = node._def.label.call(node);
                RED.events.emit("nodes:remove", { id: "unrelated" });
                assert.strictEqual(node.dirty, false);
                assert.strictEqual(node._def.label.call(node), before);
                assert.strictEqual(node.scope, scope);
            }
        });
    }
});
