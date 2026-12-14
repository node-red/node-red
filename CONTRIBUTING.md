# Contributing to Node-RED

We welcome contributions of any type to the project. From documentation improvements, reporting bugs or providing fixes for known issues.

- [Ground Rules](#ground-rules)
- [Reporting issues](#reporting-issues)
- [Feature requests](#feature-requests)
- [Pull-Requests](#pull-requests)
  - [Contributor License Agreement](#contributor-license-agreement)
  - [Code Branches](#code-branches)
  - [Coding Standards](#coding-standards)
  - [Testing](#testing)
- [Use of AI](#use-of-ai)


## Ground Rules

Before we get started, here are a few things we expect from you (and that you
should expect from others):

* We value discussion and the different perspectives everyone brings. Not everyone will
  agree on every point of discussion, but the key thing is to remain respectful and
  thoughtful. 
* We have a [Code of
  Conduct](https://github.com/node-red/node-red/blob/main/CODE_OF_CONDUCT.md). You
  must adhere to it to participate in this project. Failing to do so may lead to you being removed from the project spaces.
* We value human engagement. Raising multiple pull-requests by AI agent without 
  consideration for the impact that has on the project maintainers is not ideal.

## Reporting issues

Please raise any bug reports on the issue tracker. Be sure to search the list to see if
your issue has already been raised.

**Security issues must not be raised on the public issue tracker.** Refer to the [Security policy](./SECURITY.md) how to report security related issues.

If your issue is more of a question on how to do something with Node-RED, please
consider using the [community forum](https://discourse.nodered.org/).

A good bug report is one that make it easy for us to understand what you were
trying to do and what went wrong.

Provide as much context as possible so we can try to recreate the issue.
If possible, include the relevant part of your flow. To do this, select the
relevant nodes, press Ctrl-E and copy the flow data from the Export dialog.

At a minimum, please include:

 - Version of Node-RED - either release number if you downloaded a zip, or the first few lines of `git log` if you are cloning the repository directly.
 - Version of Node.js - what does `node -v` say?

## Feature requests

For feature requests, please raise them on the [forum](https://discourse.nodered.org).

## Pull-Requests

**If your contribution is minor,** such as a typo fix, or a fix for known issue, open a pull request.

**If your contribution is major,** such as a new feature, start by opening an
  issue first. That way, other people can weigh in on the discussion before you
  do any work.

### Contributor License Agreement

All contributors need to sign the OpenJS Foundation's Contributor License Agreement.
It is an online process and quick to do. If you raise a pull-request without
having signed the CLA, you will be prompted to do so automatically.

We reserve the right to close PRs without merging if the CLA is not signed after a reasonable time and requests to get it signed have been ignored.

### Code Branches

When raising a PR for a fix or a new feature, it is important to target the right branch.

 - `main` - this is the main branch for the latest stable release of Node-RED. All bug fixes for that release should target this branch.
 - `dev` - this is the branch for new feature development targeting the next milestone release.

### Coding Standards

Please ensure you follow the coding standards used through-out the existing
code base. 

### Testing

Ensure PRs include suitable test coverage.

The runtime and core nodes have extensive test coverage. We follow a principle of one `<file>_spec.js` test file per `<file>.js` source file.

Adding a new file to the runtime will require a corresponding test file. There is a unit test that verifies this.

Do not add additional test files that do not correspond to a source file without discussion first.

The Editor does not have an established pattern for tests. Do not be tempted to start creating them without discussion on how to approach it.

## Use of AI

We do not prohibit the use of AI when making contributions to the project, however we have
some guidance.

- **We value Human engagement.** We are just as able to ask an AI agent to fix a bug as you are. We value the human side of collaboratively working to improve the project.
- **Do not overwhelm the project with submissions.** AI makes it cheap and easy to report
issues and raise PRs. They still need to be reviewed by the project maintainers. Raising
lots of PRs in quick succession may feel helpful, but it comes at a cost to the project.
Be considerate of our time.
- **You are the author of what you submit.** If you use an AI tool, treat its output like code you found somewhere else. Make sure you understand it, can explain it, and are confident it's appropriate to contribute. If you can't vouch for it, don't submit it.
- **Check the tool's terms.** Most mainstream assistants don't claim any rights over the output and don't restrict how you use it. You should confirm that for the tool you're using, because terms that restrict use of the output would conflict with contributing it under Apache 2.0.
- **If in doubt, say so.** Mention in the PR that AI tools were used, or raise any concerns, and we can discuss it. That's always better than staying quiet.

Node-RED is an OpenJS Foundation project, and the Linux Foundation has published a [Generative AI policy](https://www.linuxfoundation.org/legal/generative-ai) that takes this position:

>AI-assisted contributions are acceptable, provided the tool's terms don't conflict with the project's license and any third-party material in the output is properly licensed and attributed.

