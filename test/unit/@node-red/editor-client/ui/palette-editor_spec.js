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

const source = fs.readFileSync(path.resolve(__dirname, "../../../../../packages/node_modules/@node-red/editor-client/src/js/ui/palette-editor.js"), "utf8");

function createHarness(catalogues) {
    const requests = [];
    const accepted = [];
    let settingsEntry;
    let refreshClick;

    function element(isRefresh) {
        let value = "";
        let proxy;
        proxy = new Proxy(function() {}, {
            get: function(_target, key) {
                if (key === "length") { return 1; }
                if (key === "val") {
                    return function(next) {
                        if (next !== undefined) { value = next; return proxy; }
                        return value;
                    };
                }
                if (key === "searchBox") { return (...args) => args[0] === "value" && args.length === 1 ? value : proxy; }
                if (key === "editableList") { return (...args) => ["length", "filter"].includes(args[0]) ? 0 : proxy; }
                if (["height", "width", "outerWidth"].includes(key)) { return () => 100; }
                if (key === "hasClass") { return () => false; }
                if (key === "on") {
                    return function(event, handler) {
                        if (isRefresh && event === "click") { refreshClick = handler; }
                        return proxy;
                    };
                }
                return () => proxy;
            }
        });
        return proxy;
    }

    function $(selector) {
        return element(typeof selector === "string" && selector.includes("fa-refresh"));
    }
    $.getJSON = function(url, _params, success) {
        const request = { url, success };
        requests.push(request);
        return {
            fail: function(handler) { request.fail = handler; return this; },
            always: function(handler) { request.always = handler; return this; }
        };
    };
    const RED = {
        palette: {},
        settings: { get: (_key, fallback) => fallback, theme: () => catalogues, version: "5.0.10" },
        utils: {
            parseModuleList: list => list,
            checkModuleAllowed: (id, version) => { accepted.push({ id, version }); return true; }
        },
        _: key => key,
        tabs: { create: () => ({ addTab() {}, activateTab() {}, resize() {} }) },
        popover: { tooltip() {}, create: () => ({ open() {}, close() {} }) },
        userSettings: { add: entry => { settingsEntry = entry; } },
        statusBar: { add() {}, show() {}, hide() {} },
        actions: { add() {} },
        events: { on() {}, emit() {} },
        nodes: { registry: {} },
        plugins: {}
    };
    vm.runInNewContext(source, { RED, $, console: { warn() {} }, Date, setTimeout: () => 1, clearTimeout() {} });
    RED.palette.editor.init();
    return {
        requests,
        accepted,
        open: () => settingsEntry.get(),
        refresh: () => refreshClick({ preventDefault() {} })
    };
}

function respond(request, id, version) {
    request.success({ name: request.url, modules: [{ id, version, types: [] }] });
    request.always();
}

describe("editor-client/ui/palette-editor catalogue refresh", function() {
    it("does not add an older response after opening Install during startup", function() {
        const h = createHarness(["https://example.test/catalogue"]);
        h.open();
        assert.strictEqual(h.requests.length, 2);
        respond(h.requests[1], "node-red-example", "1.5.0");
        respond(h.requests[0], "node-red-example", "1.0.0");
        assert.deepStrictEqual(h.accepted, [{ id: "node-red-example", version: "1.5.0" }]);
    });

    it("still fetches and applies a later manual refresh", function() {
        const h = createHarness(["https://example.test/catalogue"]);
        respond(h.requests[0], "node-red-example", "1.0.0");
        h.open();
        h.refresh();
        assert.strictEqual(h.requests.length, 2);
        respond(h.requests[1], "node-red-example", "1.5.0");
        assert.deepStrictEqual(h.accepted, [{ id: "node-red-example", version: "1.0.0" }, { id: "node-red-example", version: "1.5.0" }]);
    });

    it("ignores an older response when refreshing multiple catalogues", function() {
        const h = createHarness(["https://example.test/one", "https://example.test/two"]);
        respond(h.requests[0], "one", "1.0.0");
        h.open();
        h.refresh();
        assert.strictEqual(h.requests.length, 4);
        respond(h.requests[2], "one", "1.5.0");
        respond(h.requests[3], "two", "1.5.0");
        respond(h.requests[1], "two", "1.0.0");
        assert.deepStrictEqual(h.accepted, [{ id: "one", version: "1.0.0" }, { id: "one", version: "1.5.0" }, { id: "two", version: "1.5.0" }]);
    });

    it("allows a manual retry after the current catalogue request fails", function() {
        const h = createHarness(["https://example.test/catalogue"]);
        h.open();
        h.requests[1].fail(null, "error", "offline");
        h.requests[1].always();
        h.refresh();
        assert.strictEqual(h.requests.length, 3);
        respond(h.requests[2], "node-red-example", "1.5.0");
        respond(h.requests[0], "node-red-example", "1.0.0");
        assert.deepStrictEqual(h.accepted, [{ id: "node-red-example", version: "1.5.0" }]);
    });
});
