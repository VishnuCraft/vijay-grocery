'use client';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const LocationMap = dynamic(() => import('@/components/LocationMap'), { ssr: false });

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number, lng: number, id: number } | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const { admin } = useAuth();

  const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/orders`;

  const fetchOrders = async () => {
    try {
      const res = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${admin?.token}` }
      });
      setOrders(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchOrderDetails = async (id: number) => {
    setDetailsLoading(true);
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${admin?.token}` }
      });
      setSelectedOrder(await res.json());
    } catch (err) { console.error(err); }
    finally { setDetailsLoading(false); }
  };

  useEffect(() => { if (admin) fetchOrders(); }, [admin]);

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${API_URL}/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${admin?.token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchOrders();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="admin-orders">
      <div className="card">
        <h3>Customer Orders</h3>
        
        {selectedLocation && (
          <div className="map-modal mb-2">
            <div className="flex-between items-center mb-1">
              <h4>Delivery Location for Order #{selectedLocation.id}</h4>
              <button onClick={() => setSelectedLocation(null)} className="btn-outline btn-sm">Close Map</button>
            </div>
            <LocationMap lat={selectedLocation.lat} lng={selectedLocation.lng} />
          </div>
        )}

        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
                <th>Update Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {!Array.isArray(orders) || orders.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>No orders found.</td></tr>
              ) : orders.map((order: any) => (
                <tr key={order.id}>
                  <td># {order.id}</td>
                  <td>
                    <strong>{order.user_name}</strong>
                    <div style={{ fontSize: '0.8rem', color: '#666', maxWidth: '200px' }}>{order.address}</div>
                  </td>
                  <td>
                    <div>₹{order.total_price}</div>
                    {order.discount_amount > 0 && (
                      <small style={{ color: 'var(--primary)' }}>-₹{order.discount_amount} ({order.coupon_code})</small>
                    )}
                  </td>
                  <td>{order.payment_method}</td>
                  <td><span className={`status-pill ${order.status.toLowerCase()}`}>{order.status}</span></td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  <td>
                    <select 
                      value={order.status} 
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className="status-select"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <div className="flex gap-1 items-center">
                      <button 
                        onClick={() => fetchOrderDetails(order.id)}
                        className="btn-outline btn-sm"
                        title="View Details"
                      >
                        👁️ View
                      </button>
                      {order.latitude && order.longitude && (
                        <button 
                          onClick={() => setSelectedLocation({ lat: Number(order.latitude), lng: Number(order.longitude), id: order.id })}
                          className="btn-outline btn-sm"
                          title="View on Map"
                        >
                          📍
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selectedOrder && (
           <div className="order-details-modal overlay">
             <div className="modal-content">
               <div className="flex-between mb-2 items-center">
                 <h2 style={{ margin: 0 }}>Order Details #{selectedOrder.id}</h2>
                 <button onClick={() => setSelectedOrder(null)} className="btn-close">&times;</button>
               </div>

               <div className="grid-2 gap-2 mb-2">
                 <div className="info-group">
                   <h4 className="mb-1">Customer Information</h4>
                   <p><strong>Name:</strong> {selectedOrder.user_name || 'Customer'}</p>
                   <p><strong>Address:</strong> {selectedOrder.address}</p>
                   <p><strong>Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                 </div>
                 <div className="info-group">
                   <h4 className="mb-1">Payment Details</h4>
                   <p><strong>Method:</strong> {selectedOrder.payment_method}</p>
                   <p><strong>Status:</strong> {selectedOrder.payment_status || 'Pending'}</p>
                   {selectedOrder.razorpay_order_id && <p><strong>RAZORPAY ID:</strong> {selectedOrder.razorpay_order_id}</p>}
                 </div>
               </div>

               <h4 className="mb-1">Order Items</h4>
               <div className="table-responsive mb-2">
                 <table className="admin-table mini">
                   <thead>
                     <tr>
                       <th>Item</th>
                       <th>Price</th>
                       <th>Qty</th>
                       <th>Total</th>
                     </tr>
                   </thead>
                   <tbody>
                     {Array.isArray(selectedOrder.items) && selectedOrder.items.map((item: any, idx: number) => (
                       <tr key={idx}>
                         <td>{item.name}</td>
                         <td>₹{item.price}</td>
                         <td>{item.quantity}</td>
                         <td>₹{(item.price * item.quantity).toFixed(2)}</td>
                       </tr>
                     ))}
                     <tr className="total-row">
                       <td colSpan={3}><strong>Grand Total</strong></td>
                       <td><strong>₹{selectedOrder.total_price}</strong></td>
                     </tr>
                   </tbody>
                 </table>
               </div>

               {Array.isArray(selectedOrder.payment_notes) && selectedOrder.payment_notes.length > 0 && (
                 <div className="payment-logs mb-2">
                   <h4 className="mb-1">Payment History / Logs</h4>
                   <div className="logs-container">
                     {selectedOrder.payment_notes.map((note: any, idx: number) => {
                       const n = typeof note === 'string' ? JSON.parse(note) : note;
                       return (
                         <div key={idx} className={`log-entry ${n.status}`}>
                           <small>{new Date(n.timestamp).toLocaleString()}</small>
                           <p><strong>{n.status.toUpperCase()}</strong>: {n.error || 'Successful Attempt'}</p>
                         </div>
                       );
                     })}
                   </div>
                 </div>
               )}

               {selectedOrder.latitude && selectedOrder.longitude && (
                 <div className="order-map mt-2">
                   <h4 className="mb-1">Delivery Location</h4>
                   <div style={{ height: '300px', border: '1px solid #eee', borderRadius: '8px', overflow: 'hidden' }}>
                    <LocationMap lat={Number(selectedOrder.latitude)} lng={Number(selectedOrder.longitude)} />
                   </div>
                 </div>
               )}
             </div>
           </div>
         )}
      </div>

      <style jsx>{`
        .card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); }
        .map-modal { background: #f8f9fa; padding: 1.5rem; border-radius: 12px; border: 1px solid #eee; }
        .status-pill { padding: 0.35rem 0.8rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; white-space: nowrap; }
        .status-pill.pending { background: #fff8e1; color: #ffa000; }
        .status-pill.processing { background: #e3f2fd; color: #1976d2; }
        .status-pill.delivered { background: #e8f5e9; color: #388e3c; }
        .status-pill.cancelled { background: #fee2e2; color: #d32f2f; }
        .status-select { padding: 0.5rem; border-radius: 6px; border: 1px solid #ddd; font-size: 0.85rem; background: #fff; }
        .flex { display: flex; }
        .gap-1 { gap: 0.5rem; }
        .items-center { align-items: center; }
        .flex-between { display: flex; justify-content: space-between; }
        
        .overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 2rem; }
        .modal-content { background: white; width: 100%; max-width: 800px; max-height: 90vh; overflow-y: auto; border-radius: 12px; padding: 2rem; position: relative; }
        .btn-close { background: none; border: none; font-size: 2rem; cursor: pointer; color: #666; }
        .total-row { background: #f9f9f9; font-size: 1.1rem; }
        .logs-container { background: #f5f5f5; padding: 1rem; border-radius: 8px; max-height: 200px; overflow-y: auto; }
        .log-entry { padding: 0.5rem; border-bottom: 1px solid #ddd; margin-bottom: 0.5rem; border-radius: 4px; }
        .log-entry.cancelled { background: #fff8e1; border-left: 4px solid #ffc107; }
        .log-entry.failed { background: #ffebee; border-left: 4px solid #f44336; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; }
        .gap-2 { gap: 2rem; }
        
        @media (max-width: 768px) {
          .card { padding: 1.2rem; }
          .grid-2 { grid-template-columns: 1fr; gap: 1rem; }
          .overlay { padding: 0.5rem; }
          .modal-content { padding: 1.2rem; }
        }
      `}</style>
    </div>
  );
};

export default AdminOrders;
