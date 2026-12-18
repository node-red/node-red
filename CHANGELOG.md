#### 5.0.12: Maintenance Release

 - Validate node-type in credential request (#6223) @knolleary
 - Prevent opening the same flow edit dialog twice (#6216) @Aaqu
 - Remove unnecessary string concatenation in library UI (#6220) @knolleary
 - Reapply body-parser to httpAdmin routes but with origin check (#6218) @knolleary

#### 5.0.11: Maintenance Release

 - Ignore Alt/Option character-entry keystrokes inside editable fields (#6203) @mkranjcic
 - Guard undefined node.z in diff conflict radio changeHandler (#6201) @mkranjcic
 - Keep remapped output ports numeric to prevent duplicate wires (#6151) @Solarboaters
 - Update cheerio to latest (#6213) @knolleary
 - Ensure all runtime written files are owner-access only (#6164) @knolleary
 - Keep the search popover clear of the workspace scrollbar (#6197) @oceanoazul-mkt-e-vendas
 - Fix comms origin check (#6161) @knolleary
 - Fix transparent monaco context menu (#6211) @Steve-Mcl
 - Remove deprecated --unsafe-perm flag from README install commands (#6199) @mkranjcic
 - Count only error markers in function node editor error count (#6136) @CTGControls
 - Add flow context menu to Explorer sidebar (#6041) @Aaqu
 - Update contributing and security docs (#6208) @knolleary
 - Ensure credentials remain encrypted when duplicate api deploys occur (#6206) @knolleary
 - Fix Join node retaining extra properties from previous messages in accumulate mode (#6160) @IsaacMartins12
 - Update tar to latest (#6196) @knolleary
 - Fix unhandled exception paths (#6169) @knolleary
 - Fix projects init (#6168) @knolleary
 - Fix module allow list handling (#6167) @knolleary
 - Fix login rate limits (#6166) @knolleary
 - Sanitize http headers on redirect regardless of case (#6165) @knolleary
 - Fix editor property handling (#6163) @knolleary
 - Sanitize library content in diagnostics endpoint (#6162) @knolleary
 - Do not allow override if telemetry is opted out via cli (#6132) @knolleary
 - Fix missing default label for Function nodes (#6129) @knolleary
 - Avoid ghost sessions in multiplayer mode (#6131) @knolleary
 - Validate object lengths in debug sidebar (#6127) @knolleary
 - Validate package name when installing via url and allowList is enabled (#6126) @knolleary
 - Validate project files are not symlinks outside of the project root (#6124) @knolleary
 - Replace internal map objects with null-prototype objects (#6123) @knolleary
 - Improve project name validation and harden against proto access (#6122) @knolleary
 - Use null objects in core nodes to prevent prototype access (#6121) @knolleary
 - Validate flow ids to prevent prototype pollution (#6120) @knolleary
 - Protect tokens and creds stores from Object pollution (#6119) @knolleary
 - Harden udp port tooltip display (#6125) @knolleary
 - Handle spurious fs events on Mac in Watch node tests (#6118) @knolleary
 
#### 5.0.10: Maintenance Release

 - Update dependencies (#6110) @knolleary
 - Update npm to 11.21.2 (#6084) @bitshape
 - Update body-parser to fix compressed request denial of service (#6083) @bitshape
 - Add comment about path validation in library code (#6091) @knolleary
 - Ensure comms socket is closed when session token is revoked (#6089) @knolleary
 - Handle read-only user in welcome tour (#6088) @knolleary
 - Use history.replaceState to modify location hash (#6085) @knolleary
 - Handle node.gap being a number rather than a String representation (#6087) @knolleary
 - Update project dialog text to reflect sidebar name changes in v5 (#6086) @knolleary
 - Prevent context store callback errors from crashing Node-RED (#6045) @tobsch04
 - Keep a module in the runtime when another module uses it (#6017) @cestercian
 - An invalid and disabled node will not render its flow invalid (#6042) @GogoVega
 - Use the plugin file when reporting a plugin load error line (#6040) @shubhamrai9122-creator
 - Fix the hidden in-use module button on the palette (#5861) @GogoVega
 - Fix error badge state when deleting a node (#6050) @GogoVega
 - Avoid using hasOwnProperty on message objects directly (#6080) @knolleary
 - WS node: Handle a null package in whole-message mode (#6078) @knolleary
 - Add better error handling on nodes/plugins api end points (#6077) @knolleary
 - Validate websocket upgrade url to avoid uncaught exception (#6076) @knolleary
 - Improve authentication handling to catch and log errors cleanly (#6075) @knolleary
 - Validate project ssh key file paths (#6074) @knolleary
 - Ensure project paths remain inside the project directory (#6073) @knolleary
 - Handle invalid comms topics and prevent uncaught exceptions (#6072) @knolleary
 - Add permission check on comms connection for custom token path (#6071) @knolleary
 - Validate SSH key names and remote auth options in projects (#6070) @knolleary
 - Validate tarball package name and version (#6069) @knolleary
 - Fix path validation in synchronous FS context store (#6068) @knolleary
 - Prevent prototype write access (#6067) @knolleary
 - Validate comms packets are valid objects (#6066) @knolleary
 - Validate lang parameter on locales requests (#6065) @knolleary
 - Replace lodash.clonedeep with lodash (#6064) @knolleary
 - Fixed a bug where runtime-event banners could be garbled in some situations (#6034) @Autre31415

#### 5.0.9: Maintenance Release

 - Fix MQTT connect action dropping its url when repeated (#6019) @sankalpsthakur
 - Fix contextMenu for the internal nodes of subflow (#6025) @GogoVega
 - Fix quick-add dialog moving instead of closing when clicking the workspace (#6027) @NUAAwqy
 - Fix invalid SSH key name error code (#6026) @NUAAwqy
 - Fix the subflow's 'changed' state when its content is modified (#6023) @GogoVega
 - fix: include embedded script and style errors in getAnnotations (#6015) @Steve-Mcl
 - Emit nodes:change when a nodes moved state changes (#6006) @knolleary
 - Add badges to the Explorer sidebar (#5951) @GogoVega
 - Allow flows to be drag-ordered in explorer sidebar (#6004) @knolleary
 - Add a fallback lookup for esm only modules (#6003) @knolleary
 - Add the *error* badge to the flow tab (#5950) @GogoVega
 - fix: default editor theme to auto (#5873) @AkhilTrivediX
 - Fix CSV node to remove initial BOM char (#5864) @dceejay
 - Allow empty object first for RBE (#6000) @hardillb
 - Range node: drop non-numeric input instead of coercing it (#5976) @JMBMdes
 - Fix CSV array output for independent sequence elements (#5978) @Anthounn
 - feat: add JavaScript and CSS support to script and style blocks in HT… (#5994) @Steve-Mcl
 - Support node:-prefixed core modules in parseModuleName (#5993) @shubhamrai9122-creator
 - Fix filter node blocking every Date payload (#5990) @sarmah-rup
 - Fix crash on comms auth packet when adminAuth is not set (#5988) @sankalpsthakur
 - Verify resolveMerge is called for valid files pending conflict resolution (#5996) @knolleary

#### 5.0.8: Maintenance Release

 - Docs: document msg.reset behaviour for tcp out/request nodes (#5968)
 - Fix legacy CSV parsing of leading empty columns (#5961)
 - Fix validation of Subflow (#5957) @GogoVega
 - Support .mjs node files in template derivation (#5920) @sankalpsthakur
 - Clear trigger overrideDelay when saved as wait to be reset (#5972) @dlwhdgus0810
 - Avoid converting whole Buffers when encoding debug messages (#5973) @Juice-de-Orange
 - Fix the behavior of `showLabel` (node definition) (#5952) @GogoVega
 - Exclude doc generated from the name by the Comment node (#5948) @GogoVega
 - Add `data-sync` support for sequential script loading (#5945) @GogoVega
 - fix: catch-all-in-group scope depends on node add order (#5944) @sathyanarayanan-v
 - Fix setObjectProperty with invalid array paths (#5943) @R0CKing666
 - Fix group default fill colors (#5942) @bonanitech
 - Count each conflicting node once in the resolve conflicts header (#5958) @Yash121l
 - Do not focus first context menu item when the menu opens (#5960) @Yash121l
 - Fix editor search indexing of `__proto__` node names (#5980) @this-caroline
 - Update dependencies (#5982) @knolleary
 - Fix websocket client leaking a connection on every deploy (#5971) @yuanzhiqing
 - Wait for a library entry to be written before resolving the save (#5975) @dlwhdgus0810

#### 5.0.7: Maintenance Release

 - Fix incorrect rendering of typedInput with a single type (#5934) @GogoVega
 - Update body-parser (#5935) @knolleary 
 - docs: clarify settings.js nodesDir accepts an array of paths (#5925) @Bryandero98
 - Fix file in completion after filename evaluation error (#5931) @R0CKing666
 - fix(editor): make disabled wires visible in dark theme (#5926) @Bryandero98
 - Migrate to patched JSONata (#5933) @knolleary

#### 5.0.6: Maintenance Release

- Revert @node-rs/bcrypt update due to OS/arch compatibility issues

#### 5.0.5: Maintenance Release

 - Update dependencies (#5916) @knolleary
 - Fix uncaught exception in json node for malformed JSON string with schema + action=str (#5905) @karthikchundi-commits
 - Update jsonata 2.2.2 (#5915) @knolleary
 - Remove broken stars chart (#5900) @hardillb
 - Fix tlsConfigDisableLocalFiles (#5904) @hardillb
 - Ensure multiplayer event properties are valid (#5898) @knolleary
 - Fix group default fill and fill opacity values (#5878) @bonanitech

#### 5.0.4: Maintenance Release

 - Revert JSONata update further due to regression in behaviour

#### 5.0.3: Maintenance Release

 - Revert JSONata update due to regression in behaviour

#### 5.0.2: Maintenance Release

 - Sanitize session messages (#5883) @knolleary
 - fix tests for windows env (#5866) @Steve-Mcl
 - chore: Update jsonata to latest (#5859) @Steve-Mcl
 - added description for one letter attributes (#5853) @gorenje
 - Fix: escape characters in mocha script commands (#5858) @Steve-Mcl

#### 5.0.1: Maintenance Release

 - Update dependencies (#5847) @knolleary
 - Handle unknown node type properties in info properties table (#5846) @knolleary
 - Add a button to ignore the import of unknown types (#5836) @GogoVega
 - Add --watch option to npm run dev (#5843) @knolleary
 - Load images in info popup before positioning (#5845) @knolleary
 - Handle repositioning tooltip when aligned to top (#5844) @knolleary
 - [5839] NR5: info popover does not support node.info() (#5841) @n-lark
 - [5828] Scroll bars don't update properly (#5832) @n-lark
 - [BUGFIX] Fix git ref parsing resulting in broken merge conflicts and commit diffs (#5833) @beasteers
 - [5808] NR5: navigaton elements overlap workspace content at edges (#5827) @n-lark
 - Fix issue with monaco after expanding and collapsing the editor (#5830) @Steve-Mcl
 - [7522] Sync theme preference into the embedded Node-RED editor (#5819) @n-lark
 - [5809] NR5: Scrollbars are not updating when jumping between nodes in the same workspace (#5826) @n-lark
 - [5810] NR5: "0 plugins" in palette manager (#5825) @n-lark
 - Reposition active popups in response to window resize events (#5823) @knolleary
 - Make docs popup styling consistent with info sidebar (#5822) @knolleary
 - Don't throw error looking up locales for themes (#5813) @hardillb
 - german translation for help texts of the link nodes (#5801) @m-schaeffler
 - Add Japanese Translations for v5.0.0 (#5815) @kazuhitoyokoi
 - Fix images in welcome tour for 4.1 (#5814) @kazuhitoyokoi
 - Fix expandOnClick behaviour of treeList (#5821) @knolleary
 - Avoid initialising sidebars with tabs that do not exist yet (#5818) @knolleary
 - Move sidebar resize-handle down one level in z-index (#5817) @knolleary
 - Fix RED.sidebar.containsTab api (#5816) @knolleary
 - Remove dead link in contributing guide (#5797) @knolleary
 - Set minimum node version to 22.9 (#5792) @bonanitech
 - Update default branch references (#5793) @knolleary

#### 5.0.0: Milestone Release

This marks the next major release of Node-RED. The following changes represent
those added since the last beta. Check the beta release details below for the complete
list.

Breaking Changes

 - Node-RED now requires Node 22.9 or later.
 - We recommend Node 24.

Editor

New Features

 - Add support for GH style blockquote alerts (#5733) @Steve-Mcl
 - Add alert types toolbar functionality to markdown editor (#5757) @Steve-Mcl
 - Rework search statusBar (#5744) @knolleary
 - Welcome tour v5 (#5784) @knolleary

Fixes

 - Do not alter button text for active/focus if its the primary button (#5787) @knolleary
 - Align unknown node style (#5785) @knolleary
 - Add missing core actions (#5777) @knolleary
 - Ensure hidden tabs are restored on reload (#5762) @knolleary
 - Do not show context menu if in the middle of another action (#5763) @knolleary
 - Standardize the scrollbar colors (#5750) @bonanitech
 - Ensure quick-add aligns nodes and junctions to the grid (#5759) @knolleary
 - Fix svg tooltip text alignment (#5753) @knolleary
 - Do not adjust focus when navigating search results (#5749) @knolleary
 - [5712] Accessibility - Buttons and links missing accessible names (#5713) @n-lark
 - Fix subflow virtual port halo sizing (#5748) @knolleary
 - Group sidebar tab buttons (#5747) @knolleary
 - Tidy up import error popover (#5745) @knolleary
 - Move notifications bar to below tab bar (#5743) @knolleary
 - Align sidebar toggle actions (#5742) @knolleary
 - Shrink popover height if not sufficient vertical space (#5741) @knolleary
 - Standardize popover colors (#5738) @knolleary
 - Enable badge annotations on groups (#5729) @Steve-Mcl
 - Refactor workspace grid to use single pattern definition (#5735) @Steve-Mcl
 - Overlay status above selection halo (#5736) @knolleary
 - Tidy up popover appearance (#5740) @knolleary
 - Improve view navigator interaction (#5709) @knolleary
 - [5704] UX: Deploy menu dropdown icon appears too inactive (#5711) @n-lark
 - Redraw halo if node status changes (#5708) @knolleary
 - [5702] UX: Sidebar tab buttons do not show focus indicator when clicking on them (#5710) @n-lark
 - [5693 + 5699] Aligning Dark Theme with Light Theme's SCSS Structure + `node.status` fill of blue is shown as red in dark theme (#5694) @n-lark
 - [5696] `editorTheme.header.title`: long values clip without ellipsis, and misalign when `header.url` is set (#5697) @n-lark
 - [5695] Dropping a node over certain buttons in the footer toolbar causes those buttons to execute (NR5) (#5700) @n-lark

Runtime

 - Add support for installing ESM module nodes (#4355) @hlovdal

Nodes

 - Fix error handling for `linkcall` in function node (#5755) @Steve-Mcl
 - Sort node lists alphabetically (#5739) @knolleary

#### 5.0.0-beta.6: Beta Release

Highlights

 - We now bundle `npm` as our own dependency to improve how the Palette Manager uses it
 - Lots of UI fixes from previous beta feedback
 - Incremental accessiblity improvements in the editor - adding aria labels to buttons and images
 - Ability to call Link In nodes directly from a Function node

Editor

 - Ensure png icon is centrally aligned on first layout (#5688) @knolleary
 - Clip user profile image to the round button in the header (#5690) @knolleary
 - [5683] No discernible outline on junctions and node ports in dark mode in NR5 + lighten shade color (#5691) @n-lark
 - Do not show section title if all options are hidden (#5689) @knolleary
 - Remove reveal on hover in search results and provide button (#5684) @knolleary
 - Invert selected tab button border color to improve contrast (#5681) @knolleary
 - [5658] ctrl+space shortcut isn't always firing (#5670) @n-lark
 - [5674] UX: pointer-event deadzone in the tab bar (#5675) @n-lark
 - [5534] UX: create mechanism for themes to provide multiple variants (#5659) @n-lark
 - Remove aria label application from popover (#5654) @knolleary
 - Remove default admin cors rules (#5652) @knolleary
 - [5653] Accessibility — Attributes (#5655) @n-lark
 - Remove SASS variables marked as deprecated (#5642) @bonanitech
 - [5647] Accessibility - Names and labels (#5648) @n-lark
 - [5649] Accessibility - Viewports, language attributes, and tabIndex (#5650) @n-lark
 - [5644] UX: Address dark theme feedback from latest beta release (#5646) @n-lark
 - Tighten select halo margin (#5651) @knolleary
 - Fix multiplayer icon appearance (#5640) @knolleary
 - Remove unslightly gap in the debug sidebar (#5639) @knolleary
 - [5634] Junctions and ports on hover disappear with light theme (#5635) @n-lark
 - [5636] V5, B5 : Sporadic Panel Height Calculations (#5638) @n-lark

Runtime

 - Fix build scripts for windows (#5687) @knolleary
 - Set minimum node.js version to 22.9 (#5678) @knolleary
 - Update to latest npm (#5677) @knolleary
 - Update some dev dependencies to clear audit noise (#5673) @knolleary
 - Introduce eslint (#5671) @knolleary
 - Remove Grunt as the task runner (#5669) @knolleary
 - Use req.hostname in https redirect to ensure proxy trust is maintained (#5666) @knolleary
 - Sync master updates to dev (#5664) @knolleary
 - Use a token exchange pattern for OAuth logins (#5657) @knolleary

Nodes

 - Allow TLS SNI Server name to be set in the http-request node (#5667) @hardillb
 - Defining utility functions for re-use in a function node (#5494) @Steve-Mcl
 - Only connect websocket client if need to (#5533) @dceejay


#### 5.0.0-beta.5: Beta Release

 - [5517] UX: Create default dark theme (#5625) @n-lark
 - [5629] UX: Deploy menu: Restart Flows should not be faded (#5632) @n-lark
 - Pull master changes to dev (#5631) @knolleary
 - [5532] UX: Improve accessibility of default theme - colour palette (#5613) @n-lark
 - [5616] Add back in expand/collapse tabs for sidenavs (#5626) @n-lark
 - [5572] UX: Handle long instance title text (#5628) @n-lark
 - [5621] UX: Fix styling of dragging sidebar panels (#5627) @n-lark
 - Rework selected/hightlighted node appearance (#5623) @knolleary
 - Ensure active tab is fully visible (#5624) @knolleary
 - Rework sidebars to be draggable (#5618) @knolleary
 - Make scrollbar hitbox larger (#5576) @knolleary
 - [5617] Deploy Menu Redesign (#5619) @n-lark
 - [5603] UX: Header buttons shown whilst editor loading (#5606) @n-lark
 - [5602] UX: Unexpected tab border showing (#5607) @n-lark
 - [5374] UX: replace touch radial menu with standard context menu (#5614) @n-lark
 - [3431] feature: Store sidebar width between editor sessions (#5605) @n-lark
 - Ensure edit dialog fills the tray (#5600) @knolleary
 - Sync 4.1.8 to dev branch (#5587) @knolleary

#### 5.0.0-beta.4: Beta Release

 - Various UX tweaks and tidy ups
 - Renable click to close for edit dialog (#5567) @knolleary
 - Improve the `user-select` CSS code usage (#5565) @bonanitech
 - Tidy up modal shade appearance (#5566) @knolleary
 - Scale highlight based on workspace zoom (#5563) @knolleary
 - Ensure disabled tab has fully dashed border (#5564) @knolleary
 - Add error handling for markdown parser (#5560) @knolleary
 - Update reveal node styling (#5562) @knolleary
 - Minor change to treeList select/expand behaviour (#5556) @knolleary
 - Handle shift-scroll more robustly (#5559) @knolleary
 - Remove obsolete vendor-prefixed CSS properties (#5554) @bonanitech
 - Include sidebar width in position calculation for reveal function (#5555) @knolleary
 - [5377] UX: Ensure menus handle vertical overflow (#5448) @n-lark
 - Account for sidebar width when calculating zoom-to-fit scale (#5551) @knolleary
 - Fix fade effect for tab labels that overflow (#5552) @bonanitech
 - Better touch handling for submenus (#5550) @knolleary
 - Improve workspace footer handling of smaller screen widths (#5549) @knolleary
 - [5540] UX: handle node-red-dashboard css poisoning (#5548) @n-lark
 - [5522] UX: vertical scrollbar should not overlap subflow toolbar (#5537) @n-lark
 - [5523] UX: Cursor events in workspace get interrupted when over status/scroll bars (#5539) @n-lark
 - [5521] UX: Selecting non-flow object in Explorer causes Info to go blank (#5538) @n-lark
 - [5525] UX: Misaligned first tab (#5536) @n-lark
 - Sync 4.1.7 to dev branch (#5531) @knolleary

#### 5.0.0-beta.3: Beta Release

 - UX updates for beta 3 (#5498) @knolleary
 - Update Monaco to latest (0.55.1) (#5508) @Steve-Mcl
 - Move location of new creds files to be next to flows (if they don't exist already in userdir) (#4951) @dceejay

#### 5.0.0-beta.2: Beta Release

Editor

 - UX updates for next beta (#5444) @knolleary

Nodes

 - Add pause button to debug sidebar (#5390) @dceejay
 - Add burst mode to delay node (#5391) @dceejay
 - Add TLS certs/keys from Env Vars (#5376) @hardillb

#### 5.0.0-beta.1: Beta Release

Editor

 - Allow sidebar to be split into two panels (#5378) @knolleary

#### 5.0.0-beta.0: Beta Release

Editor

 - Update Sidebar UX (#5318) @knolleary
 - Workspace pan/zoom updates (#5312) @knolleary
 - Fix panning workspace on touchscreens (#5371) @knolleary
 - Update tour for 5-beta (#5370) @knolleary

Runtime

 - Prep dev branch for beta releases (#5367) @knolleary

Nodes

 - Add ability to use pfx or p12 file for TLS connection settings option (#4907) @dceejay

#### 4.1.11: Maintenance Release

 - Add styles to prevent controls wrapping in find bar (#5779) @Steve-Mcl
 - Update mermaid in dev dependencies (#5775) @knolleary
 - Update dependencies (#5772) @knolleary
 - Allow theme plugin to override node categories (#5770) @knolleary
 - Add description tooltips to palette categories (#5769) @knolleary
 - Fix box-shadow property value (#5764) @bonanitech
 - Typo fixes (#5767) @bonanitech
 - Sanitize all args passed to projects/git api (#5768) @knolleary
 - Ensure subsequent calls to the node editor can open (#5734) @Steve-Mcl
 - Remove debug console.log from externalModules (#5737) @Autre31415

#### 4.1.10: Maintenance Release

 - Ensure project files are inside project root path (#5724) @knolleary
 - Fix module name validation for uninstall and tgz install (#5722) @knolleary

#### 4.1.9: Maintenance Release

 - Update "use-tls" translations to indicate that a custom cert is used (#5685) @tobias47n9e
 - Indicate that "use-tls" label is using a custom config (#5665) @tobias47n9e
 - Bump dependencies for 4.1.9 release (#5663) @knolleary
 - Bundle npm to enable cross-platform module management (#5662) @knolleary
 - Replace uuid library with native function crypto.randomUUID (#5660) @hlovdal
 - Ensure tcp-request doesn't reuse uncloned msg objects (#5612) @hardillb
 - Ensure custom subflow colors override theme overrides (#5599) @knolleary
 - Handle invalid theme regex (#5598) @knolleary
 - Allow a nodes defaults to be overridden by settings.js file (#5591) @dceejay
 - Fix reinitializing server with custom node (#5596) @tobias47n9e
 - Update config sidebar id handling (#5597) @knolleary
 
#### 4.1.8: Maintenance Release

 - Add badges to func node tabs with code in (#5585) @knolleary
 - Fix typo in French link node description (#5530) @LPe7
 - Encode branch name in delete request (#5584) @knolleary
 - Introduce `show-first-tab` and `show-last-tab` actions (#5583) @GogoVega
 - Fix "connected to ..." log string in tcp in/out nodes using TLS (#5484) @marcows
 - TreeList: Fix arrow navigation through filtered TreeList (#5431) @piotrbogun
 - Update tar dependency (#5582) @knolleary
 - Allow Node-RED section of help sidebar to be hidden (#5581) @knolleary
 - Allow theme plugin to override settings and add menu options (#5580) @knolleary

#### 4.1.7: Maintenance Release

 - Do not block touch events on ports (#5527) @knolleary
 - Allow palette.categories to be set via theme plugin (#5526) @knolleary
 - Bump i18next version (#5519) @knolleary
 - Suppress i18n notice in frontend (#5528) @knolleary
 - Set showSupportNotice option on i18n (#5520) @knolleary
 - Do not cache subflow colors as each subflow can have its own (#5518) @knolleary
 - Update tar/multer deps (#5515) @knolleary
 - Remove IE7 CSS hacks (#5511) @bonanitech
 
#### 4.1.6: Maintenance Release

 - Allow palette.theme to be set via theme plugin and include icons (#5500) @knolleary
 - Ensure config sidebar tooltip handles html content (#5501) @knolleary
 - Allow node-red integrator access to available updates (#5499) @Steve-Mcl
 - Add frontend pre and post debug message hooks (#5495) @Steve-Mcl
 - Fix: allow middle-click panning over links and ports (#5496) @lklivingstone
 - Support ctrl key to select configuration nodes (#5486) @kazuhitoyokoi
 - Add § as shortcut meta-key (#5482) @gorenje
 - Update dependencies (#5502) @knolleary

#### 4.1.5: Maintenance Release

 - chore: bump tar to 7.5.7 (#5472) @bryopsida
 - Update node-red-admin dependency @knolleary

#### 4.1.4: Maintenance Release

 - Update tar dependency @knolleary
 - Revert overflow fix in editableList (#5467) @knolleary
 - registry: fix importModule base dir for exports subpaths (#5465) @yuan-cloud
 - fix: prevent race condition in localfilesystem context store during shutdown (#5462) @Dennis-SEG
 - fix: prevent double resolve in node close callback (#5461) @Dennis-SEG
 - fix: prevent incorrect array modification in delay node (#5457) @Dennis-SEG
 - fix: prevent uncaught exceptions in core node event handlers (#5438) @Dennis-SEG

#### 4.1.3: Maintenance Release

Editor

 - 5343/Editor/Bug: Node help tab resets focus when arrow keys are used to switch between nodes (#5406) @piotrbogun
 - Ensure quick-add filter is applied properly when retriggering add (#5427) @knolleary
 - TreeList: Fix widget treeList keyboard navigation scroll behavior (#5421) @piotrbogun
 - Editor: Flow & subflow names are changed to all lowercase in search dialog #5348 (#5401) @n-lark
 - Allow actions show-next-tab and previous to loop (#5355) @GogoVega
 - 5404/Editor/Bug: Junction error in Quick Add dialog (#5407) @piotrbogun
 - Add tooltip to delete button in node property UI (#5410) @kazuhitoyokoi
 - Fix invalid node size in quick add dialog (#5403) @kazuhitoyokoi
 - Expand folder to avoid error in library (#5399) @kazuhitoyokoi
 - Stricter validator for flow file name in project feature (#5398) @kazuhitoyokoi
 - Fix size and scrolling in Git config UI (#5396) @kazuhitoyokoi
 - Reveal node in search results via mouseover (#5368) @gorenje

Runtime

 - Add package-lock.json for reproducible dependency chains (#5426) @dimitrieh
 - Readme markdown refactor for legibility in IDE's (#5423) @dimitrieh
 - Update body-parser (#5418) @knolleary

Nodes

 - fix(http-request): prevent uncaught exceptions in async hooks (#5392) @Dennis-SEG
 - Fix flushing when in variable delay mode (#5382) @dceejay
 - File node TypedInput width fix (#5425) @knolleary
 - Use TextDecoder() to decode UTF-8 characters (#5416) @kazuhitoyokoi
 - Support source information in complete node (#5414) @kazuhitoyokoi
 - Fix status node to retrieve status from all nodes (#5412) @kazuhitoyokoi
 - Decrement count of http requests after error (#5409) @kazuhitoyokoi
 - Fix debug tab to copy displayed value (#5400) @kazuhitoyokoi

#### 4.1.2: Maintenance Release

Editor

 - Fix invalid `dirty` state during redo after deployment (#5352) @GogoVega
 - Fix up port event cancelling on node-select (#5338) @knolleary
 - Add selection-to-subflow context menu item (#5337) @knolleary
 - Show subflow input label on virtual port (#5325) @knolleary
 - Clear suggestions on node/port mouse down (#5323) @knolleary
 - Fix lock icon for read-only user (#5336) @knolleary
 - Fix `RED.comms.subscribe` callback on error (#5313) @GogoVega

Runtime

 - ci: add files generated by npm test to .gitignore (#5230) @bryopsida
 - Handle plugin name in `plugins.getConfig` (#5276) @GogoVega
 - Update express version to 4.22.1 (#5365) @hardillb
 - Improved readme (#5340) @dimitrieh
 - Fix race condition in projects initialization by returning gitTools.init() promise (#5315) @stoprocent

#### 4.1.1: Maintenance Release

Editor

 - Filter suggestions to ensure only enabled set are shown (#5307) @GogoVega
 - Show all catalog items if small enough and no search time provided (#5309) @knolleary
 - Force a redraw after clearing suggested flow on mouse down (#5306) @knolleary
 - i18n(NodeRed) update ES translation files to latest code base (#5299) @joebordes
 - Filter suggestions to ensure only known types are shown (#5301) @knolleary
 - Use the action label if provided (#5302) @GogoVega
 - Handle subflow virtual port nodes when generating quick-add context (#5296) @knolleary
 - Prevents label from taking up all the space for env autocomplete (#5293) @GogoVega
 - Fix env autocomplete result if searchKey starts with `${` (#5292) @GogoVega
 - Fix UI lock-up when typed arrays are expanded in debug window (#5290) @Steve-Mcl
 - Notify installed plugins from the Palette Manager (#5277) @GogoVega
 - Fix uncaught Monaco error (#5266) @Steve-Mcl
 - Add 'url' module to default server-side types in Monaco editor (#5265) @Steve-Mcl
 - Catch errors from RED.comms.subscribe callback (#5263) @hardillb
 - Fix node documentation icon for long catalog loading (#5237) @GogoVega
 - Add tooltip for event log view (#5239) @kazuhitoyokoi
 - Fix undo node output changes inside a Subflow (#5278) @GogoVega

Runtime

 - Ensure flow property is set on sf instance nodes so NR_SUBFLOW_PATH c… (#5297) @knolleary
 - Ignore disabled nodes when checking for dependency modules (#5295) @knolleary
 - Update node-red-admin version (#5294) @knolleary
 - Fix config node resolution in packaged subflow within subflow (#5281) @olivierpelet
 - Remove empty if block (#5273) @bonanitech
 - docs: add security escalation policy (#5269) @UlisesGascon
 - Simplify error logging when issue in settings file (#5310) @knolleary

Nodes

 - Inject: Fix jsonata error reporting in Inject node (#5298) @knolleary
 - Range: Fix rounding errors for range node when using float inputs and intege… (#5257) @dceejay
 - HTTP Request: Show requesting status correctly in http request node when multiple processes are working (#5241) @kazuhitoyokoi
 - Split: Speed up split node (#5252) @hardillb
 - HTTP: Do not assume rawBody middleware is last in stack when moving it (#5300) @knolleary

#### 4.1.0: Milestone Release

 - Fix: multipart form data upload issue (#5228) @debadutta98
 - Update help document of filter node (#5210) @kazuhitoyokoi
 - Fix inject node validation to support binary and hexadecimal numbers (#5212) @ZJvandeWeg
 - Do not select a nearest node if move is active (#5199) @GogoVega

#### 4.1.0-beta.2: Beta Release

Editor

 - feat: tray's primary button function will no longer run when clicking anywhere in #red-ui-editor-shade (#5122) @AllanOricil
 - Truncate topic of debug message and add tooltip (#5168) @GogoVega
 - Add event-log widget to status bar (#5181) @knolleary
 - Add `splice` property to nodes:add event context (#5195) @knolleary
 - Add support for plugin sources of autoComplete fields (#5194) @knolleary
 - setSuggestedFlow api improvements (#5180) @knolleary
 - Do not update suggestion whilst typeSearch hiding (#5193) @knolleary
 - Update jquery (#5192) @knolleary
 - Hide event log status widget by default (#5191) @knolleary
 - Swap manage/install-all buttons in dependency notification (#5189) @knolleary
 - Follow-up tweaks to HTTP In skip body parser (#5188) @knolleary
 - Fixes infotip handling of cursor keys and updates english tip (#5187) @knolleary
 - Add Japanese translations for 4.1.0-beta.1 (#5173) @kazuhitoyokoi
 - Do not use css display when counting filtered palette nodes (#5178) @knolleary
 - Fix `pending_version` not set after module update (#5169) @GogoVega

Runtime

 - Prevent library leaking full local paths (#5186) @hardillb

Nodes

 - HTTP In: feat: Add an option to the HTTP In to include the raw body. (#5037) @debadutta98
 - HTTP Request: Allow limited Strings for msg.rejectUnauthorized (#5172) @hardillb


#### 4.1.0-beta.1: Beta Release

Editor

 - Add update notification (#5117) @knolleary
 - Add a node annotation if the info property is set (#4955) @knolleary
 - Add node suggestion api to editor and apply to typeSearch (#5135) @knolleary
 - Node filter support for typedInput's builtin node (#5154) @GogoVega
 - Import `got` module only once when sending metrics (#5152) @GogoVega
 - Trigger button action of the selected nodes with new Hotkey (#4924) @GogoVega
 - Handle deleting of subflow context entries (#5071) @knolleary
 - Add the `changed` badge to the config node (#5062) @GogoVega
 - Default Palette Search: Sort by Downloads (#5108) @joepavitt
 - Show deprecated message if module flagged (#5134) @knolleary
 - Add link icon to node docs and warn for major update (#5143) @GogoVega
 - Support for a module with nodes and plugins in the palette (#4945) @GogoVega
 - Include module list in global-config node when importing/exporting flows (#4599) @knolleary
 - Add `Install all` button to the module list feature (#5123) @GogoVega
 - Fix node tab filtering (#5119) @knolleary
 - Cleanup global Palette Manager variables (#4958) @GogoVega
 - Add a new `update available` widget to statusBar (#4948) @knolleary
 - Add a queue while installing or removing a module from the Palette Manager (#4937) @GogoVega
 - Ignore state of disabled nodes/flows during deployment (#5054) @GogoVega
 - Exclude internal properties from node definition (#5144) @GogoVega
 - Refresh config node sidebar when changing lock state of a flow (#5072) @knolleary
 - Add a border to better distinguish typedInput type/option dropdowns (#5078) @knolleary
 - Fix undo of subflow color change not applying to instances (#5012) @GogoVega
 - Properly handle scale factor in getLinksAtPoint for firefox (#5087) @knolleary
 - Update markdown drop-target appearance (#5059) @knolleary
 - Support for disabled flows in Sidebar Config (#5061) @GogoVega
 - Support text drag & drop into markdown editor (#5056) @gorenje
 - Truncate long messages from the Debug Sidebar (#4944) @GogoVega
 - Handle link nodes with show/hide label action (#5106) @knolleary
 - Update the Node-RED logo to use the hex variant (#5103) @joepavitt
 - Add the vertical marker to the palette hand (#4954) @GogoVega
 - Monaco Latest (0.52.0) (#4930) @Steve-Mcl
 - Updates monaco to 0.52.0 for action widget sizing fix (#5110) @Steve-Mcl
 - Bump Multer to 2.0.1 (#5151) @hardillb
 - Upgrade multer to 2.0.0 (#5148) @hardillb
 - Update dompurify (#5120) @knolleary
 - Colourise the Node-RED logs (#5109) @hardillb
 - Only apply colours for non-default log lines (#5129) @knolleary
 - feat: import default export if plugin is a transpiled es module (#5137) @dschmidt
 - Add an additional git_auth_failed condition (#5145) @sonnyp
 - Fix Sass deprecation warnings (#4922) @bonanitech
 - chore(editor)!: remove Internet Explorer polyfill (#5070) @Rotzbua
 - Remove Internet Explorer CSS hacks (#5142) @bonanitech

Runtime

 - fix: set label in themeSettings.deployButton despite type attribute (#5053) @matiseni51
 - fix(html): correct buggy html (#4768) @Rotzbua
 - Update dev (#4836) @knolleary
 - Update dependencies (#5107) @knolleary
 - Bump i18next to 24.x and auto-migrate message catalog format (#5088) @knolleary
 - chore(editor): update `DOMPurify` flag (#5073) @Rotzbua
 - Add .editorconfig to .gitignore (#5060) @gorenje

Nodes

 - Complete/Status: Fix complete node to not feedback immediately connected nodes (#5114) @dceejay
 - Function: Add URL/URLSearchParams to Function sandbox (#5159) @knolleary
 - Function: Add support for node: prefixed modules in function node (#5067) @knolleary
 - Function: Add globalFunctionTimeout (#4985) @vasuvanka
 - Exec: Make encoding handling consistent between stdout and err (#5158) @knolleary
 - Split: Let split node send original msg to complete node (#5113) @dceejay
 - Split: Rename Split The field (#5130) @dceejay
 - MQTT: Ensure generated mqtt clientId uses only valid chars (#5156) @knolleary
 - HTTP Request: Fix the capitisation for ALPN settings in http-request (#5105) @hardillb
 - HTTP Request: (docs) Recommend HTTPS over HTTP (#5141) @ZJvandeWeg
 - HTTP Request: Include URL query params in HTTP Digest (#5166) @hardillb
 - Catch: Add code to error object sent by Catch node (#5081) @knolleary
 - Debug: Improve debug display of error objects (#5079) @knolleary

#### 4.0.9: Maintenance Release

 Editor
 
 - Add details for the dynamic subscription to match the English docs (#5050) @aikitori
 - Fix tooltip snapping based on `typedInput` type (#5051) @GogoVega
 - Prevent symbol usage warning in monaco (#5049) @Steve-Mcl
 - Show subflow flow context under node section of sidebar (#5025) @knolleary
 - feat: Add custom label for default deploy button in settings.editorTheme (#5030) @matiseni51
 - Handle long auto-complete suggests (#5042) @knolleary
 - Handle undefined username when generating user icon (#5043) @knolleary
 - Handle dragging node into group and splicing link at same time (#5027) @knolleary
 - Remember context sidebar tree state when refreshing (#5021) @knolleary
 - Update sf instance env vars when removed from template (#5023) @knolleary
 - Do not select group when triggering quick-add within it (#5022) @knolleary
 - Fix library icon handling within library browser component (#5017) @knolleary
 
Runtime
 - Allow env var access to context (#5016) @knolleary
 - fix debug status reporting if null (#5018) @dceejay
 - Fix grunt dev via better ndoemon ignore rules (#5015) @knolleary
 - Fix typo in CHANGELOG (4.0.7-->4.0.8) (#5007) @natcl

Nodes
 - Switch: Avoid exceeding call stack when draining message group in Switch (#5014) @knolleary

#### 4.0.8: Maintenance Release

Editor

 - Fix config node sort order when importing (#5000) @knolleary

#### 4.0.7: Maintenance Release

Editor

 - Fix def can be undefined if the type is missing (#4997) @GogoVega
 - Fix the user list of nested config node (#4995) @GogoVega
 - Support custom login message and button (#4993) @knolleary

#### 4.0.6: Maintenance Release

Editor

 - Roll up various fixes on config node change history (#4975) @knolleary
 - Add quotes when installing local tgz to fix spacing in the file path (#4949) @AGhorab-upland
 - Validate json dropped into editor to avoid unhelpful error messages (#4964) @knolleary
 - Fix junction insert position via context menu (#4974) @knolleary
 - Apply zoom scale when calculating annotation positions (#4981) @knolleary
 - Handle the import of an incomplete Subflow (#4811) @GogoVega
 - Fix updating the Subflow name during a copy (#4809) @GogoVega
 - Rename variable to avoid confusion in view.js (#4963) @knolleary
 - Change groups.length to groups.size (#4959) @hungtcs
 - Remove disabled node types from QuickAddDialog list (#4946) @GogoVega
 - Fix `setModulePendingUpdated` with plugins (#4939) @GogoVega
 - Missing getSubscriptions in the docs while its implemented (#4934) @ersinpw
 - Apply `envVarExcludes` setting to `util.getSetting` into the function node (#4925) @GogoVega
 - Fix `envVar` editable list should be sortable (#4932) @GogoVega
 - Improve the node name auto-generated with the first available number (#4912) @GogoVega

Runtime

 - Get the env config node from the parent subflow (#4960) @GogoVega
 - Update dependencies (#4987) @knolleary

Nodes

 - Performance : make reading single buffer / string file faster by not re-allocating and handling huge buffers (#4980) @Fadoli
 - Make delay node rate limit reset consistent - not send on reset. (#4940) @dceejay
 - Fix trigger node date handling for latest time type input (#4915) @dceejay
 - Fix delay node not dropping when nodeMessageBufferMaxLength is set (#4973)
 - Ensure node.sep is honoured when generating CSV (#4982) @knolleary

#### 4.0.5: Maintenance Release

Editor

 - Refix link call node can call out of a subflow (#4908) @GogoVega

#### 4.0.4: Maintenance Release

Editor

 - Fix `link call` node can call out of a subflow (#4892) @GogoVega
 - Fix wrong unlock state when event is triggered after deployment (#4889) @GogoVega
 - i18n(App) update with latest language file changes (#4903) @joebordes
 - fix typo: depreciated (#4895) @dxdc

Runtime

 - Update dev dependencies (#4893) @knolleary

Nodes
 
 - MQTT: Allow msg.userProperties to have number values (#4900) @hardillb

#### 4.0.3: Maintenance Release

Editor

 - Refresh page title after changing tab name (#4850) @kazuhitoyokoi
 - Add Japanese translations for v4.0.2 (again) (#4853) @kazuhitoyokoi
 - Stay in quick-add mode following context menu insert (#4883) @knolleary
 - Do not include Junction type in quick-add for virtual links (#4879) @knolleary
 - Multiplayer cursor tracking (#4845) @knolleary
 - Hide add-flow options when disabled via editorTheme (#4869) @knolleary
 - Fix env-var config select when multiple defined (#4872) @knolleary
 - Fix subflow outbound-link filter (#4857) @GogoVega
 - Add French translations for v4.0.2 (#4856) @GogoVega
 - Fix moving link wires (#4851) @knolleary
 - Adjust type search dialog position to prevent x-overflow (#4844) @Steve-Mcl
 - fix: modulesInUse might be undefined (#4838) @lorenz-maurer
 - Add Japanese translations for v4.0.2 (#4849) @kazuhitoyokoi
 - Fix menu to enable/disable selection when it's a group (#4828) @GogoVega

Runtime

 - Update dependencies (#4874) @knolleary
 - GitHub: Add citation file to enable "Cite this repository" feature (#4861) @lobis
 - Remove use of util.log (#4875) @knolleary

Nodes

 - Fix invalid property error in range node example (#4855)
 - Fix typo in flow example name (#4854) @kazuhitoyokoi
 - Move SNI, ALPN and Verify Server cert out of check (#4882) @hardillb
 - Set status of mqtt nodes to "disconnected" when deregistered from broker (#4878) @Steve-Mcl
 - MQTT: Ensure will payload is a string (#4873) @knolleary
 - Let batch node terminate "early" if msg.parts set to end of sequence (#4829) @dceejay
 - Fix unintentional Capitalisation in Split node name (#4835) @dceejay

#### 4.0.2: Maintenance Release

Editor

 - Use a more subtle border on the header (#4818) @bonanitech
 - Improve the editor's French translations (#4824) @GogoVega
 - Clean up orphaned editors (#4821) @Steve-Mcl
 - Fix node validation if the property is not required (#4812) @GogoVega
 - Ensure mermaid.min.js is cached properly between loads of the editor (#4817) @knolleary

Runtime

 - Allow auth cookie name to be customised (#4815) @knolleary
 - Guard against undefined sessions in multiplayer (#4816) @knolleary

#### 4.0.1: Maintenance Release

Editor

 - Ensure subflow instance credential property values are extracted (#4802) @knolleary
 - Use `_ADD_` value for both `add new...` and `none` options (#4800) @GogoVega
 - Fix the config node select value assignment (#4788) @GogoVega
 - Add tooltip for number of subflow instance on info tab (#4786) @kazuhitoyokoi
 - Add Japanese translations for v4.0.0 (#4785) @kazuhitoyokoi

Runtime

 - Ensure group nodes are properly exported in /flow api (#4803) @knolleary

 Nodes

 - Joins: make using msg.parts optional in join node (#4796) @dceejay
 - HTTP Request: UI proxy should setup agents for both http_proxy and https_proxy (#4794) @Steve-Mcl
 - HTTP Request: Remove default user agent (#4791) @Steve-Mcl

#### 4.0.0: Milestone Release

This marks the next major release of Node-RED. The following changes represent
those added since the last beta. Check the beta release details below for the complete
list.

Breaking Changes

 - Node-RED now requires Node 18.x or later. At the time of release, we recommend
   using Node 20.

Editor

 - Add `httpStaticCors` (#4761) @knolleary
 - Update dependencies (#4763) @knolleary
 - Sync master to dev (#4756) @knolleary
 - Add tooltip and message validation to `typedInput` (#4747) @GogoVega
 - Replace bcrypt with @node-rs/bcrypt (#4744) @knolleary
 - Export Nodes dialog refinement (#4746) @Steve-Mcl

#### 4.0.0-beta.4: Beta Release

Editor

 - Fix the Sidebar Config is not refreshed after a deploy (#4734) @GogoVega
 - Fix checkboxes are not updated when calling `typedInput("value", "")` (#4729) @GogoVega
 - Fix panning with middle mouse button on windows 10/11 (#4716) @corentin-sodebo-voile
 - Add Japanese translation for sidebar tooltip (#4727) @kazuhitoyokoi
 - Translate the number of items selected in the options list (#4730) @GogoVega
 - Fix a checkbox should return a Boolean value and not the string `on` (#4715) @GogoVega
 - Deleting a grouped node should update the group (#4714) @GogoVega
 - Change the Config Node cursor to `pointer` (#4711) @GogoVega
 - Add missing tooltips to Sidebar (#4713) @GogoVega
 - Allow nodes to return additional history entries in onEditSave (#4710) @knolleary
 - Update to Monaco 0.49.0 (#4725) @Steve-Mcl
 - Add Japanese translations for 4.0.0-beta.3 (#4726) @kazuhitoyokoi
 - Show lock on deploy if user is read-only (#4706) @knolleary

Runtime

 - Ensure all CSS variables are in the output file (#3743) @bonanitech
 - Add httpAdminCookieOptions (#4718) @knolleary
 - chore: migrate deprecated `util.isArray` (#4724) @Rotzbua
 - Add --version cli args (#4707) @knolleary
 - feat(grunt): fail if files are missing (#4739) @Rotzbua
 - fix(node-red-pi): node-red not started by path (#4736) @Rotzbua
 - fix(editor): remove trailing slash (#4735) @Rotzbua
 - fix: remove deprecated mqtt.js (#4733) @Rotzbua 

Nodes

 - Perform Proxy logic more like cURL (#4616) @Steve-Mcl

#### 4.0.0-beta.3: Beta Release

Editor

 - Improve background-deploy notification handling (#4692) @knolleary
 - Hide workspace tab on middle mouse click (#4657) @Steve-Mcl
 - multiplayer: Add user presence indicators (#4666) @knolleary
 - Enable updating dependency node of package.json in project feature (#4676) @kazuhitoyokoi
 - Add French translations for 4.0.0-beta.2 (#4681) @GogoVega
 - Add Japanese translations for 4.0.0-beta.2 (#4674) @kazuhitoyokoi
 - Fix saving of conf-type properties in module packaged subflows (#4658) @knolleary
 - Add npm install timeout notification (#4662) @hardillb
 - Fix undo of subflow env property edits (#4667) @knolleary
 - Fix three error typos in monaco.js (#4660) @JoshuaCWebDeveloper
 - docs: Add closing paragraph tag (#4664) @ZJvandeWeg
 - Avoid login loops when autoLogin enabled but login fails (#4684) @knolleary

Runtime

 - Allow blank strings to be used for env var property substitutions (#4672) @knolleary
 - Use rfdc for cloning pure JSON values (#4679) @knolleary
 - fix: remove outdated Node 11+ check (#4314) @Rotzbua
 - feat(ci): add new nodejs v22 (#4694) @Rotzbua
 - fix(node): increase required node >=18.5 (#4690) @Rotzbua
 - fix(dns): remove outdated node check (#4689) @Rotzbua
 - fix(polyfill): remove import module polyfill (#4688) @Rotzbua
 - Fix typo (#4686) @Rotzbua

Nodes

 - Pass full error object in Function node and copy over cause property (#4685) @knolleary
 - Replacing vm.createScript in favour of vm.Script (#4534) @patlux

#### 4.0.0-beta.2: Beta Release

Editor

 - Introduce multiplayer feature (#4629) @knolleary
 - Separate the "add new config-node" option into a new (+) button (#4627) @GogoVega
 - Retain Palette categories collapsed and filter to localStorage (#4634) @knolleary
 - Ensure palette filter reapplies and clear up unknown categories (#4637) @knolleary
 - Add support for plugin (only) modules to the palette manager (#4620) @knolleary
 - Update monaco to latest and node types to 18 LTS (#4615) @Steve-Mcl

Runtime

 - Fix handling of subflow config-node select type in sf module (#4643) @knolleary
 - Comms API updates (#4628) @knolleary
 - Add French translations for 4.0.0-beta.1 (#4621) @GogoVega
 - Add Japanese translations for 4.0.0-beta.1 (#4612) @kazuhitoyokoi

Nodes
 - Fix change node handling of replacing with boolean (#4639) @knolleary

#### 4.0.0-beta.1: Beta Release

Editor

 - Click on id in debug panel highlights node or flow (#4439) @ralphwetzel
 - Support config selection in a subflow env var (#4587) @Steve-Mcl
 - Add timestamp formatting options to TypedInput (#4468) @knolleary
 - Allow RED.view.select to select links (#4553) @lgrkvst
 - Add auto-complete to flow/global/env typedInput types (#4480) @knolleary
 - Improve the appearance of the Node-RED primary header (#4598) @joepavitt

Runtime

 - let settings.httpNodeAuth accept single middleware or array of middlewares (#4572) @kevinGodell
 - Upgrade to JSONata 2.x (#4590) @knolleary
 - Bump minimum version to node 18 (#4571) @knolleary
 - npm: Remove production flag on npm invocation (#4347) @ZJvandeWeg
 - Timer testing fix (#4367) @hlovdal
 - Bump to 4.0.0-dev (#4322) @knolleary

Nodes

 - TCP node - when resetting, if no payload, stay disconnected @dceejay
 - HTML node: add option for collecting attributes and content (#4513) @gorenje
 - let split node specify property to split on, and join auto join correctly (#4386) @dceejay
 - Add RFC4180 compliant mode to CSV node (#4540) @Steve-Mcl
 - Fix change node to return boolean if asked (#4525) @dceejay
 - Let msg.reset reset Tcp request node connection when in stay connected mode (#4406) @dceejay
 - Let debug node status msg length be settable via settings (#4402) @dceejay
 - Feat: Add ability to set headers for WebSocket client (#4436) @marcus-j-davies

#### Older Releases

Change logs for older releases are available on GitHub: https://github.com/node-red/node-red/releases
