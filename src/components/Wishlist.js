import React, { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/Wishlist.css';
import '../styles/Home.css';

function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const userDocRef = doc(db, 'users', auth.currentUser.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists() && userDoc.data().wishlist) {
        const wishlistIds = userDoc.data().wishlist;
        
        const items = await Promise.all(
          wishlistIds.map(async (itemId) => {
            const itemDoc = await getDoc(doc(db, 'items', itemId));
            return itemDoc.exists() ? { id: itemDoc.id, ...itemDoc.data() } : null;
          })
        );
        
        setWishlistItems(items.filter(item => item !== null));
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <div>
      <nav className="navbar">
        <div className="nav-content">
          <h1 className="logo" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>BullsXchange</h1>
          <div className="nav-links">
            <Link to="/add" className="nav-link">+ Add Item</Link>
            <Link to="/wishlist" className="nav-link">Wishlist</Link>
            <Link to="/profile" className="nav-link">Profile</Link>
            <button onClick={handleLogout} className="nav-link btn-logout">Logout</button>
          </div>
        </div>
      </nav>

      <div className="wishlist-container">
        <h1>My Wishlist</h1>

        {loading ? (
          <div className="loading">Loading wishlist...</div>
        ) : (
          <div className="wishlist-grid">
            {wishlistItems.length === 0 ? (
              <div className="no-items">
                <p>Your wishlist is empty</p>
                <button onClick={() => navigate('/')} className="btn-primary">Browse Items</button>
              </div>
            ) : (
              wishlistItems.map(item => (
                <div key={item.id} className="wishlist-card" onClick={() => navigate(`/item/${item.id}`)}>
                  <div className="wishlist-image">
                    <div className="placeholder-image">
                      <span>{item.category.charAt(0).toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="wishlist-info">
                    <h3>{item.title}</h3>
                    <p className="wishlist-category">{item.category} • {item.size}</p>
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

export default Wishlist;