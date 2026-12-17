import { BaseComponent } from '../../common/components/base_component.js';
import { PromiseResolve } from '../../common/helpers/promise_resolve.js';

/**
 * @typedef {{ id: number, name: string, icon: string, explanation: string, available: boolean }} ItemChoice
 * @typedef {{ items: [[ItemChoice]] }} ItemChoices
 */

export const ITEMS_CHOICE_EVENTS = /** @type {const} */ Object.freeze({
    ITEM_CONFIRM_CURRENT: 'itemconfirmcurrent',
    ITEM_CONFIRM_CHOICES: 'itemconfirmchoices',
    ITEM_EXIT: 'itemexit'
});

export const ITEMS_CONTAINER_CSS_CLASS = 'items-container';
export const ITEM_HEADLINES_CSS_CLASS = 'item-headlines';
export const ITEM_CSS_CLASS = 'item';
export const COLUMN_CSS_CLASS = 'column';
export const INFO_CSS_CLASS = 'info';
export const EXPLANATION_CSS_CLASS = 'explanation';
export const CONFIRM_CSS_CLASS = 'confirm';

export class ItemsChoiceBaseComponent extends BaseComponent {

    static get componentDefaultTagName() {
        return 'items-choice-component';
    }

    get componentCssStyle() {
        return /*css*/`
            ${this.componentTagName} {
                & .${EXPLANATION_CSS_CLASS} {
                    position: absolute;
                    right: 0px;
                    top: 0px;
                    background: hsla(59deg, 50%, 80%, 0.5);
                    height: 100%;
                }
    
                & .${EXPLANATION_CSS_CLASS},
                & .${ITEM_HEADLINES_CSS_CLASS},
                & .${ITEMS_CONTAINER_CSS_CLASS} {
                    width: 50%;
                    display: block;
                }

                & .${ITEM_HEADLINES_CSS_CLASS},
                & .${ITEMS_CONTAINER_CSS_CLASS} {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    text-align: center;
                }
    
                & .${INFO_CSS_CLASS} {
                    position: absolute;
                    bottom: 0px;
                    left: 50%;
                }

                & .${CONFIRM_CSS_CLASS} {
                    cursor: pointer;
                    background: red;
                    text-align: center;

                    --width: 25%;
                    width: var(--width);
                    margin-left: calc((50% - var(--width)) / 2);

                    &[data-selected="selected"] {
                        background: orange;
                    }
                }

                & .${ITEM_CSS_CLASS} {
                    cursor: pointer;

                    &[data-disabled="disabled"] {
                        background: gray;
                        color: blue;
                    }

                    &[data-selected="selected"] {
                        background: yellow;
                    }
                }
            }
        `;
    }

    constructor() {
        super();
        this._promiseResolve = new PromiseResolve();

        this._itemHeadlines = document.createElement('div');
        this._itemHeadlines.classList.add(ITEM_HEADLINES_CSS_CLASS);
        [ 'Range', 'Area', 'General' ].forEach(headline => {
            const element = document.createElement('div');
            element.innerHTML = headline;
            this._itemHeadlines.appendChild(element);
        });

        this._itemsContainer = document.createElement('div');
        this._itemsContainer.classList.add(ITEMS_CONTAINER_CSS_CLASS);

        this._confirm = document.createElement('div');
        this._confirm.classList.add(CONFIRM_CSS_CLASS);
        this._confirm.innerHTML = 'Confirm';
        this._addConfirmEventListeners();

        this._explanationDiv = document.createElement('div');
        this._explanationDiv.classList.add(EXPLANATION_CSS_CLASS);

        this._infoDiv = document.createElement('div');
        this._infoDiv.classList.add(INFO_CSS_CLASS);

        this.append(
            this._itemHeadlines,
            this._itemsContainer,
            this._confirm,
            this._explanationDiv,
            this._infoDiv
        );
    }

    /**
     * 
     * @param {ItemChoices} choices 
     */
    itemsChoiceComponentSetItems(choices) {
        let firstItem;
        let lastSelectedItem;
        this._itemsContainer.innerHTML = '';
        choices.items.forEach((column, columnIndex) => {
            const columnElement = document.createElement('div');
            columnElement.classList.add(COLUMN_CSS_CLASS);
            column.forEach((item, rowIndex) => {
                const itemElement = document.createElement('div');
                firstItem ||= itemElement;
                itemElement.classList.add(ITEM_CSS_CLASS);
                itemElement.dataset.columnIndex = columnIndex;
                itemElement.dataset.rowIndex = rowIndex;
                itemElement.dataset.itemId = item.id;
                if (!item.available) {
                    itemElement.dataset.disabled = 'disabled';
                }
                if (!lastSelectedItem && this._selected && this._selected.column === columnIndex && this._selected.row === rowIndex) {
                    lastSelectedItem = itemElement;
                }
                this._setItemChoiceElementProperties(item, itemElement);
                itemElement.innerHTML = item.icon;
                this._addItemEventListeners(itemElement);
                columnElement.appendChild(itemElement);
            });
            this._itemsContainer.appendChild(columnElement);
        });

        this._items = choices.items;
        if (this._selected && !lastSelectedItem) {
            this._selectConfirm();
        } else {
            this._selectItem(lastSelectedItem || firstItem);
        }
    }

