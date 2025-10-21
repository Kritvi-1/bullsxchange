import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/Home.css';

function Home() {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [showBrowse, setShowBrowse] = useState(false);
  const navigate = useNavigate();

  const categories = ['all', 'tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories'];
  const sizes = ['all', 'XS', 'S', 'M', 'L', 'XL', 'XXL'];

  useEffect(() => {
    if (showBrowse) {
      fetchItems();
    }
  }, [showBrowse]);

  useEffect(() => {
    filterItems();
  }, [items, searchTerm, categoryFilter, sizeFilter]);

  const fetchItems = async () => {
    try {
      const q = query(
        collection(db, 'items'),
        where('verified', '==', true)
      );
      const querySnapshot = await getDocs(q);
      const itemsList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setItems(itemsList);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterItems = () => {
    let filtered = items;

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(item => item.category === categoryFilter);
    }

    if (sizeFilter !== 'all') {
      filtered = filtered.filter(item => item.size === sizeFilter);
    }

    setFilteredItems(filtered);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // Welcome screen
  if (!showBrowse) {
    return (
      <div className="home-container">
        <nav className="navbar">
          <div className="nav-content">
            <h1 className="logo">BullsXchange</h1>
            <div className="nav-links">
              <Link to="/wishlist" className="nav-link">Wishlist</Link>
              <Link to="/profile" className="nav-link">Profile</Link>
              <button onClick={handleLogout} className="nav-link btn-logout">Logout</button>
            </div>
          </div>
        </nav>

        <div className="welcome-screen">
          <div className="welcome-content">
            <h1>Welcome to BullsXchange</h1>
            <p>Your USF clothing exchange community</p>
            
            <div className="action-buttons">
              <button onClick={() => setShowBrowse(true)} className="action-btn browse-btn">
                <span className="btn-icon">🔍</span>
                <span className="btn-text">Browse Items</span>
                <span className="btn-subtitle">Find clothes you love</span>
              </button>
              
              <button onClick={() => navigate('/add')} className="action-btn add-btn">
                <span className="btn-icon">➕</span>
                <span className="btn-text">Add Item</span>
                <span className="btn-subtitle">List clothes to trade</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Browse screen
  return (
    <div className="home-container">
      <nav className="navbar">
        <div className="nav-content">
          <h1 className="logo" onClick={() => setShowBrowse(false)} style={{cursor: 'pointer'}}>BullsXchange</h1>
          <div className="nav-links">
            <Link to="/add" className="nav-link">+ Add Item</Link>
            <Link to="/wishlist" className="nav-link">Wishlist</Link>
            <Link to="/profile" className="nav-link">Profile</Link>
            <button onClick={handleLogout} className="nav-link btn-logout">Logout</button>
          </div>
        </div>
      </nav>

      <div className="main-content">
        <div className="filters-section">
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />

          <div className="filter-group">
            <label>Category</label>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Size</label>
            <select value={sizeFilter} onChange={(e) => setSizeFilter(e.target.value)}>
              {sizes.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading items...</div>
        ) : (
          <div className="items-grid">
            {filteredItems.length === 0 ? (
              <div className="no-items">
                <p>No items found</p>
                <Link to="/add" className="btn-primary">Add the first item</Link>
              </div>
            ) : (
              filteredItems.map(item => (
                <div key={item.id} className="item-card" onClick={() => navigate(`/item/${item.id}`)}>
                  <div className="item-image">
                    <div className="placeholder-image">
                      <span>{item.category.charAt(0).toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="item-info">
                    <h3>{item.title}</h3>
                    <p className="item-category">{item.category} • {item.size}</p>
                    <p className="item-description">{item.description.substring(0, 80)}...</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;