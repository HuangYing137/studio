import React from "react";
import { translateProjectEditorLabel } from "eez-studio-shared/i10n";
import { action } from "mobx";
import { observer } from "mobx-react";

import { BB3Instrument } from "instrument/bb3/objects/BB3Instrument";

export const ScriptsSectionSelectView = observer(
    ({ bb3Instrument }: { bb3Instrument: BB3Instrument }) => {
        if (bb3Instrument.allScriptsCollection.length == 0) {
            return null;
        }

        return (
            <label className="form-check-label">
                <select
                    className="form-select form-control-sm"
                    value={bb3Instrument.selectedScriptsCollectionType}
                    onChange={action(
                        (event: React.ChangeEvent<HTMLSelectElement>) => {
                            bb3Instrument.selectedScriptsCollectionType = event
                                .currentTarget.value as any;
                        }
                    )}
                >
                    <option value="allScriptsCollection">
                        {translateProjectEditorLabel("All ({0})").replace("{0}", bb3Instrument.allScriptsCollection.length.toString())}
                    </option>
                    {bb3Instrument.catalogScriptsCollection.length > 0 && (
                        <option value="catalogScriptsCollection">
                            {translateProjectEditorLabel("From catalog ({0})").replace("{0}", bb3Instrument.catalogScriptsCollection.length.toString())}
                        </option>
                    )}
                    {bb3Instrument.instrumentScriptsCollection.length > 0 && (
                        <option value="instrumentScriptsCollection">
                            {translateProjectEditorLabel("On instrument ({0})").replace("{0}", bb3Instrument.instrumentScriptsCollection.length.toString())}
                        </option>
                    )}
                    {bb3Instrument.notInstalledCatalogScriptsCollection.length >
                        0 && (
                        <option value="notInstalledCatalogScriptsCollection">
                            {translateProjectEditorLabel("Not installed from catalog ({0})").replace("{0}", bb3Instrument.notInstalledCatalogScriptsCollection.length.toString())}
                        </option>
                    )}
                    {bb3Instrument.installedCatalogScriptsCollection.length >
                        0 && (
                        <option value="installedCatalogScriptsCollection">
                            {translateProjectEditorLabel("Installed from catalog ({0})").replace("{0}", bb3Instrument.installedCatalogScriptsCollection.length.toString())}
                        </option>
                    )}
                    {bb3Instrument.instrumentScriptsNotInCatalogCollection
                        .length > 0 && (
                        <option value="instrumentScriptsNotInCatalogCollection">
                            {translateProjectEditorLabel("On instrument but not from catalog ({0})").replace("{0}", bb3Instrument.instrumentScriptsNotInCatalogCollection.length.toString())}
                        </option>
                    )}
                </select>
            </label>
        );
    }
);
