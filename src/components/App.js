// Import two React Hooks: useState (LO8) to remember data, useRef (LO10) to reach a DOM element
import { useState, useRef } from "react";

// ===================================================================
// STATIC DATA (never changes, so it lives OUTSIDE the components - LO9)
// ===================================================================

// List of categories the user can choose from.
// value = the code we store, label = the text we show
const categories = [
  { value: "clothes", label: "Clothes" },
  { value: "documents", label: "Documents" },
  { value: "toiletries", label: "Toiletries" },
  { value: "gadgets", label: "Gadgets" },
  { value: "other", label: "Other" },
];

// The items shown when the app first loads.
// Each item is an object: id (unique), description, quantity, packed (true/false), category
const initialItems = [
  { id: 1, description: "Passport", quantity: 1, packed: true, category: "documents" },
  { id: 2, description: "Shirt", quantity: 5, packed: false, category: "clothes" },
  { id: 3, description: "Pants", quantity: 2, packed: false, category: "clothes" },
  { id: 4, description: "Phone charger", quantity: 1, packed: false, category: "gadgets" },
];

// Helper function: give it a category value (e.g. "clothes"),
// it returns the matching category object (with its label).
function getCategory(value) {
  // .filter() keeps only categories whose value matches -> [0] takes the first one
  const found = categories.filter((cat) => cat.value === value)[0];
  // If nothing matched, use "Other" (index 4) so the app never crashes
  if (found) return found;
  return categories[4];
}

// ===================================================================
// REUSABLE BUTTON COMPONENT (props.children + default props - LO6)
// ===================================================================

// children = whatever is written between <Button> and </Button>
// variant = "primary" by default, type = "button" by default (default prop values)
function Button({ children, onClick, variant = "primary", type = "button" }) {
  // Pick the CSS class depending on the variant (ternary operator - LO4)
  const variantClass =
    variant === "ghost"
      ? "btn btn-ghost"
      : variant === "danger"
      ? "btn btn-danger"
      : "btn btn-primary";

  return (
    // onClick is a function passed in as a prop (LO6)
    <button type={type} className={variantClass} onClick={onClick}>
      {children}
    </button>
  );
}

// ===================================================================
// LOGO (header at the top)
// ===================================================================
function Logo() {
  return (
    // <header> is a semantic HTML tag (LO7)
    <header className="logo">
      <p className="logo-eyebrow">Trip checklist</p>
      <h1>My Travel List</h1>
      <p className="tagline">Pack smart. Travel light.</p>
    </header>
  );
}

// ===================================================================
// FORM (add a new item)
// ===================================================================

