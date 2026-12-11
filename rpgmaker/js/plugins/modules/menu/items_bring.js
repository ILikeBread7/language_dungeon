import { ItemsChoiceBaseComponent } from './components/items_choice_base.js';

export class ItemsBringComponent extends ItemsChoiceBaseComponent {

    static get componentDefaultTagName() {
        return 'items-bring-component';
    }

    get componentCssStyle() {
        return /*css*/`
            ${this.componentTagName} {

            }
        `;
    }

    constructor() {
        super();

        this._confirmButton = document.createElement('div');
        this.appendChild(this._confirmButton);
    }

    

}