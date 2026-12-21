/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { test, expect } from "./baseFixtures";
import { QuickInput } from "./pageObjects/quickInput";
import { getActiveEditorText } from "./utils/seededConnection";
import { setQueryText, openNewQueryEditor } from "./utils/testHelpers";
import { reproStep, useSharedVsCodeLifecycle } from "./utils/testLifecycle";

test.describe("MSSQL Extension - Formatter", () => {
    const getContext = useSharedVsCodeLifecycle({
        launchOptions: {
            initialConfig: {
                "mssql.showChangelogOnUpdate": false,
                "workbench.startupEditor": "none",
                "editor.acceptSuggestionOnEnter": "off",
                "editor.quickSuggestions": { other: false, comments: false, strings: false },
                "editor.suggestOnTriggerCharacters": false,
                "editor.wordBasedSuggestions": "off",
                "editor.tabCompletion": "off",
                "editor.parameterHints.enabled": false,
                "editor.autoClosingBrackets": "never",
                "editor.autoClosingQuotes": "never",
                "editor.formatOnType": false,
                "editor.formatOnPaste": false,
            },
        },
    });

    test("EXECUTE procedure call keeps its semicolon adjacent", async () => {
        const { electronApp, page } = getContext();

        await reproStep(page, "Open a new query editor", async () => {
            await openNewQueryEditor(page);
        });

        await reproStep(page, "Enter EXECUTE procedure call", async () => {
            await setQueryText(electronApp, page, "EXECUTE dbo.usp_something;");
            await expect.poll(() => getActiveEditorText(page)).toBe("EXECUTE dbo.usp_something;");
        });

        await reproStep(page, "Run Format Document", async () => {
            await new QuickInput(page).runCommand("Format Document", "Format Document");
            await expect.poll(() => getActiveEditorText(page)).toBe("EXECUTE dbo.usp_something;");
        });
    });
});
