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
var sinon = require('sinon');

var NR_TEST_UTILS = require("nr-test-utils");

var strategies = NR_TEST_UTILS.require("@node-red/editor-api/lib/auth/strategies");
var Users = NR_TEST_UTILS.require("@node-red/editor-api/lib/auth/users");
var Tokens = NR_TEST_UTILS.require("@node-red/editor-api/lib/auth/tokens");
var Clients = NR_TEST_UTILS.require("@node-red/editor-api/lib/auth/clients");
var log = NR_TEST_UTILS.require("@node-red/util").log;

describe("api/auth/strategies", function() {
    describe("Password Token Exchange", function() {
        var userAuthentication;
        afterEach(function() {
            if (userAuthentication) {
                userAuthentication.restore();
                userAuthentication = null;
            }
        });

        it('Handles authentication failure',function(done) {
            userAuthentication = sinon.stub(Users,"authenticate").callsFake(function(username,password) {
                return Promise.resolve(null);
            });

            strategies.passwordTokenExchange({},"user","password","scope",{},{},function(err,token) {
                try {
                    should.not.exist(err);
                    token.should.be.false();
                    done();
                } catch(e) {
                    done(e);
                }
            });
        });

        it('Handles scope overreach',function(done) {
            userAuthentication = sinon.stub(Users,"authenticate").callsFake(function(username,password) {
                return Promise.resolve({username:"user",permissions:"read"});
            });

            strategies.passwordTokenExchange({},"user","password","*",{},{},function(err,token) {
                try {
                    should.not.exist(err);
                    token.should.be.false();
                    done();
                } catch(e) {
                    done(e);
                }
            });
        });

        it('Creates new token on authentication success',function(done) {
            userAuthentication = sinon.stub(Users,"authenticate").callsFake(function(username,password) {
                return Promise.resolve({username:"user",permissions:"*"});
            });
            var tokenDetails = {};
            var tokenCreate = sinon.stub(Tokens,"create").callsFake(function(username,client,scope) {
                tokenDetails.username = username;
                tokenDetails.client = client;
                tokenDetails.scope = scope;
                return Promise.resolve({accessToken: "123456"});
            });

            strategies.passwordTokenExchange({id:"myclient"},"user","password","read",{},{},function(err,token) {
                try {
                    should.not.exist(err);
                    token.should.equal("123456");
                    tokenDetails.should.have.property("username","user");
                    tokenDetails.should.have.property("client","myclient");
                    tokenDetails.should.have.property("scope","read");
                    done();
                } catch(e) {
                    done(e);
                } finally {
                    tokenCreate.restore();
                }
            });
        });

        it('Uses provided token on authentication success and token provided',function(done) {
            userAuthentication = sinon.stub(Users,"authenticate").callsFake(function(username,password) {
                return Promise.resolve({username:"user",permissions:"*",token:"123456"});
            });

            strategies.passwordTokenExchange({id:"myclient"},"user","password","read",{},{},function(err,token) {
                try {
                    should.not.exist(err);
                    token.should.equal("123456");
                    done();
                } catch(e) {
                    done(e);
                }
            });
        
        });

        it('Handles authentication rejecting',function(done) {
            userAuthentication = sinon.stub(Users,"authenticate").callsFake(function(username,password) {
                return Promise.reject(new Error("bcrypt error"));
            });

            strategies.passwordTokenExchange({},"rejecting-user","password","scope",{},{},function(err,token) {
                try {
                    should.not.exist(err);
                    token.should.be.false();
                    done();
                } catch(e) {
                    done(e);
                }
            });
        });

        it('Handles token creation rejecting',function(done) {
            userAuthentication = sinon.stub(Users,"authenticate").callsFake(function(username,password) {
                return Promise.resolve({username:"user",permissions:"*"});
            });
            var tokenCreate = sinon.stub(Tokens,"create").callsFake(function() {
                return Promise.reject(new Error("token error"));
            });

            strategies.passwordTokenExchange({id:"myclient"},"token-fail-user","password","read",{},{},function(err,token) {
                try {
                    should.not.exist(err);
                    token.should.be.false();
                    done();
                } catch(e) {
                    done(e);
                } finally {
                    tokenCreate.restore();
                }
            });
        });
    });

    describe("Audit logging", function() {
        var auditLog;
        var stubs;
        beforeEach(function() {
            auditLog = sinon.stub(log,"audit");
            stubs = [];
        });
        afterEach(function() {
            auditLog.restore();
            stubs.forEach(function(stub) { stub.restore(); });
        });
        function exchange(username,password) {
            return new Promise(function(resolve) {
                strategies.passwordTokenExchange({id:"node-red-admin"},username,password,"*",{},{ip:"1.2.3.4"},function(err,token) {
                    resolve();
                });
            });
        }
        it('Includes the client ip for failed credentials',function() {
            stubs.push(sinon.stub(Users,"authenticate").resolves(null));
            return exchange("audit-user1","badpassword").then(function() {
                auditLog.calledOnce.should.be.true();
                auditLog.firstCall.args[0].should.have.property("event","auth.login.fail.credentials");
                auditLog.firstCall.args[0].should.have.property("ip","1.2.3.4");
            });
        });
        it('Includes the client ip for insufficient permissions',function() {
            stubs.push(sinon.stub(Users,"authenticate").resolves({username:"audit-user2",permissions:"read"}));
            return exchange("audit-user2","password").then(function() {
                auditLog.firstCall.args[0].should.have.property("event","auth.login.fail.permissions");
                auditLog.firstCall.args[0].should.have.property("ip","1.2.3.4");
            });
        });
        it('Includes the client ip for authentication errors',function() {
            stubs.push(sinon.stub(Users,"authenticate").rejects(new Error("boom")));
            return exchange("audit-user3","password").then(function() {
                auditLog.firstCall.args[0].should.have.property("event","auth.login.fail.error");
                auditLog.firstCall.args[0].should.have.property("ip","1.2.3.4");
            });
        });
        it('Includes the client ip for invalid requests',function() {
            return exchange({username:"audit-user4"},"password").then(function() {
                auditLog.firstCall.args[0].should.have.property("event","auth.login.fail.invalid-request");
                auditLog.firstCall.args[0].should.have.property("ip","1.2.3.4");
            });
        });
        it('Includes the client ip for successful login',function() {
            stubs.push(sinon.stub(Users,"authenticate").resolves({username:"audit-user5",permissions:"*"}));
            stubs.push(sinon.stub(Tokens,"create").resolves({accessToken:"a-token",expires_in:100}));
            return exchange("audit-user5","password").then(function() {
                auditLog.firstCall.args[0].should.have.property("event","auth.login");
                auditLog.firstCall.args[0].should.have.property("ip","1.2.3.4");
            });
        });
        it('Passes the request for invalid bearer tokens',function(done) {
            stubs.push(sinon.stub(Tokens,"get").resolves(null));
            var req = {ip:"1.2.3.4"};
            strategies.bearerStrategy(req,"1234",function(err,user) {
                try {
                    auditLog.firstCall.args[0].should.have.property("event","auth.invalid-token");
                    auditLog.firstCall.args[1].should.equal(req);
                    done();
                } catch(e) {
                    done(e);
                }
            });
        });
        it('Passes the request for invalid clients',function(done) {
            stubs.push(sinon.stub(Clients,"get").resolves(null));
            var req = {ip:"1.2.3.4"};
            strategies.clientPasswordStrategy(req,"invalid_id","invalid_secret",function(err,client) {
                try {
                    auditLog.firstCall.args[0].should.have.property("event","auth.invalid-client");
                    auditLog.firstCall.args[1].should.equal(req);
                    done();
                } catch(e) {
                    done(e);
                }
            });
        });
    });

    describe("Anonymous Strategy", function() {
        it('Succeeds if anon user enabled',function(done) {
            var userDefault = sinon.stub(Users,"default").callsFake(function() {
                return Promise.resolve("anon");
            });
            strategies.anonymousStrategy._success = strategies.anonymousStrategy.success;
            strategies.anonymousStrategy.success = function(user) {
                user.should.equal("anon");
                strategies.anonymousStrategy.success = strategies.anonymousStrategy._success;
                delete strategies.anonymousStrategy._success;
                done();
            };
            strategies.anonymousStrategy.authenticate({});
        });
        it('Fails if anon user not enabled',function(done) {
            var userDefault = sinon.stub(Users,"default").callsFake(function() {
                return Promise.resolve(null);
            });
            strategies.anonymousStrategy._fail = strategies.anonymousStrategy.fail;
            strategies.anonymousStrategy.fail = function(err) {
                err.should.equal(401);
                strategies.anonymousStrategy.fail = strategies.anonymousStrategy._fail;
                delete strategies.anonymousStrategy._fail;
                done();
            };
            strategies.anonymousStrategy.authenticate({});
        });
        afterEach(function() {
            Users.default.restore();
        })
    });

    describe("Tokens Strategy", function() {
        it('Succeeds if tokens user enabled custom header',function(done) {
            var userTokens = sinon.stub(Users,"tokens").callsFake(function(token) {
                return Promise.resolve("tokens-"+token);
            });
            var userTokenHeader = sinon.stub(Users,"tokenHeader").callsFake(function(token) {
                return "x-test-token";
            });
            strategies.tokensStrategy._success = strategies.tokensStrategy.success;
            strategies.tokensStrategy.success = function(user) {
                user.should.equal("tokens-1234");
                strategies.tokensStrategy.success = strategies.tokensStrategy._success;
                delete strategies.tokensStrategy._success;
                done();
            };
            strategies.tokensStrategy.authenticate({headers:{"x-test-token":"1234"}});
        });
        it('Succeeds if tokens user enabled default header',function(done) {
            var userTokens = sinon.stub(Users,"tokens").callsFake(function(token) {
                return Promise.resolve("tokens-"+token);
            });
            var userTokenHeader = sinon.stub(Users,"tokenHeader").callsFake(function(token) {
                return "authorization";
            });
            strategies.tokensStrategy._success = strategies.tokensStrategy.success;
            strategies.tokensStrategy.success = function(user) {
                user.should.equal("tokens-1234");
                strategies.tokensStrategy.success = strategies.tokensStrategy._success;
                delete strategies.tokensStrategy._success;
                done();
            };
            strategies.tokensStrategy.authenticate({headers:{"authorization":"Bearer 1234"}});
        });
        it('Passes the full header to the tokens function when scheme is not Bearer',function(done) {
            var seenToken = null;
            var userTokens = sinon.stub(Users,"tokens").callsFake(function(token) {
                seenToken = token;
                return Promise.resolve("tokens-"+token);
            });
            var userTokenHeader = sinon.stub(Users,"tokenHeader").callsFake(function(token) {
                return "authorization";
            });
            strategies.tokensStrategy._success = strategies.tokensStrategy.success;
            strategies.tokensStrategy.success = function(user) {
                try {
                    seenToken.should.equal("Basic 1234");
                    user.should.equal("tokens-Basic 1234");
                    done();
                } catch(err) {
                    done(err);
                } finally {
                    strategies.tokensStrategy.success = strategies.tokensStrategy._success;
                    delete strategies.tokensStrategy._success;
                }
            };
            strategies.tokensStrategy.authenticate({headers:{"authorization":"Basic 1234"}});
        });
        it('Passes a single-part authorization header to the tokens function in full',function(done) {
            var seenToken = null;
            var userTokens = sinon.stub(Users,"tokens").callsFake(function(token) {
                seenToken = token;
                return Promise.resolve("tokens-"+token);
            });
            var userTokenHeader = sinon.stub(Users,"tokenHeader").callsFake(function(token) {
                return "authorization";
            });
            strategies.tokensStrategy._success = strategies.tokensStrategy.success;
            strategies.tokensStrategy.success = function(user) {
                try {
                    seenToken.should.equal("1234");
                    user.should.equal("tokens-1234");
                    done();
                } catch(err) {
                    done(err);
                } finally {
                    strategies.tokensStrategy.success = strategies.tokensStrategy._success;
                    delete strategies.tokensStrategy._success;
                }
            };
            strategies.tokensStrategy.authenticate({headers:{"authorization":"1234"}});
        });
        it('Fails if tokens user not enabled',function(done) {
            var userTokens = sinon.stub(Users,"tokens").callsFake(function() {
                return Promise.resolve(null);
            });
            var userTokenHeader = sinon.stub(Users,"tokenHeader").callsFake(function(token) {
                return "authorization";
            });
            strategies.tokensStrategy._fail = strategies.tokensStrategy.fail;
            strategies.tokensStrategy.fail = function(err) {
                err.should.equal(401);
                strategies.tokensStrategy.fail = strategies.tokensStrategy._fail;
                delete strategies.tokensStrategy._fail;
                done();
            };
            strategies.tokensStrategy.authenticate({headers:{"authorization":"Bearer 1234"}});
        });
        afterEach(function() {
            Users.tokens.restore();
            Users.tokenHeader.restore();
        })
    });

    describe("Bearer Strategy", function() {
        it('Rejects invalid token',function(done) {
            var getToken = sinon.stub(Tokens,"get").callsFake(function(token) {
                return Promise.resolve(null);
            });

            strategies.bearerStrategy({},"1234",function(err,user) {
                try {
                    should.not.exist(err);
                    user.should.be.false();
                    done();
                } catch(e) {
                    done(e);
                } finally {
                    getToken.restore();
                }
            });
        });
        it('Accepts valid token',function(done) {
            var getToken = sinon.stub(Tokens,"get").callsFake(function(token) {
                return Promise.resolve({user:"user",scope:"scope"});
            });
            var getUser = sinon.stub(Users,"get").callsFake(function(username) {
                return Promise.resolve("aUser");
            });

            strategies.bearerStrategy({},"1234",function(err,user,opts) {
                try {
                    should.not.exist(err);
                    user.should.equal("aUser");
                    opts.should.have.a.property("scope","scope");
                    done();
                } catch(e) {
                    done(e);
                } finally {
                    getToken.restore();
                    getUser.restore();
                }
            });
        });
        it('Fail if no user for token',function(done) {
            var getToken = sinon.stub(Tokens,"get").callsFake(function(token) {
                return Promise.resolve({user:"user",scope:"scope"});
            });
            var getUser = sinon.stub(Users,"get").callsFake(function(username) {
                return Promise.resolve(null);
            });

            strategies.bearerStrategy({},"1234",function(err,user,opts) {
                try {
                    should.not.exist(err);
                    user.should.equal(false);
                    should.not.exist(opts);
                    done();
                } catch(e) {
                    done(e);
                } finally {
                    getToken.restore();
                    getUser.restore();
                }
            });
        });
    });

    describe("Client Password Strategy", function() {
        it('Accepts valid client',function(done) {
            var testClient = {id:"node-red-editor",secret:"not_available"};
            var getClient = sinon.stub(Clients,"get").callsFake(function(client) {
                return Promise.resolve(testClient);
            });

            strategies.clientPasswordStrategy({},testClient.id,testClient.secret,function(err,client) {
                try {
                    should.not.exist(err);
                    client.should.eql(testClient);
                    done();
                } catch(e) {
                    done(e);
                } finally {
                    getClient.restore();
                }
            });
        });
        it('Rejects invalid client secret',function(done) {
            var testClient = {id:"node-red-editor",secret:"not_available"};
            var getClient = sinon.stub(Clients,"get").callsFake(function(client) {
                return Promise.resolve(testClient);
            });

            strategies.clientPasswordStrategy({},testClient.id,"invalid_secret",function(err,client) {
                try {
                    should.not.exist(err);
                    client.should.be.false();
                    done();
                } catch(e) {
                    done(e);
                } finally {
                    getClient.restore();
                }
            });
        });
        it('Rejects invalid client id',function(done) {
            var getClient = sinon.stub(Clients,"get").callsFake(function(client) {
                return Promise.resolve(null);
            });
            strategies.clientPasswordStrategy({},"invalid_id","invalid_secret",function(err,client) {
                try {
                    should.not.exist(err);
                    client.should.be.false();
                    done();
                } catch(e) {
                    done(e);
                } finally {
                    getClient.restore();
                }
            });
        });

    });

    describe("Login attempt limits", function() {
        var userAuthentication;
        var clock;
        beforeEach(function() {
            userAuthentication = sinon.stub(Users,"authenticate").callsFake(function(username,password) {
                if (password === "goodpassword") {
                    return Promise.resolve({username:username,permissions:"*",token:"a-token"});
                }
                return Promise.resolve(null);
            });
        });
        afterEach(function() {
            userAuthentication.restore();
            userAuthentication = null;
            if (clock) {
                clock.restore();
                clock = null;
            }
        });
        function attempt(username,password,ip) {
            return new Promise(function(resolve) {
                strategies.passwordTokenExchange({id:"node-red-admin"},username,password,"*",{},{ip:ip},function(err,token) {
                    resolve({err:err,token:token});
                });
            });
        }
        function attempts(count,username,password,ip) {
            var result = Promise.resolve();
            for (var i=0;i<count;i++) {
                result = result.then(function() { return attempt(username,password,ip); });
            }
            return result;
        }
        function shouldBeLocked(result) {
            result.err.should.have.property("status",429);
            result.err.should.have.property("message","Too many login attempts. Wait 10 minutes and try again");
            result.token.should.be.false();
        }

        it('Blocks a client after 5 failures',function() {
            return attempts(5,"limit-user1","badpassword","1.1.1.1").then(function() {
                return attempt("limit-user1","goodpassword","1.1.1.1");
            }).then(function(result) {
                shouldBeLocked(result);
                userAuthentication.callCount.should.equal(5);
            });
        });

        it('Does not block the same user from another client',function() {
            return attempts(6,"limit-user2","badpassword","1.1.1.1").then(function() {
                return attempt("limit-user2","goodpassword","2.2.2.2");
            }).then(function(result) {
                should.not.exist(result.err);
                result.token.should.equal("a-token");
            });
        });

        it('Successful login resets the client counter',function() {
            return attempts(4,"limit-user3","badpassword","1.1.1.1").then(function() {
                return attempt("limit-user3","goodpassword","1.1.1.1");
            }).then(function(result) {
                result.token.should.equal("a-token");
                return attempts(4,"limit-user3","badpassword","1.1.1.1");
            }).then(function() {
                return attempt("limit-user3","goodpassword","1.1.1.1");
            }).then(function(result) {
                result.token.should.equal("a-token");
            });
        });

        it('Blocks a user after 50 failures across clients',function() {
            var result = Promise.resolve();
            for (var i=0;i<10;i++) {
                (function(ip) {
                    result = result.then(function() { return attempts(5,"limit-user4","badpassword",ip); });
                })("10.0.0."+i);
            }
            return result.then(function() {
                return attempt("limit-user4","goodpassword","10.0.0.99");
            }).then(function(result) {
                shouldBeLocked(result);
                userAuthentication.callCount.should.equal(50);
            });
        });

        it('Attempts made whilst locked do not extend the lock',function() {
            clock = sinon.useFakeTimers({now: Date.now(), toFake: ["Date"]});
            return attempts(5,"limit-user5","badpassword","1.1.1.1").then(function() {
                clock.tick(9 * 60000);
                return attempt("limit-user5","goodpassword","1.1.1.1");
            }).then(function(result) {
                shouldBeLocked(result);
                clock.tick(60000);
                return attempt("limit-user5","goodpassword","1.1.1.1");
            }).then(function(result) {
                should.not.exist(result.err);
                result.token.should.equal("a-token");
            });
        });

        it('Limits the number of tracked attempts',function() {
            return attempts(5,"limit-user6","badpassword","1.1.1.1").then(function() {
                return attempt("limit-user6","goodpassword","1.1.1.1");
            }).then(function(result) {
                shouldBeLocked(result);
                // Fill the tracker so the oldest entries are evicted
                var fill = [];
                for (var i=0;i<10000;i++) {
                    fill.push(attempt("fill-user-"+i,"badpassword","1.1.1.1"));
                }
                return Promise.all(fill);
            }).then(function() {
                return attempt("limit-user6","goodpassword","1.1.1.1");
            }).then(function(result) {
                should.not.exist(result.err);
                result.token.should.equal("a-token");
            });
        });

        it('Rejects non-string username or password',function() {
            var invalid = [
                [{username:"user"},"password"],
                [["user"],"password"],
                ["user",{password:"password"}],
                ["user",["password"]]
            ];
            return Promise.all(invalid.map(function(args) {
                return new Promise(function(resolve,reject) {
                    strategies.passwordTokenExchange({},args[0],args[1],"scope",{},{},function(err,token) {
                        try {
                            err.should.have.property("code","invalid_request");
                            err.should.have.property("status",400);
                            token.should.be.false();
                            resolve();
                        } catch(e) {
                            reject(e);
                        }
                    });
                });
            })).then(function() {
                userAuthentication.called.should.be.false();
            });
        });

        it('Counts object usernames against the attempt limit',function(done) {
            // Previously, each object username was counted as a distinct user,
            // allowing the attempt limit to be bypassed
            for (var z=0; z<5; z++) {
                strategies.passwordTokenExchange({},"user2","badpassword","scope",{},{},function(err,token) {});
            }
            strategies.passwordTokenExchange({},{username:"user2"},"badpassword","scope",{},{},function(err,token) {
                strategies.passwordTokenExchange({},"user2","badpassword","scope",{},{},function(err,token) {
                    try {
                        err.should.have.property("status",429);
                        userAuthentication.callCount.should.equal(5);
                        done();
                    } catch(e) {
                        done(e);
                    }
                });
            });
        });

    });
});
