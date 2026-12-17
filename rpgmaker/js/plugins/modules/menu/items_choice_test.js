import { ITEMS_CHOICE_EVENTS, ItemsChoiceBaseComponent } from './components/items_choice_base.js';
import { ITEMS_BRING_EVENTS, ItemsBringComponent } from './components/items_bring.js';
import { ItemsShopComponent } from './components/items_shop.js';

// ItemsChoiceBaseComponent.register();
// const choice = new ItemsChoiceBaseComponent();

// ItemsBringComponent.register();
// const choice = new ItemsBringComponent();

ItemsShopComponent.register();
const choice = new ItemsShopComponent();

document.body.appendChild(choice);
choice.addEventListener(ITEMS_CHOICE_EVENTS.ITEM_CONFIRM_CURRENT, event => {
    console.log(event.detail.item);
});
choice.addEventListener(ITEMS_CHOICE_EVENTS.ITEM_EXIT, event => {
    console.log('Exit');
});
choice.addEventListener(ITEMS_BRING_EVENTS.ITEM_EXIT, event => {
    console.log(event.detail);
});

choice.itemsShopComponentSetItems({
    gold: 1200,
    itemLimit: 3,
    items: [
        [   { id: 1, bought: false, available: true, name: 'Test item 1', icon: 'Test1', explanation: 'Test item 1 explanation', price: 120 },
            { id: 2, bought: true, available: true, name: 'Test item 2', icon: 'Test2', explanation: 'Test item 2 explanation', price: 120 },
            { id: 3, bought: false, available: false, name: 'Test item 3', icon: 'Test3', explanation: 'Test item 3 explanation', price: 120 },
        ],[ { id: 4, bought: false, available: true, name: 'Test item 4', icon: 'Test4', explanation: 'Test item 4 explanation', price: 120 },
            { id: 5, bought: true, available: true, name: 'Test item 5', icon: 'Test5', explanation: 'Test item 5 explanation', price: 120 },
            { id: 6, bought: false, available: true, name: 'Test item 6', icon: 'Test6', explanation: 'Test item 6 explanation', price: 120 },
        ],[ { id: 7, bought: false, available: false, name: 'Test item 7', icon: 'Test7', explanation: 'Test item 7 explanation', price: 120 },
            { id: 8, bought: true, available: true, name: 'Test item 8', icon: 'Test8', explanation: 'Test item 8 explanation', price: 120 },
            { id: 9, bought: false, available: false, name: 'Test item 9', icon: 'Test9', explanation: 'Test item 9 explanation', price: 120 },
            { id: 10, bought: true, available: true, name: 'Test item 10', icon: 'Test10', explanation: 'Test item 10 explanation', price: 120 },
            { id: 11, bought: false, available: true, name: 'Test item 11', icon: 'Test11', explanation: 'Test item 11 explanation', price: 120 },
        ]
    ]
});

const keyListeners = {
    'ArrowLeft': () => choice.itemsChoiceComponentPreviousColumn(),
    'ArrowRight': () => choice.itemsChoiceComponentNextColumn(),
    'ArrowUp': () => choice.itemsChoiceComponentPreviousRow(),
    'ArrowDown': () => choice.itemsChoiceComponentNextRow(),
    'Enter': () => choice.itemsChoiceComponentConfirmCurrent()
};
document.addEventListener('keydown', event => {
    const listener = keyListeners[event.key];
    if (listener) {
        listener();
    }
});