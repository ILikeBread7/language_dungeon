import { ITEM_CSS_CLASS, ItemsChoiceBaseComponent } from './components/items_choice_base.js';

/**
 * @typedef {{ items: [[ItemChoice]], itemLimit: number }} ItemBringChoices
 */

export const ITEMS_BRING_EVENTS = /** @type {const} */ Object.freeze({
    ITEM_BRING_CONFIRM: 'itembringconfirm',
    ITEM_BRING_EXIT: 'itembringexit'
});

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
            }

            ${super.componentCssStyle}
        `;
    }

    constructor() {
        super();

        /**
         * @type {Set<import('./components/items_choice_base.js').ItemChoice>}
         */
        this._selectedItems = new Set();
    }

    /**
     * 
     * @param {ItemBringChoices} choices 
     */
    itemsBringComponentSetItems(choices) {
        super.itemsChoiceComponentSetItems(choices);
        this._itemLimit = choices.itemLimit;
    }

    itemChoiceComponentExit() {
        super.itemChoiceComponentExit();
        this.dispatchEvent(new CustomEvent(ITEMS_BRING_EVENTS.ITEM_EXIT, { detail: { items: [ ...this._selectedItems ] } }));
    }

    _confirmItem() {
        super._confirmItem();

        const item = this._getCurrentSelectedItem();
        const element = this._getCurrentSelectedItemElement();

        if (this._selectedItems.has(item)) {
            this._selectedItems.delete(item);
            element.removeAttribute('data-chosen');
            return;
        }
        
        if (this._selectedItems.size < this._itemLimit) {
            this._selectedItems.add(item);
            element.dataset.chosen = 'chosen';
            return;
        }
    }

}