    /**
     * 
     * @param {ItemChoice} item 
     * @param {HTMLElement} element 
     */
    _setItemChoiceElementProperties(item, element) {
        // to be overridden
    }

    itemsChoiceComponentNextRow() {
        const columnLength = this._items[this._selected.column].length;
        
        if (this._selected.row >= columnLength) {
            this._selected.row = 0;
            this._selectItemBySelectedIndexes();
            return;
        }
        
        this._selected.row++;
        if (this._selected.row >= columnLength) {
            this._selectConfirm();
            return;
        }
        
        this._selectItemBySelectedIndexes();
    }

    itemsChoiceComponentPreviousRow() {
        this._selected.row--;
        if (this._selected.row < 0) {
            const columnLength = this._items[this._selected.column].length;
            this._selected.row = columnLength;
            this._selectConfirm();
            return;
        }

        this._selectItemBySelectedIndexes();
    }

    itemsChoiceComponentNextColumn() {
        if (this._isConfirmSelected()) {
            return;
        }

        const columnsLength = this._items.length;
        this._selected.column = (this._selected.column + 1) % columnsLength;
        this._selected.row = Math.min(
            this._selected.row,
            this._items[this._selected.column].length - 1
        );
        this._selectItemBySelectedIndexes();
    }

    itemsChoiceComponentPreviousColumn() {
        if (this._isConfirmSelected()) {
            return;
        }
        
        const columnsLength = this._items.length;
        this._selected.column = (this._selected.column - 1 + columnsLength) % columnsLength;
        this._selected.row = Math.min(
            this._selected.row,
            this._items[this._selected.column].length - 1
        );
        this._selectItemBySelectedIndexes();
    }

    itemsChoiceComponentConfirmCurrent() {
        if (this._isConfirmSelected()) {
            this._confirmChoices();
            return;
        }

        this._confirmSelectedItem();
    }

    /**
     * Protected, can be overriden
     */
    _confirmSelectedItem() {
        const item = this._getCurrentSelectedItem();
        this.dispatchEvent(new CustomEvent(ITEMS_CHOICE_EVENTS.ITEM_CONFIRM_CURRENT, { detail: { item } }));
    }

    itemsChoiceComponentCancel() {
        this.dispatchEvent(new CustomEvent(ITEMS_CHOICE_EVENTS.ITEM_EXIT));
    }

    /**
     * Protected, can be overriden
     */
    _confirmChoices() {
        this.dispatchEvent(new CustomEvent(ITEMS_CHOICE_EVENTS.ITEM_CONFIRM_CHOICES));
    }

    /**
     * 
     * @param {HTMLElement} itemElement 
     */
    _selectItem(itemElement) {
        this._deselectItems();
        itemElement.dataset.selected = 'selected';
        this._selected = {
            column: Number(itemElement.dataset.columnIndex),
            row: Number(itemElement.dataset.rowIndex)
        };
        this._setExplanationDivContent();
    }

    _selectItemBySelectedIndexes() {
        const itemElement = this._getCurrentSelectedItemElement();
        this._selectItem(itemElement);
    }

    _getCurrentSelectedItemElement() {
        const { column, row } = this._selected;
        return this._itemsContainer.querySelector(`[data-column-index="${column}"][data-row-index="${row}"]`);
    }

    _selectConfirm() {
        this._deselectItems();
        this._confirm.dataset.selected = 'selected';
        const columnLength = this._items[this._selected.column].length
        this._selected.row = columnLength;
        this._explanationDiv.innerHTML = `Confirm and exit`;
    }

    _deselectItems() {
        const itemElements = this._itemsContainer.getElementsByClassName(ITEM_CSS_CLASS);
        for (const itemElement of itemElements) {
            itemElement.removeAttribute('data-selected');
        }
        this._confirm.removeAttribute('data-selected');
    }

    _isConfirmSelected() {
        return !!this._confirm.dataset.selected;
    }

    /**
     * 
     * @param {HTMLElement} itemElement 
     */
    _addItemEventListeners(itemElement) {
        itemElement.addEventListener('pointerover', event => {
            if (itemElement !== event.target) {
                return;
            }

            this._selectItem(itemElement);
        });

        itemElement.addEventListener('click', event => {
            this._selectItem(itemElement);
            this.itemsChoiceComponentConfirmCurrent();
        });
    }

    _addConfirmEventListeners() {
        this._confirm.addEventListener('pointerover', event => {
            if (this._confirm !== event.target) {
                return;
            }

            this._selectConfirm();
        });

        this._confirm.addEventListener('click', event => {
            this._selectConfirm();
            this.itemsChoiceComponentConfirmCurrent();
        });
    }

    _setExplanationDivContent() {
        const item = this._getCurrentSelectedItem();
        const lines = this._getLinesForItemExplanation(item);
        this._explanationDiv.innerHTML = lines.join(/*html*/`<br>`);
    }

    /**
     * Protected, can be overriden
     * @param {ItemChoice} item 
     */
    _getLinesForItemExplanation(item) {
        return [ item.name, item.explanation ];
    }

    _getCurrentSelectedItem() {
        const { column, row } = this._selected;
        return this._items[column][row];
    }

}