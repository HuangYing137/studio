import { dialog, getCurrentWindow } from "@electron/remote";
import { translateProjectEditorLabel } from "eez-studio-shared/i10n";
import { getFileNameWithoutExtension } from "eez-studio-shared/util-electron";
import { IExtension } from "eez-studio-shared/extensions/extension";
import { installExtension } from "eez-studio-shared/extensions/extensions";

import { confirmWithButtons } from "eez-studio-ui/dialog-electron";
import { showGenericDialog } from "eez-studio-ui/generic-dialog";
import * as notification from "eez-studio-ui/notification";

import { importInstrumentDefinitionAsProject } from "instrument/import-instrument-definition-as-project";

function confirmMessage(extension: IExtension) {
    return translateProjectEditorLabel("You are about to install version {0} of the '{1}' instrument definition extension.").replace("{0}", extension.version).replace("{1}", extension.displayName || extension.name);
}

const BUTTON_INSTRUCTIONS = translateProjectEditorLabel("Click 'OK' to replace the installed version.\nClick 'Cancel' to stop the installation.");

const BUTTONS = ["OK", "Cancel"];

export async function importInstrumentDefinitionAsExtension(filePath: string) {
    const progressToastId = notification.info(translateProjectEditorLabel("Importing..."), {
        autoClose: false
    });

    try {
        const extension = await installExtension(filePath, {
            checkExtensionType(type: string) {
                if (type !== "instrument") {
                    notification.update(progressToastId, {
                        render: translateProjectEditorLabel("This is not an instrument definition file."),
                        type: notification.ERROR,
                        autoClose: 5000
                    });
                    return false;
                }
                return true;
            },
            notFound() {
                notification.update(progressToastId, {
                    render: translateProjectEditorLabel("This is not a valid instrument definition file."),
                    type: notification.ERROR,
                    autoClose: 5000
                });
            },
            async confirmReplaceNewerVersion(
                newExtension: IExtension,
                existingExtension: IExtension
            ) {
                return (
                    (await confirmWithButtons(
                        confirmMessage(newExtension),
                        translateProjectEditorLabel("The newer version {0} is already installed.\n{1}").replace("{0}", existingExtension.version).replace("{1}", BUTTON_INSTRUCTIONS),
                        BUTTONS
                    )) === 0
                );
            },
            async confirmReplaceOlderVersion(
                newExtension: IExtension,
                existingExtension: IExtension
            ) {
                return (
                    (await confirmWithButtons(
                        confirmMessage(newExtension),
                        translateProjectEditorLabel("The older version {0} is already installed.\n{1}").replace("{0}", existingExtension.version).replace("{1}", BUTTON_INSTRUCTIONS),
                        BUTTONS
                    )) === 0
                );
            },
            async confirmReplaceTheSameVersion(
                newExtension: IExtension,
                existingExtension: IExtension
            ) {
                return (
                    (await confirmWithButtons(
                        confirmMessage(newExtension),
                        translateProjectEditorLabel("That version is already installed.\n{0}").replace("{0}", BUTTON_INSTRUCTIONS),
                        BUTTONS
                    )) === 0
                );
            }
        });

        if (extension) {
            notification.update(progressToastId, {
                render: translateProjectEditorLabel("Instrument definition \"{0}\" imported").replace("{0}", extension.displayName || extension.name),
                type: notification.SUCCESS,
                autoClose: 5000
            });
        } else {
            notification.update(progressToastId, {
                render: translateProjectEditorLabel("Import canceled"),
                type: notification.INFO,
                autoClose: 500
            });
        }
    } catch (err: any) {
        notification.update(progressToastId, {
            render: err.toString(),
            type: notification.ERROR,
            autoClose: 5000
        });
    }
}

export function importInstrumentDefinition(
    instrumentDefinitionFilePath: string
) {
    showGenericDialog({
        dialogDefinition: {
            fields: [
                {
                    name: "importAs",
                    type: "enum",
                    enumItems: [
                        {
                            id: "extension",
                            label: translateProjectEditorLabel("Instrument Extension (IEXT)")
                        },
                        {
                            id: "project",
                            label: translateProjectEditorLabel("Project")
                        }
                    ]
                }
            ]
        },

        values: {
            sessionName: name
        }
    })
        .then(async result => {
            if (result.values.importAs === "extension") {
                importInstrumentDefinitionAsExtension(
                    instrumentDefinitionFilePath
                );
            } else {
                const result = await dialog.showSaveDialog(getCurrentWindow(), {
                    defaultPath:
                        getFileNameWithoutExtension(
                            instrumentDefinitionFilePath
                        ) + ".eez-project",
                    filters: [
                        {
                            name: "EEZ Project",
                            extensions: ["eez-project"]
                        },
                        { name: "All Files", extensions: ["*"] }
                    ]
                });
                let projectFilePath = result.filePath;
                if (projectFilePath) {
                    if (
                        !projectFilePath.toLowerCase().endsWith(".eez-project")
                    ) {
                        projectFilePath += ".eez-project";
                    }

                    importInstrumentDefinitionAsProject(
                        instrumentDefinitionFilePath,
                        projectFilePath
                    );
                }
            }
        })
        .catch(() => {});
}
