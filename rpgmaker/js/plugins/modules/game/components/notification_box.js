import { BaseComponent } from '../../common/components/base_component.js';

const CONTAINER_CSS_CLASS = 'notification-container';

export class NotificationBoxComponent extends BaseComponent {

    static get componentDefaultTagName() {
        return 'notification-box-component';
    }

    constructor() {
        super();

        this._container = document.createElement('div');
        this._container.classList.add(CONTAINER_CSS_CLASS);

        this.appendChild(this._container);
    }

    /**
     * 
     * @param {string} content 
     */
    notificationBoxComponentSetContent(content) {
        this._container.innerHTML = content;
    }

}