// onAddItems is a function received from App (child-to-parent communication - LO12)
function Form({ onAddItems }) {
  // Controlled inputs: each input's value is stored in state (LO10)
  const [description, setDescription] = useState(""); // text typed by the user
  const [quantity, setQuantity] = useState(1); // number chosen in the dropdown
  const [category, setCategory] = useState("clothes"); // radio button chosen

  // A ref pointing to the text <input>, so we can put the cursor back in it (LO10)
  const inputRef = useRef(null);

  // Runs when the form is submitted (Add button or Enter key)
  function handleSubmit(e) {
    // Stop the page from reloading (normal HTML form behaviour - LO11)
    e.preventDefault();

    // If the description is empty (or only spaces), do nothing
    if (!description.trim()) return;

    // Build the new item object from the current state
    const newItem = {
      id: Date.now(), // current time in ms = a unique id
      description: description.trim(), // remove extra spaces at the start/end
      quantity, // same as quantity: quantity
      packed: false, // new items are not packed yet
      category, // same as category: category
    };

    // Send the new item up to App, which adds it to the items state
    onAddItems(newItem);

    // Reset the form back to its default values
    setDescription("");
    setQuantity(1);

    // inputRef.current is the real <input> element -> put the cursor back in it
    inputRef.current.focus();
  }

  return (
    // onSubmit calls handleSubmit when the form is submitted
    <form className="add-form" onSubmit={handleSubmit}>
      <h3>What do you need to pack?</h3>

      <div className="form-row">
        {/* Quantity dropdown: value comes from state, onChange updates state */}
        <select
          value={quantity}
          // e.target.value is a string, so convert it to a number
          onChange={(e) => setQuantity(Number(e.target.value))}
        >
          {/* Make an array [1, 2, ... 20] and .map() each number to an <option> (LO4) */}
          {Array.from({ length: 20 }, (_, i) => i + 1).map((num) => (
            <option value={num} key={num}>
              {num}
            </option>
          ))}
        </select>

        {/* Text input: controlled by the description state */}
        <input
          type="text"
          placeholder="Item..."
          value={description}
          ref={inputRef} // connect the ref to this input
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Our reusable Button. type="submit" so clicking it submits the form */}
        <Button type="submit">Add</Button>
      </div>

      {/* Category radio buttons (LO10 enhancement) */}
      <div className="categories">
        {/* Loop through the categories array and make one radio per category */}
        {categories.map((cat) => (
          <label
            key={cat.value}
            // The selected one gets an extra "chip-active" class to colour it
            className={category === cat.value ? "chip chip-active" : "chip"}
          >
            <input
              type="radio"
              name="category" // same name = only one can be selected
              value={cat.value}
              checked={category === cat.value} // controlled by state
              onChange={(e) => setCategory(e.target.value)}
            />
            {cat.label}
          </label>
        ))}
      </div>
    </form>
  );
}

// ===================================================================
// PACKING LIST (shows all the items)
// ===================================================================

