import { ITEM_CSS_CLASS, ItemsChoiceBaseComponent } from './items_choice_base.js';

/**
 * @typedef {{ items: [[import('./items_choice_base.js').ItemChoice]], itemLimit: number, selectedItemIds?: [number] }} ItemBringChoices
 */

export const ITEMS_BRING_EVENTS = /** @type {const} */ Object.freeze({
    ITEM_BRING_CONFIRM: 'itembringconfirm',
    ITEM_BRING_CONFIRM_CHOICES: 'itembringconfirmchoices'
});

export const FULLY_SELECTED_CSS_CLASS = 'fully-selected';

export class ItemsBringComponent extends ItemsChoiceBaseComponent {

    static get componentDefaultTagName() {
        return 'items-bring-component';
    }

    get componentCssStyle() {
        return /*css*/`
            ${this.componentTagName} {
                & .${ITEM_CSS_CLASS}[data-chosen="chosen"] {
                    color: red;
                    background: aqua;
                }

                & .${FULLY_SELECTED_CSS_CLASS} {
                    color: green;
                }
            }

            ${super.componentCssStyle}
        `;
    }

    /**
     * 
     * @param {ItemBringChoices} choices 
     */
    itemsBringComponentSetItems(choices) {
        super.itemsChoiceComponentSetItems(choices);
        this._itemLimit = choices.itemLimit;
        /**
         * @type {Set<import('./items_choice_base.js').ItemChoice>}
         */
        this._selectedItems = new Set();
        if (choices.selectedItemIds) {
            const items = choices.items.flat();
            for (const itemId of choices.selectedItemIds) {
                const itemChoice = items.find(item => item.id === itemId);
                this._confirmItem(itemChoice);
            }
        }
        this._updateInfo();
    }

    /**
     * Protected, overridden
     */
    _confirmSelectedItem() {
        super._confirmSelectedItem();
        const item = this._getCurrentSelectedItem();
        this._confirmItem(item);
    }

    /**
     * 
     * @param {import('./items_choice_base.js').ItemChoice?} item 
     */
    _confirmItem(item) {
        if (!item || !item.available) {
            return;
        }

        const element = this._findItemElementByItemId(item.id);

        if (this._selectedItems.has(item)) {
            this._selectedItems.delete(item);
            element.removeAttribute('data-chosen');
        } else if (this._selectedItems.size < this._itemLimit) {
            this._selectedItems.add(item);
            this._setElementChosen(element);
        }

        this._updateInfo();
    }

    /**
     * 
     * @param {number} itemId 
     * @returns 
     */
    _findItemElementByItemId(itemId) {
        return this._itemsContainer.querySelector(`[data-item-id="${itemId}"]`);
    }

    /**
     * Protected, overriden
     */
    _confirmChoices() {
        this.dispatchEvent(new CustomEvent(ITEMS_BRING_EVENTS.ITEM_BRING_CONFIRM_CHOICES, { detail: { items: [ ...this._selectedItems ] } }));
    }

    /**
     * 
     * @param {HTMLElement} element 
     */
    _setElementChosen(element) {
        element.dataset.chosen = 'chosen';
    }

    _updateInfo() {
        const selected = this._selectedItems.size;
        const limit = this._itemLimit;
        this._infoDiv.innerHTML = /*html*/`<span class="${selected >= limit ? FULLY_SELECTED_CSS_CLASS : ''}">Currently brought: ${selected} / ${limit}</span>`;
    }

}