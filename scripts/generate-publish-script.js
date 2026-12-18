#!/usr/bin/env node

const path = require("path");
const fs = require("fs-extra");
const should = require("should");

const LATEST = "5";

function generateScript() {
    return new Promise((resolve, reject) => {
        const packages = [
            "@node-red/util",
            "@node-red/runtime",
            "@node-red/registry",
            "@node-red/nodes",
            "@node-red/editor-client",
            "@node-red/editor-api",
            "node-red"
        ];
        const rootPackage = require(path.join(__dirname,"..","package.json"));
        const version = rootPackage.version;

        const versionParts = version.split(".");
        let updateNextToLatest = false;
        let tagArg = "";
        if (versionParts[0] !== LATEST) {
            tagArg = `--tag v${versionParts[0]}-maintenance`
        } else if (/-/.test(version))  {
            tagArg = "--tag next"
        } else {
            updateNextToLatest = true;
        }

        const lines = [
            "#!/usr/bin/env bash\n",
            "set -e\n",
            "\n",
            "read -r -p \"npm OTP: \" NPM_OTP\n",
            "if [ -z \"$NPM_OTP\" ]; then\n",
            "    echo \"No OTP provided\"\n",
            "    exit 1\n",
            "fi\n",
            "\n"
        ];

        packages.forEach(name => {
            if (name === "node-red") {
                // Wait for @node-red/editor-client to be available on npm before
                // publishing node-red, as there can be a delay after publishing
                lines.push(`echo "Waiting for @node-red/editor-client@${version} to be available on npm..."\n`);
                lines.push(`until [ "$(npm view @node-red/editor-client@${version} version 2>/dev/null)" = "${version}" ]; do\n`);
                lines.push(`    echo "  not yet available - retrying in 10s"\n`);
                lines.push(`    sleep 10\n`);
                lines.push(`done\n`);
                lines.push(`read -r -p "npm OTP (for node-red publish and dist-tags): " NPM_OTP\n`);
                lines.push(`if [ -z "$NPM_OTP" ]; then\n`);
                lines.push(`    echo "No OTP provided"\n`);
                lines.push(`    exit 1\n`);
                lines.push(`fi\n`);
            }
            const tarName = name.replace(/@/,"").replace(/\//,"-")
            lines.push(`npm publish ${tarName}-${version}.tgz ${tagArg ? tagArg + " " : ""}--otp="$NPM_OTP"\n`);
        })
        if (updateNextToLatest) {
            packages.forEach(name => {
                lines.push(`npm dist-tag add ${name}@${version} next --otp="$NPM_OTP"\n`);
            })
        }
        resolve(lines.join(""))
    });
}

if (require.main === module) {
    generateScript().then(output => {
        console.log(output);
    });
} else {
    module.exports = generateScript;
}
