# Poster Briefs for Canva

[简体中文](README.zh-Hans.md)

## Overview

Draft a poster brief in Chat using your own text. No Canva connection is needed. This Aides integration is independent of Canva. Canva does not sponsor it.

**Canva design access is unavailable.** Design search, generation, editing, export and the task widget require approved sign-in and tools. The following Canva instructions apply only after approval.

## Features

Get editable copy for each page, a suggested layout and reading order, and a checklist of facts and assumptions to verify. The Skill writes text in English or Simplified Chinese. It cannot create a design or spend Canva credits.

In **Edit widgets**, the **Latest design task** preview uses a fictional draft. The small size shows its save status. Medium (the default) and large also show when the session ends. Previewing never reads a session or contacts Canva.

### Service features pending approval

- Search titles in one selected folder, 20 at a time. Open the returned Canva link to inspect the page and check the owner, design ID, page count and version before editing.
- Generate poster options from text. Preview candidates, pick one and confirm creation. Alternatively, copy a design. Only a design created or copied in the current session can be edited.
- Replace one unique plain-text field on a fixed-layout page. Review the old and new text, then discard or save. A successful save requires a committed transaction and a fresh read. Responsive pages and ambiguous or mixed-format text remain read-only.
- Check formats for a page and save one PNG or single-page PDF to your chosen folder without overwriting. The read-only widget shows this device’s last task state and returns to Design review. It never polls Canva.

## Getting started

1. In your Area, enable **Write a poster brief**. Start a new Chat and select the Skill and a model allowed to process your text.
2. Provide your own event copy, audience, page count and language. Review the proposed text, layout and checklist in Chat.

### Setup only after approval

1. Once the reviewed connection is available, use Accounts to authorize **Canva MCP** with your own account. Select the Area, connection and one resource in the form `TEAM_ID/FOLDER_ID/BRAND_KIT_ID`. Use the exact IDs in your approved connection. Use `root` for the top level and `none` to omit a kit. For example, `TEAM_ID/root/none`. A folder can't be inferred from its title. Generation, creation and copying require root because those tools cannot guarantee a custom destination.
2. In **Design review**, enter a title fragment and search batch 1. Increase the number by one only when another batch is available, even if this batch has no matches. Restart at 1 when changing the query. Copy a result ID before editing the form. Enter the ID and page number, check them, then make a working copy if needed.
3. For a new poster, open **Poster brief**, review exactly what will be sent and request candidates once. Note the job ID and candidate ID from the same row. Confirm your choice. Save the new design ID before changing any inputs.
4. Enter that new ID in **Design review**, check the page again and open a draft. Copy the full original text into the first box and type the replacement in the second. Preview, review and save once, or discard the draft. Keep the session on one device. Its working state expires after 15 minutes. On expiry, reopen the current design and create a new copy to edit.
5. For **Export one page**, edit the connector in Area settings after setup. Under **Source data use**, allow **Show in Aides** and **Keep a copy in this workspace**. Check both uses for the selected resource if you set narrower limits. Choose an output folder separately. Preview and format checks only need display permission. Changing a grant ends the previous session, so reopen the design before exporting. Choose the design ID, page and format before checking availability. Confirm the destination and verify the receipt and file. If a file already exists, select another folder. The limit is 32 MiB.

## Examples

Ask “Write a two-page poster brief from my invitation. Put Friday’s open studio on page one and registration instructions on page two.” Supply the time, address and registration details. Check both pages before using the text.

### Examples only after approval

To use the result in WordPress, select your own exported file. Review the destination site and upload separately. Check the draft before approving any publication. Never send a download link, template internals or Brand Kit.

## Requirements

Use Aides 0.8.6 or later with native presentation 4, host service and file v1, ecosystemServices v2 and compatible paired clients. Live features require internet access, a reviewed official installation, a registered [Canva MCP client](https://www.canva.dev/docs/apps/mcp/access/) and eligible personal access. The public client callback, team identity proof, permissions and exact tool descriptors still need approval and live verification. No shared secret is included.

[Plan and rate limits](https://www.canva.dev/docs/apps/mcp/tools/) apply. Generation can spend credits. Brand Kits require an eligible paid plan. Premium elements may require a license. This integration uses standard quality. Wait after throttling. For quota exhaustion check your plan before making any new request.

## Permissions

For the brief, share only text you have permission to give the selected model. The Skill requires no Canva account, file permission or design access.

### Separate permissions after approval

- Grant reading for search and inspection. Grant generation separately, optional Brand Kit access only when needed, writing for creation or editing and export for the selected page. Confirm each change. Only the host can use credentials or temporary downloads. No source-file access is needed.
- The brief is user-supplied text only. Canva designs stay out of Chat, model input, training, evaluation, bulk indexing and background sync. Respect the [Canva MCP usage policy](https://www.canva.dev/docs/apps/mcp/usage-policy/). Do not extract a kit or decompose a template.
- On a conflict, keep your replacement, discard the old draft and inspect again. On an expired download, offline response, interruption or **unconfirmed** task, check Canva, any output file and the receipt before deciding whether to try again. A **staged** draft is unsaved. A missing connection or expired permission requires Accounts. Never paste a credential in Chat.
- Disable the Area binding, disconnect in Accounts and revoke the integration at Canva. Changes to a binding invalidate working state. Uninstalling does not delete designs at Canva or files you saved. Recheck each existing grant after an upgrade. Keep the preceding installation if verification fails.

## Development

For unreleased source, use a matching development checkout that supports the connectors directory and widget presentation v1.

Use Node.js 24.12 or later. Set AIDES_COMPONENT_CLI to the absolute path of cli/index.mts in that checkout. For the original 1.0.0 release use the [pinned tools checkout](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020). Use the CLI and SDK from the same revision. Test with synthetic data only. No service registration, credential or publishing action is needed.

~~~sh
node "$AIDES_COMPONENT_CLI" validate component
node "$AIDES_COMPONENT_CLI" inspect component
node "$AIDES_COMPONENT_CLI" locales component
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/component.test.mjs
node "$AIDES_COMPONENT_CLI" publication check .
node "$AIDES_COMPONENT_CLI" publication check . --version 1.0.0
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/canva-1.0.0.zip dist/canva-1.0.0.zip.sha256
~~~

Use test/fixtures/preview.json for isolated native previews of all views and the widget. Repeat with empty, error and denied states. In a matching debug workspace, check archive installation, binding, revocation, update failure and removal. Only component/ enters the ZIP. Review the [tool verification guide](https://www.canva.dev/docs/apps/mcp/verify-app/) before any approved sandbox trial.

## Contributing

Read the [contribution guide](CONTRIBUTING.md) and [development checklist](AGENTS.md). Add regression tests and document user-facing changes in the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE). This license covers the integration code. Canva content retains its own rights and terms.
