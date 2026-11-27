import { useRef, useState } from "react";

const categories = ["Clothes", "Documents", "Toiletries", "Gadgets", "Other"];

export default function App() {
  const [items, setItems] = useState([]);

  function handleAddItem(item) {
    setItems((items) => [...items, item]);
  }

  function handleDeleteItem(id) {
    setItems((items) => items.filter((item) => item.id !== id));
  }

  function handleToggleItem(id) {
    setItems((items) =>
      items.map((item) => item.id === id ? { ...item, packed: !item.packed } : item)
    );
  }

  function handleUpdateQuantity(id, change) {
    setItems((items) =>
      items.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity + change) } : item
      )
    );
  }

  function handleMarkAll(packed) {
    setItems((items) => items.map((item) => ({ ...item, packed })));
  }

  function handleClearList() {
    if (window.confirm("Are you sure you want to delete all items?")) setItems([]);
  }

  return (
    <div className="app">
      <Logo />
      <div className="container">
        <Form onAddItem={handleAddItem} />
        <PackingList
          items={items}
          onDeleteItem={handleDeleteItem}
          onToggleItem={handleToggleItem}
          onUpdateQuantity={handleUpdateQuantity}
          onMarkAll={handleMarkAll}
          onClearList={handleClearList}
        />
      </div>
      <Stats items={items} />
    </div>
  );
}

function Logo() {
  return (
    <header className="logo">
      <p className="logo-eyebrow">Trip checklist</p>
      <h1>My Travel List</h1>
      <p className="tagline">Pack smart. Travel light.</p>
    </header>
  );
}

function Form({ onAddItem }) {
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [category, setCategory] = useState("clothes");
  const inputRef = useRef(null);

  function handleSubmit(e) {
    e.preventDefault();
    const name = description.trim();
    if (!name) return;

    onAddItem({ id: Date.now(), description: name, quantity, packed: false, category });
    setDescription("");
    setQuantity(1);
    inputRef.current.focus();
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <h3>What do you need to pack?</h3>
      <div className="form-row">
        <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
          {Array.from({ length: 20 }, (_, index) => index + 1).map((number) => (
            <option key={number} value={number}>{number}</option>
          ))}
        </select>
        <input
          type="text" placeholder="Item..." ref={inputRef}
          value={description} onChange={(e) => setDescription(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">Add</button>
      </div>
      <div className="categories">
        {categories.map((label) => {
          const value = label.toLowerCase();
          return (
            <label key={value} className={category === value ? "chip chip-active" : "chip"}>
              <input
                type="radio" name="category" value={value}
                checked={category === value} onChange={(e) => setCategory(e.target.value)}
              />
              {label}
            </label>
          );
        })}
      </div>
    </form>
  );
}

function PackingList({ items, onDeleteItem, onToggleItem, onUpdateQuantity, onMarkAll, onClearList }) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("input");
  const [filter, setFilter] = useState("all");

  const packedCount = items.filter((item) => item.packed).length;
  const filters = [
    { value: "all", label: `All (${items.length})` },
    { value: "unpacked", label: `To pack (${items.length - packedCount})` },
    { value: "packed", label: `Packed (${packedCount})` },
  ];
  const searchText = search.toLowerCase();
  const visibleItems = items.filter((item) => {
    if (filter === "packed" && !item.packed) return false;
    if (filter === "unpacked" && item.packed) return false;
    return item.description.toLowerCase().includes(searchText);
  });

  if (sortBy === "description") visibleItems.sort((a, b) => a.description.localeCompare(b.description));
  if (sortBy === "quantity") visibleItems.sort((a, b) => b.quantity - a.quantity);
  if (sortBy === "packed") visibleItems.sort((a, b) => Number(a.packed) - Number(b.packed));
  if (sortBy === "category") visibleItems.sort((a, b) => a.category.localeCompare(b.category));

  let emptyMessage = "Nothing here yet";
  if (!items.length) emptyMessage = "Your list is empty. Add your first item above.";
  else if (search) emptyMessage = `No items match "${search}"`;

  return (
    <main className="list">
      <div className="toolbar">
        <div className="tabs">
          {filters.map(({ value, label }) => (
            <button
              key={value} className={filter === value ? "tab tab-active" : "tab"}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="actions">
          <input
            type="text" className="search" placeholder="Search items..."
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="input">Sort by input order</option>
            <option value="description">Sort by description</option>
            <option value="quantity">Sort by quantity</option>
            <option value="packed">Sort by packed status</option>
            <option value="category">Sort by category</option>
          </select>
        </div>
      </div>
      {visibleItems.length ? (
        <ul>
          {visibleItems.map((item) => (
            <Item
              key={item.id} item={item}
              onToggleItem={onToggleItem}
              onDeleteItem={onDeleteItem}
              onUpdateQuantity={onUpdateQuantity}
            />
          ))}
        </ul>
      ) : (
        <p className="empty">{emptyMessage}</p>
      )}
      {items.length > 0 && (
        <div className="bulk-actions">
          <button className="btn btn-ghost" onClick={() => onMarkAll(true)}>Pack all</button>
          <button className="btn btn-ghost" onClick={() => onMarkAll(false)}>Unpack all</button>
          <button className="btn btn-danger" onClick={onClearList}>Clear list</button>
        </div>
      )}
    </main>
  );
}

function Item({ item, onToggleItem, onDeleteItem, onUpdateQuantity }) {
  const matchingCategories = categories.filter((label) => label.toLowerCase() === item.category);
  const category = matchingCategories[0] || "Other";

  return (
    <li className={item.packed ? "item packed" : "item"}>
      <input type="checkbox" checked={item.packed} onChange={() => onToggleItem(item.id)} />
      <div className="item-info">
        <span className="item-name" style={{ textDecoration: item.packed ? "line-through" : "none" }}>
          {item.description}
        </span>
        <span className={`tag tag-${category.toLowerCase()}`}>{category}</span>
      </div>
      <div className="qty">
        <button
          className="qty-btn" title="Decrease" disabled={item.quantity === 1}
          onClick={() => onUpdateQuantity(item.id, -1)}
        >
          −
        </button>
        <span className="qty-value">{item.quantity}</span>
        <button className="qty-btn" title="Increase" onClick={() => onUpdateQuantity(item.id, 1)}>+</button>
      </div>
      <button className="delete-btn" title="Delete item" onClick={() => onDeleteItem(item.id)}>
        Delete
      </button>
    </li>
  );
}

function Stats({ items }) {
  const total = items.length;
  if (!total) {
    return <footer className="stats"><em>Start adding some items to your packing list</em></footer>;
  }

  const packed = items.filter((item) => item.packed);
  const percentage = Math.round((packed.length / total) * 100);
  const totalPieces = items.reduce((count, item) => count + item.quantity, 0);
  const packedPieces = packed.reduce((count, item) => count + item.quantity, 0);
  const stats = [
    { label: "Items", value: total },
    { label: "Pieces packed", value: `${packedPieces}/${totalPieces}` },
    { label: "Done", value: `${percentage}%` },
  ];

  return (
    <footer className="stats">
      <div className="stats-inner">
        <p className="stats-message">
          {percentage === 100
            ? "You got everything! Ready to go!"
            : `You have ${total} items in the list. You already packed ${packed.length} (${percentage}%).`}
        </p>
        <div className="progress">
          <div className="progress-bar" style={{ width: `${percentage}%` }} />
        </div>
        <div className="stat-cards">
          {stats.map(({ label, value }) => (
            <div className="stat-card" key={label}>
              <span className="stat-number">{value}</span>
              <span className="stat-label">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
