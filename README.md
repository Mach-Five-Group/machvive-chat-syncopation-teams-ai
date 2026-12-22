# machvive-chat-syncopation-teams-ai

[Live demo](https://mach-five-group.github.io/machvive-chat-syncopation-teams-ai/)

A personal Microsoft Teams tab built with TeamsJS and Machvive Chat Syncopation. The shared `<machvive-territory-chat>` component uses fictional Chicago North data. Try “Show me the top 10 HCPs in my territory for all products”, select a prescriber and choose Summarize profile. TRx compares the last four weeks with the prior four. The same UI runs inside the Teams wrapper and in a browser. It has no model, saved history, bot registration or access to Teams conversations.

## Run locally

Use Node 24 and npm. Run `npm ci` and `npm run dev`, then open the URL Vite prints. Send a sample message and select New chat to clear it. Run `npm test` with Google Chrome installed to check the production build on two screen sizes.

## Test locally in Teams on macOS

Run `npm run dev:https` from the checkout with Node 24 and OpenSSL 3. This builds dist, generates syncopation-local.zip with its own app ID, and serves dist on https://localhost:53000/ only. Keep this process running. Stop with Ctrl+C. After source changes, run `npm run build` in another terminal and refresh the tab. Re-upload only for manifest changes.

On first use, trust the generated 90-day leaf certificate for localhost SSL in your login keychain. Only run this for a certificate you generated yourself.

```sh
security add-trusted-cert -r trustRoot -p ssl -k "$HOME/Library/Keychains/login.keychain-db" .local-https/localhost.pem
```

Run `node smoke.js --https` in a second terminal to test Chrome with certificate verification enabled. Open https://localhost:53000/ in Chrome or Edge on this Mac and confirm there is no certificate warning. In [Teams web](https://teams.microsoft.com), select Apps → Manage your apps → Upload an app → Upload a custom app. Choose syncopation-local.zip, select Add and open Syncopation Dev. Allow local network access if prompted for Teams. Try the top 10 prompt, verify the table and click New chat. If upload is missing, ask your Teams admin to enable custom app uploads for your account.

To retire the certificate run `security remove-trusted-cert .local-https/localhost.pem` before moving the .local-https folder aside. Restart the script to generate a fresh pair and repeat the trust step when the certificate expires. Never distribute the key.

## Use as a browser component

Run `npm pack` to build the distribution and create the npm tarball. Install that tarball in a web project with npm. Import the component from a bundled browser entry point.

```js
import '@machfivetechchicago/machvive-chat-syncopation-teams-ai'
```

```html
<div style="height: 80vh">
  <machvive-teams-chat></machvive-teams-chat>
</div>
```

The element initializes TeamsJS in an iframe or with ?teams=1. Set the standalone attribute for unrelated iframes. The npm archive also contains the deployable dist directory and the machvive-teams CLI.

## GitHub Pages demo

Run `npm run build` to create a static site with relative asset paths. The gh-pages branch contains only the compiled site, .nojekyll and licenses. Enable Pages from the branch root in GitHub Settings → Pages on a supported plan. Pushing the branch alone does not enable hosting.

Run `npm run package` to generate syncopation-teams.zip targeting the default project URL in bin/package.js. Override with `npm run package -- https://example.org/demo/` for another deployment. Run `node validate.js` and verify that the hosted page, scripts, privacy and terms load over HTTPS before installing in Teams. Local testing still uses `npm run dev:https` and syncopation-local.zip.

## Install in Teams for testing

1. Run `npm run build`. Serve dist at a trusted HTTPS URL. Apply the frame-ancestors response header in public/_headers if your host does not process that file. Check that the host allows embedding. Review the sample privacy and terms pages before distribution.
2. Replace the example URL below with the actual deployment. The generator overwrites syncopation-teams.zip in the working directory. Set TEAMS_APP_ID to your own stable UUID for a separate app identity. Update package.json version for each release.
3. Run the commands below. Validation fetches the Microsoft schema and checks the manifest and icon dimensions.
4. In Teams open Apps → Manage your apps → Upload an app → Upload a custom app. Choose syncopation-teams.zip. Your organization must allow custom apps. Open the personal tab and verify sending, clearing and theme changes.

```sh
npm run package -- https://chat.example.org
node validate.js
```

With the npm package installed in another project, use `npx machvive-teams https://chat.example.org` to generate the same Teams ZIP. The ZIP points to the website and does not contain it.

## Before enabling AI

Choose a model and data handling policy. For hosted inference, authenticate users on a backend and keep provider keys there. The demo has no authentication. Teams context alone does not prove identity.

[Teams tab requirements](https://learn.microsoft.com/en-us/microsoftteams/platform/tabs/how-to/tab-requirements) · [Upload a custom app](https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/deploy-and-publish/apps-upload)

## Dictation

Select the microphone beside Send and allow microphone access if prompted. Speak in English, then stop and review the editable draft. Only Send or Enter submits it. Browser speech recognition may process audio online. Use fictional data only. If the Teams host lacks speech recognition or microphone access, type instead. Install the updated Teams package to declare media access.

With the trusted local HTTPS server running, run `node voice-test.js` to simulate speech events without using a live mic.
