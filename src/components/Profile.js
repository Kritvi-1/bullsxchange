import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/Profile.css';
import '../styles/Home.css';

function Profile() {
  const [userItems, setUserItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserItems();
  }, []);

  const fetchUserItems = async () => {
    try {
      const q = query(
        collection(db, 'items'),
        where('userId', '==', auth.currentUser.uid)
      );
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUserItems(items);
    } catch (error) {
      console.error('Error fetching user items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteDoc(doc(db, 'items', itemId));
        setUserItems(userItems.filter(item => item.id !== itemId));
      } catch (error) {
        console.error('Error deleting item:', error);
      }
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

      <div className="profile-container">
        <div className="profile-header">
          <h1>My Profile</h1>
          <p className="profile-email">{auth.currentUser.email}</p>
        </div>

        <div className="profile-section">
          <h2>My Listings ({userItems.length})</h2>
          
          {loading ? (
            <div className="loading">Loading your items...</div>
          ) : (
            <div className="profile-items-grid">
              {userItems.length === 0 ? (
                <div className="no-items">
                  <p>You haven't listed any items yet</p>
                  <button onClick={() => navigate('/add')} className="btn-primary">Add Your First Item</button>
                </div>
              ) : (
                userItems.map(item => (
                  <div key={item.id} className="profile-item-card">
                    <div className="profile-item-image" onClick={() => navigate(`/item/${item.id}`)}>
                      <div className="placeholder-image">
                        <span>{item.category.charAt(0).toUpperCase()}</span>
                      </div>
                    </div>
                    <div className="profile-item-info">
                      <h3>{item.title}</h3>
                      <p>{item.category} • {item.size}</p>
                      <button onClick={() => handleDelete(item.id)} className="btn-delete">Delete</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;