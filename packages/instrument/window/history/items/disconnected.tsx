import React from "react";
import { computed, makeObservable } from "mobx";
import { observer } from "mobx-react";

import { formatDuration, formatDateTimeLong } from "eez-studio-shared/util";
import { translateProjectEditorLabel } from "eez-studio-shared/i10n";

import type { IAppStore } from "instrument/window/history/history";
import { HistoryItem } from "instrument/window/history/item";
import { PreventDraggable } from "../helper";
import { HistoryItemInstrumentInfo } from "../HistoryItemInstrumentInfo";

////////////////////////////////////////////////////////////////////////////////

export const DisconnectedHistoryItemComponent = observer(
    class DisconnectedHistoryItemComponent extends React.Component<
        {
            appStore: IAppStore;
            historyItem: HistoryItem;
        },
        {}
    > {
        constructor(props: { appStore: IAppStore; historyItem: HistoryItem }) {
            super(props);

            makeObservable(this, {
                message: computed
            });
        }

        get message(): {
            error?: string;
            duration?: number;
        } {
            if (!this.props.historyItem.message) {
                return {};
            }

            try {
                return JSON.parse(this.props.historyItem.message);
            } catch (err) {
                return {
                    error: this.props.historyItem.message
                };
            }
        }

        render() {
            return (
                <div className="EezStudio_DisconnectedHistoryItem">
                    <p>
                        <HistoryItemInstrumentInfo
                            appStore={this.props.appStore}
                            historyItem={this.props.historyItem}
                        />
                        <small className="EezStudio_HistoryItemDate">
                            {formatDateTimeLong(this.props.historyItem.date)}
                        </small>
                        <PreventDraggable tag="span">
                            <span>
                                {translateProjectEditorLabel(this.message.duration !== undefined ? "DISCONNECTED after {0}" : "DISCONNECTED").replace("{0}", this.message.duration !== undefined ? formatDuration(this.message.duration) : "")}
                            </span>

                            {this.message.error && (
                                <span className="text-danger">
                                    / {this.message.error}
                                </span>
                            )}
                        </PreventDraggable>
                    </p>
                    {this.props.historyItem.getSourceDescriptionElement(
                        this.props.appStore
                    )}
                </div>
            );
        }
    }
);

export class DisconnectedHistoryItem extends HistoryItem {
    getClipboardText() {
        let message: { error?: string; duration?: number } = {};
        if (this.message) {
            try {
                message = JSON.parse(this.message);
            } catch (err) {
                message = { error: this.message };
            }
        }

        let text = translateProjectEditorLabel("DISCONNECTED");
        if (message.duration !== undefined) {
            text = translateProjectEditorLabel("DISCONNECTED after {0}").replace("{0}", formatDuration(message.duration));
        }
        if (message.error) {
            text += " / " + message.error;
        }
        return text;
    }

    getListItemElement(appStore: IAppStore): React.ReactNode {
        return (
            <DisconnectedHistoryItemComponent
                appStore={appStore}
                historyItem={this}
            />
        );
    }
}
