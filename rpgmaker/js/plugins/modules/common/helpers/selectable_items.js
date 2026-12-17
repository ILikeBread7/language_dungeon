/**
 * @template {import('../../menu/components/items_choice_base.js').ItemsChoiceBaseComponent} T
 * @implements {import('./selectable_interface.js').SelectableInterface}
 */
export class SelectableItems {

    /**
     * 
     * @param {T} choice 
     */
    constructor(choice) {
        this._choice = choice;
    }

    selectUp() {
        this._choice.itemsChoiceComponentPreviousRow();
    }

    selectDown() {
        this._choice.itemsChoiceComponentNextRow();
    }

    selectLeft() {
        this._choice.itemsChoiceComponentPreviousColumn();
    }

    selectRight() {
        this._choice.itemsChoiceComponentNextColumn();
    }

    confirmCurrent() {
        this._choice.itemsChoiceComponentConfirmCurrent();
    }

    cancel() {
        this._choice.itemsChoiceComponentCancel();
    }

}