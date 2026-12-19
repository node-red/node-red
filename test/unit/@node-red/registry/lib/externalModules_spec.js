    // init: init,
    // register: register,
    // registerSubflow: registerSubflow,
    // checkFlowDependencies: checkFlowDependencies,
    // require: requireModule
    //

const should = require("should");
const sinon = require("sinon");
const fs = require("fs-extra");
const path = require("path");
const os = require("os");

const NR_TEST_UTILS = require("nr-test-utils");
const externalModules = NR_TEST_UTILS.require("@node-red/registry/lib/externalModules");
const exec = NR_TEST_UTILS.require("@node-red/util/lib/exec");
const hooks = NR_TEST_UTILS.require("@node-red/util/lib/hooks");

let homeDir;

async function createUserDir() {
    if (!homeDir) {
        homeDir = path.join(os.tmpdir(),"nr-test-"+Math.floor(Math.random()*100000));
    }
    await fs.ensureDir(homeDir);
}

async function setupExternalModulesPackage(dependencies) {
    await fs.writeFile(path.join(homeDir,"package.json"),`{
"name": "Node-RED-External-Modules",
"description": "These modules are automatically installed by Node-RED to use in Function nodes.",
"version": "1.0.0",
"private": true,
"dependencies": ${JSON.stringify(dependencies)}
}`)
}

async function setupInstalledModule(name, version) {
    const moduleDir = path.join(homeDir,"node_modules",name);
    await fs.ensureDir(moduleDir);
    await fs.writeFile(path.join(moduleDir,"package.json"),JSON.stringify({name, version, main: "index.js"}));
    await fs.writeFile(path.join(moduleDir,"index.js"),`module.exports = "${name}@${version}";\n`);
}

