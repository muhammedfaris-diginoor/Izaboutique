'use client';

import { useState, useEffect } from 'react';
import { db } from '@/firebase/firebase';
import { collection, getDocs, doc, getDoc, runTransaction } from 'firebase/firestore';
import { Activity, ShieldAlert, CheckCircle, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface MissingNumber {
  date: string;
  number: number;
}

export default function OrderNumbersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [highestSequence, setHighestSequence] = useState<number | null>(null);
  const [missingNumbers, setMissingNumbers] = useState<MissingNumber[]>([]);
  const [existingPool, setExistingPool] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    // Wait for mount
    setLoading(false);
  }, []);

  const analyzeOrders = async () => {
    setAnalyzing(true);
    setSuccessMessage('');
    setMissingNumbers([]);
    
    try {
      // 1. Fetch all orders
      const querySnapshot = await getDocs(collection(db, 'orders'));
      const parsedOrders: { sequence: number; dateStr: string; orderNumber: string }[] = [];

      querySnapshot.forEach(doc => {
        const orderNumber = doc.data().orderNumber;
        if (orderNumber) {
          const parts = orderNumber.split('-');
          if (parts.length === 3) {
            const dateStr = parts[1];
            const sequence = parseInt(parts[2], 10);
            if (!isNaN(sequence)) {
              parsedOrders.push({ sequence, dateStr, orderNumber });
            }
          }
        }
      });

      if (parsedOrders.length === 0) {
        setAnalyzing(false);
        return;
      }

      // 2. Sort by sequence number
      parsedOrders.sort((a, b) => a.sequence - b.sequence);
      
      const highest = parsedOrders[parsedOrders.length - 1].sequence;
      setHighestSequence(highest);

      // 3. Find gaps
      const gaps: MissingNumber[] = [];
      const MIN_SEQUENCE = 1400;

      if (parsedOrders[0].sequence > MIN_SEQUENCE) {
        // Gap at the beginning
        for (let gapSeq = MIN_SEQUENCE; gapSeq < parsedOrders[0].sequence; gapSeq++) {
          gaps.push({ date: parsedOrders[0].dateStr, number: gapSeq });
        }
      }

      for (let i = 0; i < parsedOrders.length - 1; i++) {
        const current = parsedOrders[i];
        const next = parsedOrders[i + 1];
        
        const diff = next.sequence - current.sequence;
        if (diff > 1) {
          // there are missing numbers
          for (let gapSeq = current.sequence + 1; gapSeq < next.sequence; gapSeq++) {
            gaps.push({ date: current.dateStr, number: gapSeq });
          }
        }
      }

      // 4. Fetch existing availableNumbers to remove duplicates
      const counterDoc = await getDoc(doc(db, 'metadata', 'orderCounter'));
      let existingAvailable: any[] = [];
      if (counterDoc.exists()) {
        existingAvailable = counterDoc.data().availableNumbers || [];
      }
      setExistingPool(existingAvailable);

      const filteredGaps = gaps.filter(gap => {
        const alreadyInPool = existingAvailable.some(avail => {
          if (typeof avail === 'object') return avail.number === gap.number;
          return avail === gap.number;
        });
        return !alreadyInPool;
      });

      setMissingNumbers(filteredGaps);

    } catch (error) {
      console.error("Failed to analyze orders:", error);
      alert("Error analyzing orders.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAddMissingNumbers = async () => {
    if (missingNumbers.length === 0) return;
    if (!window.confirm(`Are you sure you want to add ${missingNumbers.length} missing numbers back to the reusable pool?`)) return;

    setIsSubmitting(true);
    try {
      await runTransaction(db, async (transaction) => {
        const ref = doc(db, 'metadata', 'orderCounter');
        const counterDoc = await transaction.get(ref);
        
        let availableNumbers: any[] = [];
        if (counterDoc.exists()) {
          availableNumbers = counterDoc.data().availableNumbers || [];
        }

        // Double check within transaction
        missingNumbers.forEach(gap => {
          const alreadyInPool = availableNumbers.some(avail => {
            if (typeof avail === 'object') return avail.number === gap.number;
            return avail === gap.number;
          });
          
          if (!alreadyInPool) {
            availableNumbers.push({ date: gap.date, number: gap.number });
          }
        });

        if (counterDoc.exists()) {
          transaction.update(ref, { availableNumbers });
        } else {
          // Edge case if counter doc doesn't exist
          transaction.set(ref, { count: highestSequence || 1400, availableNumbers });
        }
      });

      setSuccessMessage(`${missingNumbers.length} numbers successfully added to the reusable pool!`);
      setExistingPool(prev => [...prev, ...missingNumbers]);
      setMissingNumbers([]); // Clear the list
    } catch (error) {
      console.error("Failed to update reusable numbers:", error);
      alert("Error updating order counter.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ paddingBottom: '4rem', maxWidth: '800px', margin: '0 auto' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '2rem' }}>
        <button 
          onClick={() => router.push('/admin/settings')}
          style={{ background: '#222', border: 'none', color: '#fff', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#f5f5f5', margin: 0 }}>
          Order Number Analysis
        </h1>
      </div>

      <div className="card p-6 border border-border/50 rounded-xl bg-[#141414] mb-8">
        <p style={{ color: '#aaa', marginBottom: '24px', lineHeight: 1.6 }}>
          This tool scans the entire Firebase Orders collection to detect missing sequence numbers 
          (e.g., from deleted orders). It will safely infer the original date of the missing sequences 
          and allow you to add them back to the reusable pool for future orders without creating duplicates.
        </p>

        <button 
          onClick={analyzeOrders}
          disabled={analyzing || isSubmitting}
          className="admin-btn-primary"
          style={{ 
            display: 'flex', alignItems: 'center', gap: '0.5rem', 
            padding: '0.75rem 1.5rem', borderRadius: '8px', 
            background: '#C8A96B', color: '#000', border: 'none', 
            fontWeight: 600, cursor: analyzing ? 'wait' : 'pointer',
            opacity: analyzing ? 0.7 : 1
          }}
        >
          <Activity size={20} />
          {analyzing ? 'ANALYZING ORDERS...' : 'ANALYZE ORDER NUMBERS'}
        </button>
      </div>

      {!loading && !analyzing && (
        <div className="card p-6 border border-border/50 rounded-xl bg-[#141414]">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #333' }}>
            <h2 style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 600 }}>Analysis Results</h2>
            {highestSequence !== null && (
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <div style={{ background: '#222', padding: '6px 12px', borderRadius: '20px', fontSize: '0.9rem', color: '#aaa' }}>
                  Analysis Range: <strong style={{ color: '#C8A96B' }}>1400 → {highestSequence}</strong>
                </div>
                <div style={{ background: '#222', padding: '6px 12px', borderRadius: '20px', fontSize: '0.9rem', color: '#aaa' }}>
                  Highest Existing Number: <strong style={{ color: '#C8A96B' }}>{highestSequence}</strong>
                </div>
              </div>
            )}
          </div>

          {successMessage && (
            <div style={{ background: 'rgba(46, 213, 115, 0.1)', border: '1px solid #2ed573', color: '#2ed573', padding: '16px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <CheckCircle size={20} />
              {successMessage}
            </div>
          )}

          {highestSequence !== null && missingNumbers.length === 0 && !successMessage && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#888' }}>
              <CheckCircle size={48} style={{ margin: '0 auto 16px', color: '#2ed573', opacity: 0.5 }} />
              <p style={{ fontSize: '1.1rem' }}>No missing order numbers detected!</p>
              <p style={{ fontSize: '0.9rem', marginTop: '8px' }}>The order sequence is perfectly contiguous or all deleted numbers are already in the reusable pool.</p>
            </div>
          )}

          {missingNumbers.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ff9f43', marginBottom: '16px' }}>
                <ShieldAlert size={18} />
                <span style={{ fontWeight: 600 }}>Detected {missingNumbers.length} missing numbers not in the reusable pool:</span>
              </div>
              
              <div style={{ maxHeight: '400px', overflowY: 'auto', background: '#0a0a0a', border: '1px solid #333', borderRadius: '8px', marginBottom: '24px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{ background: '#222', position: 'sticky', top: 0 }}>
                    <tr>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: '#888', fontWeight: 500, fontSize: '0.9rem' }}>Inferred Date</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: '#888', fontWeight: 500, fontSize: '0.9rem' }}>Sequence Number</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: '#888', fontWeight: 500, fontSize: '0.9rem' }}>Preview ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {missingNumbers.map((gap, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #222' }}>
                        <td style={{ padding: '12px 16px', color: '#ddd' }}>
                          {gap.date.substring(0, 4)}-{gap.date.substring(4, 6)}-{gap.date.substring(6, 8)}
                        </td>
                        <td style={{ padding: '12px 16px', color: '#C8A96B', fontWeight: 600 }}>{gap.number}</td>
                        <td style={{ padding: '12px 16px', color: '#888', fontSize: '0.9rem' }}>IZA-{gap.date}-{gap.number}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button 
                onClick={handleAddMissingNumbers}
                disabled={isSubmitting}
                style={{ 
                  width: '100%', padding: '1rem', borderRadius: '8px', 
                  background: '#C8A96B', color: '#000', border: 'none', 
                  fontWeight: 700, fontSize: '1rem', cursor: isSubmitting ? 'wait' : 'pointer',
                  opacity: isSubmitting ? 0.7 : 1
                }}
              >
                {isSubmitting ? 'UPDATING...' : 'ADD MISSING NUMBERS TO REUSABLE POOL'}
              </button>
            </div>
          )}

          {existingPool.length > 0 && (
             <div style={{ marginTop: '24px', padding: '16px', background: '#0a0a0a', border: '1px solid #333', borderRadius: '8px' }}>
               <h3 style={{ color: '#aaa', marginBottom: '12px', fontSize: '0.95rem', fontWeight: 600 }}>Available Numbers (Reusable Pool):</h3>
               <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                 {existingPool.map((item, i) => (
                    <span key={i} style={{ background: '#222', color: '#C8A96B', padding: '4px 10px', borderRadius: '4px', fontSize: '0.85rem' }}>
                       {typeof item === 'object' ? item.number : item}
                    </span>
                 ))}
               </div>
             </div>
          )}

        </div>
      )}
    </div>
  );
}
