# Change Log

All notable changes to this project will be documented in this file.
This project adheres to [Semantic Versioning](http://semver.org/).

## [5.3.0] - TBD

### New

- Added "Find dead songs" to the General section (desktop only), also available as the `/deadsongs` chat command. Based on [queup-dead-song-finder](https://github.com/supaflysnooka/queup-dead-song-finder) by supaflysnooka.
  - Scans one playlist, or all of your playlists, for YouTube songs that were deleted, made private, or had embedding disabled, and SoundCloud songs that were deleted
  - Results are grouped by playlist with a link to each song, and nothing is selected by default
  - Delete the songs you select after a confirmation. Deleting can't be undone
  - Shows progress and an estimated time for longer scans, and can be stopped at any point
  - Minimize the scan to keep using the site while it runs

## [5.2.4] - 2026-12-17

### Fixed

- Fixed the Snooze Video button not working due to Queup change

## [5.2.3] - 2026-11-16

### Fixed

- Fixed layout bugs caused by Queup changing their HTML and CSS structure.
  - The dub+ menu wasn't scrolling
  - The dub+ menu's bottom wasn't anchoring to the right place.
  - Pin menu was broken
  - Flip interface was broken
  - Pin Room Queue was broken
- Fixed missing arrows from Menu headers

### Other

- updated background image getters to new `[data-queup="background-image"]` selector

## [5.2.2] - 2026-11-09

### Fixed

- Fixed missing ETA and Snooze buttons in the player controls under the video. Queup changed the structure of their html which causes this to break

### Other

- improved a couple selectors in queup.ui.js

## [5.2.1] - 2026-10-14

### Other

Small development related fixes

## [5.2.0] - 2026-10-13

### New

- Pin Room Queue - pins the room queue under the video so you can have it visible all the time

### Fixed

- Fixed the Dub+ menu button in the top right clashing with menu items in mobile view
- Pin Menu now turns itself off when in mobile view
- Added missing slash commands under non-switch menu items (like full screen)

### Other

- Added a way to disable menu items when in mobile view
- Updated dependencies

## [5.1.1] - 2026-09-29

### Fixed

- Refactored Keep Awake to retry when tab visibility changes and also reset the switch to off state if it's truly lost

## [5.1.0] - 2026-09-22

### New

- Keep Awake - When this is on it will prevent your device from going to sleep

### Fixed

- When Queup inserted a banner above its header the dub+ menu icon would sit right on top of the close `x` button. I fixed this by using css anchor position to make sure the icon is always tied to the header.
- Fixed DJ Notification error when loading a modal. This was a silent error only logged to the console. I had just forgotten to include the placeholder and defaultValue in the tranlation doc for this module.

### Other

- improved placement of Dub+ icon and menu by using anchor positioning
- removed any reference to emojify since it's no longer part of QueUp anymore.

## [5.0.0] - 2026-09-10

Updated to handle the new version of Queup that launched in Aug 2026.

### Breaking change

This probably won't affect anyone but wanted to note this here anyways. This extension is no longer compatible with Dubtrack.fm, which is not really an issue as that site no longer exits. QueUp.net is its successor and they started off from the same codebase, hence why this extension still listed dubtrack.fm in its manifest.json. But now that QueUp's code has completely diverged in their latest version, I've removed any reference to dubtrack.fm.

Also, the QueUp update broke a few things for Dub+ that currently has no workaround so certain features have been removed. See the "Removed features" section below.

### New

#### Chat Commands

QueUp added a new feature to their extension API that allows us to register slash commands in the chat input. For all of the modules in the menu you can run `/<module-id>` (example: `/afk`) to toggle on/off the module. If a module has a customization, you can just pass that after the slash command to save it (example: `/grab-response love this track!`).

### Removed features

#### Handled natively by QueUp

These features are no longer needed because QueUp now handles them natively:

- Snooze
- Grabs in Chat
- Show Timestamps - The top level timestamp always shows. There's also other timestamps that show on hover but I can't force them to show with CSS because they are not in the DOM, they get inserted by React on hover.
- Hide Chat - QueUp now allows you to collapse the whole chat area, so this is no longer necessary.
- Autocomplete - QueUp has their own native autocomplete for the basic emojis now.
- Chat Cleaner - QueUp now uses list virtualization for their chat messages. This helps reduce memory and CPU strain by only showing chat messages that can be visible to the user. So we no longer need this because it was only used to reduce the load on the browser when there were many many messages, especially if they had gifs and images.

#### No longer possible

These features were removed because the changes to QueUp doesn't allow us to implement them:

- Updubs in Chat - Because QueUp now uses React we can no longer insert our own elements into the chat area because they will get removed by React, especially with the list virtualization
- Downdubs in Chat - same reason as Updubs
- Custom Notification Sound - QueUp doesn't give us a way to alter the notification sound like it did before
- Emotes - because QueUp switched to React and also now virtualizes the chat list, I can no longer alter the DOM in the chat area because they would get undone every time react updates the chat list.

### Changed

I've altered the way some of the features work:

- AFK Auto-Response - now also includes your custom mention names as well.
- Hide Video - now just hides the video itself, the controls are still visible.
- Collapsible Images - works via hover instead of a toggle button. It's a pure CSS solution and was the only way I could implement this because it doesn't involve touching the DOM.
- Notification on Private Message (PM) - opens up the main PM modal but no longer goes direclty to the message itself.
- Auto-AFK - set the max length to 3 meaning the largest value you can now put in there is 999 minutes, which is just over 16 hours.
- Custom Modal maxlength validation - In the customization modal it was only using the maxlength for the HTML input attribute, which is easily circumvented via the browser devtools. Now I've included maxlength validation via JS as well to ensure the maxlength is enforced.

### Other

I've also added github actions to allow submitting to the Firefox and Chrome Webstore via a click of a button in Github Actions

## [4.1.3] - 2026-06-19

### Fixed

- Fixed issue with emoji/emotes being wiped out when inserted into chat
- Improvements and fixes to autocomplete
- Improvements and fixes in collapsible images
- Fixed bug in MenuSwitch with secondary action where action was clickable even when switch was off

### Other

- Updated packages
- Fixed type errors across whole codebase
- github actions improvements and updated versions

## [4.1.2] - 2026-01-16

Most of the changes in this release are related to development.

### Fixed

- Refactored how we selected which CSS file to load from the CDN when using Dub+ from a bookmarklet. Now it tries to match the same version as the dubplus.js.

### Other

- Set min version of Node to 24 and npm to 11 for development
- Upgraded dependencies, the most important one being Svelte due to this [CVE](https://svelte.dev/blog/cves-affecting-the-svelte-ecosystem), but it really doesn't affect us because we don't do any server rendering. Still good to updated anyways.
- Adding scripts to automate extension submitting. They are still experimental.
- Refactored purge-cache.js to not fail CI/CD on errors
- Updated git-branch.js with improvements
- Added .npmrc file configuration
- updated validate workflow to check if version numbers have been bumped
- added npm audit check in workflow
- update vite config to improve how our banner is inserted into the output files

## [4.1.1] - 2025-08-29

### Fixed

- Fixed Collapsible Images bug: https://github.com/DubPlus/DubPlus/issues/154

### Other

- Re-organized build outputs so that built files are inside `extension/dist` folder.
- Added new task that zips the source code of the repo to help with Firefox add-on submission issues.

## [4.1.0] - 2025-07-24

### New Features

- "Pin Menu", allows user to pin the menu to the left or right and pushes over the content of the page so that it's no longer floating on top of it

### Fixed

- Emotes removes some emoji - https://github.com/DubPlus/DubPlus/issues/147

### Other

- Build process related fixes and updates to address FireFox Add-On review comments.
- update most packages to latest minor versions

## [4.0.3] - 2025-05-01

Updates to our build process. No changes to the extension itself.

## [4.0.2] - 2025-04-18

Bug fixes and Upgraded dependencies

### Fixed

- Fixed bug in collapsible images: [issue](https://github.com/DubPlus/DubPlus/issues/142)
- Fixed minor bug in Show Dubs on Hover when data was `undefined`

## [4.0.1] - 2025-03-25

### Fixed

Fixed a css bug that only affected FireFox: [issue](https://github.com/DubPlus/DubPlus/issues/136)

## [4.0.0] - 2025-03-24

The big leap in version number is to align with the version numbers we've been using for the extensions. We had 2 separate version numbers going and so now we'll just have one and be better about keeping with semantic versioning.

This is a complete rewrite of the code switching away from the old jQuery code to Svelte 5 [#108](https://github.com/DubPlus/DubPlus/issues/108). Also caught some existing bugs while updating.

The Chrome and Firefox extensions have been updated to use Manifest v3.

See the [v1 milestone for more details](https://github.com/DubPlus/DubPlus/milestone/1)

### New Features

- "Flip Interface", swaps the positions of the chat and video player
- "Auto AFK", when user is no longer focused on the page it starts a timer that auto-enables AFK when it expires [#38](https://github.com/DubPlus/DubPlus/issues/38)
- Snooze Video - hide the video for 1 song [#118](https://github.com/DubPlus/DubPlus/issues/118)
- Grab Response - send a message to the chat when you grab a song [#107](https://github.com/DubPlus/DubPlus/issues/107)
- Collapsible Images - images in chat can be collapsed/expanded [#74](https://github.com/DubPlus/DubPlus/issues/74)
- Modal improvments [#123](https://github.com/DubPlus/DubPlus/issues/123)
  - show default value within the modal
  - disable options if user leaves modal blank and there is no default value

### Breaking Changes

Some files deleted or moved. If you were accessing these files you'll need to update your urls. Most people will not have to worry about this.

**Deleted**:

- ~~`css/dubplus.min.css`~~

**Moved**:

- `css/dubplus.css` is now at the root: `./dubplus.css`

### Fixed

- Fullscreen wasn't working
- Fixed custom css not unloading when disabled if a css file was loaded

## [0.3.4] - 2024-07-05

### Fixed

- fixed [custom background bug](https://github.com/DubPlus/DubPlus/issues/87)
- fixed [Firefox add-on not loading jQuery](https://github.com/DubPlus/DubPlus/issues/112)

### Internal Changes

- upgraded repo to use Node v20+, npm v10+
- fixed PostCSS + Autoprefixer build issue due to the upgrade

## [0.3.3] - 2024-07-01

### Fixed

- Fixed autocomplete's keydown handler intefering with QueUp's new multiline chat feature

### Internal Changes

- the main change is that I set it up to be able to reload the extension without having to refresh the page. This is mostly helpful during development.
- replaced `node-sass` with `sass` (aka `dart-sass`) because `node-sass` is deprecated and they tell you to use `sass`

## [0.3.2] - 2021-11-23

### Fixed

- Fix snow animation breaking on window resize

## [0.3.1] - 2021-03-25

### Changed

- Update all npm packages to latest
- Update JS build and minification to support latest packages
- Update SASS build to support latest packages

### Fixed

- Fix Twitch Global emotes, BetterTTV Global emotes, and top 200 most popular FrankerFaceZ emotes from not loading
- Fix Rain animation from not loading and giving an "invalid invocation" error

## [0.3.0] - 2021-03-22

### Added

- Port to QueUp.net

## [0.2.0] - 2018-12-21

### Fixed

- Fix autovote not voting

## [0.1.9] - 2018-12-10

### Fixed

- Fix multiple errors with Dubtrack changes

### Removed

- Removed perfect-scrollbar support

## [0.1.8] - 2018-05-22

### Added

- Add support for FrankerFaceZ emotes

### Changed

- Update custom mentions to only trigger when a whole word is matched rather than a partial word

## [0.1.7] - 2017-11-22

### Changed

- Update Twitch emojis to save to IndexedDB instead of localStorage. We were hitting the 5mb storage limit on localStorage, and using IndexedDB increases the limit to 50mb.

## [0.1.6] - 2017-06-30

### Changed

- Update Twitch API to v5

## [0.1.5] - 2017-06-02

### Changed

- Fix storing for Twitch and BetterTwitchTV emotes, fixes exceeded quota error for local storage
- Fix AFK not unbinding to chat event when turned off

## [0.1.4] - 2017-05-13

### Changed

- Add community theme support for `@dub+=...`
- Fix community theme support for `@dubplus=...`

## [0.1.3] - 2017-03-18

### Changed

- Hotfix for lodash v4 upgrade breaking change

## [0.1.2] - 2017-03-08

### Changed

- Chrome Extension Autodeploy testing, needed to increment package number

## [0.1.1] - 2017-03-07

### Changed

- updated extension icons

## [0.1.0] - 2017-03-06

### Added

- Initial build of script. Ready for testing and deploying.
