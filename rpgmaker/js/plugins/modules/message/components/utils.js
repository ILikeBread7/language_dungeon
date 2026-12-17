/**
 * @template {HTMLElement} T
 * @typedef {import('../../common/helpers/hideable_openable.js').HideableOpenable<T>} HideableOpenable<T>
 */

/**
 * @typedef {import('./choices_list.js').ChoiceListChoice} ChoiceListChoice
 */

/**
 * 
 * @param {HideableOpenable<import('./choices_list.js').ChoicesListComponent>} choicesList
 * @param {[ChoiceListChoice]} options 
 * @param {number} [defaultIndex] 
 * 
 */
export async function takeOneChoice(choicesList, options, defaultIndex) {
    choicesList.element.choicesListSetChoices(options);
    choicesList.element.choicesListRefreshVisibleAndEnabledOptions();
    choicesList.element.choicesListActivate();
    choicesList.element.choicesListSelectOption(defaultIndex);
    choicesList.showAndOpen();
    const choice = await choicesList.element.choicesListTakeChoice();
    choicesList.element.choicesListDeactivate();
    await choicesList.closeAndHide();
    return choice;
}

/**
 * 
 * @param {HideableOpenable<import('./message_box.js').MessageBoxComponent>} messageBox
 * @param {string} text 
 * 
 */
export async function displaySingleMessage(messageBox, text) {
    messageBox.showAndOpen();
    await messageBox.element.messageBoxDisplayText(text);
    await messageBox.closeAndHide();
}

/**
 * 
 * @param {HideableOpenable<import('../../menu/components/are_you_sure.js').AreYouSureComponent} areYouSure 
 * @param {import('../../menu/components/are_you_sure.js').AreYouSureOptions} options 
 */
export async function takeAreYouSure(areYouSure, options) {
    areYouSure.showAndOpen();
    const choice = await areYouSure.element.areYouSureTakeChoice(options);
    await areYouSure.closeAndHide();
    return choice;
}

/**
 * 
 * @param {number} number 
 * @param {number} min 
 * @param {number} max 
 * @returns 
 */
export function clamp(number, min, max) {
    return Math.min(Math.max(number, min), max);
}

/**
 * 
 * @param {string} cssValue css value in pixels
 */
export function getNumberFromCssPxString(cssValue) {
    if (!cssValue) {
        return;
    }
    return Number(cssValue.substring(0, cssValue.length - 2));
}

/**
 * 
 * @param {DOMRect} elementDimensions 
 * @param {DOMRect} listDimensions 
 * @param {number} scroll
 */
export function isElementAboveContainer(elementDimensions, listDimensions, scroll) {
    const realElementTop = elementDimensions.top - listDimensions.top - scroll;
    return realElementTop < 0;
}

/**
 * 
 * @param {DOMRect} elementDimensions 
 * @param {DOMRect} listDimensions 
 * @param {DOMRect} containerDimensions 
 * @param {number} scroll
 */
export function isElementBelowContainer(elementDimensions, listDimensions, containerDimensions, scroll) {
    const realElementBottom = elementDimensions.bottom - listDimensions.top - scroll;
    return realElementBottom > containerDimensions.height;
}

/**
 * Scrolls an element, by setting it's top property, to the y position, clamped between 0 and maxScroll
 * @param {HTMLElement} element 
 * @param {number} y 
 * @param {number} [maxScroll] 
 * @returns {number} The new scroll value
 */
export function scrollElementTo(element, y, maxScroll = Number.MAX_SAFE_INTEGER) {
    const scroll = clamp(y, 0, maxScroll);
    element.style.setProperty('--scroll', `${scroll}px`);
    return scroll;
}

/**
 * 
 * @param {HTMLElement} element 
 */
export function nextActiveSiblingOptionElement(element) {
    do {
        element = element.nextElementSibling;
    } while(element && !isActiveOptionElement(element));

    return element;
}

/**
 * 
 * @param {HTMLElement} element 
 */
export function previousActiveSiblingOptionElement(element) {
    do {
        element = element.previousElementSibling;
    } while(element && !isActiveOptionElement(element));

    return element;
}

/**
 * 
 * @param {HTMLElement} element 
 */
export function isActiveOptionElement(element) {
    const dataset = element.dataset;
    return !dataset.disabled && !dataset.hidden;
}

/**
 * 
 * @param {HTMLElement} startingElement 
 * @param {(element: HTMLElement) => HTMLElement|undefined} nextElementFunction 
 * @param {(element: HTMLElement) => boolean} predicate 
 * @returns {HTMLElement|undefined} The first element that fulfills the predicate, or undefined if no such element exists
 */
export function findElement(startingElement, nextElementFunction, predicate) {
    for (
        let element = startingElement;
        element;
        element = nextElementFunction(element)
    ) {
        if (predicate(element)) {
            return element;
        }
    }

    return;
}

/**
 * 
 * @param {Object<string,ChoiceListChoice>} choices 
 */
export function addChoiceIds(choices) {
    Object.values(choices)
        .forEach((choice, index) => choice.id = index + 1);
}


/**
 * 
 * @param {HTMLElement} element 
 */
export function isElementSelectable(element) {
    return (
        element
        && !element.dataset.disabled
        && !element.dataset.hidden
    );
}

/**
 * 
 * @param {import('./choices_list.js').ChoiceListOption} option 
 */
export function refreshOptionAvailability(option) {
    setOptionElementAvailability(option, option.element);
}

/**
 * 
 * @param {import('./choices_list.js').ChoiceListChoice} option 
 * @param {HTMLElement} element
 */
export function setOptionElementAvailability(option, element) {
    if (option.isVisible && !option.isVisible()) {
        element.dataset.hidden = 'hidden';
    } else {
        element.removeAttribute('data-hidden');
    }

    if (option.isEnabled && !option.isEnabled()) {
        element.dataset.disabled = 'disabled';
    } else {
        element.removeAttribute('data-disabled');
    }
}

/**
 * 
 * @param {number} value 
 */
export function countDecimals(value) {
    return String(value).split('.')[1]?.length || 0;
}

/**
 * 
 * @param {number} iconIndex 
 * @returns Icon as html string
 */
export function getIcon(iconIndex) {
    const ICON_COLUMNS = 16;
    const iconX = iconIndex % ICON_COLUMNS;
    const iconY = Math.floor(iconIndex / ICON_COLUMNS);
    return /*html*/`<div class="item-icon" style="--icon-x:${iconX};--icon-y:${iconY}"></div>`;
}