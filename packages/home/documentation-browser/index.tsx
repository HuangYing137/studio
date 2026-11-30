import React from "react";

import { showDialog } from "eez-studio-ui/dialog";
import { translateProjectEditorLabel } from "eez-studio-shared/i10n";

import { getModel } from "./model";
import { DocumentationBrowser } from "./components/DocumentationBrowser";

////////////////////////////////////////////////////////////////////////////////

export function showDocumentationBrowser() {
    const model = getModel();

    if (!model.documentationBrowserClosed) {
        return;
    }

    const [modalDialog] = showDialog(<DocumentationBrowser />, {
        jsPanel: {
            id: "documentation-browser",
            title: translateProjectEditorLabel("Components Documentation Browser"),
            modeless: true,
            width: window.innerWidth - 100,
            height: window.innerHeight - 100
        }
    });

    model.documentationBrowserClosed = false;

    function onClosed(event: any) {
        if (event.panel === modalDialog) {
            model.documentationBrowserClosed = true;
            document.removeEventListener("jspanelclosed", onClosed, false);
        }
    }

    document.addEventListener("jspanelbeforeclose", onClosed, false);
}