describe("externalModules api", function() {
    beforeEach(async function() {
        await createUserDir()
    })
    afterEach(async function() {
        hooks.clear();
        await fs.remove(homeDir);
    })
    describe("checkFlowDependencies", function() {
        beforeEach(function() {
            sinon.stub(exec,"run").callsFake(async function(cmd, args, options) {
                let error;
                let moduleName = args[args.length-1];
                if (moduleName === "moduleNotFound") {
                    error = new Error();
                    error.stderr = "E404";
                } else if (moduleName === "moduleVersionNotFound") {
                    error = new Error();
                    error.stderr = "ETARGET";
                } else if (moduleName === "moduleFail") {
                    error = new Error();
                    error.stderr = "Some unexpected install error";
                }
                if (error) {
                    throw error;
                }
            })
        })
        afterEach(function() {
            exec.run.restore();
        })
        it("does nothing when no types are registered",async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            await externalModules.checkFlowDependencies([
                {type: "function", libs:[{module: "foo"}]}
            ])
            exec.run.called.should.be.false();
        });

        it("skips install for modules already installed", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            await setupExternalModulesPackage({"foo": "1.2.3", "bar":"2.3.4"});
            await externalModules.checkFlowDependencies([
                {type: "function", libs:[{module: "foo"}]}
            ])
            exec.run.called.should.be.false();
        })

        it("skips install for built-in modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            await externalModules.checkFlowDependencies([
                {type: "function", libs:[{module: "fs"}]}
            ])
            exec.run.called.should.be.false();
        })

        it("skips install for node: prefixed built-in modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            await externalModules.checkFlowDependencies([
                {type: "function", libs:[{module: "node:fs"}, {module: "node:test"}]}
            ])
            exec.run.called.should.be.false();
        })

        it("installs missing modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            await externalModules.checkFlowDependencies([
                {type: "function", libs:[{module: "foo"}]}
            ])
            exec.run.called.should.be.true();
        })


        it("calls pre/postInstall hooks", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            let receivedPreEvent,receivedPostEvent;
            hooks.add("preInstall", function(event) { event.args = ["a"]; receivedPreEvent = event; })
            hooks.add("postInstall", function(event) { receivedPostEvent = event; })

            await externalModules.checkFlowDependencies([
                {type: "function", libs:[{module: "foo"}]}
            ])
            exec.run.called.should.be.true();
            // exec.run.lastCall.args[1].should.eql([ 'install', 'a', 'foo' ]);
            receivedPreEvent.should.have.property("module","foo")
            receivedPreEvent.should.have.property("version")
            receivedPreEvent.should.have.property("dir")
            receivedPreEvent.should.eql(receivedPostEvent)
        })

        it("skips npm install if preInstall returns false", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            let receivedPreEvent,receivedPostEvent;
            hooks.add("preInstall", function(event) { receivedPreEvent = event; return false })
            hooks.add("postInstall", function(event) { receivedPostEvent = event; })

            await externalModules.checkFlowDependencies([
                {type: "function", libs:[{module: "foo"}]}
            ])
            exec.run.called.should.be.false();
            receivedPreEvent.should.have.property("module","foo")
            receivedPreEvent.should.have.property("version")
            receivedPreEvent.should.have.property("dir")
            receivedPreEvent.should.eql(receivedPostEvent)
        })


        it("installs missing modules from inside subflow module", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            externalModules.registerSubflow("sf", {"flow":[{type: "function", libs:[{module: "foo"}]}]});
            await externalModules.checkFlowDependencies([
                {type: "sf"}
            ])
            exec.run.called.should.be.true();
        })

        it("reports install fail - 404", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    {type: "function", libs:[{module: "moduleNotFound"}]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                exec.run.called.should.be.true();
                Array.isArray(err).should.be.true();
                err.should.have.length(1);
                err[0].should.have.property("module");
                err[0].module.should.have.property("module","moduleNotFound");
                err[0].should.have.property("error");
                err[0].error.should.have.property("code",404);

            }
        })
        it("reports install fail - target", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    {type: "function", libs:[{module: "moduleVersionNotFound"}]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                exec.run.called.should.be.true();
                Array.isArray(err).should.be.true();
                err.should.have.length(1);
                err[0].should.have.property("module");
                err[0].module.should.have.property("module","moduleVersionNotFound");
                err[0].should.have.property("error");
                err[0].error.should.have.property("code",404);
            }
        })

        it("reports install fail - unexpected", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    {type: "function", libs:[{module: "moduleFail"}]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                exec.run.called.should.be.true();
                Array.isArray(err).should.be.true();
                err.should.have.length(1);
                err[0].should.have.property("module");
                err[0].module.should.have.property("module","moduleFail");
                err[0].should.have.property("error");
                err[0].error.should.have.property("code","unexpected_error");
            }
        })
        it("reports install fail - multiple", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    {type: "function", libs:[{module: "moduleNotFound"},{module: "moduleFail"}]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                exec.run.called.should.be.true();
                Array.isArray(err).should.be.true();
                err.should.have.length(2);
                // Sort the array so we know the order to test for
                err.sort(function(A,B) {
                    return A.module.module.localeCompare(B.module.module);
                })
                err[1].should.have.property("module");
                err[1].module.should.have.property("module","moduleNotFound");
                err[1].should.have.property("error");
                err[1].error.should.have.property("code",404);
                err[0].should.have.property("module");
                err[0].module.should.have.property("module","moduleFail");
                err[0].should.have.property("error");
                err[0].error.should.have.property("code","unexpected_error");

            }
        })
        it("reports install fail - install disabled", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    allowInstall: false
                }
            }});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    {type: "function", libs:[{module: "foo"}]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                // Should not try to install
                exec.run.called.should.be.false();
                Array.isArray(err).should.be.true();
                err.should.have.length(1);
                err[0].should.have.property("module");
                err[0].module.should.have.property("module","foo");
                err[0].should.have.property("error");
                err[0].error.should.have.property("code","install_not_allowed");
            }
        })

        it("reports install fail - module disallowed", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    denyList: ['foo']
                }
            }});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    // foo disallowed
                    // bar allowed
                    {type: "function", libs:[{module: "foo"},{module: "bar"}]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                exec.run.calledOnce.should.be.true();
                Array.isArray(err).should.be.true();
                err.should.have.length(1);
                err[0].should.have.property("module");
                err[0].module.should.have.property("module","foo");
                err[0].should.have.property("error");
                err[0].error.should.have.property("code","install_not_allowed");
            }
        })

        it("reports install fail - built-in module disallowed", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    denyList: ['fs']
                }
            }});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    // foo disallowed
                    // bar allowed
                    {type: "function", libs:[{module: "fs"},{module: "bar"}]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                exec.run.calledOnce.should.be.true();
                Array.isArray(err).should.be.true();
                err.should.have.length(1);
                err[0].should.have.property("module");
                err[0].module.should.have.property("module","fs");
                err[0].should.have.property("error");
                err[0].error.should.have.property("code","module_not_allowed");
            }
        })

        it("reports install fail - node: prefixed built-in module disallowed", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    denyList: ['child_process']
                }
            }});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    {type: "function", libs:[{module: "node:child_process"}]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                exec.run.called.should.be.false();
                err.should.have.length(1);
                err[0].error.should.have.property("code","module_not_allowed");
            }
        })

        it("reports install fail - invalid version spec", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    allowList: ['newmod'],
                    denyList: ['*']
                }
            }});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    {type: "function", libs:[
                        {module: "newmod@file:/tmp/evil.tgz"},
                        {module: "newmod2@npm:evil-pkg@1"},
                        {module: "newmod3@git+https://example.com/evil.git"}
                    ]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                exec.run.called.should.be.false();
                err.should.have.length(3);
                err.forEach(e => e.error.should.have.property("code","install_not_allowed"));
            }
        })

        it("installs modules with a valid version spec", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            await externalModules.checkFlowDependencies([
                {type: "function", libs:[{module: "foo@^1.2.3"}]}
            ])
            exec.run.calledOnce.should.be.true();
            exec.run.lastCall.args[1].should.containEql("foo@^1.2.3");
        })

        it("reports install fail - path traversal in module name", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            externalModules.register("function", "libs");
            try {
                await externalModules.checkFlowDependencies([
                    {type: "function", libs:[{module: "@org/pkg/../../../../above.js"}]}
                ])
                throw new Error("checkFlowDependencies did not reject after install fail")
            } catch(err) {
                exec.run.called.should.be.false();
                err.should.have.length(1);
                err[0].module.should.have.property("module","@org/pkg/../../../../above.js");
                err[0].error.should.have.property("code","module_not_allowed");
            }
        })

        describe("version-scoped allow/deny lists", function() {
            async function checkInstalledModule(listSettings, installedVersion, moduleSpec) {
                externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                    modules: listSettings
                }});
                externalModules.register("function", "libs");
                await setupExternalModulesPackage({"foo": installedVersion});
                await setupInstalledModule("foo", installedVersion);
                return externalModules.checkFlowDependencies([
                    {type: "function", libs:[{module: moduleSpec}]}
                ])
            }
            async function shouldBeNotAllowed(promise) {
                try {
                    await promise;
                    throw new Error("checkFlowDependencies did not reject")
                } catch(err) {
                    Array.isArray(err).should.be.true();
                    err.should.have.length(1);
                    err[0].module.should.have.property("module","foo");
                    err[0].error.should.have.property("code","module_not_allowed");
                }
            }
            it("allows an installed module whose version is not on the deny list", async function() {
                await checkInstalledModule({denyList: ['foo@2.3.0']}, "2.4.0", "foo");
                exec.run.called.should.be.false();
            })
            it("rejects an installed module whose version is on the deny list", async function() {
                await shouldBeNotAllowed(checkInstalledModule({denyList: ['foo@2.3.0']}, "2.3.0", "foo"));
                exec.run.called.should.be.false();
            })
            it("checks the installed version, not the version in the flow, against the deny list", async function() {
                await shouldBeNotAllowed(checkInstalledModule({denyList: ['foo@2.x']}, "2.4.0", "foo@1.0.0"));
                exec.run.called.should.be.false();
            })
            it("checks the installed version, not the version in the flow, against the allow list", async function() {
                await checkInstalledModule({allowList: ['foo@2.x']}, "2.4.0", "foo@1.2.0");
                exec.run.called.should.be.false();
            })
        })
    })
    describe("require", async function() {
        it("requires built-in modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            const result = externalModules.require("fs")
            result.should.eql(require("fs"));
        })
        it("requires node: prefixed built-in modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            const result = externalModules.require("node:fs")
            result.should.eql(require("node:fs"));
            const testResult = externalModules.require("node:test");
            testResult.should.eql(require("node:test"));
        })
        it("rejects unknown modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            try {
                externalModules.require("foo")
                throw new Error("require did not reject after fail")
            } catch(err) {
                err.should.have.property("code","module_not_allowed");
            }
        })

        it("rejects disallowed modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    denyList: ['fs']
                }
            }});
            try {
                externalModules.require("fs")
                throw new Error("require did not reject after fail")
            } catch(err) {
                err.should.have.property("code","module_not_allowed");
            }
        })

        it("requires a subpath of an allowed external module", async function() {
            await setupExternalModulesPackage({"fake-pkg": "1.0.0"});
            const packageDir = path.join(homeDir,"node_modules","fake-pkg");
            await fs.outputFile(path.join(packageDir,"package.json"),`{"name":"fake-pkg","version":"1.0.0"}`);
            await fs.outputFile(path.join(packageDir,"lib","extra.js"),"module.exports = 'extra';\n");
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    allowList: ['fake-pkg'],
                    denyList: ['*']
                }
            }});
            await externalModules.checkFlowDependencies([]);
            externalModules.require("fake-pkg/lib/extra.js").should.equal("extra");
        })

        it("rejects disallowed built-in modules using node: prefix, version or subpath", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    denyList: ['child_process','fs']
                }
            }});
            for (const name of ["node:child_process", "child_process@1", "fs/promises", "node:fs/promises"]) {
                try {
                    await externalModules.require(name)
                    throw new Error("require did not reject "+name)
                } catch(err) {
                    err.should.have.property("code","module_not_allowed");
                }
            }
        })

        it("rejects disallowed modules using a subpath", async function() {
            await setupExternalModulesPackage({"lodash": "1.0.0"});
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    denyList: ['lodash']
                }
            }});
            await externalModules.checkFlowDependencies([]);
            try {
                await externalModules.require("lodash/extra.js")
                throw new Error("require did not reject after fail")
            } catch(err) {
                err.should.have.property("code","module_not_allowed");
            }
        })

        it("rejects module paths that escape the module directory", async function() {
            await setupExternalModulesPackage({"@org/pkg": "1.0.0", "lodash": "1.0.0"});
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    allowList: ['@org/*', 'lodash*'],
                    denyList: ['*']
                }
            }});
            await externalModules.checkFlowDependencies([]);
            for (const name of ["@org/pkg/../../../../above.js", "lodash/../../secret.js", "lodash/./x.js", "../x", "lodash//x.js"]) {
                try {
                    await externalModules.require(name)
                    throw new Error("require did not reject "+name)
                } catch(err) {
                    err.should.have.property("code","module_not_allowed");
                }
            }
        })

        describe("version-scoped allow/deny lists", function() {
            async function setupList(listSettings, installedVersion) {
                externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                    modules: listSettings
                }});
                await setupExternalModulesPackage({"foo": installedVersion});
                await setupInstalledModule("foo", installedVersion);
                await externalModules.checkFlowDependencies([]);
            }
            it("requires an installed module whose version is not on the deny list", async function() {
                await setupList({denyList: ['foo@2.3.0']}, "2.4.0");
                externalModules.require("foo").should.equal("foo@2.4.0");
            })
            it("rejects an installed module whose version is on the deny list", async function() {
                await setupList({denyList: ['foo@2.3.0']}, "2.3.0");
                try {
                    externalModules.require("foo")
                    throw new Error("require did not reject after fail")
                } catch(err) {
                    err.should.have.property("code","module_not_allowed");
                }
            })
            it("treats an invalid installed version as unknown", async function() {
                await setupList({denyList: ['foo@2.x']}, "not-a-version");
                try {
                    externalModules.require("foo")
                    throw new Error("require did not reject after fail")
                } catch(err) {
                    err.should.have.property("code","module_not_allowed");
                }
            })
            it("rejects a versioned spec of a disallowed module", async function() {
                await setupList({denyList: ['foo@2.x']}, "2.4.0");
                try {
                    externalModules.require("foo@2.4.0")
                    throw new Error("require did not reject after fail")
                } catch(err) {
                    err.should.have.property("code","module_not_allowed");
                }
            })
        })
    })
    describe("import", async function() {
        it("import built-in modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            const result = await externalModules.import("fs")
            // `result` won't have the `should` property
            should.exist(result);
            should.exist(result.existsSync);
        })
        it("imports external modules using export aliasing", async function() {
            const externalModulesDir = path.join(homeDir,"externalModules");
            await fs.ensureDir(externalModulesDir);
            externalModules.init({userDir: externalModulesDir, get:()=>{}, set:()=>{}});

            await fs.writeFile(path.join(externalModulesDir,"package.json"),`{
"name": "Node-RED-External-Modules",
"description": "These modules are automatically installed by Node-RED to use in Function nodes.",
"version": "1.0.0",
"private": true,
"dependencies": {"fake-pkg":"1.0.0"}
}`)

            const packageDir = path.join(externalModulesDir,"node_modules","fake-pkg");
            await fs.ensureDir(path.join(packageDir,"dist"));
            await fs.writeFile(path.join(packageDir,"package.json"),`{
"name": "fake-pkg",
"version": "1.0.0",
"exports": {
    "./M.js": "./dist/M.js"
}
}`)
            await fs.writeFile(path.join(packageDir,"dist","M.js"),"module.exports = 42;\n");

            await externalModules.checkFlowDependencies([]);

            const importedValue = await externalModules.import("fake-pkg/M.js")
            const normalizedValue = importedValue && importedValue.default !== undefined ? importedValue.default : importedValue;
            normalizedValue.should.equal(42);
        })
        describe("ESM packages with only an 'import' export condition", function() {
            let externalModulesDir;
            async function createEsmPackage(name, exportsField, files) {
                externalModulesDir = path.join(homeDir,"externalModules-esm");
                await fs.ensureDir(externalModulesDir);
                externalModules.init({userDir: externalModulesDir, get:()=>{}, set:()=>{}});
                await fs.writeFile(path.join(externalModulesDir,"package.json"),JSON.stringify({
                    name: "Node-RED-External-Modules",
                    version: "1.0.0",
                    private: true,
                    dependencies: {[name]: "1.0.0"}
                }));
                const packageDir = path.join(externalModulesDir,"node_modules",name);
                await fs.ensureDir(packageDir);
                await fs.writeFile(path.join(packageDir,"package.json"),JSON.stringify({
                    name, version: "1.0.0", type: "module", exports: exportsField
                }));
                for (const [file, content] of Object.entries(files)) {
                    await fs.outputFile(path.join(packageDir, file), content);
                }
                await externalModules.checkFlowDependencies([]);
            }
            afterEach(async function() {
                await fs.remove(externalModulesDir);
            })
            it("imports the main export", async function() {
                await createEsmPackage("esm-pkg", { ".": { "types": "./index.d.ts", "import": "./index.js" } }, {
                    "index.js": "export const hello = 'world'; export default 42;\n"
                });
                const result = await externalModules.import("esm-pkg");
                result.default.should.equal(42);
                result.hello.should.equal("world");
            })
            it("imports a scoped package main export", async function() {
                await createEsmPackage("@esm/scoped", { "import": "./lib/main.js" }, {
                    "lib/main.js": "export default 'scoped';\n"
                });
                const result = await externalModules.import("@esm/scoped");
                result.default.should.equal("scoped");
            })
            it("imports a subpath export using nested conditions", async function() {
                await createEsmPackage("esm-pkg", {
                    ".": { "import": "./index.js" },
                    "./extra": { "node": { "import": "./extra.js" } }
                }, {
                    "index.js": "export default 1;\n",
                    "extra.js": "export default 'extra';\n"
                });
                const result = await externalModules.import("esm-pkg/extra");
                result.default.should.equal("extra");
            })
            it("imports a subpath pattern export", async function() {
                await createEsmPackage("esm-pkg", {
                    ".": { "import": "./index.js" },
                    "./*.js": { "import": "./dist/*.js" }
                }, {
                    "index.js": "export default 1;\n",
                    "dist/feature.js": "export default 'feature';\n"
                });
                const result = await externalModules.import("esm-pkg/feature.js");
                result.default.should.equal("feature");
            })
            it("rejects an unexported subpath", async function() {
                await createEsmPackage("esm-pkg", { ".": { "import": "./index.js" } }, {
                    "index.js": "export default 1;\n",
                    "secret.js": "export default 'secret';\n"
                });
                try {
                    await externalModules.import("esm-pkg/secret.js");
                    throw new Error("import did not reject after fail");
                } catch(err) {
                    err.should.have.property("code","ERR_PACKAGE_PATH_NOT_EXPORTED");
                }
            })
            it("rejects export targets outside of the package", async function() {
                await createEsmPackage("esm-pkg", { ".": { "import": "./../../escape.js" } }, {});
                await fs.writeFile(path.join(externalModulesDir,"escape.js"), "export default 'escaped';\n");
                try {
                    await externalModules.import("esm-pkg");
                    throw new Error("import did not reject after fail");
                } catch(err) {
                    err.should.have.property("code","ERR_PACKAGE_PATH_NOT_EXPORTED");
                }
            })
        })
        it("rejects unknown modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}});
            try {
                await externalModules.import("foo")
                throw new Error("import did not reject after fail")
            } catch(err) {
                err.should.have.property("code","module_not_allowed");
            }
        })

        it("rejects disallowed modules", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    denyList: ['fs']
                }
            }});
            try {
                await externalModules.import("fs")
                throw new Error("import did not reject after fail")
            } catch(err) {
                err.should.have.property("code","module_not_allowed");
            }
        })

        it("rejects disallowed built-in modules using node: prefix, version or subpath", async function() {
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    denyList: ['child_process','fs']
                }
            }});
            for (const name of ["node:child_process", "child_process@1", "fs/promises", "node:fs/promises"]) {
                try {
                    await externalModules.import(name)
                    throw new Error("import did not reject "+name)
                } catch(err) {
                    err.should.have.property("code","module_not_allowed");
                }
            }
        })

        it("rejects disallowed modules using a subpath", async function() {
            await setupExternalModulesPackage({"lodash": "1.0.0"});
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    denyList: ['lodash']
                }
            }});
            await externalModules.checkFlowDependencies([]);
            try {
                await externalModules.import("lodash/extra.js")
                throw new Error("import did not reject after fail")
            } catch(err) {
                err.should.have.property("code","module_not_allowed");
            }
        })

        it("rejects module paths that escape the module directory", async function() {
            await setupExternalModulesPackage({"@org/pkg": "1.0.0", "lodash": "1.0.0"});
            externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                modules: {
                    allowList: ['@org/*', 'lodash*'],
                    denyList: ['*']
                }
            }});
            await externalModules.checkFlowDependencies([]);
            for (const name of ["@org/pkg/../../../../above.js", "lodash/../../secret.js", "lodash/./x.js", "../x", "lodash//x.js"]) {
                try {
                    await externalModules.import(name)
                    throw new Error("import did not reject "+name)
                } catch(err) {
                    err.should.have.property("code","module_not_allowed");
                }
            }
        })

        describe("version-scoped allow/deny lists", function() {
            async function setupList(listSettings, installedVersion) {
                externalModules.init({userDir: homeDir, get:()=>{}, set:()=>{}, externalModules: {
                    modules: listSettings
                }});
                await setupExternalModulesPackage({"foo": installedVersion});
                await setupInstalledModule("foo", installedVersion);
                await externalModules.checkFlowDependencies([]);
            }
            it("imports an installed module whose version is not on the deny list", async function() {
                await setupList({denyList: ['foo@2.3.0']}, "2.4.0");
                const result = await externalModules.import("foo");
                result.default.should.equal("foo@2.4.0");
            })
            it("rejects an installed module whose version is on the deny list", async function() {
                await setupList({denyList: ['foo@2.3.0']}, "2.3.0");
                try {
                    await externalModules.import("foo")
                    throw new Error("import did not reject after fail")
                } catch(err) {
                    err.should.have.property("code","module_not_allowed");
                }
            })
            it("rejects a versioned spec of a disallowed module", async function() {
                await setupList({denyList: ['foo@2.x']}, "2.4.0");
                try {
                    await externalModules.import("foo@2.4.0")
                    throw new Error("import did not reject after fail")
                } catch(err) {
                    err.should.have.property("code","module_not_allowed");
                }
            })
        })
    })
});
