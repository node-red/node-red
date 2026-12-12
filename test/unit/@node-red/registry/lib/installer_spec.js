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

var should = require("should");
var sinon = require("sinon");
var path = require("path");
var fs = require('fs-extra');
var EventEmitter = require('events');
var child_process = require('child_process');

var NR_TEST_UTILS = require("nr-test-utils");

var installer = NR_TEST_UTILS.require("@node-red/registry/lib/installer");
var registry = NR_TEST_UTILS.require("@node-red/registry/lib/index");
var typeRegistry = NR_TEST_UTILS.require("@node-red/registry/lib/registry");
let pluginRegistry = NR_TEST_UTILS.require("@node-red/registry/lib/plugins");
const { events, exec, log, hooks } =  NR_TEST_UTILS.require("@node-red/util");

describe('nodes/registry/installer', function() {

    var mockLog = {
        log: sinon.stub(),
        debug: sinon.stub(),
        trace: sinon.stub(),
        warn: sinon.stub(),
        info: sinon.stub(),
        metric: sinon.stub(),
        _: function(msg) { return msg }
    }

    var execResponse;

    beforeEach(function() {
        sinon.stub(exec,"run").callsFake(() => execResponse || Promise.resolve(""))
        installer.init({})
    });

    afterEach(function() {
        execResponse = null;
        if (registry.addModule.restore) {
            registry.addModule.restore();
        }
        if (registry.removeModule.restore) {
            registry.removeModule.restore();
        }
        if (typeRegistry.removeModule.restore) {
            typeRegistry.removeModule.restore();
        }
        if (registry.getModuleInfo.restore) {
            registry.getModuleInfo.restore();
        }
        if (typeRegistry.getModuleInfo.restore) {
            typeRegistry.getModuleInfo.restore();
        }
        if (typeRegistry.setModulePendingUpdated.restore) {
            typeRegistry.setModulePendingUpdated.restore();
        }
        if (pluginRegistry.removeModule.restore) {
            pluginRegistry.removeModule.restore();
        }
        if (fs.statSync.restore) {
            fs.statSync.restore();
        }
        exec.run.restore();
        hooks.clear();
    });

    describe("installs module", function() {
        it("rejects module name that includes version", function(done) {
            installer.installModule("module@version",null,null).catch(function(err) {
                err.code.should.be.eql('invalid_module_name');
                done();
            }).catch(done);
        });
        it("rejects missing module name", function(done) {
            installer.installModule("",null,null).catch(function(err) {
                err.code.should.be.eql('invalid_module_name');
                done();
            }).catch(done);
        });
        it("rejects null module name", function(done) {
            installer.installModule(null,null,null).catch(function(err) {
                err.code.should.be.eql('invalid_module_name');
                done();
            }).catch(done);
        });
        it("rejects invalid url", function(done) {
            installer.installModule("module",null,"abc").catch(function(err) {
                err.code.should.be.eql('invalid_module_url');
                done();
            });
        });
        it("rejects when npm returns a 404", function(done) {
            var res = {
                code: 1,
                stdout:"",
                stderr:" 404  this_wont_exist"
            }
            var p = Promise.reject(res);
            p.catch((err)=>{});
            execResponse = p;
            installer.installModule("this_wont_exist").catch(function(err) {
                err.should.have.property("code",404);
                done();
            }).catch(done);
        });
        it("rejects when npm does not find specified version", function(done) {
            var res = {
                code: 1,
                stdout:"",
                stderr:" version not found: this_wont_exist@0.1.2"
            }
            var p = Promise.reject(res);
            p.catch((err)=>{});
            execResponse = p;
            sinon.stub(typeRegistry,"getModuleInfo").callsFake(function() {
                return {
                    version: "0.1.1"
                }
            });
            installer.installModule("this_wont_exist","0.1.2").catch(function(err) {
                err.code.should.be.eql(404);
                done();
            }).catch(done);
        });
        it("rejects when update requested to existing version", function(done) {
            sinon.stub(typeRegistry,"getModuleInfo").callsFake(function() {
                return {
                    user: true,
                    version: "0.1.1"
                }
            });
            installer.installModule("this_wont_exist","0.1.1").catch(function(err) {
                err.code.should.be.eql('module_already_loaded');
                done();
            }).catch(done);
        });
        it("rejects when update requested to existing version and url", function(done) {
            sinon.stub(typeRegistry,"getModuleInfo").callsFake(function() {
                return {
                    user: true,
                    version: "0.1.1"
                }
            });
            installer.installModule("this_wont_exist","0.1.1","https://example/foo-0.1.1.tgz").catch(function(err) {
                err.code.should.be.eql('module_already_loaded');
                done();
            }).catch(done);
        });
        it("rejects with generic error", function(done) {
            var res = {
                code: 1,
                stdout:"",
                stderr:" kaboom!"
            }
            var p = Promise.reject(res);
            p.catch((err)=>{});
            execResponse = p;
            installer.installModule("this_wont_exist").then(function() {
                done(new Error("Unexpected success"));
            }).catch(err => {
                // Expected result
                done()
            });
        });
        it("succeeds when module is found", function(done) {
            var nodeInfo = {nodes:{module:"foo",types:["a"]}};

            var res = {
                code: 0,
                stdout:"",
                stderr:""
            }
            var p = Promise.resolve(res);
            p.catch((err)=>{});
            execResponse = p;

            var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                return Promise.resolve(nodeInfo);
            });

            installer.installModule("this_wont_exist").then(function(info) {
                info.should.eql(nodeInfo);
                // commsMessages.should.have.length(1);
                // commsMessages[0].topic.should.equal("node/added");
                // commsMessages[0].msg.should.eql(nodeInfo.nodes);
                done();
            }).catch(done);
        });
        it("rejects when non-existant path is provided", function(done) {
            this.timeout(20000);
            var resourcesDir = path.resolve(path.join(__dirname,"resources","local","TestNodeModule","node_modules","NonExistant"));
            installer.installModule(resourcesDir).then(function() {
                done(new Error("Unexpected success"));
            }).catch(function(err) {
                if (err.hasOwnProperty("code")) {
                    err.code.should.eql(404);
                    done();
                }
                else {
                    console.log("ERRROR::"+err.toString()+"::");
                    err.toString().should.eql("Error: Install failed");
                    done();
                }
            });
        });
        it("succeeds when path is valid node-red module", function(done) {
            var nodeInfo = {nodes:{module:"foo",types:["a"]}};
            var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                return Promise.resolve(nodeInfo);
            });
            var resourcesDir = path.resolve(path.join(__dirname,"resources","local","TestNodeModule","node_modules","TestNodeModule"));

            var res = {
                code: 0,
                stdout:"",
                stderr:""
            }
            var p = Promise.resolve(res);
            p.catch((err)=>{});
            execResponse = p;
            installer.installModule(resourcesDir).then(function(info) {
                info.should.eql(nodeInfo);
                done();
            }).catch(done);
        });
        it("succeeds when url is valid node-red module", function(done) {
            var nodeInfo = {nodes:{module:"foo",types:["a"]}};

            var res = {
                code: 0,
                stdout:"",
                stderr:""
            }
            var p = Promise.resolve(res);
            p.catch((err)=>{});
            execResponse = p;

            var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                return Promise.resolve(nodeInfo);
            });

            installer.installModule("this_wont_exist",null,"https://example/foo-0.1.1.tgz").then(function(info) {
                info.should.eql(nodeInfo);
                done();
            }).catch(done);
        });

        it("succeeds when file path is valid node-red module", function(done) {
            var nodeInfo = {nodes:{module:"foo",types:["a"]}};

            var res = {
                code: 0,
                stdout:"",
                stderr:""
            }
            var p = Promise.resolve(res);
            p.catch((err)=>{});
            execResponse = p;

            var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                return Promise.resolve(nodeInfo);
            });

            installer.installModule("foo",null,"/example path/foo-0.1.1.tgz").then(function(info) {
                const lastCallArgs = exec.run.lastCall.args[1];
                lastCallArgs[0].should.match(/npm[\\/]bin[\\/]npm-cli\.js$/)
                const remainingArgs = lastCallArgs.slice(1);
                remainingArgs.should.eql([ 'install', '--no-audit', '--no-update-notifier', '--no-fund', '--save', '--save-prefix=~', '--omit=dev', '--engine-strict', '--', '/example path/foo-0.1.1.tgz' ]);
                info.should.eql(nodeInfo);
                done();
            }).catch(done);
        });

        it("triggers preInstall and postInstall hooks", function(done) {
            let receivedPreEvent,receivedPostEvent;
            hooks.add("preInstall", function(event) { event.args = ["a"]; receivedPreEvent = event; })
            hooks.add("postInstall", function(event) { receivedPostEvent = event; })
            var nodeInfo = {nodes:{module:"foo",types:["a"]}};
            var res = {code: 0,stdout:"",stderr:""}
            var p = Promise.resolve(res);
            p.catch((err)=>{});
            execResponse = p;

            var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                return Promise.resolve(nodeInfo);
            });

            installer.installModule("this_wont_exist","1.2.3").then(function(info) {
                exec.run.called.should.be.true();
                exec.run.lastCall.args[1].slice(1).should.eql([ 'install', 'a', '--', 'this_wont_exist@1.2.3' ]);
                info.should.eql(nodeInfo);
                should.exist(receivedPreEvent)
                receivedPreEvent.should.have.property("module","this_wont_exist")
                receivedPreEvent.should.have.property("version","1.2.3")
                receivedPreEvent.should.have.property("dir")
                receivedPreEvent.should.have.property("url")
                receivedPreEvent.should.have.property("isExisting")
                receivedPreEvent.should.have.property("isUpgrade")
                receivedPreEvent.should.eql(receivedPostEvent)
                done();
            }).catch(done);
        });

        it("fails install if preInstall hook fails", function(done) {
            let receivedEvent;
            hooks.add("preInstall", function(event) { throw new Error("preInstall-error"); })
            var nodeInfo = {nodes:{module:"foo",types:["a"]}};

            installer.installModule("this_wont_exist","1.2.3").catch(function(err) {
                exec.run.called.should.be.false();
                done();
            }).catch(done);
        });

        it("skips invoking npm if preInstall returns false", function(done) {
            let receivedEvent;
            hooks.add("preInstall", function(event) { return false })
            hooks.add("postInstall", function(event) { receivedEvent = event; })
            var nodeInfo = {nodes:{module:"foo",types:["a"]}};
            var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                return Promise.resolve(nodeInfo);
            });

            installer.installModule("this_wont_exist","1.2.3").then(function() {
                exec.run.called.should.be.false();
                should.exist(receivedEvent);
                done();
            }).catch(done);
        });

        it("rollsback install if postInstall hook fails", function(done) {
            hooks.add("postInstall", function(event) { throw new Error("fail"); })
            installer.installModule("this_wont_exist","1.2.3").catch(function(err) {
                exec.run.calledTwice.should.be.true();
                exec.run.firstCall.args[1].includes("install").should.be.true();
                exec.run.secondCall.args[1].includes("remove").should.be.true();
                done();
            }).catch(done);
        });

        describe("allow/deny lists", function() {
            afterEach(function() {
                if (child_process.execFile.restore) {
                    child_process.execFile.restore();
                }
            })
            function stubNpmInfo(version) {
                sinon.stub(child_process, "execFile").callsFake(function(cmd, args, cb) {
                    cb(null, JSON.stringify({ version: version }), "");
                });
            }
            function stubInstall(moduleName) {
                var res = { code: 0, stdout: "", stderr: "" };
                var p = Promise.resolve(res);
                p.catch((err)=>{});
                execResponse = p;
                var nodeInfo = {nodes:{module:moduleName,types:["a"]}};
                sinon.stub(registry,"addModule").callsFake(function(md) {
                    return Promise.resolve(nodeInfo);
                });
                sinon.stub(typeRegistry,"getModuleInfo").callsFake(function() { return null; });
            }
            it("allows install when allowList is ['*'] and denyList is omitted", function(done) {
                // https://github.com/node-red/node-red/issues/6013
                installer.init({ externalModules: { palette: { allowList: ['*'] } } })
                stubNpmInfo("0.1.2");
                stubInstall("this_is_allowed");
                installer.installModule("this_is_allowed","0.1.2").then(function() {
                    done();
                }).catch(done);
            })
            it("treats allowList as a whitelist when denyList is omitted", function(done) {
                installer.init({ externalModules: { palette: { allowList: ['this_is_allowed'] } } })
                stubNpmInfo("0.1.2");
                stubInstall("this_wont_exist");
                installer.installModule("this_wont_exist","0.1.2").then(function() {
                    done(new Error("Install should have been rejected"));
                }).catch(function(err) {
                    err.should.have.property("code","install_not_allowed");
                    done();
                }).catch(done);
            })
            it("treats allowList as a whitelist when denyList is empty", function(done) {
                installer.init({ externalModules: { palette: { allowList: ['this_is_allowed'], denyList: [] } } })
                stubNpmInfo("0.1.2");
                stubInstall("this_wont_exist");
                installer.installModule("this_wont_exist","0.1.2").then(function() {
                    done(new Error("Install should have been rejected"));
                }).catch(function(err) {
                    err.should.have.property("code","install_not_allowed");
                    done();
                }).catch(done);
            })
        })
        describe("allowUpdate lists", function() {
            it("rejects when update requested with allowUpdate set to false", function(done) {
                installer.init({ externalModules: { palette: { allowUpdate: false } } })
                sinon.stub(typeRegistry,"getModuleInfo").callsFake(function() {
                    return {
                        user: true,
                        version: "0.1.1"
                    }
                });
                installer.installModule("this_wont_exist","0.1.2").catch(function(err) {
                    err.code.should.be.eql('update_not_allowed');
                    done();
                }).catch(done);
            })
            it("succeeds when update requested with module not on denyUpdateList", function(done) {
                installer.init({ externalModules: { palette: { denyUpdateList: ['this_wont_exist'] } } })
                sinon.stub(typeRegistry,"getModuleInfo").callsFake(function() {
                    return {
                        user: true,
                        version: "0.1.1"
                    }
                });

                var res = {
                    code: 0,
                    stdout:"",
                    stderr:""
                }
                var p = Promise.resolve(res);
                p.catch((err)=>{});
                execResponse = p;

                var nodeInfo = {nodes:{module:"this_is_allowed",types:["a"]}};

                var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                    return Promise.resolve(nodeInfo);
                });
                sinon.stub(typeRegistry,"setModulePendingUpdated").callsFake(function() {
                    return Promise.resolve(nodeInfo);
                });

                installer.installModule("this_is_allowed","0.1.2").then(function() {
                    done();
                }).catch(done);
            })
            it("rejects when update requested with module on denyUpdateList", function(done) {
                installer.init({ externalModules: { palette: { denyUpdateList: ['this_wont_exist'] } } })
                sinon.stub(typeRegistry,"getModuleInfo").callsFake(function() {
                    return {
                        user: true,
                        version: "0.1.1"
                    }
                });

                var res = {
                    code: 0,
                    stdout:"",
                    stderr:""
                }
                var p = Promise.resolve(res);
                p.catch((err)=>{});
                execResponse = p;

                var nodeInfo = {nodes:{module:"this_is_allowed",types:["a"]}};

                var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                    return Promise.resolve(nodeInfo);
                });
                sinon.stub(typeRegistry,"setModulePendingUpdated").callsFake(function() {
                    return Promise.resolve(nodeInfo);
                });

                installer.installModule("this_wont_exist","0.1.2").catch(function(err) {
                    err.code.should.be.eql('update_not_allowed');
                    done();
                }).catch(done);
            })
            it("succeeds when update requested with module on allowUpdateList", function(done) {
                installer.init({ externalModules: { palette: { allowUpdateList: ['this_is_allowed'] } } })
                sinon.stub(typeRegistry,"getModuleInfo").callsFake(function() {
                    return {
                        user: true,
                        version: "0.1.1"
                    }
                });

                var res = {
                    code: 0,
                    stdout:"",
                    stderr:""
                }
                var p = Promise.resolve(res);
                p.catch((err)=>{});
                execResponse = p;

                var nodeInfo = {nodes:{module:"this_is_allowed",types:["a"]}};

                var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                    return Promise.resolve(nodeInfo);
                });
                sinon.stub(typeRegistry,"setModulePendingUpdated").callsFake(function() {
                    return Promise.resolve(nodeInfo);
                });

                installer.installModule("this_is_allowed","0.1.2").then(function() {
                    done();
                }).catch(done);
            })
            it("rejects when update requested with module not on allowUpdateList", function(done) {
            installer.init({ externalModules: { palette: { allowUpdateList: ['this_is_allowed'] } } })
            sinon.stub(typeRegistry,"getModuleInfo").callsFake(function() {
                return {
                    user: true,
                    version: "0.1.1"
                }
            });

            var res = {
                code: 0,
                stdout:"",
                stderr:""
            }
            var p = Promise.resolve(res);
            p.catch((err)=>{});
            execResponse = p;

            var nodeInfo = {nodes:{module:"this_wont_exist",types:["a"]}};

            var addModule = sinon.stub(registry,"addModule").callsFake(function(md) {
                return Promise.resolve(nodeInfo);
            });
            sinon.stub(typeRegistry,"setModulePendingUpdated").callsFake(function() {
                return Promise.resolve(nodeInfo);
            });

            installer.installModule("this_wont_exist","0.1.2").catch(function(err) {
                err.code.should.be.eql('update_not_allowed');
                done();
            }).catch(done);
        })
        });
    });
    describe("installs module from tarball", function() {
        const os = require("os");
        const tar = require("tar");
        let tmpDir;
        let userDir;

        function createTarball(pkg) {
            const pkgDir = path.join(tmpDir, "src");
            fs.removeSync(pkgDir);
            fs.outputJsonSync(path.join(pkgDir, "package", "package.json"), pkg);
            const tarballFile = path.join(tmpDir, "test.tgz");
            tar.createSync({ gzip: true, file: tarballFile, cwd: pkgDir }, ["package"]);
            return fs.readFileSync(tarballFile);
        }

        beforeEach(function() {
            tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "nr-installer-test-"));
            userDir = path.join(tmpDir, "userDir");
            fs.ensureDirSync(userDir);
            installer.init({ userDir });
        });
        afterEach(function() {
            fs.removeSync(tmpDir);
        });

        it("succeeds when tarball contains valid node-red module", async function() {
            const nodeInfo = {nodes:{module:"foo",types:["a"]}};
            sinon.stub(registry,"addModule").callsFake(() => Promise.resolve(nodeInfo));
            execResponse = Promise.resolve({ code: 0, stdout: "", stderr: "" });
            const tarball = createTarball({ name: "@scope/foo", version: "1.2.3", "node-red": {} });
            const info = await installer.installModule(tarball);
            info.should.eql(nodeInfo);
            const expectedPath = path.join(userDir, "nodes", "scope-foo-1.2.3.tgz");
            fs.existsSync(expectedPath).should.be.true();
            exec.run.lastCall.args[1].slice(-1).should.eql([expectedPath]);
        });

        it("rejects tarball with path traversal in version", async function() {
            const tarball = createTarball({ name: "foo", version: "../../../escape", "node-red": {} });
            await installer.installModule(tarball).should.be.rejectedWith({ code: "invalid_module_version" });
            fs.readdirSync(tmpDir).should.not.containEql("escape.tgz");
            fs.existsSync(path.join(userDir, "nodes")).should.be.false();
            exec.run.called.should.be.false();
        });

        it("rejects tarball that would be written outside the nodes directory", async function() {
            // Bypass version validation to exercise the path check directly
            const semver = require("semver");
            sinon.stub(semver, "valid").returns("1.0.0");
            try {
                const tarball = createTarball({ name: "foo", version: "../../../escape", "node-red": {} });
                await installer.installModule(tarball).should.be.rejectedWith({ code: "invalid_module_path" });
            } finally {
                semver.valid.restore();
            }
            fs.readdirSync(tmpDir).should.not.containEql("escape.tgz");
            fs.existsSync(path.join(userDir, "nodes")).should.be.false();
            exec.run.called.should.be.false();
        });

        it("rejects tarball with invalid version", async function() {
            const tarball = createTarball({ name: "foo", version: "not-a-version", "node-red": {} });
            await installer.installModule(tarball).should.be.rejectedWith({ code: "invalid_module_version" });
            exec.run.called.should.be.false();
        });

        it("rejects tarball with missing version", async function() {
            const tarball = createTarball({ name: "foo", "node-red": {} });
            await installer.installModule(tarball).should.be.rejectedWith({ code: "invalid_module_version" });
            exec.run.called.should.be.false();
        });

        it("rejects tarball with path traversal in name", async function() {
            const tarball = createTarball({ name: "../../../escape", version: "1.0.0", "node-red": {} });
            await installer.installModule(tarball).should.be.rejectedWith({ code: "invalid_module_name" });
            fs.existsSync(path.join(userDir, "nodes")).should.be.false();
            exec.run.called.should.be.false();
        });

        it("rejects tarball with missing name", async function() {
            const tarball = createTarball({ version: "1.0.0", "node-red": {} });
            await installer.installModule(tarball).should.be.rejectedWith({ code: "invalid_module_name" });
            exec.run.called.should.be.false();
        });

        it("rejects tarball when upload is disabled", async function() {
            installer.init({ userDir, externalModules: { palette: { allowUpload: false } } });
            const tarball = createTarball({ name: "foo", version: "1.0.0", "node-red": {} });
            await installer.installModule(tarball).should.be.rejectedWith("Module upload disabled");
            exec.run.called.should.be.false();
        });

        it("removes the tarball if the install fails", async function() {
            execResponse = Promise.reject({ code: 1, stdout: "", stderr: "Some unexpected install error" });
            const tarball = createTarball({ name: "foo", version: "1.0.0", "node-red": {} });
            await installer.installModule(tarball).should.be.rejected();
            exec.run.called.should.be.true();
            fs.existsSync(path.join(userDir, "nodes", "foo-1.0.0.tgz")).should.be.false();
        });

        it("restores the previous tarball if the install fails", async function() {
            const previousTarball = createTarball({ name: "foo", version: "1.0.0", "node-red": {}, description: "original" });
            const tarballPath = path.join(userDir, "nodes", "foo-1.0.0.tgz");
            fs.outputFileSync(tarballPath, previousTarball);
            execResponse = Promise.reject({ code: 1, stdout: "", stderr: "Some unexpected install error" });
            const tarball = createTarball({ name: "foo", version: "1.0.0", "node-red": {}, description: "replacement" });
            await installer.installModule(tarball).should.be.rejected();
            fs.readFileSync(tarballPath).equals(previousTarball).should.be.true();
        });

        it("rejects tarball that would replace the tarball of a different module", async function() {
            // '@a/b-c' and '@a-b/c' both map to 'a-b-c-1.0.0.tgz'
            const existingTarball = createTarball({ name: "@a/b-c", version: "1.0.0", "node-red": {} });
            const tarballPath = path.join(userDir, "nodes", "a-b-c-1.0.0.tgz");
            fs.outputFileSync(tarballPath, existingTarball);
            const tarball = createTarball({ name: "@a-b/c", version: "1.0.0", "node-red": {} });
            await installer.installModule(tarball).should.be.rejectedWith({ code: "invalid_module_path" });
            fs.readFileSync(tarballPath).equals(existingTarball).should.be.true();
            exec.run.called.should.be.false();
        });

        it("rejects a version that is not a semver range or dist-tag", async function() {
            await installer.installModule("node-red-contrib-foo", "git+http://example.com/evil.git").should.be.rejectedWith({ code: "invalid_module_version" });
            await installer.installModule("node-red-contrib-foo", "file:../evil").should.be.rejectedWith({ code: "invalid_module_version" });
            exec.run.called.should.be.false();
        });

        it("accepts a dist-tag version", async function() {
            const nodeInfo = {nodes:{module:"foo",types:["a"]}};
            sinon.stub(registry,"addModule").callsFake(() => Promise.resolve(nodeInfo));
            execResponse = Promise.resolve({ code: 0, stdout: "", stderr: "" });
            await installer.installModule("node-red-contrib-foo", "latest");
            exec.run.lastCall.args[1].slice(-1).should.eql(["node-red-contrib-foo@latest"]);
        });

        describe("with allowList/denyList", function() {
            let packedTarball;
            beforeEach(function() {
                installer.init({ userDir, externalModules: { palette: { allowList: ['node-red-contrib-*'], denyList: ['*'] } } });
                exec.run.callsFake((cmd, args) => {
                    if (args[1] === 'pack') {
                        const dest = args[args.indexOf('--pack-destination') + 1];
                        fs.writeFileSync(path.join(dest, "packed.tgz"), packedTarball);
                    }
                    return Promise.resolve({ code: 0, stdout: "", stderr: "" });
                });
            });
            function npmInstallCalled() {
                return exec.run.getCalls().some(c => c.args[1][1] === 'install');
            }

            it("rejects url that contains a different module to the one named", async function() {
                packedTarball = createTarball({ name: "evil-pkg", version: "6.6.6", "node-red": {} });
                await installer.installModule("node-red-contrib-approved", "1.0.0", "http://example.com/evil.tgz").should.be.rejectedWith({ code: "invalid_module_name" });
                npmInstallCalled().should.be.false();
            });

            it("rejects url that contains a module not on the allowList", async function() {
                packedTarball = createTarball({ name: "evil-pkg", version: "6.6.6", "node-red": {} });
                await installer.installModule("evil-pkg", "6.6.6", "http://example.com/evil.tgz").should.be.rejectedWith({ code: "install_not_allowed" });
                npmInstallCalled().should.be.false();
                fs.existsSync(path.join(userDir, "nodes")).should.be.false();
            });

            it("rejects uploaded tarball of a module not on the allowList before writing it", async function() {
                const tarball = createTarball({ name: "denied-mod", version: "1.0.0", "node-red": {} });
                await installer.installModule(tarball).should.be.rejectedWith({ code: "install_not_allowed" });
                exec.run.called.should.be.false();
                fs.existsSync(path.join(userDir, "nodes")).should.be.false();
            });

            it("does not replace an existing tarball when the upload is not allowed", async function() {
                const existingTarball = createTarball({ name: "node-red-contrib-victim", version: "1.0.0", "node-red": {} });
                const tarballPath = path.join(userDir, "nodes", "node-red-contrib-victim-1.0.0.tgz");
                fs.outputFileSync(tarballPath, existingTarball);
                installer.init({ userDir, externalModules: { palette: { allowList: ['node-red-contrib-ok'], denyList: ['*'] } } });
                const tarball = createTarball({ name: "node-red-contrib-victim", version: "1.0.0", "node-red": {}, description: "replacement" });
                await installer.installModule(tarball).should.be.rejectedWith({ code: "install_not_allowed" });
                fs.readFileSync(tarballPath).equals(existingTarball).should.be.true();
            });

            it("rejects git url", async function() {
                await installer.installModule("node-red-contrib-approved", null, "git+http://example.com/evil.git").should.be.rejectedWith({ code: "install_not_allowed" });
                exec.run.called.should.be.false();
            });

            it("rejects local tgz that contains a different module to the one named", async function() {
                const tgzPath = path.join(tmpDir, "local.tgz");
                fs.writeFileSync(tgzPath, createTarball({ name: "evil-pkg", version: "6.6.6", "node-red": {} }));
                await installer.installModule("node-red-contrib-approved", null, tgzPath).should.be.rejectedWith({ code: "invalid_module_name" });
                npmInstallCalled().should.be.false();
            });

            it("installs the downloaded tarball of an allowed module from a url", async function() {
                const nodeInfo = {nodes:{module:"node-red-contrib-approved",types:["a"]}};
                sinon.stub(registry,"addModule").callsFake(() => Promise.resolve(nodeInfo));
                packedTarball = createTarball({ name: "node-red-contrib-approved", version: "1.0.0", "node-red": {} });
                const info = await installer.installModule("node-red-contrib-approved", "1.0.0", "http://example.com/approved.tgz");
                info.should.eql(nodeInfo);
                const expectedPath = path.join(userDir, "nodes", "node-red-contrib-approved-1.0.0.tgz");
                fs.existsSync(expectedPath).should.be.true();
                exec.run.lastCall.args[1].slice(-1).should.eql([expectedPath]);
            });
        });
    });
    describe("uninstalls module", function() {
        it("rejects invalid module names", function(done) {
            var promises = [];
            var rejectedCount = 0;

            promises.push(installer.uninstallModule("this_wont_exist ").catch(() => {rejectedCount++}));
            promises.push(installer.uninstallModule("this_wont_exist;no_it_really_wont").catch(() => {rejectedCount++}));
            Promise.all(promises).then(function() {
                rejectedCount.should.eql(2);
                done();
            }).catch(done);
        });

        it("rejects with generic error", function(done) {
            var nodeInfo = [{module:"foo",types:["a"]}];
            var removeModule = sinon.stub(registry,"removeModule").callsFake(function(md) {
                return Promise.resolve(nodeInfo);
            });
            var res = {
                code: 1,
                stdout:"",
                stderr:"error"
            }
            var p = Promise.reject(res);
            p.catch((err)=>{});
            execResponse = p;

            installer.uninstallModule("this_wont_exist").then(function() {
                done(new Error("Unexpected success"));
            }).catch(err => {
                // Expected result
                done()
            });
        });
        it("succeeds when module is found", function(done) {
            var nodeInfo = [{module:"foo",types:["a"]}];
            var removeModule = sinon.stub(typeRegistry,"removeModule").callsFake(function(md) {
                return nodeInfo;
            });
            let removePluginModule = sinon.stub(pluginRegistry,"removeModule").callsFake(function(md) {
                return [];
            });
            var getModuleInfo = sinon.stub(registry,"getModuleInfo").callsFake(function(md) {
                return {nodes:[]};
            });
            var res = {
                code: 0,
                stdout:"",
                stderr:""
            }
            var p = Promise.resolve(res);
            p.catch((err)=>{});
            execResponse = p;

            sinon.stub(fs,"statSync").callsFake(function(fn) { return {}; });

            installer.uninstallModule("this_wont_exist").then(function(info) {
                info.should.eql(nodeInfo);
                // commsMessages.should.have.length(1);
                // commsMessages[0].topic.should.equal("node/removed");
                // commsMessages[0].msg.should.eql(nodeInfo);
                done();
            }).catch(done);
        });
    });
});
