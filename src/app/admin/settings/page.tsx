'use client';

import { useState, useEffect } from 'react';
import { db } from '@/firebase/firebase';
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown, Database } from 'lucide-react';
import Link from 'next/link';

interface DeliveryZone {
  id: string;
  name: string;
  charge: number;
  enabled: boolean;
}

interface DeliveryMethod {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  sortOrder: number;
  zones?: DeliveryZone[];
}

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  sortOrder: number;
}

export default function SettingsPage() {
  const [methods, setMethods] = useState<DeliveryMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  const [formData, setFormData] = useState<Partial<DeliveryMethod>>({
    name: '',
    description: '',
    enabled: true,
  });
  const [editId, setEditId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [showZoneModal, setShowZoneModal] = useState(false);
  const [activeMethod, setActiveMethod] = useState<DeliveryMethod | null>(null);
  const [zoneFormData, setZoneFormData] = useState<Partial<DeliveryZone>>({ name: '', charge: 0, enabled: true });
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);

  useEffect(() => {
    fetchMethods();
    fetchPaymentMethods();
  }, []);

  const fetchMethods = async () => {
    try {
      const q = query(collection(db, 'metadata/settings/deliveryMethods'), orderBy('sortOrder', 'asc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      const migratedData = await Promise.all(data.map(async (m: any) => {
        if (!m.zones || m.zones.length === 0) {
          let zones = [];
          if (m.name.toLowerCase().includes('pickup')) {
            zones = [
              { id: crypto.randomUUID(), name: 'Kerala', charge: 0, enabled: true },
              { id: crypto.randomUUID(), name: 'Out of Kerala', charge: 0, enabled: true }
            ];
          } else if (m.name.toLowerCase().includes('dtdc')) {
            zones = [
              { id: crypto.randomUUID(), name: 'Kerala', charge: 70, enabled: true },
              { id: crypto.randomUUID(), name: 'Out of Kerala', charge: 120, enabled: true }
            ];
          } else if (m.name.toLowerCase().includes('insta post')) {
            zones = [
              { id: crypto.randomUUID(), name: 'Kerala', charge: 60, enabled: true },
              { id: crypto.randomUUID(), name: 'Out of Kerala', charge: 100, enabled: true }
            ];
          } else {
             zones = [
               { id: crypto.randomUUID(), name: 'Kerala', charge: typeof m.charge === 'number' ? m.charge : 0, enabled: true },
               { id: crypto.randomUUID(), name: 'Out of Kerala', charge: typeof m.charge === 'number' ? m.charge : 0, enabled: true }
             ];
          }

          try {
             await updateDoc(doc(db, 'metadata/settings/deliveryMethods', m.id), {
               zones,
               updatedAt: serverTimestamp()
             });
          } catch(e) {}
          return { ...m, zones };
        }
        return m;
      }));
      
      setMethods(migratedData as DeliveryMethod[]);
    } catch (error) {
      console.error('Error fetching delivery methods:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (method?: DeliveryMethod) => {
    if (method) {
      setEditId(method.id);
      setFormData(method);
    } else {
      setEditId(null);
      setFormData({
        name: '',
        description: '',
        enabled: true,
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert('Name is required');
      return;
    }

    // Check for duplicates
    const duplicate = methods.find(m => 
      m.name.toLowerCase() === formData.name!.toLowerCase() && m.id !== editId
    );
    if (duplicate) {
      alert('A delivery method with this name already exists');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editId) {
        await updateDoc(doc(db, 'metadata/settings/deliveryMethods', editId), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        const nextOrder = methods.length > 0 ? Math.max(...methods.map(m => m.sortOrder)) + 1 : 1;
        await addDoc(collection(db, 'metadata/settings/deliveryMethods'), {
          ...formData,
          sortOrder: nextOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      
      await fetchMethods();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving delivery method:', error);
      alert('Failed to save delivery method');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove the delivery method "${name}"?`)) {
      try {
        await deleteDoc(doc(db, 'metadata/settings/deliveryMethods', id));
        await fetchMethods();
      } catch (error) {
        console.error('Error deleting delivery method:', error);
        alert('Failed to delete delivery method');
      }
    }
  };

  const toggleEnabled = async (id: string, currentStatus: boolean) => {
    try {
      // Optimistic UI update
      setMethods(methods.map(m => m.id === id ? { ...m, enabled: !currentStatus } : m));
      await updateDoc(doc(db, 'metadata/settings/deliveryMethods', id), {
        enabled: !currentStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error toggling enabled status:', error);
      await fetchMethods(); // Revert on failure
    }
  };

  const moveOrder = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === methods.length - 1) return;

    const newMethods = [...methods];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap the elements
    const temp = newMethods[index];
    newMethods[index] = newMethods[targetIndex];
    newMethods[targetIndex] = temp;
    
    // Assign new sortOrders based on their array position
    const updatedMethods = newMethods.map((m, i) => ({ ...m, sortOrder: i + 1 }));
    
    // Optimistic UI update
    setMethods(updatedMethods);

    try {
      // Batch update or sequential update
      const promises = [
        updateDoc(doc(db, 'metadata/settings/deliveryMethods', newMethods[index].id), { sortOrder: updatedMethods[index].sortOrder }),
        updateDoc(doc(db, 'metadata/settings/deliveryMethods', newMethods[targetIndex].id), { sortOrder: updatedMethods[targetIndex].sortOrder })
      ];
      await Promise.all(promises);
    } catch (error) {
      console.error('Error updating sort order:', error);
      await fetchMethods(); // Revert on failure
    }
  };

  const handleManageZones = (method: DeliveryMethod) => {
    setActiveMethod(method);
    setZoneFormData({ name: '', charge: 0, enabled: true });
    setEditingZoneId(null);
    setShowZoneModal(true);
  };

  const handleSaveZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMethod) return;
    if (!zoneFormData.name?.trim()) {
      alert('Zone name is required');
      return;
    }
    if (zoneFormData.charge === undefined || zoneFormData.charge < 0) {
      alert('Charge must be a non-negative number');
      return;
    }

    const currentZones = activeMethod.zones || [];
    
    // Check duplicates
    const duplicate = currentZones.find(z => z.name.toLowerCase() === zoneFormData.name!.toLowerCase() && z.id !== editingZoneId);
    if (duplicate) {
      alert('A zone with this name already exists for this delivery method');
      return;
    }

    let updatedZones;
    if (editingZoneId) {
      updatedZones = currentZones.map(z => z.id === editingZoneId ? { ...z, ...zoneFormData } as DeliveryZone : z);
    } else {
      updatedZones = [...currentZones, { ...zoneFormData, id: crypto.randomUUID() } as DeliveryZone];
    }

    try {
      setIsSubmitting(true);
      await updateDoc(doc(db, 'metadata/settings/deliveryMethods', activeMethod.id), {
        zones: updatedZones,
        updatedAt: serverTimestamp()
      });
      setActiveMethod({ ...activeMethod, zones: updatedZones });
      setMethods(methods.map(m => m.id === activeMethod.id ? { ...m, zones: updatedZones } : m));
      
      setZoneFormData({ name: '', charge: 0, enabled: true });
      setEditingZoneId(null);
    } catch (error) {
      console.error('Error saving zone:', error);
      alert('Failed to save zone');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteZone = async (zoneId: string, zoneName: string) => {
    if (!activeMethod) return;
    if (!window.confirm(`Delete zone "${zoneName}"?`)) return;
    
    const currentZones = activeMethod.zones || [];
    const updatedZones = currentZones.filter(z => z.id !== zoneId);
    
    try {
      await updateDoc(doc(db, 'metadata/settings/deliveryMethods', activeMethod.id), {
        zones: updatedZones,
        updatedAt: serverTimestamp()
      });
      setActiveMethod({ ...activeMethod, zones: updatedZones });
      setMethods(methods.map(m => m.id === activeMethod.id ? { ...m, zones: updatedZones } : m));
    } catch (error) {
      console.error('Error deleting zone:', error);
      alert('Failed to delete zone');
    }
  };

  const handleEditZone = (zone: DeliveryZone) => {
    setEditingZoneId(zone.id);
    setZoneFormData(zone);
  };
  
  const handleToggleZone = async (zoneId: string, currentStatus: boolean) => {
    if (!activeMethod) return;
    const currentZones = activeMethod.zones || [];
    const updatedZones = currentZones.map(z => z.id === zoneId ? { ...z, enabled: !currentStatus } : z);
    
    setActiveMethod({ ...activeMethod, zones: updatedZones });
    setMethods(methods.map(m => m.id === activeMethod.id ? { ...m, zones: updatedZones } : m));

    try {
      await updateDoc(doc(db, 'metadata/settings/deliveryMethods', activeMethod.id), {
        zones: updatedZones,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error toggling zone:', error);
      setActiveMethod({ ...activeMethod, zones: currentZones });
      setMethods(methods.map(m => m.id === activeMethod.id ? { ...m, zones: currentZones } : m));
    }
  };

  // ==========================================
  // PAYMENT METHODS LOGIC
  // ==========================================
  
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentFormData, setPaymentFormData] = useState<Partial<PaymentMethod>>({
    name: '',
    description: '',
    enabled: true,
  });
  const [paymentEditId, setPaymentEditId] = useState<string | null>(null);
  const [paymentIsSubmitting, setPaymentIsSubmitting] = useState(false);

  const fetchPaymentMethods = async () => {
    try {
      const q = query(collection(db, 'metadata/settings/paymentMethods'), orderBy('sortOrder', 'asc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as PaymentMethod[];
      
      setPaymentMethods(data);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleOpenPaymentModal = (method?: PaymentMethod) => {
    if (method) {
      setPaymentEditId(method.id);
      setPaymentFormData(method);
    } else {
      setPaymentEditId(null);
      setPaymentFormData({
        name: '',
        description: '',
        enabled: true,
      });
    }
    setShowPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setPaymentEditId(null);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentFormData.name?.trim()) {
      alert('Name is required');
      return;
    }

    // Check for duplicates
    const duplicate = paymentMethods.find(m => 
      m.name.toLowerCase() === paymentFormData.name!.toLowerCase() && m.id !== paymentEditId
    );
    if (duplicate) {
      alert('A payment method with this name already exists');
      return;
    }

    setPaymentIsSubmitting(true);
    try {
      if (paymentEditId) {
        await updateDoc(doc(db, 'metadata/settings/paymentMethods', paymentEditId), {
          ...paymentFormData,
          updatedAt: serverTimestamp()
        });
      } else {
        const nextOrder = paymentMethods.length > 0 ? Math.max(...paymentMethods.map(m => m.sortOrder)) + 1 : 1;
        await addDoc(collection(db, 'metadata/settings/paymentMethods'), {
          ...paymentFormData,
          sortOrder: nextOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      
      await fetchPaymentMethods();
      handleClosePaymentModal();
    } catch (error) {
      console.error('Error saving payment method:', error);
      alert('Failed to save payment method');
    } finally {
      setPaymentIsSubmitting(false);
    }
  };

  const handlePaymentDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove the payment method "${name}"?`)) {
      try {
        await deleteDoc(doc(db, 'metadata/settings/paymentMethods', id));
        await fetchPaymentMethods();
      } catch (error) {
        console.error('Error deleting payment method:', error);
        alert('Failed to delete payment method');
      }
    }
  };

  const togglePaymentEnabled = async (id: string, currentStatus: boolean) => {
    try {
      // Optimistic UI update
      setPaymentMethods(paymentMethods.map(m => m.id === id ? { ...m, enabled: !currentStatus } : m));
      await updateDoc(doc(db, 'metadata/settings/paymentMethods', id), {
        enabled: !currentStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error toggling enabled status:', error);
      await fetchPaymentMethods(); // Revert on failure
    }
  };

  const movePaymentOrder = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === paymentMethods.length - 1) return;

    const newMethods = [...paymentMethods];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap the elements
    const temp = newMethods[index];
    newMethods[index] = newMethods[targetIndex];
    newMethods[targetIndex] = temp;
    
    // Assign new sortOrders based on their array position
    const updatedMethods = newMethods.map((m, i) => ({ ...m, sortOrder: i + 1 }));
    
    // Optimistic UI update
    setPaymentMethods(updatedMethods);

    try {
      const promises = [
        updateDoc(doc(db, 'metadata/settings/paymentMethods', newMethods[index].id), { sortOrder: updatedMethods[index].sortOrder }),
        updateDoc(doc(db, 'metadata/settings/paymentMethods', newMethods[targetIndex].id), { sortOrder: updatedMethods[targetIndex].sortOrder })
      ];
      await Promise.all(promises);
    } catch (error) {
      console.error('Error updating sort order:', error);
      await fetchPaymentMethods(); // Revert on failure
    }
  };

  return (
    <div style={{ paddingBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', paddingBottom: '1.5rem', borderBottom: '1px solid #333' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#f5f5f5', marginBottom: '0.5rem' }}>General Settings</h1>
          <p style={{ color: '#aaa', fontSize: '0.95rem' }}>Manage advanced system configurations</p>
        </div>
        <Link 
          href="/admin/settings/order-numbers"
          className="admin-btn-outline"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '8px', border: '1px solid #C8A96B', color: '#C8A96B', textDecoration: 'none', fontWeight: 600 }}
        >
          <Database size={20} />
          Order Number Management
        </Link>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#f5f5f5' }}>Delivery Methods</h1>
        <button 
          onClick={() => handleOpenModal()} 
          className="admin-btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '8px', background: '#C8A96B', color: '#000', border: 'none', fontWeight: 600, cursor: 'pointer' }}
        >
          <Plus size={20} />
          Add Delivery Method
        </button>
      </div>

      <div className="admin-table-container">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#888' }}>Loading delivery methods...</div>
        ) : methods.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#888' }}>
            <p>No delivery methods configured yet.</p>
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Add a delivery method so customers can check out.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Name</th>
                <th>Description</th>
                <th>Zones</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {methods.map((method, index) => (
                <tr key={method.id} style={{ opacity: method.enabled ? 1 : 0.6 }}>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button 
                        onClick={() => moveOrder(index, 'up')} 
                        disabled={index === 0}
                        style={{ background: 'transparent', border: 'none', color: index === 0 ? '#444' : '#888', cursor: index === 0 ? 'default' : 'pointer' }}
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button 
                        onClick={() => moveOrder(index, 'down')} 
                        disabled={index === methods.length - 1}
                        style={{ background: 'transparent', border: 'none', color: index === methods.length - 1 ? '#444' : '#888', cursor: index === methods.length - 1 ? 'default' : 'pointer' }}
                      >
                        <ArrowDown size={16} />
                      </button>
                    </div>
                  </td>
                  <td style={{ fontWeight: 500, color: '#fff' }}>{method.name}</td>
                  <td style={{ color: '#aaa', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {method.description || '-'}
                  </td>
                  <td style={{ minWidth: '200px' }}>
                    {method.zones && method.zones.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
                        {method.zones.map(z => (
                          <div key={z.id} style={{ display: 'flex', justifyContent: 'space-between', opacity: z.enabled ? 1 : 0.5, fontSize: '0.9rem' }}>
                            <span>{z.name}</span>
                            <span style={{ fontWeight: 600, color: '#C8A96B' }}>{z.charge === 0 ? 'Free' : `₹${z.charge}`}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ color: '#888', fontSize: '0.85rem', marginBottom: '8px' }}>No zones configured</div>
                    )}
                    <button 
                      onClick={() => handleManageZones(method)}
                      className="btn-outline"
                      style={{ padding: '4px 8px', fontSize: '0.8rem', borderRadius: '4px', width: '100%' }}
                    >
                      Manage Zones
                    </button>
                  </td>
                  <td>
                    <button 
                      onClick={() => toggleEnabled(method.id, method.enabled)}
                      style={{ 
                        background: method.enabled ? 'rgba(46, 213, 115, 0.15)' : 'rgba(255, 71, 87, 0.15)',
                        color: method.enabled ? '#2ed573' : '#ff4757',
                        border: '1px solid ' + (method.enabled ? 'rgba(46, 213, 115, 0.3)' : 'rgba(255, 71, 87, 0.3)'),
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {method.enabled ? 'ON' : 'OFF'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                      <button 
                        onClick={() => handleOpenModal(method)}
                        style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}
                        title="Edit"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(method.id, method.name)}
                        style={{ background: 'none', border: 'none', color: '#ff4757', cursor: 'pointer' }}
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ marginTop: '4rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#f5f5f5' }}>Payment Methods</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={async () => {
              try {
                setPaymentIsSubmitting(true);
                const defaults = [
                  { name: 'UPI Payment', description: '', enabled: true },
                  { name: 'Bank Transfer', description: '', enabled: true },
                  { name: 'Cash on Delivery', description: '', enabled: true }
                ];
                let currentOrder = paymentMethods.length > 0 ? Math.max(...paymentMethods.map(m => m.sortOrder)) + 1 : 1;
                for (const d of defaults) {
                  const duplicate = paymentMethods.find(m => m.name.toLowerCase() === d.name.toLowerCase());
                  if (!duplicate) {
                    await addDoc(collection(db, 'metadata/settings/paymentMethods'), {
                      ...d,
                      sortOrder: currentOrder++,
                      createdAt: serverTimestamp(),
                      updatedAt: serverTimestamp()
                    });
                  }
                }
                await fetchPaymentMethods();
                alert('Default payment methods seeded successfully!');
              } catch (error) {
                console.error('Error seeding:', error);
                alert('Failed to seed methods');
              } finally {
                setPaymentIsSubmitting(false);
              }
            }}
            disabled={paymentIsSubmitting}
            className="btn-outline"
            style={{ padding: '0.75rem 1.5rem', borderRadius: '8px' }}
          >
            Seed Defaults
          </button>
          <button 
            onClick={() => handleOpenPaymentModal()} 
            className="admin-btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: '8px', background: '#C8A96B', color: '#000', border: 'none', fontWeight: 600, cursor: 'pointer' }}
          >
            <Plus size={20} />
            Add Payment Method
          </button>
        </div>
      </div>

      <div className="admin-table-container">
        {paymentLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#888' }}>Loading payment methods...</div>
        ) : paymentMethods.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#888' }}>
            <p>No payment methods configured yet.</p>
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Add a payment method so customers can check out.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paymentMethods.map((method, index) => (
                <tr key={method.id} style={{ opacity: method.enabled ? 1 : 0.6 }}>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button 
                        onClick={() => movePaymentOrder(index, 'up')} 
                        disabled={index === 0}
                        style={{ background: 'transparent', border: 'none', color: index === 0 ? '#444' : '#888', cursor: index === 0 ? 'default' : 'pointer' }}
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button 
                        onClick={() => movePaymentOrder(index, 'down')} 
                        disabled={index === paymentMethods.length - 1}
                        style={{ background: 'transparent', border: 'none', color: index === paymentMethods.length - 1 ? '#444' : '#888', cursor: index === paymentMethods.length - 1 ? 'default' : 'pointer' }}
                      >
                        <ArrowDown size={16} />
                      </button>
                    </div>
                  </td>
                  <td style={{ fontWeight: 500, color: '#fff' }}>{method.name}</td>
                  <td style={{ color: '#aaa', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {method.description || '-'}
                  </td>
                  <td>
                    <button 
                      onClick={() => togglePaymentEnabled(method.id, method.enabled)}
                      style={{ 
                        background: method.enabled ? 'rgba(46, 213, 115, 0.15)' : 'rgba(255, 71, 87, 0.15)',
                        color: method.enabled ? '#2ed573' : '#ff4757',
                        border: '1px solid ' + (method.enabled ? 'rgba(46, 213, 115, 0.3)' : 'rgba(255, 71, 87, 0.3)'),
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {method.enabled ? 'ON' : 'OFF'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                      <button 
                        onClick={() => handleOpenPaymentModal(method)}
                        style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}
                        title="Edit"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handlePaymentDelete(method.id, method.name)}
                        style={{ background: 'none', border: 'none', color: '#ff4757', cursor: 'pointer' }}
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delivery Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#121212',
            padding: '2rem',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '500px',
            border: '1px solid #333'
          }}>
            <h2 style={{ marginBottom: '1.5rem', color: '#fff', fontSize: '1.4rem' }}>
              {editId ? 'Edit Delivery Method' : 'Add Delivery Method'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa' }}>Delivery Method Name</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                  placeholder="e.g. Home Delivery"
                  style={{
                    width: '100%', padding: '0.75rem', borderRadius: '8px',
                    border: '1px solid #333', background: '#1e1e1e', color: '#fff'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa' }}>Description (Optional)</label>
                <input 
                  type="text" 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="e.g. Delivered to your address"
                  style={{
                    width: '100%', padding: '0.75rem', borderRadius: '8px',
                    border: '1px solid #333', background: '#1e1e1e', color: '#fff'
                  }}
                />
              </div>

              <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <label style={{ color: '#aaa' }}>Enabled</label>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '0.5rem' }}>
                  <input 
                    type="checkbox" 
                    checked={formData.enabled} 
                    onChange={e => setFormData({...formData, enabled: e.target.checked})}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span style={{ color: formData.enabled ? '#2ed573' : '#aaa' }}>
                    {formData.enabled ? 'ON' : 'OFF'}
                  </span>
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button 
                  type="button" 
                  onClick={handleCloseModal}
                  style={{
                    padding: '0.75rem 1.5rem', borderRadius: '8px',
                    background: 'transparent', border: '1px solid #444', color: '#ccc', cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  style={{
                    padding: '0.75rem 1.5rem', borderRadius: '8px',
                    background: '#C8A96B', color: '#000', border: 'none', fontWeight: 600, cursor: 'pointer',
                    opacity: isSubmitting ? 0.7 : 1
                  }}
                >
                  {isSubmitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Zone Management Modal */}
      {showZoneModal && activeMethod && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#121212',
            padding: '2rem',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '600px',
            border: '1px solid #333',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{ marginBottom: '1.5rem', color: '#fff', fontSize: '1.4rem' }}>
              Manage Zones: {activeMethod.name}
            </h2>
            
            <form onSubmit={handleSaveZone} style={{ marginBottom: '2rem', padding: '1rem', background: '#1e1e1e', borderRadius: '8px', border: '1px solid #333' }}>
              <h3 style={{ marginBottom: '1rem', color: '#ccc', fontSize: '1.1rem' }}>
                {editingZoneId ? 'Edit Zone' : 'Add New Zone'}
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa', fontSize: '0.9rem' }}>Zone Name</label>
                  <input 
                    type="text" 
                    value={zoneFormData.name} 
                    onChange={e => setZoneFormData({...zoneFormData, name: e.target.value})}
                    required
                    placeholder="e.g. Kerala"
                    style={{
                      width: '100%', padding: '0.5rem', borderRadius: '4px',
                      border: '1px solid #444', background: '#2a2a2a', color: '#fff'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa', fontSize: '0.9rem' }}>Delivery Charge (₹)</label>
                  <input 
                    type="number" 
                    value={zoneFormData.charge} 
                    onChange={e => setZoneFormData({...zoneFormData, charge: parseFloat(e.target.value) || 0})}
                    required
                    min="0"
                    step="0.01"
                    style={{
                      width: '100%', padding: '0.5rem', borderRadius: '4px',
                      border: '1px solid #444', background: '#2a2a2a', color: '#fff'
                    }}
                  />
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '0.5rem' }}>
                  <input 
                    type="checkbox" 
                    checked={zoneFormData.enabled} 
                    onChange={e => setZoneFormData({...zoneFormData, enabled: e.target.checked})}
                  />
                  <span style={{ color: '#aaa', fontSize: '0.9rem' }}>Enabled</span>
                </label>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {editingZoneId && (
                    <button 
                      type="button" 
                      onClick={() => { setEditingZoneId(null); setZoneFormData({ name: '', charge: 0, enabled: true }); }}
                      style={{ padding: '0.4rem 0.8rem', borderRadius: '4px', background: 'transparent', border: '1px solid #444', color: '#ccc', cursor: 'pointer' }}
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    style={{ padding: '0.4rem 0.8rem', borderRadius: '4px', background: '#C8A96B', color: '#000', border: 'none', fontWeight: 600, cursor: 'pointer' }}
                  >
                    {isSubmitting ? 'Saving...' : (editingZoneId ? 'Update Zone' : 'Add Zone')}
                  </button>
                </div>
              </div>
            </form>

            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', color: '#ccc', fontSize: '1.1rem' }}>Configured Zones</h3>
              {(!activeMethod.zones || activeMethod.zones.length === 0) ? (
                <p style={{ color: '#888', fontSize: '0.9rem' }}>No zones added yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {activeMethod.zones.map(zone => (
                    <div key={zone.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#1a1a1a', borderRadius: '8px', border: '1px solid #333' }}>
                      <div style={{ opacity: zone.enabled ? 1 : 0.5 }}>
                        <span style={{ fontWeight: 600, color: '#fff', display: 'block' }}>{zone.name}</span>
                        <span style={{ color: '#C8A96B', fontSize: '0.9rem' }}>{zone.charge === 0 ? 'Free' : `₹${zone.charge}`}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <button 
                          onClick={() => handleToggleZone(zone.id, zone.enabled)}
                          style={{ background: 'none', border: 'none', color: zone.enabled ? '#2ed573' : '#ff4757', fontSize: '0.8rem', cursor: 'pointer' }}
                        >
                          {zone.enabled ? 'ON' : 'OFF'}
                        </button>
                        <button onClick={() => handleEditZone(zone)} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}><Edit2 size={16} /></button>
                        <button onClick={() => handleDeleteZone(zone.id, zone.name)} style={{ background: 'none', border: 'none', color: '#ff4757', cursor: 'pointer' }}><Trash2 size={16} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="button" 
                onClick={() => setShowZoneModal(false)}
                className="btn-outline"
                style={{ padding: '0.75rem 1.5rem', borderRadius: '8px' }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#121212',
            padding: '2rem',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '500px',
            border: '1px solid #333'
          }}>
            <h2 style={{ marginBottom: '1.5rem', color: '#fff', fontSize: '1.4rem' }}>
              {paymentEditId ? 'Edit Payment Method' : 'Add Payment Method'}
            </h2>
            <form onSubmit={handlePaymentSubmit}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa' }}>Payment Method Name</label>
                <input 
                  type="text" 
                  value={paymentFormData.name} 
                  onChange={e => setPaymentFormData({...paymentFormData, name: e.target.value})}
                  required
                  placeholder="e.g. UPI Payment"
                  style={{
                    width: '100%', padding: '0.75rem', borderRadius: '8px',
                    border: '1px solid #333', background: '#1e1e1e', color: '#fff'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa' }}>Description (Optional)</label>
                <input 
                  type="text" 
                  value={paymentFormData.description} 
                  onChange={e => setPaymentFormData({...paymentFormData, description: e.target.value})}
                  placeholder="e.g. Pay securely via UPI"
                  style={{
                    width: '100%', padding: '0.75rem', borderRadius: '8px',
                    border: '1px solid #333', background: '#1e1e1e', color: '#fff'
                  }}
                />
              </div>

              <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <label style={{ color: '#aaa' }}>Enabled</label>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '0.5rem' }}>
                  <input 
                    type="checkbox" 
                    checked={paymentFormData.enabled} 
                    onChange={e => setPaymentFormData({...paymentFormData, enabled: e.target.checked})}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span style={{ color: paymentFormData.enabled ? '#2ed573' : '#aaa' }}>
                    {paymentFormData.enabled ? 'ON' : 'OFF'}
                  </span>
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button 
                  type="button" 
                  onClick={handleClosePaymentModal}
                  style={{
                    padding: '0.75rem 1.5rem', borderRadius: '8px',
                    background: 'transparent', border: '1px solid #444', color: '#ccc', cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={paymentIsSubmitting}
                  style={{
                    padding: '0.75rem 1.5rem', borderRadius: '8px',
                    background: '#C8A96B', color: '#000', border: 'none', fontWeight: 600, cursor: 'pointer',
                    opacity: paymentIsSubmitting ? 0.7 : 1
                  }}
                >
                  {paymentIsSubmitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