// Receives the items and all the handler functions from App as props
function PackingList({
  items,
  onDeleteItem,
  onToggleItem,
  onUpdateQuantity,
  onMarkAll,
  onClearList,
}) {
  // Local state: only this component needs it, so it stays here (LO12)
  const [search, setSearch] = useState(""); // search box text
  const [sortBy, setSortBy] = useState("input"); // chosen sort option
  const [filter, setFilter] = useState("all"); // chosen tab: all / unpacked / packed

  // Derived state (calculated, not stored - LO12)
  // Step 1: keep items that match the chosen tab
  const filteredItems = items.filter((item) => {
    if (filter === "packed") return item.packed; // only packed
    if (filter === "unpacked") return !item.packed; // only not packed
    return true; // "all" -> keep everything
  });

  // Step 2: keep items whose description contains the search text (ignore upper/lower case)
  const searchedItems = filteredItems.filter((item) =>
    item.description.toLowerCase().includes(search.toLowerCase())
  );

  // Step 3: sort. .slice() makes a copy first so we never change the original array
  let sortedItems;
  if (sortBy === "input") sortedItems = searchedItems; // keep the order they were added
  if (sortBy === "description")
    sortedItems = searchedItems
      .slice()
      .sort((a, b) => a.description.localeCompare(b.description)); // A -> Z
  if (sortBy === "quantity")
    sortedItems = searchedItems.slice().sort((a, b) => b.quantity - a.quantity); // big -> small
  if (sortBy === "packed")
    sortedItems = searchedItems
      .slice()
      .sort((a, b) => Number(a.packed) - Number(b.packed)); // not packed first
  if (sortBy === "category")
    sortedItems = searchedItems
      .slice()
      .sort((a, b) => a.category.localeCompare(b.category)); // category A -> Z

  // Count items for the tab labels
  const numUnpacked = items.filter((item) => !item.packed).length;
  const numPacked = items.filter((item) => item.packed).length;

  // Data for the three tabs, so we can .map() them
  const filters = [
    { value: "all", label: "All (" + items.length + ")" },
    { value: "unpacked", label: "To pack (" + numUnpacked + ")" },
    { value: "packed", label: "Packed (" + numPacked + ")" },
  ];

  return (
    // <main> is a semantic tag for the main content (LO7)
    <main className="list">
      <div className="toolbar">
        {/* The three filter tabs */}
        <div className="tabs">
          {filters.map((f) => (
            <button
              key={f.value}
              // Highlight the tab that is currently selected
              className={filter === f.value ? "tab tab-active" : "tab"}
              // Inline arrow function so we can pass f.value
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="actions">
          {/* Search box (controlled input) */}
          <input
            type="text"
            className="search"
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {/* Sort dropdown (controlled select) */}
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="input">Sort by input order</option>
            <option value="description">Sort by description</option>
            <option value="quantity">Sort by quantity</option>
            <option value="packed">Sort by packed status</option>
            <option value="category">Sort by category</option>
          </select>
        </div>
      </div>

      {/* Only show the <ul> if there is at least one item to show (&& - LO4) */}
      {sortedItems.length > 0 && (
        <ul>
          {/* One <Item> per item. key = unique id so React can track each one (LO4) */}
          {sortedItems.map((item) => (
            <Item
              item={item}
              key={item.id}
              onDeleteItem={onDeleteItem}
              onToggleItem={onToggleItem}
              onUpdateQuantity={onUpdateQuantity}
            />
          ))}
        </ul>
      )}

      {/* Message when the whole list is empty */}
      {items.length === 0 && (
        <p className="empty">Your list is empty. Add your first item above.</p>
      )}

      {/* Message when there are items, but none match the search/tab */}
      {items.length > 0 && sortedItems.length === 0 && (
        <p className="empty">
          {search ? 'No items match "' + search + '"' : "Nothing here yet"}
        </p>
      )}

      {/* Bottom buttons, only shown when there are items */}
      {items.length > 0 && (
        <div className="bulk-actions">
          {/* Arrow function so we can pass true/false to onMarkAll */}
          <Button variant="ghost" onClick={() => onMarkAll(true)}>
            Pack all
          </Button>
          <Button variant="ghost" onClick={() => onMarkAll(false)}>
            Unpack all
          </Button>
          <Button variant="danger" onClick={onClearList}>
            Clear list
          </Button>
        </div>
      )}
    </main>
  );
}

// ===================================================================
// ITEM (one row in the list)
// ===================================================================
function Item({ item, onDeleteItem, onToggleItem, onUpdateQuantity }) {
  // Get the label for this item's category
  const cat = getCategory(item.category);

  return (
    // Packed items get an extra "packed" class (conditional rendering - LO11)
    <li className={item.packed ? "item packed" : "item"}>
      {/* Checkbox: ticked if packed. Clicking it toggles packed in App */}
      <input
        type="checkbox"
        checked={item.packed}
        onChange={() => onToggleItem(item.id)}
      />

      <div className="item-info">
        {/* Inline style: cross out the name when packed (LO5 + LO11) */}
        <span
          className="item-name"
          style={item.packed ? { textDecoration: "line-through" } : {}}
        >
          {item.description}
        </span>
        {/* Coloured category tag, e.g. class "tag tag-clothes" */}
        <span className={"tag tag-" + cat.value}>
          {cat.label}
        </span>
      </div>

      {/* Quantity stepper: − number + */}
      <div className="qty">
        <button
          className="qty-btn"
          onClick={() => onUpdateQuantity(item.id, -1)} // decrease by 1
          disabled={item.quantity === 1} // can't go below 1 (like LO9 Activity 2c)
          title="Decrease"
        >
          −
        </button>
        <span className="qty-value">{item.quantity}</span>
        <button
          className="qty-btn"
          onClick={() => onUpdateQuantity(item.id, 1)} // increase by 1
          title="Increase"
        >
          +
        </button>
      </div>

      {/* Delete button: removes this item in App */}
      <button
        className="delete-btn"
        onClick={() => onDeleteItem(item.id)}
        title="Delete item"
      >
        Delete
      </button>
    </li>
  );
}

// ===================================================================
// STATS (footer with progress)
// ===================================================================
function Stats({ items }) {
  // Early return: if there are no items, show a simple message only
  if (!items.length)
    return (
      <footer className="stats">
        <em>Start adding some items to your packing list</em>
      </footer>
    );

  // Derived from the items state, so no extra state is needed (LO12)
  const numItems = items.length; // how many items
  const numPacked = items.filter((item) => item.packed).length; // how many packed
  const percentage = Math.round((numPacked / numItems) * 100); // % packed, rounded

  // reduce() adds up all quantities into one number (LO9)
  // total starts at 0, then adds each item's quantity
  const totalPieces = items.reduce((total, item) => total + item.quantity, 0);

  // Same idea, but only add the quantity if the item is packed
  const packedPieces = items.reduce(
    (total, item) => (item.packed ? total + item.quantity : total),
    0
  );

  return (
    <footer className="stats">
      <div className="stats-inner">
        {/* Different message when everything is packed (ternary - LO4) */}
        <p className="stats-message">
          {percentage === 100
            ? "You got everything! Ready to go!"
            : "You have " +
              numItems +
              " items in the list. You already packed " +
              numPacked +
              " (" +
              percentage +
              "%)."}
        </p>

        {/* Progress bar: the inner bar's width is set with an inline style (LO5) */}
        <div className="progress">
          <div className="progress-bar" style={{ width: percentage + "%" }} />
        </div>

        {/* Three small stat boxes */}
        <div className="stat-cards">
          <div className="stat-card">
            <span className="stat-number">{numItems}</span>
            <span className="stat-label">Items</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">
              {packedPieces}/{totalPieces}
            </span>
            <span className="stat-label">Pieces packed</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{percentage}%</span>
            <span className="stat-label">Done</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ===================================================================
// APP (parent of everything - holds the shared state)
// ===================================================================
function App() {
  // State lifted up to App so Form, PackingList and Stats can all share it (LO12)
  const [items, setItems] = useState(initialItems);

  // Add a new item: make a NEW array with the old items + the new one (spread - LO9)
  function handleAddItems(item) {
    setItems((items) => [...items, item]);
  }

  // Delete: keep every item EXCEPT the one with this id
  function handleDeleteItem(id) {
    setItems((items) => items.filter((item) => item.id !== id));
  }

  // Toggle packed: copy the matching item and flip packed (true <-> false)
  function handleToggleItem(id) {
    setItems((items) =>
      items.map((item) =>
        item.id === id ? { ...item, packed: !item.packed } : item
      )
    );
  }

  // Change quantity by +1 or -1. change is 1 or -1
  function handleUpdateQuantity(id, change) {
    setItems((items) =>
      items.map((item) => {
        // Not the item we clicked -> return it unchanged
        if (item.id !== id) return item;
        // Work out the new quantity
        let newQuantity = item.quantity + change;
        // Never allow less than 1
        if (newQuantity < 1) newQuantity = 1;
        // Return a copy of the item with the new quantity
        return { ...item, quantity: newQuantity };
      })
    );
  }

  // Pack all (packed = true) or unpack all (packed = false)
  function handleMarkAll(packed) {
    // Copy every item and set packed to the same value
    setItems((items) => items.map((item) => ({ ...item, packed: packed })));
  }

  // Clear the whole list, after asking the user to confirm
  function handleClearList() {
    if (!items.length) return; // nothing to clear
    const confirmed = window.confirm(
      "Are you sure you want to delete all items?"
    ); // true if the user clicks OK
    if (confirmed) setItems([]); // replace with an empty array
  }

  return (
    <div className="app">
      <Logo />
      {/* container = centred white cards area */}
      <div className="container">
        {/* Pass the add function down to Form */}
        <Form onAddItems={handleAddItems} />
        {/* Pass items + all the handler functions down to PackingList */}
        <PackingList
          items={items}
          onDeleteItem={handleDeleteItem}
          onToggleItem={handleToggleItem}
          onUpdateQuantity={handleUpdateQuantity}
          onMarkAll={handleMarkAll}
          onClearList={handleClearList}
        />
      </div>
      {/* Stats only needs to read the items */}
      <Stats items={items} />
    </div>
  );
}

// Export App so index.js can import and render it
export default App;
