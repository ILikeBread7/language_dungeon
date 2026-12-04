import { BaseComponent } from '../../common/components/base_component.js';

const WAIT_CONTAINER_CSS_CLASS = 'wait-container';
const WAIT_PART_CSS_CLASS = 'wait-part';
const WAIT_HTML_CSS_CLASS = 'wait-html';
const WAIT_KEY_CSS_CLASS = 'wait-key';

export class WaitHelpComponent extends BaseComponent {

    static get componentDefaultTagName() {
        return 'wait-help-component';
    }

    get componentCssStyle() {
        return /*css*/`
            ${this.componentTagName} {
                & .${WAIT_PART_CSS_CLASS} {
                    --size: 4em;
                    position: relative;
                    display: inline-block;
                    width: var(--size);
                    height: var(--size);
                    border-radius: var(--size);
                    border: 0px solid;
                }

                &:not(:last-of-type) {
                    margin-right:0.5em;
                }

                & .${WAIT_HTML_CSS_CLASS} {
                    position: absolute;
                    left: 50%;
                    top: 50%;
                    transform: translate(-50%, -50%);
                }

                & .${WAIT_KEY_CSS_CLASS} {
                    position: absolute;
                    bottom: 0px;
                    left: 50%;
                    transform: translateX(-50%);
                }
            }
        `;
    }

    constructor() {
        super();

        this._container = document.createElement('div');
        this._container.classList.add(WAIT_CONTAINER_CSS_CLASS)

        this.appendChild(this._container);
    }

    /**
     * 
     * @param {[{ key: string, html: string }]} content 
     */
    waitHelpComponentSetContent(content) {
        this._container.innerHTML = '';
        for (const part of content) {
            const element = document.createElement('div');
            element.classList.add(WAIT_PART_CSS_CLASS);

            const htmlElement = document.createElement('div');
            htmlElement.classList.add(WAIT_HTML_CSS_CLASS);
            htmlElement.innerHTML = part.html;
            
            const keyElement = document.createElement('span');
            keyElement.classList.add(WAIT_KEY_CSS_CLASS);
            keyElement.innerHTML = part.key;

            element.append(
                htmlElement,
                keyElement
            );

            this._container.appendChild(element);
        }
    }

}