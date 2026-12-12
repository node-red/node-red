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

const should = require("should");
const NR_TEST_UTILS = require("nr-test-utils");
const util = NR_TEST_UTILS.require("@node-red/runtime/lib/storage/localfilesystem/util");
const { mkdtemp, readFile, writeFile: writeFileAsync, symlink, lstat, chmod } = require('fs/promises');
const { join } = require('path');
const { tmpdir } = require('os');

describe('storage/localfilesystem/util', function() {
    describe('writeFile', function () {
        it('manages concurrent calls to modify the same file', async function () {
            const testDirectory = await mkdtemp(join(tmpdir(), 'nr-test-'));
            const testFile = join(testDirectory, 'foo.txt')
            const testBackupFile = testFile + '.$$$'

            let counter = 0
            const promises = [
                util.writeFile(testFile, `update-${counter++}`, testBackupFile ),
                util.writeFile(testFile, `update-${counter++}`, testBackupFile ),
                util.writeFile(testFile, `update-${counter++}`, testBackupFile )
            ]

            await Promise.all(promises)

            const result = await readFile(testFile, { encoding: 'utf-8' })
            result.should.equal('update-2')
        })
        it('does not write through a symlinked temp file', async function () {
            if (process.platform === 'win32') {
                // Creating symlinks on Windows requires extra privileges
                this.skip()
            }
            const testDirectory = await mkdtemp(join(tmpdir(), 'nr-test-'))
            const testFile = join(testDirectory, 'flows.json')
            const targetFile = join(testDirectory, 'target.txt')
            await writeFileAsync(targetFile, 'original')
            await symlink(targetFile, testFile + '.$$$')

            await util.writeFile(testFile, 'new content')

            const target = await readFile(targetFile, { encoding: 'utf-8' })
            target.should.equal('original')
            const result = await readFile(testFile, { encoding: 'utf-8' })
            result.should.equal('new content')
            const stat = await lstat(testFile)
            stat.isSymbolicLink().should.be.false()
        })
        it('creates files readable only by the owner', async function () {
            if (process.platform === 'win32') {
                // POSIX file modes are not supported on Windows
                this.skip()
            }
            const testDirectory = await mkdtemp(join(tmpdir(), 'nr-test-'))
            const testFile = join(testDirectory, '.sessions.json')
            const originalUmask = process.umask(0o022)
            try {
                await util.writeFile(testFile, '{}')
            } finally {
                process.umask(originalUmask)
            }
            const stat = await lstat(testFile)
            should(stat.mode & 0o777).equal(0o600)
        })
        it('restricts the mode of an existing file and its backup', async function () {
            if (process.platform === 'win32') {
                // POSIX file modes are not supported on Windows
                this.skip()
            }
            const testDirectory = await mkdtemp(join(tmpdir(), 'nr-test-'))
            const testFile = join(testDirectory, 'flows_cred.json')
            const testBackupFile = join(testDirectory, '.flows_cred.json.backup')
            await writeFileAsync(testFile, 'original')
            await chmod(testFile, 0o644)

            await util.writeFile(testFile, 'new content', testBackupFile)

            const backup = await readFile(testBackupFile, { encoding: 'utf-8' })
            backup.should.equal('original')
            const fileStat = await lstat(testFile)
            should(fileStat.mode & 0o777).equal(0o600)
            const backupStat = await lstat(testBackupFile)
            should(backupStat.mode & 0o777).equal(0o600)
        })
    })
    describe('parseJSON', function() {
        it('returns parsed JSON', function() {
            var result = util.parseJSON('{"a":123}');
            result.should.eql({a:123});
        })
        it('ignores BOM character', function() {
            var result = util.parseJSON('\uFEFF{"a":123}');
            result.should.eql({a:123});
        })
    })
});
