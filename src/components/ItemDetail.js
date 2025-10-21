import React, { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove, setDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { useParams, useNavigate, Link } from 'react-router-dom';
import '../styles/ItemDetail.css';
import '../styles/Home.css';

function ItemDetail() {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inWishlist, setInWishlist] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchItem();
    checkWishlist();
  }, [id]);

  const fetchItem = async () => {
    try {
      const docRef = doc(db, 'items', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setItem({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (error) {
      console.error('Error fetching item:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkWishlist = async () => {
    try {
      const userDocRef = doc(db, 'users', auth.currentUser.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists() && userDoc.data().wishlist) {
        setInWishlist(userDoc.data().wishlist.includes(id));
      }
    } catch (error) {
      console.error('Error checking wishlist:', error);
    }
  };

  const toggleWishlist = async () => {
    try {
      const userDocRef = doc(db, 'users', auth.currentUser.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          email: auth.currentUser.email,
          wishlist: [id],
          createdAt: new Date().toISOString()
        });
        setInWishlist(true);
        return;
      }
      
      if (inWishlist) {
        await updateDoc(userDocRef, {
          wishlist: arrayRemove(id)
        });
        setInWishlist(false);
      } else {
        await updateDoc(userDocRef, {
          wishlist: arrayUnion(id)
        });
        setInWishlist(true);
      }
    } catch (error) {
      console.error('Error updating wishlist:', error);
      alert('Error updating wishlist. Please try again.');
    }
  };

  const handleContact = () => {
    window.location.href = `mailto:${item.userEmail}?subject=Interest in ${item.title}`;
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!item) {
    return <div className="error">Item not found</div>;
  }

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

      <div className="item-detail-container">
        <div className="item-detail-content">
          <div className="item-image-large">
            <div className="placeholder-image-large">
              <span>{item.category.charAt(0).toUpperCase()}</span>
            </div>
          </div>

          <div className="item-details">
            <h1>{item.title}</h1>
            
            <div className="item-meta">
              <span className="badge">{item.category}</span>
              <span className="badge">{item.size}</span>
              <span className="badge badge-condition">{item.condition}</span>
            </div>

            <div className="item-description">
              <h3>Description</h3>
              <p>{item.description}</p>
            </div>

            <div className="item-actions">
              <button onClick={handleContact} className="btn-primary">
                Contact Seller
              </button>
              <button onClick={toggleWishlist} className={`btn-wishlist ${inWishlist ? 'active' : ''}`}>
                {inWishlist ? '❤️ In Wishlist' : '🤍 Add to Wishlist'}
              </button>
            </div>

            <div className="item-info-box">
              <p><strong>Posted by:</strong> {item.userEmail}</p>
              <p><strong>Listed on:</strong> {new Date(item.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ItemDetail;