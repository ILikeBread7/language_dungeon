import { ItemsChoiceBaseComponent } from './components/items_choice_base.js';

ItemsChoiceBaseComponent.register();
const choice = new ItemsChoiceBaseComponent();
document.body.appendChild(choice);

choice.itemsChoiceComponentSetItems({
    gold: 1200,
    items: [
        [   { available: true, name: 'Test item 1', icon: 'Test1', explanation: 'Test item 1 explanation', price: 120 },
            { available: true, name: 'Test item 2', icon: 'Test2', explanation: 'Test item 2 explanation', price: 120 },
            { available: false, name: 'Test item 3', icon: 'Test3', explanation: 'Test item 3 explanation', price: 120 },
        ],[ { available: true, name: 'Test item 4', icon: 'Test4', explanation: 'Test item 4 explanation', price: 120 },
            { available: true, name: 'Test item 5', icon: 'Test5', explanation: 'Test item 5 explanation', price: 120 },
            { available: true, name: 'Test item 6', icon: 'Test6', explanation: 'Test item 6 explanation', price: 120 },
        ],[ { available: false, name: 'Test item 7', icon: 'Test7', explanation: 'Test item 7 explanation', price: 120 },
            { available: true, name: 'Test item 8', icon: 'Test8', explanation: 'Test item 8 explanation', price: 120 },
            { available: false, name: 'Test item 9', icon: 'Test9', explanation: 'Test item 9 explanation', price: 120 },
            { available: true, name: 'Test item 10', icon: 'Test10', explanation: 'Test item 10 explanation', price: 120 },
            { available: true, name: 'Test item 11', icon: 'Test11', explanation: 'Test item 11 explanation', price: 120 },
        ]
    ]
});

const keyListeners = {
    'ArrowLeft': () => choice.itemsChoiceComponentPreviousColumn(),
    'ArrowRight': () => choice.itemsChoiceComponentNextColumn(),
    'ArrowUp': () => choice.itemsChoiceComponentPreviousRow(),
    'ArrowDown': () => choice.itemsChoiceComponentNextRow(),
};
document.addEventListener('keydown', event => {
    const listener = keyListeners[event.key];
    if (listener) {
        listener();
    }
});