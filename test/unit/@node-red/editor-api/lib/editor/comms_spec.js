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
const stoppable = require('stoppable');

var http = require('http');
var net = require('net');
var express = require('express');
var app = express();
var WebSocket = require('ws');

var NR_TEST_UTILS = require("nr-test-utils");

var comms = NR_TEST_UTILS.require("@node-red/editor-api/lib/editor/comms");
var Users = NR_TEST_UTILS.require("@node-red/editor-api/lib/auth/users");
var Tokens = NR_TEST_UTILS.require("@node-red/editor-api/lib/auth/tokens");
var Strategies = NR_TEST_UTILS.require("@node-red/editor-api/lib/auth/strategies");
var address = '127.0.0.1';
var listenPort = 0; // use ephemeral port


describe("api/editor/comms", function() {
    var connections = [];
    var mockComms = {
        addConnection: function(opts) {
            connections.push(opts.client);
            return Promise.resolve()
        },
        removeConnection: function(opts) {
            for (var i=0;i<connections.length;i++) {
                if (connections[i] === opts.client) {
                    connections.splice(i,1);
                    break;
                }
            }
            return Promise.resolve()
        },
        subscribe: function() { return Promise.resolve()},
        unsubscribe: function() { return Promise.resolve(); },
        receive: function() { return Promise.resolve(); }
    }

    // Replaces the given mockComms function with one that rejects, and records
    // any unhandled rejections that occur whilst it is in place.
    function withRejectingRuntime(fn, test) {
        var original = mockComms[fn];
        var unhandled = [];
        var onUnhandled = function(err) { unhandled.push(err); };
        mockComms[fn] = function() { return Promise.reject(new Error("runtime failure")); };
        process.on('unhandledRejection', onUnhandled);
        var restore = function() {
            mockComms[fn] = original;
            process.removeListener('unhandledRejection', onUnhandled);
        };
        return test(unhandled, restore);
    }

    describe("with default keepalive", function() {
        var server;
        var url;
        var port;
        before(function(done) {
            sinon.stub(Users,"default").callsFake(function() { return Promise.resolve(null);});
            server = stoppable(http.createServer(function(req,res){app(req,res)}));
            comms.init(server, {}, {comms: mockComms});
            server.listen(listenPort, address);
            server.on('listening', function() {
                port = server.address().port;
                url = 'http://' + address + ':' + port + '/comms';
                comms.start();
                done();
            });
        });

        after(function(done) {
            Users.default.restore();
            comms.stop();
            server.stop(done);
        });

        it('accepts connection', function(done) {
            var ws = new WebSocket(url);
            connections.length.should.eql(0);
            ws.on('open', function() {
                try {
                    connections.length.should.eql(1);
                    ws.close();
                    done();
                } catch(err) {
                    done(err);
                }
            });
        });

        it('publishes message after subscription', function(done) {
            var ws = new WebSocket(url);
            ws.on('open', function() {
                ws.send('{"subscribe":"topic1"}');
                connections.length.should.eql(1);
                connections[0].send('topic1', 'foo');
            });
            ws.on('message', function(msg) {
                msg.should.equal('[{"topic":"topic1","data":"foo"}]');
                ws.close();
                done();
            });
        });

        it('malformed messages are ignored',function(done) {
            var ws = new WebSocket(url);
            ws.on('open', function() {
                ws.send('not json');
                ws.send('[]');
                // The following are all valid JSON that parse to non-objects.
                // They must not crash the server.
                ws.send('null');
                ws.send('42');
                ws.send('true');
                ws.send('"a string"');
                ws.send('{"subscribe":"topic3"}');
                connections[0].send('topic3', 'correct');
            });
            ws.on('message', function(msg) {
                msg.should.equal('[{"topic":"topic3","data":"correct"}]');
                ws.close();
                done();
            });
        });

        it('handles runtime rejecting a subscribe request', function(done) {
            withRejectingRuntime('subscribe', function(unhandled, restore) {
                var finish = function(err) { restore(); done(err); };
                var ws = new WebSocket(url);
                ws.on('open', function() {
                    ws.send('{"subscribe":"a{2,1}"}');
                    ws.send('{"subscribe":1}');
                    setTimeout(function() {
                        connections[0].send('topic5', 'still-alive');
                    },100);
                });
                ws.on('message', function(msg) {
                    try {
                        msg.should.equal('[{"topic":"topic5","data":"still-alive"}]');
                        unhandled.should.have.length(0);
                        ws.close();
                        finish();
                    } catch(err) {
                        finish(err);
                    }
                });
            });
        });

        it('handles runtime rejecting a received message', function(done) {
            withRejectingRuntime('receive', function(unhandled, restore) {
                var finish = function(err) { restore(); done(err); };
                var ws = new WebSocket(url);
                ws.on('open', function() {
                    ws.send('{"topic":"foo","data":"bar"}');
                    setTimeout(function() {
                        connections[0].send('topic6', 'still-alive');
                    },100);
                });
                ws.on('message', function(msg) {
                    try {
                        msg.should.equal('[{"topic":"topic6","data":"still-alive"}]');
                        unhandled.should.have.length(0);
                        ws.close();
                        finish();
                    } catch(err) {
                        finish(err);
                    }
                });
            });
        });

        it('closes the socket for an upgrade request with a malformed url', function(done) {
            var client = net.connect(port, address, function() {
                client.write('GET http://[::1/comms HTTP/1.1\r\n'+
                    'Host: a\r\n'+
                    'Connection: Upgrade\r\n'+
                    'Upgrade: websocket\r\n'+
                    'Sec-WebSocket-Version: 13\r\n'+
                    'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n');
            });
            client.on('error', function() {});
            client.on('close', function() {
                // Check the server is still accepting connections
                var ws = new WebSocket(url);
                ws.on('open', function() {
                    ws.close();
                    done();
                });
                ws.on('error', done);
            });
        });

        it('acknowledges an auth packet when adminAuth is not set', function(done) {
            // The editor can still hold a token from when adminAuth was enabled
            var ws = new WebSocket(url);
            var received = 0;
            ws.on('open', function() {
                ws.send('{"auth":"x"}');
            });
            ws.on('message', function(msg) {
                received++;
                try {
                    if (received == 1) {
                        msg.should.equal('{"auth":"ok"}');
                        connections.length.should.eql(1);
                        ws.send('{"subscribe":"topic4"}');
                        connections[0].send('topic4', 'foo');
                    } else {
                        msg.should.equal('[{"topic":"topic4","data":"foo"}]');
                        ws.close();
                        done();
                    }
                } catch(err) {
                    ws.close();
                    done(err);
                }
            });
        });
    });

    describe("disabled editor", function() {
        var server;
        var url;
        var port;
        before(function(done) {
            sinon.stub(Users,"default").callsFake(function() { return Promise.resolve(null);});
            server = stoppable(http.createServer(function(req,res){app(req,res)}));
            comms.init(server, {disableEditor:true}, {comms: mockComms});
            server.listen(listenPort, address);
            server.on('listening', function() {
                port = server.address().port;
                url = 'http://' + address + ':' + port + '/comms';
                comms.start();
                done();
            });
        });

        after(function(done) {
            Users.default.restore();
            comms.stop();
            server.stop(done);
        });

        it('rejects websocket connections',function(done) {
            connections.length.should.eql(0);
            var ws = new WebSocket(url);
            ws.on('open', function() {
                 done(new Error("Socket connection unexpectedly accepted"));
                 ws.close();
            });
            ws.on('error', function() {
                connections.length.should.eql(0);
                done();
            });

        });
    });

    describe("non-default httpAdminRoot set: /adminPath", function() {
        var server;
        var url;
        var port;
        before(function(done) {
            sinon.stub(Users,"default").callsFake(function() { return Promise.resolve(null);});
            server = stoppable(http.createServer(function(req,res){app(req,res)}));
            comms.init(server, {httpAdminRoot:"/adminPath"}, {comms: mockComms});
            server.listen(listenPort, address);
            server.on('listening', function() {
                port = server.address().port;
                url = 'http://' + address + ':' + port + '/adminPath/comms';
                comms.start();
                done();
            });
        });

        after(function(done) {
            Users.default.restore();
            comms.stop();
            server.stop(done);
        });

        it('accepts connections',function(done) {
            connections.length.should.eql(0);
            var ws = new WebSocket(url);
            ws.on('open', function() {
                connections.length.should.eql(1);
                 ws.close();
                 done();
            });
            ws.on('error', function() {
                done(new Error("Socket connection failed"));
            });

        });
    });

    describe("non-default httpAdminRoot set: /adminPath/", function() {
        var server;
        var url;
        var port;
        before(function(done) {
            sinon.stub(Users,"default").callsFake(function() { return Promise.resolve(null);});
            server = stoppable(http.createServer(function(req,res){app(req,res)}));
            comms.init(server, {httpAdminRoot:"/adminPath/"}, {comms: mockComms});
            server.listen(listenPort, address);
            server.on('listening', function() {
                port = server.address().port;
                url = 'http://' + address + ':' + port + '/adminPath/comms';
                comms.start();
                done();
            });
        });

        after(function(done) {
            Users.default.restore();
            comms.stop();
            server.stop(done);
        });

        it('accepts connections',function(done) {
            connections.length.should.eql(0);
            var ws = new WebSocket(url);
            ws.on('open', function() {
                connections.length.should.eql(1);
                 ws.close();
                 done();
            });
            ws.on('error', function() {
                done(new Error("Socket connection failed"));
            });

        });
    });

    describe("non-default httpAdminRoot set: adminPath", function() {
        var server;
        var url;
        var port;
        before(function(done) {
            sinon.stub(Users,"default").callsFake(function() { return Promise.resolve(null);});
            server = stoppable(http.createServer(function(req,res){app(req,res)}));
            comms.init(server, {httpAdminRoot:"adminPath"}, {comms: mockComms});
            server.listen(listenPort, address);
            server.on('listening', function() {
                port = server.address().port;
                url = 'http://' + address + ':' + port + '/adminPath/comms';
                comms.start();
                done();
            });
        });

        after(function(done) {
            Users.default.restore();
            comms.stop();
            server.stop(done);
        });

        it('accepts connections',function(done) {
            connections.length.should.eql(0);
            var ws = new WebSocket(url);
            ws.on('open', function() {
                connections.length.should.eql(1);
                 ws.close();
                 done();
            });
            ws.on('error', function() {
                done(new Error("Socket connection failed"));
            });

        });
    });

    describe("keep alives", function() {
        var server;
        var url;
        var port;
        before(function(done) {
            sinon.stub(Users,"default").callsFake(function() { return Promise.resolve(null);});
            server = stoppable(http.createServer(function(req,res){app(req,res)}));
            comms.init(server, {webSocketKeepAliveTime: 100}, {comms: mockComms});
            server.listen(listenPort, address);
            server.on('listening', function() {
                port = server.address().port;
                url = 'http://' + address + ':' + port + '/comms';
                comms.start();
                done();
            });
        });
        after(function(done) {
            Users.default.restore();
            comms.stop();
            server.stop(done);
        });
        it('are sent', function(done) {
            var ws = new WebSocket(url);
            var count = 0;
            ws.on('message', function(data) {
                var msg = JSON.parse(data)[0];
                msg.should.have.property('topic','hb');
                msg.should.have.property('data').be.a.Number();
                count++;
                if (count == 3) {
                    ws.close();
                    done();
                }
            });
        });
        it('are not sent if other messages are sent', function(done) {
            var ws = new WebSocket(url);
            var count = 0;
            var interval;
            ws.on('open', function() {
                ws.send('{"subscribe":"foo"}');
                interval = setInterval(function() {
                    connections[0].send('foo', 'bar');
                }, 50);
            });
            ws.on('message', function(data) {
                var msg = JSON.parse(data)[0];
                // It is possible a heartbeat message may arrive - so ignore them
                if (msg.topic != "hb") {
                    msg.should.have.property('topic', 'foo');
                    msg.should.have.property('data', 'bar');
                    count++;
                    if (count == 5) {
                        clearInterval(interval);
                        ws.close();
                        done();
                    }
                }
            });
        });
    });

    describe("clients that stop reading", function() {
        var server;
        var url;
        var port;
        function setup(settings) {
            return function(done) {
                sinon.stub(Users,"default").callsFake(function() { return Promise.resolve(null);});
                server = stoppable(http.createServer(function(req,res){app(req,res)}));
                comms.init(server, settings, {comms: mockComms});
                server.listen(listenPort, address);
                server.on('listening', function() {
                    port = server.address().port;
                    url = 'http://' + address + ':' + port + '/comms';
                    comms.start();
                    done();
                });
            }
        }
        function teardown(done) {
            Users.default.restore();
            comms.stop();
            server.stop(done);
        }
        // Connects a client that stops reading from its socket and sends it
        // messages until `until` returns true
        function floodStalledClient(until, done) {
            var ws = new WebSocket(url);
            var payload = "x".repeat(64*1024);
            ws.on('open', function() {
                ws.send('{"subscribe":"foo"}');
                setTimeout(function() {
                    var connection = connections[connections.length-1];
                    ws._socket.pause();
                    var interval = setInterval(function() {
                        if (until(connection)) {
                            clearInterval(interval);
                            ws.terminate();
                            done();
                        } else {
                            connection.send('foo', payload);
                        }
                    }, 10);
                }, 100);
            });
        }
        describe("with webSocketMaxBufferedAmount set", function() {
            before(setup({webSocketMaxBufferedAmount: 256*1024}));
            after(teardown);
            it('closes the connection once the limit is exceeded', function(done) {
                this.timeout(10000);
                floodStalledClient(function(connection) {
                    if (connections.indexOf(connection) === -1) {
                        connection.stack.should.have.length(0);
                        connection.ws.readyState.should.not.equal(WebSocket.OPEN);
                        return true;
                    }
                    return false;
                }, done);
            });
            it('keeps a connection that is reading', function(done) {
                this.timeout(10000);
                var ws = new WebSocket(url);
                var payload = "x".repeat(64*1024);
                var count = 0;
                var interval;
                ws.on('open', function() {
                    ws.send('{"subscribe":"foo"}');
                    interval = setInterval(function() {
                        connections[connections.length-1].send('foo', payload);
                    }, 10);
                });
                ws.on('message', function() {
                    count++;
                    if (count === 40) {
                        clearInterval(interval);
                        ws.readyState.should.equal(WebSocket.OPEN);
                        ws.close();
                        done();
                    }
                });
            });
        });
        describe("with webSocketMaxBufferedAmount set to 0", function() {
            before(setup({webSocketMaxBufferedAmount: 0}));
            after(teardown);
            it('does not close the connection', function(done) {
                this.timeout(10000);
                floodStalledClient(function(connection) {
                    connections.indexOf(connection).should.not.equal(-1);
                    return connection.ws.bufferedAmount > 8*1024*1024;
                }, done);
            });
        });
    });

    describe('authentication required, no anonymous',function() {
        var server;
        var url;
        var port;
        var getDefaultUser;
        var getUser;
        var getToken;
        var getUserToken;
        var getUserTokenHeader;
        var authenticateUserToken;
        var onSessionExpiry;
        var onSessionExpiryCallback;

        before(function(done) {
            getDefaultUser = sinon.stub(Users,"default").callsFake(function() { return Promise.resolve(null);});
            getUser = sinon.stub(Users,"get").callsFake(function(username) {
                if (username == "fred") {
                    return Promise.resolve({permissions:"read"});
                } else {
                    return Promise.resolve(null);
                }
            });
            getUserToken = sinon.stub(Users,"tokens").callsFake(function(token) {
                if (token == "abcde") {
                    return Promise.resolve({user:"wilma", permissions:"*"})
                } else if (token == "throw") {
                    // A custom adminAuth.tokens function that throws
                    throw new Error("custom tokens error");
                } else {
                    return Promise.resolve(null);
                }
            });
            getToken = sinon.stub(Tokens,"get").callsFake(function(token) {
                if (token == "1234") {
                    return Promise.resolve({user:"fred",scope:["*"]});
                } else if (token == "5678") {
                    return Promise.resolve({user:"barney",scope:["*"]});
                } else {
                    return Promise.resolve(null);
                }
            });
            getUserTokenHeader = sinon.stub(Users,"tokenHeader").callsFake(function() {
                return "custom-header"
            })
            authenticateUserToken = sinon.stub(Strategies, "authenticateUserToken").callsFake(async function(req) {
                var token = req.headers['custom-header'];
                if (token === "knock-knock") {
                    return {username:"fred",permissions:"*"}
                } else if (token === "knock-knock-read") {
                    return {username:"barney",permissions:"read"}
                } else if (token === "knock-knock-nodes-read") {
                    return {username:"wilma",permissions:"nodes.read"}
                }
                throw new Error("Invalid user");
            })
            onSessionExpiry = sinon.stub(Tokens,"onSessionExpiry").callsFake(function(cb) {
                onSessionExpiryCallback = cb;
            });
            server = stoppable(http.createServer(function(req,res){app(req,res)}));
            comms.init(server, {adminAuth:{}}, {comms: mockComms});
            server.listen(listenPort, address);
            server.on('listening', function() {
                port = server.address().port;
                url = 'http://' + address + ':' + port + '/comms';
                comms.start();
                done();
            });
        });
        after(function(done) {
            getDefaultUser.restore();
            getUser.restore();
            getToken.restore();
            getUserToken.restore();
            getUserTokenHeader.restore();
            authenticateUserToken.restore();
            onSessionExpiry.restore();
            comms.stop();
            server.stop(done);
        });

        it('prevents connections that do not authenticate',function(done) {
            var ws = new WebSocket(url);
            var count = 0;
            var interval;
            ws.on('open', function() {
                ws.send('{"subscribe":"foo"}');
            });
            ws.on('close', function() {
                done();
            });
        });

        it('allows connections that do authenticate',function(done) {
            var ws = new WebSocket(url);
            var received = 0;
            ws.on('open', function() {
                ws.send('{"auth":"1234"}');
            });
            ws.on('message', function(msg) {
                received++;
                if (received == 1) {
                    msg.should.equal('{"auth":"ok"}');
                    ws.send('{"subscribe":"foo"}');
                    connections[0].send('foo', 'correct');
                } else {
                    msg.should.equal('[{"topic":"foo","data":"correct"}]');
                    ws.close();
                }
            });

            ws.on('close', function() {
                try {
                    received.should.equal(2);
                    done();
                } catch(err) {
                    done(err);
                }
            });
        });
        it('allows connections that do authenticate - header-provided-token',function(done) {
            var ws = new WebSocket(url,{
                headers: { "custom-header": "knock-knock" }
            });
            var received = 0;
            ws.on('open', function() {
                ws.send('{"subscribe":"foo"}');
                connections.should.have.length(1);
                connections[0].send('foo', 'correct');
            });
            ws.on('message', function(msg) {
                received++;
                if (received == 1) {
                    msg.should.equal('[{"topic":"foo","data":"correct"}]');
                    ws.close();
                }
            });
            ws.on('close', function() {
                try {
                    received.should.equal(1);
                    done();
                } catch(err) {
                    done(err);
                }
            });
        });
        it('allows connections that do authenticate - header-provided-token with read permission',function(done) {
            var ws = new WebSocket(url,{
                headers: { "custom-header": "knock-knock-read" }
            });
            var received = 0;
            ws.on('open', function() {
                ws.send('{"subscribe":"foo"}');
                connections.should.have.length(1);
                connections[0].send('foo', 'correct');
            });
            ws.on('message', function(msg) {
                received++;
                if (received == 1) {
                    msg.should.equal('[{"topic":"foo","data":"correct"}]');
                    ws.close();
                }
            });
            ws.on('close', function() {
                try {
                    received.should.equal(1);
                    done();
                } catch(err) {
                    done(err);
                }
            });
        });
        it('rejects connections without status.read permission - header-provided-token',function(done) {
            var ws = new WebSocket(url,{
                headers: { "custom-header": "knock-knock-nodes-read" }
            });
            ws.on('open', function() {
                done(new Error("connection should not have been accepted"));
            });
            ws.on('error', function() {
                try {
                    connections.should.have.length(0);
                    done();
                } catch(err) {
                    done(err);
                }
            });
        });
        it('allows connections that do authenticate - user-provided-token',function(done) {
            var ws = new WebSocket(url);
            var received = 0;
            ws.on('open', function() {
                ws.send('{"auth":"abcde"}');
            });
            ws.on('message', function(msg) {
                received++;
                if (received == 1) {
                    msg.should.equal('{"auth":"ok"}');
                    ws.send('{"subscribe":"foo"}');
                    connections[0].send('foo', 'correct');
                } else {
                    msg.should.equal('[{"topic":"foo","data":"correct"}]');
                    ws.close();
                }
            });

            ws.on('close', function() {
                try {
                    received.should.equal(2);
                    done();
                } catch(err) {
                    done(err);
                }
            });
        });
        it('rejects connections for non-existant token',function(done) {
            var ws = new WebSocket(url);
            var received = 0;
            ws.on('open', function() {
                ws.send('{"auth":"2345"}');
            });
            ws.on('close', function() {
                done();
            });
        });
        it('rejects connections for invalid token',function(done) {
            var ws = new WebSocket(url);
            var received = 0;
            ws.on('open', function() {
                ws.send('{"auth":"5678"}');
            });
            ws.on('close', function() {
                done();
            });
        });
        it('rejects connections for non-string token',function(done) {
            var ws = new WebSocket(url);
            ws.on('open', function() {
                ws.send('{"auth":1}');
            });
            ws.on('message', function(msg) {
                msg.should.equal('{"auth":"fail"}');
            });
            ws.on('close', function() {
                try {
                    getUserToken.calledWith(1).should.be.false();
                    done();
                } catch(err) {
                    done(err);
                }
            });
        });
        it('rejects connections when user-provided-token handler throws',function(done) {
            var ws = new WebSocket(url);
            var received = 0;
            ws.on('open', function() {
                ws.send('{"auth":"throw"}');
            });
            ws.on('message', function(msg) {
                received++;
                msg.should.equal('{"auth":"fail"}');
            });
            ws.on('close', function() {
                try {
                    received.should.equal(1);
                    done();
                } catch(err) {
                    done(err);
                }
            });
        });
        it('rejects connections for invalid token - header-provided-token',function(done) {
            var ws = new WebSocket(url,{
                headers: { "custom-header": "bad token" }
            });
            var received = 0;
            ws.on('open', function() {
                ws.send('{"subscribe":"foo"}');
            });
            ws.on('error', function() {
                done();
            })
        });

        it("expires websocket sessions", function(done) {
            var ws = new WebSocket(url);
            var received = 0;
            ws.on('open', function() {
                ws.send('{"auth":"1234"}');
            });
            ws.on('message', function(msg) {
                received++;
                if (received == 3) {
                    msg.should.equal('{"auth":"fail"}');
                } else if (received == 1) {
                    msg.should.equal('{"auth":"ok"}');
                    ws.send('{"subscribe":"foo"}');
                    connections[0].send('foo', 'correct');
                } else {
                    msg.should.equal('[{"topic":"foo","data":"correct"}]');
                    setTimeout(function() {
                        onSessionExpiryCallback({accessToken:"1234"})
                    },50);
                }
            });

            ws.on('close', function() {
                try {
                    received.should.equal(3);
                    done();
                } catch(err) {
                    done(err);
                }
            });
        })
    });

    describe('authentication required, anonymous enabled',function() {
        var server;
        var url;
        var port;
        var getDefaultUser;
        before(function(done) {
            getDefaultUser = sinon.stub(Users,"default").callsFake(function() { return Promise.resolve({permissions:"read"});});
            server = stoppable(http.createServer(function(req,res){app(req,res)}));
            comms.init(server, {adminAuth:{}}, {comms: mockComms});
            server.listen(listenPort, address);
            server.on('listening', function() {
                port = server.address().port;
                url = 'http://' + address + ':' + port + '/comms';
                comms.start();
                done();
            });
        });
        after(function(done) {
            getDefaultUser.restore();
            comms.stop();
            server.stop(done);
        });

        it('allows anonymous connections that do not authenticate',function(done) {
            var ws = new WebSocket(url);
            var count = 0;
            var interval;
            ws.on('open', function() {
                ws.send('{"subscribe":"foo"}');
                setTimeout(function() {
                    connections[0].send('foo', 'correct');
                },200);
            });
            ws.on('message', function(msg) {
                msg.should.equal('[{"topic":"foo","data":"correct"}]');
                count++;
                ws.close();
            });
            ws.on('close', function() {
                try {
                    count.should.equal(1);
                    done();
                } catch(err) {
                    done(err);
                }
            });
        });

        it('handles runtime rejecting an anonymous subscribe request',function(done) {
            withRejectingRuntime('subscribe', function(unhandled, restore) {
                var finish = function(err) { restore(); done(err); };
                var ws = new WebSocket(url);
                ws.on('open', function() {
                    ws.send('{"subscribe":"a{2,1}"}');
                    setTimeout(function() {
                        connections[0].send('foo', 'still-alive');
                    },200);
                });
                ws.on('message', function(msg) {
                    try {
                        msg.should.equal('[{"topic":"foo","data":"still-alive"}]');
                        unhandled.should.have.length(0);
                        ws.close();
                        finish();
                    } catch(err) {
                        finish(err);
                    }
                });
            });
        });
    });

    describe("origin check", function() {
        var server;
        var url;
        var port;
        var settings = {};
        before(function(done) {
            sinon.stub(Users,"default").callsFake(function() { return Promise.resolve(null);});
            server = stoppable(http.createServer(function(req,res){app(req,res)}));
            comms.init(server, settings, {comms: mockComms});
            server.listen(listenPort, address);
            server.on('listening', function() {
                port = server.address().port;
                url = 'http://' + address + ':' + port + '/comms';
                comms.start();
                done();
            });
        });

        after(function(done) {
            Users.default.restore();
            comms.stop();
            server.stop(done);
        });

        afterEach(function() {
            delete settings.httpAdminCors;
        });

        // Resolves true if the upgrade is accepted, false if it is rejected
        function tryConnect(opts) {
            return new Promise(function(resolve) {
                var ws = new WebSocket(url, opts);
                ws.on('open', function() {
                    ws.close();
                    resolve(true);
                });
                ws.on('error', function() {
                    resolve(false);
                });
            });
        }

        it('accepts connections with no Origin header', async function() {
            (await tryConnect()).should.be.true();
        });

        it('accepts same-origin connections', async function() {
            (await tryConnect({origin: 'http://' + address + ':' + port})).should.be.true();
        });

        it('rejects cross-origin connections', async function() {
            (await tryConnect({origin: 'http://evil.example'})).should.be.false();
        });

        it('rejects same host on a different port', async function() {
            (await tryConnect({origin: 'http://' + address + ':' + (port + 1)})).should.be.false();
        });

        it('rejects opaque "null" origin', async function() {
            (await tryConnect({origin: 'null'})).should.be.false();
        });

        describe('X-Forwarded-Host', function() {
            it('accepts origin matching X-Forwarded-Host', async function() {
                (await tryConnect({
                    origin: 'https://public.example:8443',
                    headers: {'x-forwarded-host': 'public.example:8443'}
                })).should.be.true();
            });
            it('accepts origin matching any entry in a list', async function() {
                (await tryConnect({
                    origin: 'https://public.example',
                    headers: {'x-forwarded-host': 'internal.example, public.example'}
                })).should.be.true();
            });
            it('rejects origin not matching X-Forwarded-Host', async function() {
                (await tryConnect({
                    origin: 'https://evil.example',
                    headers: {'x-forwarded-host': 'public.example'}
                })).should.be.false();
            });
        });

        describe('Forwarded', function() {
            it('accepts origin matching unquoted host=', async function() {
                (await tryConnect({
                    origin: 'https://public.example:8443',
                    headers: {forwarded: 'for=192.0.2.60;proto=https;host=public.example:8443'}
                })).should.be.true();
            });
            it('accepts origin matching quoted host= in a later element', async function() {
                (await tryConnect({
                    origin: 'https://public.example:8443',
                    headers: {forwarded: 'for=10.0.0.1, for=192.0.2.60;host="public.example:8443"'}
                })).should.be.true();
            });
            it('matches the host key case-insensitively', async function() {
                (await tryConnect({
                    origin: 'https://public.example',
                    headers: {forwarded: 'Host=public.example;proto=https'}
                })).should.be.true();
            });
            it('rejects origin not matching host=', async function() {
                (await tryConnect({
                    origin: 'https://evil.example',
                    headers: {forwarded: 'for=192.0.2.60;host=public.example'}
                })).should.be.false();
            });
        });

        describe('httpAdminCors', function() {
            it('accepts any origin when httpAdminCors has no origin set', async function() {
                settings.httpAdminCors = {};
                (await tryConnect({origin: 'http://other.example'})).should.be.true();
            });
            it('accepts any origin when origin is "*"', async function() {
                settings.httpAdminCors = {origin: '*'};
                (await tryConnect({origin: 'http://other.example'})).should.be.true();
            });
            it('accepts any origin when origin is true', async function() {
                settings.httpAdminCors = {origin: true};
                (await tryConnect({origin: 'http://other.example'})).should.be.true();
            });
            it('rejects all cross origins when origin is false', async function() {
                settings.httpAdminCors = {origin: false};
                (await tryConnect({origin: 'http://other.example'})).should.be.false();
            });
            it('accepts matching string origin', async function() {
                settings.httpAdminCors = {origin: 'http://other.example'};
                (await tryConnect({origin: 'http://other.example'})).should.be.true();
                (await tryConnect({origin: 'http://evil.example'})).should.be.false();
            });
            it('accepts origin matching an entry in an array', async function() {
                settings.httpAdminCors = {origin: ['http://a.example', /\.other\.example$/]};
                (await tryConnect({origin: 'http://a.example'})).should.be.true();
                (await tryConnect({origin: 'http://sub.other.example'})).should.be.true();
                (await tryConnect({origin: 'http://evil.example'})).should.be.false();
            });
            it('accepts origin matching a RegExp', async function() {
                settings.httpAdminCors = {origin: /^http:\/\/[a-z]+\.other\.example$/};
                (await tryConnect({origin: 'http://sub.other.example'})).should.be.true();
                (await tryConnect({origin: 'http://evil.example'})).should.be.false();
            });
            it('uses the result of an origin function', async function() {
                settings.httpAdminCors = {origin: function(origin, callback) {
                    callback(null, origin === 'http://other.example');
                }};
                (await tryConnect({origin: 'http://other.example'})).should.be.true();
                (await tryConnect({origin: 'http://evil.example'})).should.be.false();
            });
            it('rejects if the origin function returns an error', async function() {
                settings.httpAdminCors = {origin: function(origin, callback) {
                    callback(new Error('boom'));
                }};
                (await tryConnect({origin: 'http://other.example'})).should.be.false();
            });
            it('accepts "null" origin only when explicitly permitted', async function() {
                settings.httpAdminCors = {origin: 'null'};
                (await tryConnect({origin: 'null'})).should.be.true();
            });
        });
    });

});
