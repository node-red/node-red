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

describe("editor output remapping", function() {
    let RED, source, target;

    beforeEach(function() {
        const context = { RED: { events: { emit() {} } } };
        const client = path.resolve(__dirname, "../../../../packages/node_modules/@node-red/editor-client/src/js");
        // Load the actual editor and link model, with only the UI event sink stubbed.
        ["nodes.js", "ui/editor.js"].forEach(function(file) {
            vm.runInNewContext(fs.readFileSync(path.join(client, file), "utf8"), context, { filename: file });
        });
        RED = context.RED;
        source = { id: "switch", inputs: 1, outputs: 3 };
        target = { id: "output" };
    });

    it("finds and rejects a duplicate wire after an output is moved", function() {
        const link = { source, target, sourcePort: 0 };
        RED.nodes.addLink(link);
        RED.editor.updateNodeProperties(source, { 0: "2" });
        assert.strictEqual(RED.nodes.filterLinks({ source, target, sourcePort: 2 })[0], link);
        RED.nodes.addLink({ source, target, sourcePort: 2 });
        assert.strictEqual(RED.nodes.filterLinks({ source }).length, 1);
    });

    it("preserves fan-out and distinct output wires when outputs are swapped", function() {
        const otherTarget = { id: "other-output" };
        RED.nodes.addLink({ source, target, sourcePort: 0 });
        RED.nodes.addLink({ source, target: otherTarget, sourcePort: 0 });
        RED.nodes.addLink({ source, target, sourcePort: 1 });
        RED.editor.updateNodeProperties(source, { 0: "1", 1: "0" });
        assert.strictEqual(RED.nodes.filterLinks({ source, sourcePort: 1 }).length, 2);
        assert.strictEqual(RED.nodes.filterLinks({ source, sourcePort: 0 }).length, 1);
        assert.strictEqual(RED.nodes.filterLinks({ source }).length, 3);
    });

    it("removes deleted outputs while retaining moved outputs", function() {
        const removed = { source, target, sourcePort: 0 };
        const kept = { source, target, sourcePort: 1 };
        RED.nodes.addLink(removed);
        RED.nodes.addLink(kept);
        const result = RED.editor.updateNodeProperties(source, { 0: "-1", 1: "0" });
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0], removed);
        assert.strictEqual(RED.nodes.filterLinks({ source, sourcePort: 0 })[0], kept);
        assert.strictEqual(RED.nodes.filterLinks({ source }).length, 1);
    });

    it("leaves unmapped ports and other nodes' wires unchanged", function() {
        const untouched = { source, target, sourcePort: 1 };
        const other = { source: { id: "other" }, target, sourcePort: 0 };
        RED.nodes.addLink(untouched);
        RED.nodes.addLink(other);
        RED.editor.updateNodeProperties(source, { 0: "2" });
        assert.strictEqual(untouched.sourcePort, 1);
        assert.strictEqual(other.sourcePort, 0);
    });

    it("keeps numeric ports when applying inverse and repeated output maps", function() {
        const link = { source, target, sourcePort: 0 };
        RED.nodes.addLink(link);
        [{ 0: 2 }, { 2: "0" }, { 0: "2" }].forEach(function(map, i) {
            RED.editor.updateNodeProperties(source, map);
            const expected = i === 1 ? 0 : 2;
            assert.strictEqual(link.sourcePort, expected);
            assert.strictEqual(RED.nodes.filterLinks({ source, target, sourcePort: expected })[0], link);
        });
    });
});
