'use client';

import { useEffect, useState } from 'react';
import { db, auth } from '@/firebase/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    district: '',
    pincode: ''
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push('/login?redirect=/account/profile');
      } else {
        setUser(currentUser);
      }
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    async function fetchProfile() {
      if (!user) return;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile(prev => ({ ...prev, ...data }));
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'users', user.uid), profile, { merge: true });
      alert('Profile updated successfully!');
    } catch (error) {
      console.error("Error saving profile:", error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-secondary" style={{ padding: '2rem' }}>Loading profile...</div>;
  }

  return (
    <div className="card" style={{ padding: '2rem' }}>
      <h1 className="mb-6 text-2xl text-accent">Profile Details</h1>
      <p className="text-secondary mb-6">Update your default shipping details to speed up checkout.</p>
      
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="name">Full Name</label>
            <input type="text" id="name" name="name" value={profile.name} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="phone">Phone Number</label>
            <input type="tel" id="phone" name="phone" value={profile.phone} onChange={handleChange} required />
          </div>
        </div>

        <div>
          <label htmlFor="address">Street Address</label>
          <textarea id="address" name="address" value={profile.address} onChange={handleChange} required rows={3}></textarea>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="city">City/Town</label>
            <input type="text" id="city" name="city" value={profile.city} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="district">District</label>
            <input type="text" id="district" name="district" value={profile.district} onChange={handleChange} required />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="state">State</label>
            <input type="text" id="state" name="state" value={profile.state} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="pincode">Pincode / ZIP</label>
            <input type="text" id="pincode" name="pincode" value={profile.pincode} onChange={handleChange} required />
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
