import { ITEM_CSS_CLASS, ItemsChoiceBaseComponent } from './items_choice_base.js';

/**
 * @typedef { import('./items_choice_base.js').ItemChoice & { bought: boolean price: number } } ItemShopChoice
 * @typedef {{ items: [[ItemShopChoice]], gold: number, preserveSelected: boolean }} ItemShopChoices
 */

const BOUGHT_CSS_CLASS = 'bought';

export class ItemsShopComponent extends ItemsChoiceBaseComponent {

    static get componentDefaultTagName() {
        return 'items-shop-component';
    }

    get componentCssStyle() {
        return /*css*/`
            ${this.componentTagName} {
                & .${ITEM_CSS_CLASS}[data-bought="bought"] {
                    outline: 3px solid green;
                }

                & .${BOUGHT_CSS_CLASS} {
                    color: green;
                }
            }

            ${super.componentCssStyle}
        `;
    }

    /**
     * 
     * @param {ItemShopChoices} choices 
     */
    itemsShopComponentSetItems(choices) {
        super.itemsChoiceComponentSetItems(choices);
        this._infoDiv.innerHTML = /*html*/`<br><span class="gold">${choices.gold}</span>`;
    }

    /**
     * 
     * @param {ItemShopChoice} item 
     */
    _getLinesForItemExplanation(item) {
        const lines = super._getLinesForItemExplanation(item);
        if (item.bought) {
            lines.push(/*html*/`<span class="${BOUGHT_CSS_CLASS}">Bought</span>`);
        } else {
            lines.push(/*html*/`<span class="gold">${item.price}</span>`);
        }
        return lines;
    }

    /**
     * 
     * @param {ItemShopChoice} item 
     * @param {HTMLElement} element 
     */
    _setItemChoiceElementProperties(item, element) {
        if (item.bought) {
            element.dataset.bought = 'bought';
        }
    }

}