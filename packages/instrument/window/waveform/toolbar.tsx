import React from "react";
import { observer } from "mobx-react";

import { Toolbar } from "eez-studio-ui/toolbar";
import { translateProjectEditorLabel } from "eez-studio-shared/i10n";
import { ButtonAction } from "eez-studio-ui/action";
import type { IChartsController } from "eez-studio-ui/chart/chart";

////////////////////////////////////////////////////////////////////////////////

interface IWaveform {
    openConfigurationDialog?: () => void;
}

export interface IToolbarOptions {
    showConfigureButton: boolean;
}

export const WaveformToolbar = observer(
    class WaveformToolbar extends React.Component<
        {
            chartsController: IChartsController;
            waveform: IWaveform;
            options?: IToolbarOptions;
        },
        {}
    > {
        configureChart = () => {
            if (this.props.waveform.openConfigurationDialog) {
                this.props.waveform.openConfigurationDialog();
            }
        };

        render() {
            return (
                <React.Fragment>
                    <Toolbar>
                        {this.props.waveform.openConfigurationDialog &&
                            (!this.props.options ||
                                this.props.options.showConfigureButton) && (
                                <ButtonAction
                                    text={translateProjectEditorLabel("Configure")}
                                    className="btn-primary"
                                    title={translateProjectEditorLabel("Configure chart")}
                                    onClick={this.configureChart}
                                />
                            )}
                    </Toolbar>
                    <Toolbar>
                        <ButtonAction
                            text={translateProjectEditorLabel("Zoom to Fit")}
                            className="btn-secondary"
                            title={translateProjectEditorLabel("Zoom to Fit")}
                            onClick={this.props.chartsController.zoomAll}
                        />
                        <ButtonAction
                            text={translateProjectEditorLabel("Zoom 100%")}
                            className="btn-secondary"
                            title={translateProjectEditorLabel("Zoom 100% (1px per sample)")}
                            onClick={this.props.chartsController.zoomDefault}
                        />
                    </Toolbar>
                </React.Fragment>
            );
        }
    }
);
