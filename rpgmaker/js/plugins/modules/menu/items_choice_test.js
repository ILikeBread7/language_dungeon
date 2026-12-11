import { ItemsChoiceComponent } from './components/items_choice.js';

ItemsChoiceComponent.register();
const choice = new ItemsChoiceComponent();
document.body.appendChild(choice);

choice.itemsChoiceComponentSetItems({
    gold: 1200,
    items: [
        [
            { name: 'Test item 1', explanation: 'Test item 1 explanation', price: 120 },
            { name: 'Test item 2', explanation: 'Test item 2 explanation', price: 120 },
            { name: 'Test item 3', explanation: 'Test item 3 explanation', price: 120 },
        ],
        [
            { name: 'Test item 4', explanation: 'Test item 4 explanation', price: 120 },
            { name: 'Test item 5', explanation: 'Test item 5 explanation', price: 120 },
            { name: 'Test item 6', explanation: 'Test item 6 explanation', price: 120 },
        ],
        [
            { name: 'Test item 7', explanation: 'Test item 7 explanation', price: 120 },
            { name: 'Test item 8', explanation: 'Test item 8 explanation', price: 120 },
            { name: 'Test item 9', explanation: 'Test item 9 explanation', price: 120 },
            { name: 'Test item 10', explanation: 'Test item 10 explanation', price: 120 },
            { name: 'Test item 11', explanation: 'Test item 11 explanation', price: 120 },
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