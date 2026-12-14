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

var NR_TEST_UTILS = require("nr-test-utils");

var Origin = NR_TEST_UTILS.require("@node-red/editor-api/lib/auth/origin");

describe("api/auth/origin", function() {
    function req(headers) {
        return { headers: headers };
    }

    describe("isOriginAllowed", function() {
        it('allows requests without an Origin header', async function() {
            (await Origin.isOriginAllowed(req({host: 'localhost:1880'}), {})).should.be.true();
        });
        it('allows origin matching Host', async function() {
            (await Origin.isOriginAllowed(req({host: 'localhost:1880', origin: 'http://localhost:1880'}), {})).should.be.true();
        });
        it('matches Host case-insensitively', async function() {
            (await Origin.isOriginAllowed(req({host: 'LocalHost:1880', origin: 'http://localhost:1880'}), {})).should.be.true();
        });
        it('rejects origin not matching Host', async function() {
            (await Origin.isOriginAllowed(req({host: 'localhost:1880', origin: 'http://evil.example'}), {})).should.be.false();
        });
        it('rejects origin on a different port', async function() {
            (await Origin.isOriginAllowed(req({host: 'localhost:1880', origin: 'http://localhost:1881'}), {})).should.be.false();
        });
        it('rejects opaque "null" origin', async function() {
            (await Origin.isOriginAllowed(req({host: 'localhost:1880', origin: 'null'}), {})).should.be.false();
        });
        it('handles null settings', async function() {
            (await Origin.isOriginAllowed(req({host: 'localhost:1880', origin: 'http://evil.example'}), null)).should.be.false();
        });

        describe('X-Forwarded-Host', function() {
            it('allows origin matching X-Forwarded-Host', async function() {
                (await Origin.isOriginAllowed(req({host: 'internal:1880', 'x-forwarded-host': 'public.example:8443', origin: 'https://public.example:8443'}), {})).should.be.true();
            });
            it('allows origin matching any entry in a list', async function() {
                (await Origin.isOriginAllowed(req({host: 'internal:1880', 'x-forwarded-host': 'proxy.example, public.example', origin: 'https://public.example'}), {})).should.be.true();
            });
            it('rejects origin not matching X-Forwarded-Host', async function() {
                (await Origin.isOriginAllowed(req({host: 'internal:1880', 'x-forwarded-host': 'public.example', origin: 'https://evil.example'}), {})).should.be.false();
            });
        });

        describe('Forwarded', function() {
            it('allows origin matching unquoted host=', async function() {
                (await Origin.isOriginAllowed(req({host: 'internal:1880', forwarded: 'for=192.0.2.60;proto=https;host=public.example:8443', origin: 'https://public.example:8443'}), {})).should.be.true();
            });
            it('allows origin matching quoted host= in a later element', async function() {
                (await Origin.isOriginAllowed(req({host: 'internal:1880', forwarded: 'for=10.0.0.1, for=192.0.2.60;Host="public.example:8443"', origin: 'https://public.example:8443'}), {})).should.be.true();
            });
            it('rejects origin not matching host=', async function() {
                (await Origin.isOriginAllowed(req({host: 'internal:1880', forwarded: 'host=public.example', origin: 'https://evil.example'}), {})).should.be.false();
            });
            it('ignores elements without a host=', async function() {
                (await Origin.isOriginAllowed(req({host: 'internal:1880', forwarded: 'for=evil.example;proto=https', origin: 'https://evil.example'}), {})).should.be.false();
            });
        });

        describe('httpAdminCors', function() {
            var cross = req({host: 'localhost:1880', origin: 'http://other.example'});
            it('allows any origin when httpAdminCors has no origin set', async function() {
                (await Origin.isOriginAllowed(cross, {httpAdminCors: {}})).should.be.true();
            });
            it('allows any origin when origin is "*"', async function() {
                (await Origin.isOriginAllowed(cross, {httpAdminCors: {origin: '*'}})).should.be.true();
            });
            it('allows any origin when origin is true', async function() {
                (await Origin.isOriginAllowed(cross, {httpAdminCors: {origin: true}})).should.be.true();
            });
            it('rejects cross origins when origin is false', async function() {
                (await Origin.isOriginAllowed(cross, {httpAdminCors: {origin: false}})).should.be.false();
            });
            it('allows matching string origin', async function() {
                (await Origin.isOriginAllowed(cross, {httpAdminCors: {origin: 'http://other.example'}})).should.be.true();
            });
            it('rejects non-matching string origin', async function() {
                (await Origin.isOriginAllowed(cross, {httpAdminCors: {origin: 'http://trusted.example'}})).should.be.false();
            });
            it('allows origin matching an entry in an array', async function() {
                (await Origin.isOriginAllowed(cross, {httpAdminCors: {origin: ['http://trusted.example', /other\.example$/]}})).should.be.true();
            });
            it('allows origin matching a RegExp', async function() {
                (await Origin.isOriginAllowed(cross, {httpAdminCors: {origin: /^http:\/\/other\./}})).should.be.true();
            });
            it('allows opaque "null" origin when permitted', async function() {
                (await Origin.isOriginAllowed(req({host: 'localhost:1880', origin: 'null'}), {httpAdminCors: {origin: 'null'}})).should.be.true();
            });
            it('uses the result of an origin function', async function() {
                var seen;
                var settings = {httpAdminCors: {origin: function(origin, cb) { seen = origin; cb(null, origin === 'http://other.example') }}};
                (await Origin.isOriginAllowed(cross, settings)).should.be.true();
                seen.should.equal('http://other.example');
                (await Origin.isOriginAllowed(req({host: 'localhost:1880', origin: 'http://evil.example'}), settings)).should.be.false();
            });
            it('rejects the promise if the origin function returns an error', async function() {
                var settings = {httpAdminCors: {origin: function(origin, cb) { cb(new Error('fail')) }}};
                await Origin.isOriginAllowed(cross, settings).should.be.rejectedWith('fail');
            });
            it('does not consult httpAdminCors when origin matches Host', async function() {
                var settings = {httpAdminCors: {origin: function(origin, cb) { cb(new Error('should not be called')) }}};
                (await Origin.isOriginAllowed(req({host: 'localhost:1880', origin: 'http://localhost:1880'}), settings)).should.be.true();
            });
        });
    });
});
